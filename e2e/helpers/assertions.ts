import type { Page } from 'playwright-core';

export const SPEC_TOKENS = {
  primary: { hex: '#7C3AED', rgb: [124, 58, 237] as const },
  primaryLight: { hex: '#EDE9FE', rgb: [237, 233, 254] as const },
  success: { hex: '#10B981', rgb: [16, 185, 129] as const },
  warning: { hex: '#F59E0B', rgb: [245, 158, 11] as const },
  danger: { hex: '#EF4444', rgb: [239, 68, 68] as const },
  textPrimary: { hex: '#0F172A', rgb: [15, 23, 42] as const },
  textSecondary: { hex: '#64748B', rgb: [100, 116, 139] as const },
  background: { hex: '#F8FAFC', rgb: [248, 250, 252] as const },
} as const;

export interface AssertionResult {
  ok: boolean;
  findings: string[];
  details?: Record<string, unknown>;
}

export interface DesignTokenOptions {
  checkPaletteElements?: boolean;
  checkLightDefault?: boolean;
}

export interface MotionTokenOptions {
  requireProgressRingTransition?: boolean;
  expectReducedMotion?: boolean;
}

export interface UnslopDomOptions {
  checkModals?: boolean;
  checkTabularNums?: boolean;
}

export async function collectDesignTokenFindings(
  page: Page,
  options: DesignTokenOptions = {},
): Promise<AssertionResult> {
  const checkLightDefault = options.checkLightDefault !== false;
  const checkPaletteElements = options.checkPaletteElements !== false;

  const evalResult = await page.evaluate(
    ({ checkLight, checkPalette }) => {
      const findings: string[] = [];

      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext('2d');

      const toRgba = (cssColor: string): [number, number, number, number] | null => {
        if (!ctx || !cssColor || cssColor === 'transparent') return null;
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = 'rgba(0, 0, 0, 0)';
        ctx.fillStyle = cssColor;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3]];
      };

      const maxDiff = (
        actual: [number, number, number, number] | null,
        expected: [number, number, number],
      ): number => {
        if (!actual || actual[3] === 0) return 999;
        return Math.max(
          Math.abs(actual[0] - expected[0]),
          Math.abs(actual[1] - expected[1]),
          Math.abs(actual[2] - expected[2]),
        );
      };

      const root = document.documentElement;
      const rootStyles = getComputedStyle(root);
      const bodyStyles = getComputedStyle(document.body);
      const isDark = root.classList.contains('dark');

      // 1. Meta theme-color
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      const themeColorContent = themeMeta?.getAttribute('content') ?? '';
      if (!themeMeta) {
        findings.push('Missing <meta name="theme-color"> tag');
      } else if (!isDark && themeColorContent.toUpperCase() !== '#F8FAFC') {
        findings.push(
          `Expected light <meta name="theme-color"> "#F8FAFC", got "${themeColorContent}"`,
        );
      }

      // 2. Inter font & base size
      const fontFamily = bodyStyles.fontFamily.toLowerCase();
      if (!fontFamily.includes('inter')) {
        findings.push(`Expected Inter font family on body, got "${bodyStyles.fontFamily}"`);
      }
      const fontSizePx = parseFloat(bodyStyles.fontSize || '0');
      if (fontSizePx < 12) {
        findings.push(`Expected body fontSize >= 12px, got ${fontSizePx}px`);
      }

      // 3. Strict Light Mode default check
      if (checkLight) {
        if (isDark) {
          findings.push('Expected Light Mode default on initial load, but <html> has .dark');
        }
        const scheme = rootStyles.colorScheme;
        if (scheme === 'dark') {
          findings.push(`Expected light color-scheme on <html>, got "${scheme}"`);
        }
        const bgRgba = toRgba(bodyStyles.backgroundColor);
        if (!bgRgba) {
          findings.push('Body backgroundColor resolved to transparent');
        } else {
          const lum = (0.2126 * bgRgba[0] + 0.7152 * bgRgba[1] + 0.0722 * bgRgba[2]) / 255;
          if (lum <= 0.85) {
            findings.push(
              `Expected light body background luminance > 0.85, got ${lum.toFixed(2)} (rgba=${bgRgba.join(',')})`,
            );
          }
          if (
            maxDiff(bgRgba, [248, 250, 252]) > 3 &&
            maxDiff(bgRgba, [255, 255, 255]) > 3
          ) {
            findings.push(
              `Body background ${bodyStyles.backgroundColor} (rgba=${bgRgba.join(',')}) does not match #F8FAFC or #FFFFFF within tolerance 3`,
            );
          }
        }
      }

      // 4. CSS Custom Properties check (Light Mode)
      if (!isDark) {
        const expectedVars: Array<{
          varName: string;
          label: string;
          rgb: [number, number, number];
        }> = [
          { varName: '--primary', label: 'Primary #7C3AED', rgb: [124, 58, 237] },
          { varName: '--accent', label: 'Primary Light #EDE9FE', rgb: [237, 233, 254] },
          { varName: '--success', label: 'Success #10B981', rgb: [16, 185, 129] },
          { varName: '--warning', label: 'Warning #F59E0B', rgb: [245, 158, 11] },
          { varName: '--destructive', label: 'Danger #EF4444', rgb: [239, 68, 68] },
          { varName: '--foreground', label: 'Text Primary #0F172A', rgb: [15, 23, 42] },
          { varName: '--muted-foreground', label: 'Text Secondary #64748B', rgb: [100, 116, 139] },
          { varName: '--background', label: 'Background #F8FAFC', rgb: [248, 250, 252] },
        ];

        for (const item of expectedVars) {
          const val = rootStyles.getPropertyValue(item.varName).trim();
          if (!val) {
            findings.push(`Missing CSS variable ${item.varName} (${item.label})`);
            continue;
          }
          const rgba = toRgba(val);
          const diff = maxDiff(rgba, item.rgb);
          if (diff > 3) {
            findings.push(
              `CSS variable ${item.varName}="${val}" (rgba=${rgba?.join(',') ?? 'null'}) differs from ${item.label} (maxDiff=${diff})`,
            );
          }
        }
      }

      // 5. Rendered DOM Palette check
      if (checkPalette && !isDark) {
        const fgRgba = toRgba(bodyStyles.color);
        if (maxDiff(fgRgba, [15, 23, 42]) > 3) {
          findings.push(
            `Body text color ${bodyStyles.color} (rgba=${fgRgba?.join(',') ?? 'null'}) does not match #0F172A`,
          );
        }

        const accentEls = Array.from(
          document.querySelectorAll(
            'button, a, [data-slot="badge"], [role="button"], [role="tab"], span.rounded-full',
          ),
        )
          .map((el) => ({
            el,
            bg: toRgba(getComputedStyle(el).backgroundColor),
          }))
          .filter((item) => item.bg && item.bg[3] > 200);

        const offSpecPurples = accentEls.filter((item) => {
          if (!item.bg) return false;
          const [r, g, b] = item.bg;
          const isPurple = b > r && r > g && b > g + 20;
          if (!isPurple) return false;
          return (
            maxDiff(item.bg, [124, 58, 237]) > 3 &&
            maxDiff(item.bg, [237, 233, 254]) > 3
          );
        });
        if (offSpecPurples.length > 0) {
          findings.push(
            `Found ${offSpecPurples.length} rendered purple/accent button/link/chip(s) that do not match Specification Board #7C3AED / #EDE9FE within tolerance 3`,
          );
        }
      }

      return {
        findings,
        details: {
          isDark,
          colorScheme: rootStyles.colorScheme,
          themeColorContent,
          fontFamily: bodyStyles.fontFamily,
          fontSize: bodyStyles.fontSize,
          bodyBackground: bodyStyles.backgroundColor,
        },
      };
    },
    { checkLight: checkLightDefault, checkPalette: checkPaletteElements },
  );

  return {
    ok: evalResult.findings.length === 0,
    findings: evalResult.findings,
    details: evalResult.details,
  };
}

