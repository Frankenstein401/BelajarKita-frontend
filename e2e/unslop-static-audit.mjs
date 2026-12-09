#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const isJson = args.includes('--json');
const isStrict = args.includes('--strict');

/**
 * @typedef {{
 *   rule: string;
 *   severity: 'error' | 'warning';
 *   file: string;
 *   line: number;
 *   col: number;
 *   snippet: string;
 *   message: string;
 * }} AuditViolation
 */

/** @type {AuditViolation[]} */
const violations = [];

function relPath(absPath) {
  return path.relative(PROJECT_ROOT, absPath).replace(/\\/g, '/');
}

function addViolation(rule, severity, absPath, line, col, snippet, message) {
  violations.push({
    rule,
    severity,
    file: relPath(absPath),
    line,
    col,
    snippet: String(snippet ?? '').trim().slice(0, 140),
    message,
  });
}

function walkFiles(dir, exts) {
  /** @type {string[]} */
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out.sort();
}

// 1. Check components.json (R1)
const componentsJsonPath = path.join(PROJECT_ROOT, 'components.json');
if (!fs.existsSync(componentsJsonPath)) {
  addViolation(
    'R1_RADIX_LUMA',
    'error',
    componentsJsonPath,
    1,
    1,
    'missing file',
    'Missing components.json for shadcn/ui radix-luma',
  );
} else {
  try {
    const cfg = JSON.parse(fs.readFileSync(componentsJsonPath, 'utf8'));
    if (cfg.style !== 'radix-luma') {
      addViolation(
        'R1_RADIX_LUMA',
        'error',
        componentsJsonPath,
        1,
        1,
        `style: "${cfg.style ?? ''}"`,
        'components.json style must be "radix-luma"',
      );
    }
    if (cfg.iconLibrary !== 'lucide') {
      addViolation(
        'R1_RADIX_LUMA',
        'error',
        componentsJsonPath,
        1,
        1,
        `iconLibrary: "${cfg.iconLibrary ?? ''}"`,
        'components.json iconLibrary must be "lucide"',
      );
    }
    if (cfg.tailwind?.cssVariables !== true) {
      addViolation(
        'R1_RADIX_LUMA',
        'error',
        componentsJsonPath,
        1,
        1,
        `cssVariables: ${String(cfg.tailwind?.cssVariables)}`,
        'components.json tailwind.cssVariables must be true',
      );
    }
  } catch (err) {
    addViolation(
      'R1_RADIX_LUMA',
      'error',
      componentsJsonPath,
      1,
      1,
      String(err),
      'Invalid JSON in components.json',
    );
  }
}

// 2. Check index.html (R1)
const indexHtmlPath = path.join(PROJECT_ROOT, 'index.html');
if (!fs.existsSync(indexHtmlPath)) {
  addViolation(
    'R1_INDEX_HTML',
    'error',
    indexHtmlPath,
    1,
    1,
    'missing file',
    'Missing index.html',
  );
} else {
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  if (!/name=["']theme-color["'][^>]*content=["']#F8FAFC["']/i.test(html)) {
    addViolation(
      'R1_INDEX_HTML',
      'error',
      indexHtmlPath,
      1,
      1,
      'theme-color',
      'index.html missing <meta name="theme-color" content="#F8FAFC" />',
    );
  }
  if (!/fonts\.googleapis\.com.*Inter|family=Inter/i.test(html)) {
    addViolation(
      'R1_INDEX_HTML',
      'error',
      indexHtmlPath,
      1,
      1,
      'Inter font',
      'index.html missing Inter Google Font link',
    );
  }
}

