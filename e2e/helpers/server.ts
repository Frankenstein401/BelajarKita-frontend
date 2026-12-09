import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  applyCleanLoopbackEnv,
  cleanLoopbackEnv,
  E2E_CONFIG,
} from './env.ts';

export interface EnsureFrontendServerOptions {
  mode?: 'preview' | 'dev';
  port?: number;
  frontendUrl?: string;
}

export interface FrontendServerHandle {
  url: string;
  reused: boolean;
  stop: () => Promise<void>;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function getLatestMtimeMs(targetPath: string): number {
  if (!fs.existsSync(targetPath)) return 0;
  const stat = fs.statSync(targetPath);
  if (!stat.isDirectory()) return stat.mtimeMs;
  let latest = stat.mtimeMs;
  const entries = fs.readdirSync(targetPath, { withFileTypes: true });
  for (const entry of entries) {
    const child = path.join(targetPath, entry.name);
    const childMtime = getLatestMtimeMs(child);
    if (childMtime > latest) latest = childMtime;
  }
  return latest;
}

export async function isBackendLive(
  apiUrl = E2E_CONFIG.apiUrl,
  timeoutMs = 1500,
): Promise<boolean> {
  applyCleanLoopbackEnv();
  const base = apiUrl.replace(/\/$/, '');
  try {
    const res = await fetch(`${base}/courses?limit=1`, {
      signal: AbortSignal.timeout(timeoutMs),
    });
    return res.status >= 200 && res.status < 500;
  } catch {
    return false;
  }
}

async function runBuild(projectRoot: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn('bun', ['run', 'build'], {
      cwd: projectRoot,
      env: cleanLoopbackEnv(),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stderr = '';
    let stdout = '';
    child.stdout?.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on('error', (err) => {
      reject(new Error(`Failed to execute bun run build: ${err.message}`));
    });
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `bun run build exited with code ${code ?? 'null'}:\n${stderr || stdout}`,
          ),
        );
      }
    });
  });
}

export async function ensureDistFresh(
  projectRoot = E2E_CONFIG.projectRoot,
): Promise<void> {
  const distIndexPath = path.join(projectRoot, 'dist/index.html');
  const distExists = fs.existsSync(distIndexPath);

  if (process.env.E2E_SKIP_BUILD === '1' && distExists) {
    return;
  }

  if (!distExists) {
    await runBuild(projectRoot);
    return;
  }

  const distMtime = fs.statSync(distIndexPath).mtimeMs;
  const srcLatest = getLatestMtimeMs(path.join(projectRoot, 'src'));
  const htmlMtime = getLatestMtimeMs(path.join(projectRoot, 'index.html'));
  const pkgMtime = getLatestMtimeMs(path.join(projectRoot, 'package.json'));

  if (Math.max(srcLatest, htmlMtime, pkgMtime) > distMtime) {
    await runBuild(projectRoot);
  }
}

async function isHttpReady(url: string, timeoutMs = 1000): Promise<boolean> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return res.ok;
  } catch {
    return false;
  }
}

async function terminateChild(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.killed) return;

  await new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    child.once('close', finish);
    child.once('exit', finish);

    try {
      child.kill('SIGTERM');
    } catch {
      finish();
      return;
    }

    const killTimer = setTimeout(() => {
      if (child.exitCode === null) {
        try {
          child.kill('SIGKILL');
        } catch {
          // ignore
        }
      }
      setTimeout(finish, 150);
    }, 2000);

    child.once('close', () => clearTimeout(killTimer));
  });
}

export async function ensureFrontendServer(
  opts: EnsureFrontendServerOptions = {},
): Promise<FrontendServerHandle> {
  applyCleanLoopbackEnv();

  const mode = opts.mode ?? 'preview';
  const configuredUrl = opts.frontendUrl ?? E2E_CONFIG.frontendUrl;
  let derivedPort: number | undefined;
  try {
    const parsedPort = Number(new URL(configuredUrl).port);
    if (Number.isInteger(parsedPort) && parsedPort > 0) {
      derivedPort = parsedPort;
    }
  } catch {
    // ignore invalid URL; fallback to mode default port
  }
  const port = opts.port ?? derivedPort ?? (mode === 'dev' ? 5173 : 4173);
  const url =
    opts.frontendUrl ??
    (opts.port ? `http://127.0.0.1:${port}` : E2E_CONFIG.frontendUrl);

  if (await isHttpReady(url, 1000)) {
    return {
      url,
      reused: true,
      stop: async () => {},
    };
  }

  if (mode === 'preview') {
    await ensureDistFresh(E2E_CONFIG.projectRoot);
  }

  const args = [
    E2E_CONFIG.viteBinPath,
    ...(mode === 'preview' ? ['preview'] : []),
    '--host',
    '127.0.0.1',
    '--port',
    String(port),
    '--strictPort',
  ];

  const child = spawn('node', args, {
    cwd: E2E_CONFIG.projectRoot,
    env: cleanLoopbackEnv(),
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let logs = '';
  const procState: { exitCode: number | null; error: Error | null } = {
    exitCode: null,
    error: null,
  };

  child.stdout?.on('data', (chunk: Buffer) => {
    logs += chunk.toString();
  });
  child.stderr?.on('data', (chunk: Buffer) => {
    logs += chunk.toString();
  });
  child.on('error', (err) => {
    procState.error = err;
  });
  child.on('exit', (code) => {
    procState.exitCode = code;
  });

  let stopped = false;
  const stop = async () => {
    if (stopped) return;
    stopped = true;
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    await terminateChild(child);
  };

  const onSignal = () => {
    if (child.exitCode === null) {
      try {
        child.kill('SIGTERM');
      } catch {
        // ignore
      }
    }
  };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);

  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (procState.error) {
      await stop();
      throw new Error(`Vite failed to spawn: ${procState.error.message}`);
    }
    if (procState.exitCode !== null) {
      await stop();
      throw new Error(
        `Vite ${mode} exited prematurely with code ${procState.exitCode}:\n${logs}`,
      );
    }
    if (await isHttpReady(url, 800)) {
      return {
        url,
        reused: false,
        stop,
      };
    }
    await sleep(150);
  }

  await stop();
  throw new Error(
    `Timed out waiting for Vite ${mode} server at ${url}:\n${logs}`,
  );
}