export async function assertDesignTokens(
  page: Page,
  options: DesignTokenOptions = {},
): Promise<void> {
  const result = await collectDesignTokenFindings(page, options);
  if (!result.ok) {
    throw new Error(
      `Design token assertion failed:\n- ${result.findings.join('\n- ')}`,
    );
  }
}

export async function assertThemeToggle(
  page: Page,
  options: { restoreLight?: boolean } = {},
): Promise<void> {
  const toggleBtn = page.locator('button[aria-label="Ganti Tema"]').first();
  await toggleBtn.waitFor({ state: 'visible', timeout: 5000 });
  await toggleBtn.click();

  const afterToggle = await page.evaluate(() => ({
    hasDarkClass: document.documentElement.classList.contains('dark'),
    colorScheme: getComputedStyle(document.documentElement).colorScheme,
    themeColor:
      document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute('content') ?? '',
  }));

  if (!afterToggle.hasDarkClass) {
    throw new Error('Clicking theme toggle did not add .dark class on <html>');
  }
  if (afterToggle.colorScheme !== 'dark') {
    throw new Error(
      `Expected color-scheme "dark" after toggle, got "${afterToggle.colorScheme}"`,
    );
  }

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('button[aria-label="Ganti Tema"]').first().waitFor({
    state: 'visible',
    timeout: 5000,
  });

  const persisted = await page.evaluate(() =>
    document.documentElement.classList.contains('dark'),
  );
  if (!persisted) {
    throw new Error('Dark theme selection did not persist across page reload');
  }

  if (options.restoreLight !== false) {
    await page.locator('button[aria-label="Ganti Tema"]').first().click();
    const backToLight = await page.evaluate(
      () => !document.documentElement.classList.contains('dark'),
    );
    if (!backToLight) {
      throw new Error('Clicking theme toggle again did not restore light mode');
    }
  }
}

