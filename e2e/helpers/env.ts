import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type E2EMode = 'offline' | 'live';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../..');

const PROXY_KEYS = [
  'HTTP_PROXY',
  'HTTPS_PROXY',
  'http_proxy',
  'https_proxy',
] as const;

export function cleanLoopbackEnv(
  baseEnv: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  const next: NodeJS.ProcessEnv = { ...baseEnv };
  for (const key of PROXY_KEYS) {
    delete next[key];
  }
  next.NO_PROXY = 'localhost,127.0.0.1';
  next.no_proxy = 'localhost,127.0.0.1';
  return next;
}

export function applyCleanLoopbackEnv(): void {
  for (const key of PROXY_KEYS) {
    delete process.env[key];
  }
  process.env.NO_PROXY = 'localhost,127.0.0.1';
  process.env.no_proxy = 'localhost,127.0.0.1';
}

export function resolveE2EMode(): E2EMode {
  if (
    process.env.E2E_LIVE_BACKEND === '1' ||
    process.env.E2E_MODE === 'live'
  ) {
    return 'live';
  }
  return 'offline';
}

export const E2E_CONFIG = {
  projectRoot: PROJECT_ROOT,
  get frontendUrl(): string {
    return process.env.E2E_FRONTEND_URL || 'http://127.0.0.1:4173';
  },
  get apiUrl(): string {
    return process.env.E2E_API_URL || 'http://localhost:3000';
  },
  get camofoxUrl(): string {
    return process.env.E2E_CAMOFOX_URL || 'http://127.0.0.1:9377';
  },
  get mode(): E2EMode {
    return resolveE2EMode();
  },
  get playwrightCorePath(): string {
    return (
      process.env.E2E_PLAYWRIGHT_CORE_PATH ||
      '/home/kenstein/.nvm/versions/node/v24.18.0/lib/node_modules/@askjo/camofox-browser/node_modules/playwright-core/index.mjs'
    );
  },
  get chromiumExecutablePath(): string {
    return (
      process.env.E2E_CHROMIUM_EXECUTABLE_PATH ||
      '/home/kenstein/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'
    );
  },
  viteBinPath: path.join(PROJECT_ROOT, 'node_modules/vite/bin/vite.js'),
};
