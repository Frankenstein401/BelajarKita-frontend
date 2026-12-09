import { pathToFileURL } from 'node:url';
import type {
  Browser,
  BrowserContext,
  ConsoleMessage,
  Page,
} from 'playwright-core';
import { E2E_CONFIG } from './env.ts';

export interface LaunchBrowserOptions {
  headless?: boolean;
  args?: string[];
}

export type ViewportPreset = 'desktop' | 'mobile' | { width: number; height: number };

export interface NewOpaquePageOptions {
  viewport?: ViewportPreset;
  colorScheme?: 'light' | 'dark' | 'no-preference' | null;
  reducedMotion?: 'reduce' | 'no-preference' | null;
  baseURL?: string;
}

export interface PageErrorCollectors {
  consoleErrors: string[];
  pageErrors: string[];
}

export interface OpaquePageHandle {
  context: BrowserContext;
  page: Page;
  errors: PageErrorCollectors;
  clearErrors: () => void;
  dispose: () => Promise<void>;
}

function resolveViewport(preset: ViewportPreset = 'desktop'): {
  width: number;
  height: number;
} {
  if (preset === 'desktop') return { width: 1440, height: 900 };
  if (preset === 'mobile') return { width: 390, height: 844 };
  return preset;
}

export async function launchBrowser(
  options: LaunchBrowserOptions = {},
): Promise<Browser> {
  const pwModule = (await import(
    pathToFileURL(E2E_CONFIG.playwrightCorePath).href
  )) as typeof import('playwright-core');

  const chromium = pwModule.chromium;
  return chromium.launch({
    executablePath: E2E_CONFIG.chromiumExecutablePath,
    headless: options.headless ?? true,
    args: ['--no-sandbox', ...(options.args ?? [])],
  });
}

export async function newOpaquePage(
  browser: Browser,
  options: NewOpaquePageOptions = {},
): Promise<OpaquePageHandle> {
  const viewport = resolveViewport(options.viewport ?? 'desktop');
  const context = await browser.newContext({
    viewport,
    colorScheme: options.colorScheme ?? 'light',
    reducedMotion: options.reducedMotion ?? 'no-preference',
    baseURL: options.baseURL ?? E2E_CONFIG.frontendUrl,
  });

  const page = await context.newPage();
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg: ConsoleMessage) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err: Error) => {
    pageErrors.push(err.message || String(err));
  });

  let disposed = false;
  const dispose = async () => {
    if (disposed) return;
    disposed = true;
    try {
      await context.close();
    } catch {
      // ignore if already closed
    }
  };

  return {
    context,
    page,
    errors: { consoleErrors, pageErrors },
    clearErrors: () => {
      consoleErrors.length = 0;
      pageErrors.length = 0;
    },
    dispose,
  };
}