export async function collectMotionTokenFindings(
  page: Page,
  options: MotionTokenOptions = {},
): Promise<AssertionResult> {
  const evalResult = await page.evaluate(
    ({ requireRing, reduced }) => {
      const findings: string[] = [];

      const parseDurationMs = (raw: string): number => {
        const s = raw.trim().toLowerCase();
        if (!s || s === '0s' || s === '0ms') return 0;
        if (s.endsWith('ms')) return parseFloat(s.slice(0, -2)) || 0;
        if (s.endsWith('s')) return (parseFloat(s.slice(0, -1)) || 0) * 1000;
        return 0;
      };

      const isEaseUi = (fn: string): boolean => {
        const norm = fn.replace(/\s+/g, '');
        const match = /^cubic-bezier\(([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+)\)$/.exec(
          norm,
        );
        if (!match) return false;
        const [p1, p2, p3, p4] = [
          Number(match[1]),
          Number(match[2]),
          Number(match[3]),
          Number(match[4]),
        ];
        return (
          Math.abs(p1 - 0.22) <= 0.02 &&
          Math.abs(p2 - 1) <= 0.02 &&
          Math.abs(p3 - 0.36) <= 0.02 &&
          Math.abs(p4 - 1) <= 0.02
        );
      };

      const forbiddenProps = new Set([
        'all',
        'width',
        'height',
        'top',
        'left',
        'right',
        'bottom',
        'margin',
        'margin-top',
        'margin-right',
        'margin-bottom',
        'margin-left',
        'padding',
        'padding-top',
        'padding-right',
        'padding-bottom',
        'padding-left',
      ]);

      const interactiveEls = Array.from(
        document.querySelectorAll(
          'button, a[href], [role="tab"], [role="menuitem"], [role="dialog"], [role="switch"]',
        ),
      );

      let checkedTransitions = 0;
      const issueCounts = new Map<string, number>();
      const recordIssue = (msg: string) => {
        issueCounts.set(msg, (issueCounts.get(msg) ?? 0) + 1);
      };

      for (const el of interactiveEls) {
        const cs = getComputedStyle(el);
        const props = cs.transitionProperty.split(',').map((p) => p.trim());
        const durs = cs.transitionDuration.split(',').map(parseDurationMs);
        const fns = cs.transitionTimingFunction
          .split(/,(?![^()]*\))/)
          .map((f) => f.trim());
        const tag = el.tagName.toLowerCase();

        for (let i = 0; i < props.length; i += 1) {
          const prop = props[i];
          const dur = durs[i % durs.length] ?? 0;
          const fn = fns[i % fns.length] ?? '';

          // CSS initial transition-property is 'all' with 0s duration; only flag active transitions
          if (dur === 0 && prop === 'all') continue;

          if (prop === 'all' && dur > 0) {
            recordIssue(
              `Element <${tag}> has forbidden active transition-property: all (${dur}ms)`,
            );
            continue;
          }
          if (dur > 0 && forbiddenProps.has(prop)) {
            recordIssue(
              `Element <${tag}> transitions forbidden layout property "${prop}"`,
            );
          }

          if (reduced) {
            if (prop !== 'none' && dur > 10) {
              recordIssue(
                `prefers-reduced-motion active, but <${tag}> has transitionDuration ${dur}ms on "${prop}"`,
              );
            }
          } else if (prop !== 'none' && dur > 0) {
            checkedTransitions += 1;
            const isDialog = el.getAttribute('role') === 'dialog';
            const maxMs = isDialog ? 500 : 350;
            if (dur < 80 || dur > maxMs) {
              recordIssue(
                `Element <${tag}> transitionDuration ${dur}ms outside expected [80, ${maxMs}]ms`,
              );
            }
            if (!isEaseUi(fn)) {
              recordIssue(
                `Element <${tag}> uses timing "${fn}" instead of cubic-bezier(0.22, 1, 0.36, 1)`,
              );
            }
          }
        }

        if (reduced) {
          const animDur = parseDurationMs(cs.animationDuration);
          if (cs.animationName !== 'none' && animDur > 10) {
            recordIssue(
              `prefers-reduced-motion active, but <${tag}> runs animation "${cs.animationName}" (${animDur}ms)`,
            );
          }
        }
      }

      for (const [msg, count] of issueCounts.entries()) {
        findings.push(count > 1 ? `${msg} (x${count})` : msg);
      }

      if (reduced) {
        const stuckInvisible = Array.from(document.querySelectorAll('main *')).filter(
          (el) => {
            const cs = getComputedStyle(el);
            return (
              cs.display !== 'none' &&
              cs.visibility !== 'hidden' &&
              parseFloat(cs.opacity || '1') === 0 &&
              el.getBoundingClientRect().height > 10
            );
          },
        );
        if (stuckInvisible.length > 0) {
          findings.push(
            `Found ${stuckInvisible.length} visible element(s) stuck at opacity: 0 under prefers-reduced-motion`,
          );
        }
      }

      // ProgressRing SVG stroke-dashoffset check
      const ringCircles = Array.from(
        document.querySelectorAll('svg circle[stroke-dashoffset]'),
      );
      if (requireRing && ringCircles.length === 0) {
        findings.push('Expected ProgressRing SVG circle[stroke-dashoffset] on page, found 0');
      }
      for (const circle of ringCircles) {
        const cs = getComputedStyle(circle);
        const props = cs.transitionProperty.split(',').map((p) => p.trim());
        const dur = parseDurationMs(cs.transitionDuration.split(',')[0] ?? '0s');
        const fn = cs.transitionTimingFunction.split(/,(?![^()]*\))/)[0] ?? '';

        if (props.includes('all')) {
          findings.push('ProgressRing SVG circle uses forbidden transition-all');
        } else if (!reduced && !props.includes('stroke-dashoffset')) {
          findings.push(
            `ProgressRing SVG circle transitionProperty "${cs.transitionProperty}" missing stroke-dashoffset`,
          );
        }
        if (!reduced && dur > 0 && !isEaseUi(fn)) {
          findings.push(
            `ProgressRing SVG circle timing "${fn}" does not match cubic-bezier(0.22, 1, 0.36, 1)`,
          );
        }
      }

      return {
        findings,
        details: {
          interactiveChecked: interactiveEls.length,
          transitionedCount: checkedTransitions,
          progressRingCircles: ringCircles.length,
        },
      };
    },
    {
      requireRing: Boolean(options.requireProgressRingTransition),
      reduced: Boolean(options.expectReducedMotion),
    },
  );

  return {
    ok: evalResult.findings.length === 0,
    findings: evalResult.findings,
    details: evalResult.details,
  };
}

