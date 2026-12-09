#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  applyCleanLoopbackEnv,
  cleanLoopbackEnv,
  E2E_CONFIG,
} from './helpers/env.ts';
import { ensureFrontendServer, isBackendLive } from './helpers/server.ts';

applyCleanLoopbackEnv();

function printHelp() {
  console.log(`BelajarKita E2E Test Runner
Usage: node e2e/run.mjs [options]

Options:
  --mode=offline|live|auto   Backend mode (default: auto)
  --filter=<pattern>         Filter test files / bun test --test-name-pattern
  --audit                    Run unslop-static-audit.mjs before tests
  --audit-only               Run only unslop-static-audit.mjs and exit
  --visual                   Run visual-gatekeeper.mjs after tests
  --visual-out=<dir>         Output directory for visual-gatekeeper.mjs
  --strict                   Pass --strict to static audit and visual gatekeeper
  --port=<number>            Preview server port (default: 4173)
  --skip-build               Set E2E_SKIP_BUILD=1
  --help, -h                 Show this help message
`);
}

function parseCliArgs(argv) {
  let mode = 'auto';
  let filter = '';
  let audit = false;
  let auditOnly = false;
  let visual = false;
  let visualOut = '';
  let strict = false;
  let port = 4173;
  let skipBuild = false;

  for (const arg of argv) {
    if (arg.startsWith('--mode=')) {
      mode = arg.slice('--mode='.length);
    } else if (arg.startsWith('--filter=')) {
      filter = arg.slice('--filter='.length);
    } else if (arg === '--audit') {
      audit = true;
    } else if (arg === '--audit-only') {
      auditOnly = true;
    } else if (arg === '--visual') {
      visual = true;
    } else if (arg.startsWith('--visual-out=')) {
      visualOut = arg.slice('--visual-out='.length);
    } else if (arg === '--strict') {
      strict = true;
    } else if (arg.startsWith('--port=')) {
      port = Number(arg.slice('--port='.length));
    } else if (arg === '--skip-build') {
      skipBuild = true;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else {
      console.error(`[e2e] Unknown flag: ${arg}`);
      process.exit(2);
    }
  }

  if (!['offline', 'live', 'auto'].includes(mode)) {
    console.error(`[e2e] Invalid --mode="${mode}". Expected offline|live|auto.`);
    process.exit(2);
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`[e2e] Invalid --port="${port}".`);
    process.exit(2);
  }

  return {
    mode,
    filter,
    audit,
    auditOnly,
    visual,
    visualOut,
    strict,
    port,
    skipBuild,
  };
}

function runCommand(cmd, args, env) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd: E2E_CONFIG.projectRoot,
      env,
      stdio: 'inherit',
    });
    child.on('error', (err) => {
      console.error(`[e2e] Failed to run ${cmd}: ${err.message}`);
      resolve(1);
    });
    child.on('close', (code) => {
      resolve(code ?? 1);
    });
  });
}

