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
import { launchBrowser, newOpaquePage } from './helpers/browser.ts';
import { installContractMocks, installOfflineAbort } from './helpers/mocks.ts';
import {
  collectDesignTokenFindings,
  collectMotionTokenFindings,
  collectUnslopDomFindings,
} from './helpers/assertions.ts';

applyCleanLoopbackEnv();

function parseCliArgs(argv) {
  let mode = '';
  let outDir = '';
  let baseUrl = '';
  let reportOnly = false;
  let strict = false;

  for (const arg of argv) {
    if (arg.startsWith('--mode=')) {
      mode = arg.slice('--mode='.length);
    } else if (arg.startsWith('--out=')) {
      outDir = arg.slice('--out='.length);
    } else if (arg.startsWith('--base-url=')) {
      baseUrl = arg.slice('--base-url='.length);
    } else if (arg === '--report-only') {
      reportOnly = true;
    } else if (arg === '--strict') {
      strict = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node e2e/visual-gatekeeper.mjs [--mode=offline|live|both] [--out=<dir>] [--base-url=<url>] [--report-only|--strict]',
      );
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }

  return { mode, outDir, baseUrl, reportOnly, strict };
}

function slugFromRoute(route) {
  const cleaned = route.replace(/^\/+/, '').replace(/[^a-zA-Z0-9]+/g, '-');
  return cleaned || 'home';
}

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function isCamofoxHealthy(camofoxUrl) {
  try {
    const res = await fetch(`${camofoxUrl}/health`, {
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.ok);
  } catch {
    return false;
  }
}

async function ensureCamofox(camofoxUrl) {
  if (await isCamofoxHealthy(camofoxUrl)) {
    return { available: true, spawned: false, stop: async () => {} };
  }

  let child = null;
  try {
    const u = new URL(camofoxUrl);
    const port = u.port || '9377';
    const host = u.hostname || '127.0.0.1';
    child = spawn('camofox-browser', [], {
      env: {
        ...cleanLoopbackEnv(),
        CAMOFOX_PORT: port,
        CAMOFOX_BIND_HOST: host,
        CAMOFOX_DISABLE_DEFAULT_ADDONS: '1',
        CAMOFOX_CRASH_REPORT_ENABLED: 'false',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch {
    return { available: false, spawned: false, stop: async () => {} };
  }

  let exited = false;
  child.on('exit', () => {
    exited = true;
  });
  child.on('error', () => {
    exited = true;
  });

  const stop = async () => {
    if (!child || child.exitCode !== null || child.killed) return;
    await new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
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
      const timer = setTimeout(() => {
        if (child.exitCode === null) {
          try {
            child.kill('SIGKILL');
          } catch {
            // ignore
          }
        }
        setTimeout(finish, 150);
      }, 2000);
      child.once('close', () => clearTimeout(timer));
    });
  };

  const deadline = Date.now() + 12000;
  while (Date.now() < deadline) {
    if (exited) break;
    if (await isCamofoxHealthy(camofoxUrl)) {
      return { available: true, spawned: true, stop };
    }
    await sleep(250);
  }

  await stop();
  return { available: false, spawned: false, stop: async () => {} };
}

async function runCamofoxInspection(camofoxUrl, baseUrl, outDir) {
  const userId = 'visual-gatekeeper';
  const sessionKey = `desktop-${Date.now()}`;
  const routes = [
    '/',
    '/learn',
    '/courses/penalaran-umum-utbk',
    '/tryouts/1',
    '/community',
  ];
  const checks = [];
  let tabId = null;

  try {
    const createRes = await fetch(`${camofoxUrl}/tabs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, sessionKey, url: baseUrl }),
      signal: AbortSignal.timeout(30000),
    });
    if (!createRes.ok) {
      throw new Error(
        `Camofox POST /tabs failed: ${createRes.status} ${await createRes.text()}`,
      );
    }
    const created = await createRes.json();
    tabId = created.tabId;

    for (const route of routes) {
      const targetUrl = `${baseUrl}${route}`;
      const navRes = await fetch(`${camofoxUrl}/tabs/${tabId}/navigate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, url: targetUrl }),
        signal: AbortSignal.timeout(15000),
      });
      if (!navRes.ok) {
        checks.push({
          engine: 'camofox',
          mode: 'camofox-desktop',
          route,
          viewport: 'camofox-default',
          screenshotPath: null,
          lightDefaultOk: false,
          designTokensOk: false,
          motionTokensOk: false,
          unslopDomOk: false,
          consoleErrors: [],
          pageErrors: [],
          findings: [`Camofox navigate failed (${navRes.status})`],
        });
        continue;
      }

      try {
        await fetch(`${camofoxUrl}/tabs/${tabId}/wait`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, timeout: 6000, waitForNetwork: true }),
          signal: AbortSignal.timeout(8000),
        });
      } catch {
        // non-fatal wait timeout
      }
      await sleep(350);

      let snapshotRefsCount = 0;
      try {
        const snapRes = await fetch(
          `${camofoxUrl}/tabs/${tabId}/snapshot?userId=${encodeURIComponent(userId)}`,
          { signal: AbortSignal.timeout(10000) },
        );
        if (snapRes.ok) {
          const snapData = await snapRes.json();
          snapshotRefsCount = Number(snapData?.refsCount ?? 0);
        }
      } catch {
        // optional snapshot
      }

      const evalExpr = `(() => {
        const findings = [];
        const root = document.documentElement;
        const body = document.body;
        const cs = getComputedStyle(body);
        const isDark = root.classList.contains('dark');
        if (isDark) findings.push('Expected Light Mode default, found .dark on <html>');
        if (!cs.fontFamily.toLowerCase().includes('inter')) {
          findings.push('Expected Inter fontFamily, got ' + cs.fontFamily);
        }
        if (root.scrollWidth > root.clientWidth) {
          findings.push('Horizontal overflow: ' + root.scrollWidth + ' > ' + root.clientWidth);
        }
        if (document.querySelectorAll('.animate-pulse, .animate-ping').length > 0) {
          findings.push('Found .animate-pulse or .animate-ping');
        }
        if (document.querySelectorAll('.transition-all').length > 0) {
          findings.push('Found .transition-all');
        }
        if ((body.innerText || '').includes('Mode Pratinjau')) {
          findings.push('Found forbidden "Mode Pratinjau" banner');
        }
        const missingImgDims = Array.from(document.querySelectorAll('img')).filter((img) => {
          return !(Number(img.getAttribute('width')) > 0 && Number(img.getAttribute('height')) > 0);
        }).length;
        if (missingImgDims > 0) {
          findings.push(missingImgDims + ' <img> tag(s) missing width/height');
        }
        return { isDark, findings, snapshotRefs: ${snapshotRefsCount} };
      })()`;

      const findings = [];
      let lightDefaultOk = true;
      try {
        const evalRes = await fetch(`${camofoxUrl}/tabs/${tabId}/evaluate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, expression: evalExpr }),
          signal: AbortSignal.timeout(10000),
        });
        if (evalRes.ok) {
          const evalPayload = await evalRes.json();
          const resVal = evalPayload?.result;
          if (resVal?.isDark) lightDefaultOk = false;
          if (Array.isArray(resVal?.findings)) {
            findings.push(...resVal.findings);
          }
        } else {
          findings.push(`Camofox evaluate failed (${evalRes.status})`);
        }
      } catch (err) {
        findings.push(`Camofox evaluate error: ${err instanceof Error ? err.message : String(err)}`);
      }

      const slug = slugFromRoute(route);
      const pngPath = path.join(outDir, `camofox-desktop-${slug}.png`);
      try {
        const shotRes = await fetch(
          `${camofoxUrl}/tabs/${tabId}/screenshot?userId=${encodeURIComponent(userId)}&fullPage=true`,
          { signal: AbortSignal.timeout(15000) },
        );
        if (shotRes.ok) {
          const ctype = shotRes.headers.get('content-type') || '';
          if (ctype.includes('application/json')) {
            const j = await shotRes.json();
            if (typeof j?.screenshot === 'string') {
              fs.writeFileSync(pngPath, Buffer.from(j.screenshot, 'base64'));
            }
          } else {
            const buf = Buffer.from(await shotRes.arrayBuffer());
            fs.writeFileSync(pngPath, buf);
          }
        } else {
          findings.push(`Camofox screenshot failed (${shotRes.status})`);
        }
      } catch (err) {
        findings.push(
          `Camofox screenshot error: ${err instanceof Error ? err.message : String(err)}`,
        );
      }

      checks.push({
        engine: 'camofox',
        mode: 'camofox-desktop',
        route,
        viewport: 'camofox-default',
        screenshotPath: fs.existsSync(pngPath) ? pngPath : null,
        lightDefaultOk,
        designTokensOk: lightDefaultOk,
        motionTokensOk: !findings.some((f) => f.includes('transition-all') || f.includes('animate-pulse')),
        unslopDomOk: findings.length === 0,
        consoleErrors: [],
        pageErrors: [],
        findings,
      });
    }
  } finally {
    if (tabId) {
      try {
        await fetch(
          `${camofoxUrl}/tabs/${tabId}?userId=${encodeURIComponent(userId)}`,
          {
            method: 'DELETE',
            signal: AbortSignal.timeout(5000),
          },
        );
      } catch {
        // ignore cleanup error
      }
    }
  }

  return checks;
}

async function runPlaywrightAuditRoute(page, errors, opts) {
  const { route, viewportLabel, modeLabel, screenshotPath, checkLightDefault } = opts;

  const design = await collectDesignTokenFindings(page, { checkLightDefault });
  const motion = await collectMotionTokenFindings(page);
  const dom = await collectUnslopDomFindings(page);

  await page.screenshot({ path: screenshotPath, fullPage: true });

  const filteredConsoleErrors = errors.consoleErrors.filter(
    (e) =>
      !e.includes('ERR_INTERNET_DISCONNECTED') &&
      !e.includes('ERR_NAME_NOT_RESOLVED') &&
      !(modeLabel === 'offline-error' && e.includes('ERR_CONNECTION_REFUSED')),
  );

  const findings = [
    ...design.findings,
    ...motion.findings,
    ...dom.findings,
    ...filteredConsoleErrors.map((e) => `console.error: ${e}`),
    ...errors.pageErrors.map((e) => `pageerror: ${e}`),
  ];

  return {
    engine: 'playwright',
    mode: modeLabel,
    route,
    viewport: viewportLabel,
    screenshotPath,
    lightDefaultOk: checkLightDefault ? design.details?.isDark === false : true,
    designTokensOk: design.ok,
    motionTokensOk: motion.ok,
    unslopDomOk: dom.ok,
    consoleErrors: [...errors.consoleErrors],
    pageErrors: [...errors.pageErrors],
    findings,
  };
}

async function main() {
  const cli = parseCliArgs(process.argv.slice(2));
  const backendLive = await isBackendLive(E2E_CONFIG.apiUrl, 1500);
  const resolvedMode =
    cli.mode || (backendLive ? 'both' : 'offline');

  if (!['offline', 'live', 'both'].includes(resolvedMode)) {
    console.error(`Invalid --mode="${resolvedMode}". Expected offline|live|both.`);
    process.exit(2);
  }

  const outDir =
    cli.outDir ||
    path.join(
      '/home/kenstein/.gemini/antigravity-cli/scratch/teamwork_tmp',
      `visual-gatekeeper-${Date.now()}`,
    );
  fs.mkdirSync(outDir, { recursive: true });

  let serverHandle = null;
  let camofoxHandle = null;
  let browser = null;

  const onTerm = async () => {
    try {
      await browser?.close();
    } catch {
      // ignore
    }
    try {
      await camofoxHandle?.stop();
    } catch {
      // ignore
    }
    try {
      await serverHandle?.stop();
    } catch {
      // ignore
    }
    process.exit(130);
  };
  process.on('SIGINT', onTerm);
  process.on('SIGTERM', onTerm);

  try {
    const baseUrl = cli.baseUrl
      ? cli.baseUrl.replace(/\/$/, '')
      : (await (async () => {
          serverHandle = await ensureFrontendServer({ mode: 'preview' });
          return serverHandle.url;
        })());

    const checks = [];

    // 1. Camofox Desktop Inspection
    camofoxHandle = await ensureCamofox(E2E_CONFIG.camofoxUrl);
    let camofoxRoutesCaptured = 0;
    if (camofoxHandle.available) {
      try {
        const cChecks = await runCamofoxInspection(
          E2E_CONFIG.camofoxUrl,
          baseUrl,
          outDir,
        );
        checks.push(...cChecks);
        camofoxRoutesCaptured = cChecks.filter((c) => c.screenshotPath).length;
      } catch (err) {
        checks.push({
          engine: 'camofox',
          mode: 'camofox-desktop',
          route: '/',
          viewport: 'camofox-default',
          screenshotPath: null,
          lightDefaultOk: false,
          designTokensOk: false,
          motionTokensOk: false,
          unslopDomOk: false,
          consoleErrors: [],
          pageErrors: [],
          findings: [
            `Camofox session error: ${err instanceof Error ? err.message : String(err)}`,
          ],
        });
      }
    }

    // 2. Playwright Inspections (Desktop 1440x900 + Mobile 390x844)
    browser = await launchBrowser();

    const offlineRoutes = [
      '/',
      '/learn',
      '/courses/penalaran-umum-utbk',
      '/tryouts/1',
      '/community',
    ];

    if (resolvedMode === 'offline' || resolvedMode === 'both') {
      for (const vp of ['desktop', 'mobile']) {
        const vpLabel = vp === 'desktop' ? '1440x900' : '390x844';
        const handle = await newOpaquePage(browser, {
          viewport: vp,
          colorScheme: 'dark', // verify strict Light Mode default under dark OS!
          baseURL: baseUrl,
        });
        try {
          await installOfflineAbort(handle.page);

          for (const route of offlineRoutes) {
            handle.clearErrors();
            await handle.page.goto(route, { waitUntil: 'domcontentloaded' });
            await sleep(750);

            const slug = slugFromRoute(route);
            const errShot = path.join(outDir, `offline-error-${slug}-${vpLabel}.png`);
            const errCheck = await runPlaywrightAuditRoute(
              handle.page,
              handle.errors,
              {
                route,
                viewportLabel: vpLabel,
                modeLabel: 'offline-error',
                screenshotPath: errShot,
                checkLightDefault: true,
              },
            );

            // Check Error State UI copy
            const bodyText = await handle.page.evaluate(
              () => document.body.innerText || '',
            );
            const hasErrorTitle = bodyText.includes('Gagal memuat data');
            const retryBtn = handle.page.getByRole('button', { name: /Coba Lagi/i });
            const previewBtn = handle.page.getByRole('button', {
              name: /Muat Data Pratinjau/i,
            });
            if (!hasErrorTitle) {
              errCheck.findings.push('Offline Error State missing "Gagal memuat data"');
            }
            if ((await retryBtn.count()) === 0) {
              errCheck.findings.push('Offline Error State missing "Coba Lagi" button');
            }
            if ((await previewBtn.count()) === 0) {
              errCheck.findings.push(
                'Offline Error State missing "Muat Data Pratinjau" button',
              );
            }
            // Note: connectionrefused causes expected browser network error console logs during abort
            errCheck.findings = errCheck.findings.filter(
              (f) => !f.includes('ERR_CONNECTION_REFUSED') && !f.includes('Failed to load resource'),
            );
            checks.push(errCheck);

            if ((await previewBtn.count()) > 0) {
              handle.clearErrors();
              await previewBtn.first().click();
              await sleep(350);
              const previewShot = path.join(
                outDir,
                `offline-preview-${slug}-${vpLabel}.png`,
              );
              const previewCheck = await runPlaywrightAuditRoute(
                handle.page,
                handle.errors,
                {
                  route,
                  viewportLabel: vpLabel,
                  modeLabel: 'offline-preview',
                  screenshotPath: previewShot,
                  checkLightDefault: true,
                },
              );
              checks.push(previewCheck);
            }
          }
        } finally {
          await handle.dispose();
        }
      }

      // Reduced motion check
      const rmHandle = await newOpaquePage(browser, {
        viewport: 'desktop',
        reducedMotion: 'reduce',
        baseURL: baseUrl,
      });
      try {
        await installContractMocks(rmHandle.page, { force: true });
        await rmHandle.page.goto('/', { waitUntil: 'networkidle' });
        const rmResult = await collectMotionTokenFindings(rmHandle.page, {
          expectReducedMotion: true,
        });
        const rmShot = path.join(outDir, 'reduced-motion-home-1440x900.png');
        await rmHandle.page.screenshot({ path: rmShot, fullPage: true });
        checks.push({
          engine: 'playwright',
          mode: 'reduced-motion',
          route: '/',
          viewport: '1440x900',
          screenshotPath: rmShot,
          lightDefaultOk: true,
          designTokensOk: true,
          motionTokensOk: rmResult.ok,
          unslopDomOk: true,
          consoleErrors: [...rmHandle.errors.consoleErrors],
          pageErrors: [...rmHandle.errors.pageErrors],
          findings: rmResult.findings,
        });
      } finally {
        await rmHandle.dispose();
      }
    }

    // 3. Live or Contract-Mocked 8-Area Capture
    const runMockedOrLive =
      resolvedMode === 'live' ||
      resolvedMode === 'both' ||
      resolvedMode === 'offline';

    if (runMockedOrLive) {
      const isLiveTarget = resolvedMode === 'live' || (resolvedMode === 'both' && backendLive);
      const areaModeLabel = isLiveTarget ? 'live' : 'mocked';

      for (const vp of ['desktop', 'mobile']) {
        const vpLabel = vp === 'desktop' ? '1440x900' : '390x844';
        const handle = await newOpaquePage(browser, {
          viewport: vp,
          colorScheme: 'light',
          baseURL: baseUrl,
        });

        try {
          if (!isLiveTarget) {
            await installContractMocks(handle.page, { force: true });
          }

          // Public routes first
          const publicAreaRoutes = [
            '/',
            '/learn',
            '/courses/penalaran-umum-utbk',
            '/courses/penalaran-umum-utbk/lessons/1',
            '/tryouts/1',
            '/community',
            '/discussions/1',
          ];

          for (const route of publicAreaRoutes) {
            handle.clearErrors();
            await handle.page.goto(route, { waitUntil: 'networkidle' });
            await sleep(250);
            const slug = slugFromRoute(route);
            const shot = path.join(outDir, `${areaModeLabel}-${slug}-${vpLabel}.png`);
            checks.push(
              await runPlaywrightAuditRoute(handle.page, handle.errors, {
                route,
                viewportLabel: vpLabel,
                modeLabel: areaModeLabel,
                screenshotPath: shot,
                checkLightDefault: true,
              }),
            );
          }

          // Authenticate via real login form / token for authenticated areas (Wallet, Profile, Admin, Exam)
          if (!isLiveTarget) {
            await handle.page.goto('/login', { waitUntil: 'networkidle' });
            await handle.page.evaluate(async (apiUrl) => {
              const res = await fetch(`${apiUrl}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  identifier: 'admin@belajarkita.id',
                  password: 'admin123',
                }),
              });
              const data = await res.json();
              if (data?.accessToken) {
                localStorage.setItem('belajarkita_access_token', data.accessToken);
              }
            }, E2E_CONFIG.apiUrl);

            const authAreaRoutes = ['/wallet', '/profile', '/admin'];
            for (const route of authAreaRoutes) {
              handle.clearErrors();
              await handle.page.goto(route, { waitUntil: 'networkidle' });
              await sleep(250);
              const slug = slugFromRoute(route);
              const shot = path.join(outDir, `${areaModeLabel}-${slug}-${vpLabel}.png`);
              checks.push(
                await runPlaywrightAuditRoute(handle.page, handle.errors, {
                  route,
                  viewportLabel: vpLabel,
                  modeLabel: areaModeLabel,
                  screenshotPath: shot,
                  checkLightDefault: true,
                }),
              );
            }

            // CBT Exam route
            const attemptId = await handle.page.evaluate(async (apiUrl) => {
              const token = localStorage.getItem('belajarkita_access_token');
              const res = await fetch(`${apiUrl}/attempts/start`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ packageId: 1 }),
              });
              const data = await res.json();
              return data?.id ?? null;
            }, E2E_CONFIG.apiUrl);

            if (attemptId) {
              handle.clearErrors();
              const examRoute = `/attempts/${attemptId}/exam`;
              await handle.page.goto(examRoute, { waitUntil: 'networkidle' });
              await sleep(250);
              const shot = path.join(
                outDir,
                `${areaModeLabel}-exam-${vpLabel}.png`,
              );
              checks.push(
                await runPlaywrightAuditRoute(handle.page, handle.errors, {
                  route: examRoute,
                  viewportLabel: vpLabel,
                  modeLabel: areaModeLabel,
                  screenshotPath: shot,
                  checkLightDefault: true,
                }),
              );
            }
          }
        } finally {
          await handle.dispose();
        }
      }
    }

    const totalFindings = checks.reduce((acc, c) => acc + c.findings.length, 0);
    const failed = checks.filter((c) => c.findings.length > 0).length;
    const passed = checks.length - failed;

    const report = {
      generatedAt: new Date().toISOString(),
      baseUrl,
      mode: resolvedMode,
      backendLive,
      camofox: {
        url: E2E_CONFIG.camofoxUrl,
        available: camofoxHandle.available,
        spawnedByGatekeeper: camofoxHandle.spawned,
        routesCaptured: camofoxRoutesCaptured,
      },
      checks,
      summary: {
        totalChecks: checks.length,
        passed,
        failed,
        totalFindings,
      },
    };

    const reportPath = path.join(outDir, 'report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log(
      `[visual-gatekeeper] mode=${resolvedMode} checks=${checks.length} passed=${passed} failed=${failed} findings=${totalFindings} report=${reportPath}`,
    );

    const enforceStrict = cli.strict || !cli.reportOnly;
    if (enforceStrict && (failed > 0 || totalFindings > 0)) {
      process.exitCode = 1;
    }
  } finally {
    process.off('SIGINT', onTerm);
    process.off('SIGTERM', onTerm);
    try {
      await browser?.close();
    } catch {
      // ignore
    }
    try {
      await camofoxHandle?.stop();
    } catch {
      // ignore
    }
    try {
      await serverHandle?.stop();
    } catch {
      // ignore
    }
  }
}

main().catch((err) => {
  console.error('[visual-gatekeeper] Fatal error:', err);
  process.exit(1);
});