export async function assertMotionTokens(
  page: Page,
  options: MotionTokenOptions = {},
): Promise<void> {
  const result = await collectMotionTokenFindings(page, options);
  if (!result.ok) {
    throw new Error(
      `Motion token assertion failed:\n- ${result.findings.join('\n- ')}`,
    );
  }
}

export async function collectUnslopDomFindings(
  page: Page,
  options: UnslopDomOptions = {},
): Promise<AssertionResult> {
  const checkModals = options.checkModals !== false;
  const checkTabularNums = options.checkTabularNums !== false;

  const evalResult = await page.evaluate(
    ({ checkDialogs, checkTabular }) => {
      const findings: string[] = [];
      const root = document.documentElement;

      // 1. Zero horizontal overflow
      if (root.scrollWidth > root.clientWidth) {
        findings.push(
          `Horizontal overflow detected: scrollWidth (${root.scrollWidth}) > clientWidth (${root.clientWidth})`,
        );
      }

      // 2. Zero animate-pulse / animate-ping & no animated skeleton cards
      const pulseOrPing = document.querySelectorAll('.animate-pulse, .animate-ping');
      if (pulseOrPing.length > 0) {
        findings.push(
          `Found ${pulseOrPing.length} element(s) using .animate-pulse or .animate-ping`,
        );
      }
      const skeletons = document.querySelectorAll('[aria-busy="true"], [data-skeleton]');
      for (const skel of skeletons) {
        const animName = getComputedStyle(skel).animationName;
        if (animName && animName !== 'none') {
          findings.push(
            `Skeleton element has active animation "${animName}" instead of static block`,
          );
        }
      }

      // 3. Zero transition-all (active non-zero transitions or .transition-all class)
      const transitionAllClass = document.querySelectorAll('.transition-all');
      if (transitionAllClass.length > 0) {
        findings.push(
          `Found ${transitionAllClass.length} element(s) with .transition-all class`,
        );
      }
      const allEls = Array.from(document.querySelectorAll('*'));
      let computedAllCount = 0;
      for (const el of allEls) {
        const cs = getComputedStyle(el);
        const hasNonZeroDur = cs.transitionDuration
          .split(',')
          .some((d) => parseFloat(d) > 0);
        if (
          hasNonZeroDur &&
          cs.transitionProperty.split(',').some((p) => p.trim() === 'all')
        ) {
          computedAllCount += 1;
        }
      }
      if (computedAllCount > 0) {
        findings.push(
          `Found ${computedAllCount} element(s) with active computed transition-property: all`,
        );
      }

      // 4. Explicit width & height on every <img>
      const imgs = Array.from(document.querySelectorAll('img'));
      for (const img of imgs) {
        const w = Number(img.getAttribute('width'));
        const h = Number(img.getAttribute('height'));
        if (!(w > 0 && h > 0)) {
          findings.push(
            `<img> missing explicit positive width/height attributes (src="${img.getAttribute('src')?.slice(0, 60) ?? ''}")`,
          );
        }
      }

      // 5. Semantic interactive elements (no <article onClick>, <div onClick>, <div role="button">, <div tabindex="0"> cards)
      const nonSemantic = document.querySelectorAll(
        'article[onclick], div[onclick], article[role="button"], article[tabindex], div[role="button"]:not([data-radix-collection-item]):not([aria-haspopup])',
      );
      if (nonSemantic.length > 0) {
        findings.push(
          `Found ${nonSemantic.length} non-semantic interactive <div/article> element(s)`,
        );
      }

      // 6. No "Mode Pratinjau" banner
      if ((document.body.innerText || '').includes('Mode Pratinjau')) {
        findings.push('Found forbidden "Mode Pratinjau" banner text in DOM');
      }

      // 7. No ASCII "..." in visible UI copy or UI attributes
      const skipTags = new Set([
        'CODE',
        'PRE',
        'KBD',
        'SAMP',
        'SCRIPT',
        'STYLE',
        'NOSCRIPT',
      ]);
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      const asciiHits: string[] = [];
      let current = walker.nextNode();
      while (current) {
        const val = current.nodeValue ?? '';
        if (val.includes('...')) {
          let p: Node | null = current.parentNode;
          let inCode = false;
          while (p && p instanceof Element) {
            if (skipTags.has(p.tagName)) {
              inCode = true;
              break;
            }
            p = p.parentNode;
          }
          if (!inCode && val.trim().length > 0) {
            asciiHits.push(val.trim().slice(0, 50));
          }
        }
        current = walker.nextNode();
      }
      const attrEls = Array.from(
        document.querySelectorAll(
          'input[placeholder], textarea[placeholder], [aria-label], [title]',
        ),
      );
      for (const el of attrEls) {
        for (const attr of ['placeholder', 'aria-label', 'title']) {
          const v = el.getAttribute(attr);
          if (v && v.includes('...')) {
            asciiHits.push(`${attr}="${v.slice(0, 50)}"`);
          }
        }
      }
      if (asciiHits.length > 0) {
        findings.push(
          `Found ${asciiHits.length} ASCII "..." occurrence(s) instead of "…": ${asciiHits.slice(0, 3).join('; ')}`,
        );
      }

      // 8. overscroll-behavior: contain on open modals / drawers
      if (checkDialogs) {
        const dialogs = Array.from(
          document.querySelectorAll('[role="dialog"], [aria-modal="true"]'),
        );
        for (const dlg of dialogs) {
          const cs = getComputedStyle(dlg);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const selfContain =
            cs.overscrollBehavior === 'contain' ||
            cs.overscrollBehaviorY === 'contain';
          const childContain = Array.from(dlg.querySelectorAll('*')).some((c) => {
            const ccs = getComputedStyle(c);
            return (
              ccs.overscrollBehavior === 'contain' ||
              ccs.overscrollBehaviorY === 'contain'
            );
          });
          if (!selfContain && !childContain) {
            findings.push(
              'Open dialog/drawer is missing overscroll-behavior: contain',
            );
          }
        }
      }

      // 9. tabular-nums on numeric metrics / timers / balances
      if (checkTabular) {
        const numericEls = Array.from(
          document.querySelectorAll(
            '[data-testid="countdown"], .tabular-nums, [data-tabular="true"]',
          ),
        );
        for (const el of numericEls) {
          const fvn = getComputedStyle(el).fontVariantNumeric;
          if (!fvn.includes('tabular-nums')) {
            findings.push(
              `Numeric element "${(el.textContent ?? '').trim().slice(0, 30)}" missing font-variant-numeric: tabular-nums (got "${fvn}")`,
            );
          }
        }
      }

      return {
        findings,
        details: {
          scrollWidth: root.scrollWidth,
          clientWidth: root.clientWidth,
          imgCount: imgs.length,
        },
      };
    },
    { checkDialogs: checkModals, checkTabular: checkTabularNums },
  );

  return {
    ok: evalResult.findings.length === 0,
    findings: evalResult.findings,
    details: evalResult.details,
  };
}

export async function assertUnslopDom(
  page: Page,
  options: UnslopDomOptions = {},
): Promise<void> {
  const result = await collectUnslopDomFindings(page, options);
  if (!result.ok) {
    throw new Error(
      `Unslop DOM assertion failed:\n- ${result.findings.join('\n- ')}`,
    );
  }
}