// 3. Check src/index.css (R1 + R2)
const indexCssPath = path.join(PROJECT_ROOT, 'src/index.css');
if (!fs.existsSync(indexCssPath)) {
  addViolation(
    'R1_PALETTE_CSS',
    'error',
    indexCssPath,
    1,
    1,
    'missing file',
    'Missing src/index.css',
  );
} else {
  const css = fs.readFileSync(indexCssPath, 'utf8');
  const requiredHexes = [
    '#7C3AED',
    '#EDE9FE',
    '#10B981',
    '#F59E0B',
    '#EF4444',
    '#0F172A',
    '#64748B',
    '#F8FAFC',
  ];
  for (const hex of requiredHexes) {
    if (!css.toUpperCase().includes(hex)) {
      addViolation(
        'R1_PALETTE_CSS',
        'error',
        indexCssPath,
        1,
        1,
        hex,
        `src/index.css missing Specification Board token ${hex}`,
      );
    }
  }
  if (!css.includes('cubic-bezier(0.22, 1, 0.36, 1)')) {
    addViolation(
      'R1_PALETTE_CSS',
      'error',
      indexCssPath,
      1,
      1,
      'cubic-bezier(0.22, 1, 0.36, 1)',
      'src/index.css missing --ease-ui cubic-bezier(0.22, 1, 0.36, 1)',
    );
  }
  if (!/@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)/i.test(css)) {
    addViolation(
      'R2_REDUCED_MOTION_CSS',
      'error',
      indexCssPath,
      1,
      1,
      'prefers-reduced-motion',
      'src/index.css missing @media (prefers-reduced-motion: reduce) rule',
    );
  }
  const cssLines = css.split(/\r?\n/);
  cssLines.forEach((lineText, idx) => {
    if (/\btransition(?:-property)?\s*:\s*all\b/i.test(lineText)) {
      addViolation(
        'R2_NO_CSS_TRANSITION_ALL',
        'error',
        indexCssPath,
        idx + 1,
        1,
        lineText,
        'Avoid transition: all in src/index.css',
      );
    }
  });
}

// 4. AST Scan across src/**/*.{ts,tsx}
const UI_STRING_ATTRS = new Set([
  'placeholder',
  'title',
  'aria-label',
  'label',
  'description',
  'alt',
  'emptyText',
  'loadingText',
]);

const CODE_ANCESTOR_TAGS = new Set(['code', 'pre', 'kbd', 'samp']);

const srcFiles = walkFiles(path.join(PROJECT_ROOT, 'src'), ['.ts', '.tsx']);