function discoverTestFiles(e2eDir) {
  if (!fs.existsSync(e2eDir)) return [];
  return fs
    .readdirSync(e2eDir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.test.ts'))
    .map((d) => path.join(e2eDir, d.name))
    .sort();
}

async function main() {
  const startedAt = Date.now();
  const opts = parseCliArgs(process.argv.slice(2));

  if (opts.skipBuild) {
    process.env.E2E_SKIP_BUILD = '1';
  }

  const stageSummary = {
    audit: 'skipped',
    tests: 'skipped',
    visual: 'skipped',
  };
  let finalExitCode = 0;

  // 1. Static Audit (--audit or --audit-only)
  if (opts.audit || opts.auditOnly) {
    const auditArgs = [
      path.join(E2E_CONFIG.projectRoot, 'e2e/unslop-static-audit.mjs'),
      ...(opts.strict ? ['--strict'] : []),
    ];
    const auditCode = await runCommand('node', auditArgs, cleanLoopbackEnv());
    stageSummary.audit = auditCode === 0 ? 'passed' : `failed(${auditCode})`;
    if (auditCode !== 0) {
      finalExitCode = auditCode;
    }
    if (opts.auditOnly) {
      console.log(
        `[e2e] Summary: audit=${stageSummary.audit}, duration=${Date.now() - startedAt}ms`,
      );
      process.exit(finalExitCode);
    }
  }

  // 2. Resolve backend mode
  const backendLive = await isBackendLive(E2E_CONFIG.apiUrl, 1500);
  const resolvedMode =
    opts.mode === 'auto' ? (backendLive ? 'live' : 'offline') : opts.mode;

  const childEnv = cleanLoopbackEnv({
    ...process.env,
    E2E_MODE: resolvedMode,
    E2E_LIVE_BACKEND: resolvedMode === 'live' ? '1' : '0',
    E2E_FRONTEND_URL: `http://127.0.0.1:${opts.port}`,
    ...(opts.skipBuild ? { E2E_SKIP_BUILD: '1' } : {}),
  });

  console.log(
    `[e2e] mode=${resolvedMode} (backendLive=${backendLive}) port=${opts.port}`,
  );

  // 3. Discover test files
  const e2eDir = path.join(E2E_CONFIG.projectRoot, 'e2e');
  const allTestFiles = discoverTestFiles(e2eDir);
  const fileFiltered = opts.filter
    ? allTestFiles.filter((f) =>
        path.basename(f).toLowerCase().includes(opts.filter.toLowerCase()),
      )
    : allTestFiles;
  const testFilesToRun =
    fileFiltered.length > 0 ? fileFiltered : allTestFiles;

  let serverHandle = null;
  const onSignal = async () => {
    try {
      await serverHandle?.stop();
    } catch {
      // ignore
    }
    process.exit(130);
  };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);

  try {
    const needServer = testFilesToRun.length > 0 || opts.visual;
    if (needServer) {
      serverHandle = await ensureFrontendServer({
        mode: 'preview',
        port: opts.port,
        frontendUrl: `http://127.0.0.1:${opts.port}`,
      });
      childEnv.E2E_FRONTEND_URL = serverHandle.url;
      console.log(
        `[e2e] frontend=${serverHandle.url} (reused=${serverHandle.reused})`,
      );
    }

    // 4. Run bun test
    if (allTestFiles.length === 0) {
      console.log('[e2e] No *.test.ts files found under e2e/; skipping bun test.');
      stageSummary.tests = 'skipped(0 files)';
    } else {
      const bunArgs = ['test', ...testFilesToRun];
      if (opts.filter && fileFiltered.length === 0) {
        bunArgs.push('--test-name-pattern', opts.filter);
      }
      const testCode = await runCommand('bun', bunArgs, childEnv);
      stageSummary.tests = testCode === 0 ? 'passed' : `failed(${testCode})`;
      if (testCode !== 0 && finalExitCode === 0) {
        finalExitCode = testCode;
      }
    }

    // 5. Optional Visual Gatekeeper
    if (opts.visual && serverHandle) {
      const visualArgs = [
        path.join(E2E_CONFIG.projectRoot, 'e2e/visual-gatekeeper.mjs'),
        `--mode=${resolvedMode}`,
        `--base-url=${serverHandle.url}`,
        ...(opts.visualOut ? [`--out=${opts.visualOut}`] : []),
        opts.strict ? '--strict' : '--report-only',
      ];
      const visualCode = await runCommand('node', visualArgs, childEnv);
      stageSummary.visual =
        visualCode === 0 ? 'passed' : `failed(${visualCode})`;
      if (visualCode !== 0 && finalExitCode === 0) {
        finalExitCode = visualCode;
      }
    }
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    if (serverHandle) {
      await serverHandle.stop();
    }
  }

  const durationMs = Date.now() - startedAt;
  console.log(
    `[e2e] Summary: audit=${stageSummary.audit}, tests=${stageSummary.tests}, visual=${stageSummary.visual}, duration=${durationMs}ms`,
  );
  process.exit(finalExitCode);
}

main().catch((err) => {
  console.error('[e2e] Fatal runner error:', err);
  process.exit(1);
});