for (const filePath of srcFiles) {
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const scriptKind = filePath.endsWith('.tsx')
    ? ts.ScriptKind.TSX
    : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    scriptKind,
  );

  const posInfo = (node) => {
    const lc = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    return { line: lc.line + 1, col: lc.character + 1 };
  };

  const getTagName = (jsxNode) => {
    if (ts.isJsxOpeningElement(jsxNode) || ts.isJsxSelfClosingElement(jsxNode)) {
      return jsxNode.tagName.getText(sf);
    }
    return '';
  };

  const checkStringContent = (node, text, options = {}) => {
    if (!text) return;
    const { line, col } = posInfo(node);

    if (/\banimate-pulse\b|\banimate-ping\b/.test(text)) {
      addViolation(
        'R2_NO_ANIMATE_PULSE_PING',
        'error',
        filePath,
        line,
        col,
        text,
        'Remove animate-pulse / animate-ping on non-live elements',
      );
    }
    if (/\btransition-all\b/.test(text)) {
      addViolation(
        'R2_NO_TRANSITION_ALL',
        'error',
        filePath,
        line,
        col,
        text,
        'Replace transition-all with explicit transition properties',
      );
    }
    if (text.includes('Mode Pratinjau')) {
      addViolation(
        'R2_NO_MODE_PRATINJAU',
        'error',
        filePath,
        line,
        col,
        text,
        'Remove forbidden "Mode Pratinjau" banner text',
      );
    }
    if (options.checkEllipsis && text.includes('...')) {
      addViolation(
        'R2_NO_ASCII_ELLIPSIS',
        'error',
        filePath,
        line,
        col,
        text,
        'Use typographic ellipsis "…" instead of ASCII "..." in UI copy',
      );
    }
  };

  const isBackdropScrimOnClick = (attr) => {
    if (!attr.initializer || !ts.isJsxExpression(attr.initializer) || !attr.initializer.expression) {
      return false;
    }
    const exprText = attr.initializer.expression.getText(sf).trim();
    if (/^\(?e\)?\s*=>\s*e\.stopPropagation\(\)$/.test(exprText)) return true;
    if (/^\(\)\s*=>\s*(onClose|closeChatDrawer|setMobileMenuOpen)\((false)?\)$/.test(exprText)) {
      return true;
    }
    return false;
  };

  const visit = (node, inCodeTag, inUiStringContext) => {
    if (ts.isImportDeclaration(node)) {
      // Check Sparkles import specifically
      const named = node.importClause?.namedBindings;
      if (named && ts.isNamedImports(named)) {
        for (const spec of named.elements) {
          if (spec.name.text === 'Sparkles') {
            const { line, col } = posInfo(spec);
            addViolation(
              'R2_NO_SPARKLES',
              'error',
              filePath,
              line,
              col,
              spec.getText(sf),
              'Remove Sparkles icon import (AI slop)',
            );
          }
        }
      }
      return;
    }

    if (ts.isTypeNode(node)) {
      return;
    }

    if (ts.isJsxElement(node)) {
      const tag = getTagName(node.openingElement);
      const nextInCode = inCodeTag || CODE_ANCESTOR_TAGS.has(tag);
      visit(node.openingElement, nextInCode, false);
      for (const child of node.children) {
        visit(child, nextInCode, true);
      }
      return;
    }

    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = getTagName(node);
      if (tag === 'Sparkles') {
        const { line, col } = posInfo(node);
        addViolation(
          'R2_NO_SPARKLES',
          'error',
          filePath,
          line,
          col,
          `<${tag} />`,
          'Remove <Sparkles /> decorative icon',
        );
      }

      if (tag === 'img') {
        const attrs = node.attributes.properties;
        const hasWidth = attrs.some(
          (p) => ts.isJsxAttribute(p) && p.name.getText(sf) === 'width',
        );
        const hasHeight = attrs.some(
          (p) => ts.isJsxAttribute(p) && p.name.getText(sf) === 'height',
        );
        if (!hasWidth || !hasHeight) {
          const { line, col } = posInfo(node);
          addViolation(
            'R2_IMG_DIMENSIONS',
            'error',
            filePath,
            line,
            col,
            node.getText(sf).slice(0, 120),
            '<img> must declare explicit width and height attributes',
          );
        }
      }

      if (tag === 'div' || tag === 'article') {
        const onClickAttr = node.attributes.properties.find(
          (p) => ts.isJsxAttribute(p) && p.name.getText(sf) === 'onClick',
        );
        if (onClickAttr && ts.isJsxAttribute(onClickAttr)) {
          if (tag === 'article' || !isBackdropScrimOnClick(onClickAttr)) {
            const { line, col } = posInfo(onClickAttr);
            addViolation(
              'R2_SEMANTIC_INTERACTIVE',
              'error',
              filePath,
              line,
              col,
              `<${tag} onClick=...>`,
              `Replace clickable <${tag} onClick> with semantic <Link> or <button>`,
            );
          }
        }
      }

      for (const attr of node.attributes.properties) {
        if (ts.isJsxAttribute(attr)) {
          const attrName = attr.name.getText(sf);
          const checkAttrEllipsis = !inCodeTag && UI_STRING_ATTRS.has(attrName);
          if (attr.initializer) {
            visit(attr.initializer, inCodeTag, checkAttrEllipsis);
          }
        } else {
          visit(attr, inCodeTag, false);
        }
      }
      return;
    }

    if (ts.isJsxText(node)) {
      const text = node.getText(sf);
      if (text.trim()) {
        checkStringContent(node, text, { checkEllipsis: !inCodeTag });
      }
      return;
    }

    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(sf);
      const isUiToastOrError =
        callee.startsWith('toast.') ||
        callee === 'setError' ||
        callee === 'showToast';
      visit(node.expression, inCodeTag, false);
      for (const arg of node.arguments) {
        visit(arg, inCodeTag, isUiToastOrError);
      }
      return;
    }

    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node)
    ) {
      checkStringContent(node, node.text, {
        checkEllipsis: !inCodeTag && inUiStringContext,
      });
      return;
    }

    if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      checkStringContent(node, node.text, {
        checkEllipsis: !inCodeTag && inUiStringContext,
      });
      return;
    }

    ts.forEachChild(node, (child) =>
      visit(child, inCodeTag, inUiStringContext),
    );
  };

  visit(sf, false, false);
}

// 5. Project-wide behavioral checks
const examHookPath = path.join(PROJECT_ROOT, 'src/hooks/useCbtExam.ts');
const examPagePath = path.join(PROJECT_ROOT, 'src/pages/ExamRunnerPage.tsx');
const examHookText = fs.existsSync(examHookPath)
  ? fs.readFileSync(examHookPath, 'utf8')
  : '';
const examPageText = fs.existsSync(examPagePath)
  ? fs.readFileSync(examPagePath, 'utf8')
  : '';
if (
  !examHookText.includes('beforeunload') &&
  !examPageText.includes('beforeunload')
) {
  addViolation(
    'R2_BEFOREUNLOAD_CBT',
    'error',
    examPagePath,
    1,
    1,
    'beforeunload',
    'Active CBT exam must register a beforeunload warning listener while ONGOING',
  );
}

const overscrollTargets = [
  path.join(PROJECT_ROOT, 'src/components/ChatDrawer.tsx'),
  path.join(PROJECT_ROOT, 'src/components/AppShell.tsx'),
];
for (const p of overscrollTargets) {
  if (fs.existsSync(p)) {
    const content = fs.readFileSync(p, 'utf8');
    if (
      !content.includes('overscroll-contain') &&
      !content.includes('overscroll-behavior')
    ) {
      addViolation(
        'R2_OVERSCROLL_CONTAIN',
        'error',
        p,
        1,
        1,
        'overscroll-contain',
        `${relPath(p)} modal/drawer/scroll container missing overscroll-contain`,
      );
    }
  }
}

const workspaceTabsPath = path.join(
  PROJECT_ROOT,
  'src/components/WorkspaceTabs.tsx',
);
if (fs.existsSync(workspaceTabsPath)) {
  const tabsText = fs.readFileSync(workspaceTabsPath, 'utf8');
  if (/\btab\.count\b/.test(tabsText)) {
    addViolation(
      'R2_NO_TAB_COUNTER_PILLS',
      'error',
      workspaceTabsPath,
      1,
      1,
      'tab.count',
      'Remove counter pills from WorkspaceTabs',
    );
  }
}

const byRule = {};
for (const v of violations) {
  byRule[v.rule] = (byRule[v.rule] ?? 0) + 1;
}

const report = {
  ok: violations.length === 0,
  strict: isStrict,
  summary: {
    total: violations.length,
    byRule,
  },
  violations,
};

if (isJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(
    `[unslop-static-audit] scanned ${srcFiles.length} TS/TSX files -> ${violations.length} finding(s) (strict=${isStrict})`,
  );
  if (violations.length > 0) {
    for (const [rule, count] of Object.entries(byRule)) {
      console.log(`  - ${rule}: ${count}`);
    }
    console.log('');
    for (const v of violations) {
      console.log(
        `  [${v.severity.toUpperCase()}] ${v.rule} ${v.file}:${v.line}:${v.col} — ${v.message} (${v.snippet})`,
      );
    }
  }
}

if (isStrict && violations.length > 0) {
  process.exit(1);
}
process.exit(0);
