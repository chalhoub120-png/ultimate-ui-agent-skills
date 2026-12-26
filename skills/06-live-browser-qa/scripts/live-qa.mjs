#!/usr/bin/env node
/**
 * Ultimate UI Engineering Hub — Live Browser QA (Playwright)
 *
 * Opens a URL at desktop and mobile viewports, captures full-page screenshots,
 * and reports console errors, page errors, failed requests, HTTP errors,
 * horizontal overflow, clipped text, broken images, small touch targets, and
 * overlapping interactive controls.
 *
 * Usage:
 *   node live-qa.mjs <url> [--out .ui-qa] [--desktop 1440x900] [--mobile 390x844]
 *                         [--timeout 30000] [--settle 800] [--no-screenshots]
 *
 * Exit codes: 0 = all gates passed, 1 = one or more gates failed, 2 = runner error.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const SCRIPT_DIR = path.dirname(__filename);

function usage() {
  console.log(`Live Browser QA (Playwright)

Usage:
  node live-qa.mjs <url> [options]

Options:
  --out <dir>          Output directory for report.json and screenshots (default: .ui-qa)
  --desktop <WxH>      Desktop viewport (default: 1440x900)
  --mobile <WxH>       Mobile viewport (default: 390x844)
  --timeout <ms>       Navigation timeout in ms (default: 30000)
  --settle <ms>        Extra wait after load for fonts/animations (default: 800)
  --no-screenshots     Skip full-page screenshots
  --json               Print machine-readable report summary to stdout
  --help               Show this help

Exit codes: 0 = pass, 1 = gate failure, 2 = runner error.
`);
}

function die(message, code = 2) {
  console.error(`[live-qa] ERROR: ${message}`);
  process.exit(code);
}

function parseViewport(raw, fallback) {
  const value = raw || fallback;
  const m = /^(\d{3,5})x(\d{3,5})$/.exec(String(value).trim());
  if (!m) die(`Invalid viewport "${value}". Expected WIDTHxHEIGHT, e.g. 1440x900.`);
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (width < 240 || height < 240 || width > 5120 || height > 5120) {
    die(`Viewport "${value}" is out of range (240..5120).`);
  }
  return { width, height };
}

function parseArgs(argv) {
  const opts = {
    url: null,
    out: '.ui-qa',
    desktop: '1440x900',
    mobile: '390x844',
    timeout: 30000,
    settle: 800,
    screenshots: true,
    json: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      usage();
      process.exit(0);
    } else if (arg === '--out') {
      opts.out = argv[++i];
    } else if (arg === '--desktop') {
      opts.desktop = argv[++i];
    } else if (arg === '--mobile') {
      opts.mobile = argv[++i];
    } else if (arg === '--timeout') {
      opts.timeout = Number(argv[++i]);
    } else if (arg === '--settle') {
      opts.settle = Number(argv[++i]);
    } else if (arg === '--no-screenshots') {
      opts.screenshots = false;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg.startsWith('--')) {
      die(`Unknown option: ${arg}`);
    } else if (!opts.url) {
      opts.url = arg;
    } else {
      die(`Unexpected positional argument: ${arg}`);
    }
  }
  if (!opts.url) die('Missing <url>. Run with --help for usage.');
  if (!Number.isFinite(opts.timeout) || opts.timeout < 1000) die('--timeout must be >= 1000 ms.');
  if (!Number.isFinite(opts.settle) || opts.settle < 0) die('--settle must be >= 0 ms.');
  if (!opts.out) die('--out requires a directory path.');
  try {
    const parsed = new URL(opts.url);
    if (!['http:', 'https:', 'file:'].includes(parsed.protocol)) {
      die(`Unsupported URL protocol: ${parsed.protocol}. Use http, https, or file.`);
    }
  } catch {
    die(`Invalid URL: ${opts.url}`);
  }
  return opts;
}

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    'playwright',
    'playwright-core',
    path.join(os.homedir(), '.local/share/ultimate-ui-hub/node_modules/playwright'),
    path.resolve(SCRIPT_DIR, '../../../node_modules/playwright'),
    path.join(os.homedir(), 'projects/ultimate-ui-agent-skills/node_modules/playwright'),
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      const mod = require(candidate);
      if (mod && (mod.chromium || mod.default?.chromium)) {
        return { playwright: mod.chromium ? mod : mod.default, resolvedFrom: candidate };
      }
    } catch {
      /* try next candidate */
    }
  }
  try {
    const globalRoot = execSync('npm root -g', { encoding: 'utf8', timeout: 5000 }).trim();
    for (const name of ['playwright', 'playwright-core']) {
      for (const candidate of [path.join(globalRoot, name), name]) {
        try {
          const mod = require(candidate);
          if (mod && (mod.chromium || mod.default?.chromium)) {
            return { playwright: mod.chromium ? mod : mod.default, resolvedFrom: candidate };
          }
        } catch {
          /* keep looking */
        }
      }
    }
  } catch {
    /* npm not available */
  }
  return null;
}

/** Runs inside the page. Must be self-contained. */
function collectPageFindings() {
  const INTERACTIVE =
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, ' +
    '[role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], ' +
    '[role="tab"], [role="menuitem"], [role="option"], [tabindex]:not([tabindex="-1"])';

  const cleanText = (value) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, 80);

  const isVisible = (el) => {
    if (!(el instanceof Element)) return false;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    if (Number(style.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  const describe = (el) => {
    let selector = el.tagName.toLowerCase();
    if (el.id) selector += `#${el.id}`;
    const classes = [...el.classList].slice(0, 2);
    if (classes.length) selector += `.${classes.join('.')}`;
    const label = el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('alt') || el.textContent;
    return {
      selector: selector.slice(0, 140),
      tag: el.tagName.toLowerCase(),
      text: cleanText(label),
      role: el.getAttribute('role') || undefined,
    };
  };

  const rectInfo = (rect) => ({
    x: Math.round(rect.x * 10) / 10,
    y: Math.round(rect.y * 10) / 10,
    width: Math.round(rect.width * 10) / 10,
    height: Math.round(rect.height * 10) / 10,
    right: Math.round(rect.right * 10) / 10,
    bottom: Math.round(rect.bottom * 10) / 10,
  });

  const hasClippingAncestor = (el) => {
    let node = el.parentElement;
    while (node && node !== document.documentElement) {
      const style = getComputedStyle(node);
      if (/(hidden|clip|auto|scroll)/.test(style.overflowX) || /(hidden|clip|auto|scroll)/.test(style.overflow)) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  };

  const docEl = document.documentElement;
  const body = document.body;
  // Use the layout viewport width (clientWidth), not window.innerWidth: in mobile
  // emulation innerWidth can grow to match overflowing content, hiding real overflow.
  const layoutWidth = docEl.clientWidth || window.innerWidth;
  const innerHeight = window.innerHeight;
  const docWidth = Math.max(docEl.scrollWidth, body ? body.scrollWidth : 0);
  const docHeight = Math.max(docEl.scrollHeight, body ? body.scrollHeight : 0);

  // 1) Horizontal overflow off the viewport.
  const overflowingElements = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!isVisible(el)) continue;
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue;
    const overflowRight = rect.right - layoutWidth;
    const overflowLeft = -rect.left;
    if (overflowRight <= 1 && overflowLeft <= 1) continue;
    if (hasClippingAncestor(el)) continue;
    overflowingElements.push({
      ...describe(el),
      rect: rectInfo(rect),
      overflowRight: Math.round(Math.max(0, overflowRight) * 10) / 10,
      overflowLeft: Math.round(Math.max(0, overflowLeft) * 10) / 10,
    });
  }
  overflowingElements.sort((a, b) => Math.max(b.overflowRight, b.overflowLeft) - Math.max(a.overflowRight, a.overflowLeft));
  const overflowTop = overflowingElements.slice(0, 15);

  // 2) Clipped text (content hidden by fixed dimensions).
  const clippedText = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!isVisible(el)) continue;
    if (!['p', 'span', 'a', 'button', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'label', 'div', 'td', 'th'].includes(el.tagName.toLowerCase())) continue;
    const ownText = [...el.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (ownText.length < 2) continue;
    const style = getComputedStyle(el);
    const clipsX = /(hidden|clip)/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 1;
    const clipsY = /(hidden|clip)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1;
    if (!clipsX && !clipsY) continue;
    clippedText.push({
      ...describe(el),
      axis: clipsX && clipsY ? 'both' : clipsX ? 'x' : 'y',
      clientWidth: el.clientWidth,
      scrollWidth: el.scrollWidth,
      clientHeight: el.clientHeight,
      scrollHeight: el.scrollHeight,
      hasEllipsis: style.textOverflow === 'ellipsis',
    });
  }
  const clippedTop = clippedText.slice(0, 15);

  // 3) Broken images.
  const brokenImages = [];
  for (const img of document.images) {
    if (!isVisible(img)) continue;
    if (img.complete && img.naturalWidth === 0) {
      brokenImages.push({ ...describe(img), src: (img.currentSrc || img.src || '').slice(0, 200) });
    }
  }

  // 4) Interactive controls: overlap + touch target size.
  const controls = [];
  for (const el of document.querySelectorAll(INTERACTIVE)) {
    if (!isVisible(el)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) continue;
    if (rect.right <= 0 || rect.bottom <= 0 || rect.left >= docWidth || rect.top >= docHeight) continue;
    controls.push({ el, rect, info: describe(el) });
  }

  const overlappingInteractive = [];
  const seenPairs = new Set();
  for (let i = 0; i < controls.length; i++) {
    for (let j = i + 1; j < controls.length; j++) {
      const a = controls[i];
      const b = controls[j];
      if (a.el === b.el) continue;
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const left = Math.max(a.rect.left, b.rect.left);
      const top = Math.max(a.rect.top, b.rect.top);
      const right = Math.min(a.rect.right, b.rect.right);
      const bottom = Math.min(a.rect.bottom, b.rect.bottom);
      if (right <= left || bottom <= top) continue;
      const intersection = (right - left) * (bottom - top);
      const smaller = Math.min(a.rect.width * a.rect.height, b.rect.width * b.rect.height);
      const ratio = smaller > 0 ? intersection / smaller : 0;
      if (ratio < 0.25) continue;
      if (!(a.rect.bottom > 0 && a.rect.top < docHeight)) continue;
      const key = `${i}:${j}`;
      if (seenPairs.has(key)) continue;
      seenPairs.add(key);
      overlappingInteractive.push({
        a: a.info,
        b: b.info,
        overlapRatio: Math.round(ratio * 100) / 100,
        aRect: rectInfo(a.rect),
        bRect: rectInfo(b.rect),
      });
    }
  }

  const smallTouchTargets = controls
    .filter((c) => c.rect.width < 24 || c.rect.height < 24)
    .map((c) => ({ ...c.info, rect: rectInfo(c.rect) }));

  // 5) Viewport meta.
  const viewportMetaEl = document.querySelector('meta[name="viewport"]');

  return {
    title: document.title,
    lang: docEl.getAttribute('lang') || body?.getAttribute('lang') || null,
    dir: docEl.getAttribute('dir') || body?.getAttribute('dir') || null,
    viewportMeta: viewportMetaEl ? viewportMetaEl.getAttribute('content') : null,
    page: {
      innerWidth: window.innerWidth,
      layoutWidth,
      innerHeight,
      docWidth,
      docHeight,
      horizontalOverflowPx: Math.max(0, docWidth - layoutWidth),
    },
    horizontalOverflow: docWidth > layoutWidth + 1,
    overflowingElements: overflowTop,
    overflowingCount: overflowingElements.length,
    clippedText: clippedTop,
    clippedTextCount: clippedText.length,
    brokenImages,
    overlappingInteractive: overlappingInteractive.slice(0, 25),
    overlappingCount: overlappingInteractive.length,
    smallTouchTargets: smallTouchTargets.slice(0, 25),
    smallTouchTargetCount: smallTouchTargets.length,
    interactiveCount: controls.length,
  };
}

async function runViewport(browser, url, viewport, opts, outDir) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: viewport.mobile ? 2 : 1,
    isMobile: viewport.mobile,
    hasTouch: viewport.mobile,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const failedRequests = [];
  const httpErrors = [];

  page.on('console', (msg) => {
    const type = msg.type();
    const entry = { text: msg.text().slice(0, 500), location: msg.location() };
    if (type === 'error') consoleErrors.push(entry);
    else if (type === 'warning') consoleWarnings.push(entry.text);
  });
  page.on('pageerror', (err) => {
    pageErrors.push({
      message: String(err?.message || err).slice(0, 500),
      stack: String(err?.stack || '').split('\n').slice(0, 4).join('\n').slice(0, 800),
    });
  });
  page.on('requestfailed', (req) => {
    failedRequests.push({
      url: req.url().slice(0, 300),
      resourceType: req.resourceType(),
      failure: req.failure()?.errorText || 'unknown',
    });
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      httpErrors.push({
        url: res.url().slice(0, 300),
        status: res.status(),
        resourceType: res.request().resourceType(),
      });
    }
  });

  let navigationStatus = null;
  let navigationError = null;
  try {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: opts.timeout });
    navigationStatus = response ? response.status() : null;
  } catch (err) {
    navigationError = String(err?.message || err).slice(0, 500);
  }

  let layout = null;
  let screenshotPath = null;

  if (!navigationError) {
    try {
      await page.waitForLoadState('networkidle', { timeout: Math.min(opts.timeout, 8000) });
    } catch {
      /* long-polling or streaming pages may never reach networkidle */
    }
    try {
      await page.evaluate(() => (document.fonts ? document.fonts.ready.then(() => true) : true));
    } catch {
      /* ignore */
    }
    await page.waitForTimeout(opts.settle).catch(() => {});
    try {
      layout = await page.evaluate(collectPageFindings);
    } catch (err) {
      layout = { evaluationError: String(err?.message || err).slice(0, 500) };
    }
    if (opts.screenshots) {
      const baseName = `${viewport.name}-${viewport.width}x${viewport.height}`;
      screenshotPath = path.join(outDir, `${baseName}.png`);
      try {
        await page.screenshot({ path: screenshotPath, fullPage: true, animations: 'disabled' });
      } catch (err) {
        screenshotPath = null;
        navigationError = `screenshot failed: ${String(err?.message || err).slice(0, 300)}`;
      }
    }
  }

  await context.close();

  const failures = [];
  if (navigationError) failures.push(`navigation: ${navigationError}`);
  if (navigationStatus !== null && navigationStatus >= 400) failures.push(`document HTTP ${navigationStatus}`);
  if (consoleErrors.length) failures.push(`${consoleErrors.length} console error(s)`);
  if (pageErrors.length) failures.push(`${pageErrors.length} uncaught page error(s)`);
  if (failedRequests.length) failures.push(`${failedRequests.length} failed request(s)`);
  if (httpErrors.length) failures.push(`${httpErrors.length} HTTP >= 400 response(s)`);
  if (layout?.evaluationError) failures.push(`in-page checks failed: ${layout.evaluationError}`);
  if (layout?.horizontalOverflow) failures.push(`horizontal overflow: ${layout.page.horizontalOverflowPx}px`);
  if (layout?.overflowingElements?.length) failures.push(`${layout.overflowingCount} element(s) past viewport edge`);
  if (layout?.overlappingInteractive?.length) failures.push(`${layout.overlappingCount} overlapping interactive pair(s)`);
  if (layout?.brokenImages?.length) failures.push(`${layout.brokenImages.length} broken image(s)`);

  const warnings = [];
  if (layout?.clippedText?.length) warnings.push(`${layout.clippedTextCount} clipped text block(s)`);
  if (layout?.smallTouchTargets?.length) warnings.push(`${layout.smallTouchTargetCount} touch target(s) under 24px`);
  if (layout && !layout.viewportMeta) warnings.push('missing <meta name="viewport">');
  if (consoleWarnings.length) warnings.push(`${consoleWarnings.length} console warning(s)`);

  return {
    viewport: { name: viewport.name, width: viewport.width, height: viewport.height, mobile: !!viewport.mobile },
    navigationStatus,
    navigationError,
    screenshot: screenshotPath,
    passed: failures.length === 0,
    failures,
    warnings,
    consoleErrors,
    consoleWarnings,
    pageErrors,
    failedRequests,
    httpErrors,
    layout,
  };
}

function printSummary(report) {
  console.log('');
  console.log('Ultimate UI Hub — Live Browser QA (Playwright)');
  console.log(`URL: ${report.url}`);
  console.log(`Time: ${report.startedAt}  Duration: ${report.durationMs} ms`);
  console.log(`Playwright: ${report.playwrightFrom}`);
  console.log(`Screenshots: ${report.screenshotDir}${report.screenshotsEnabled ? '' : ' (disabled)'}`);
  console.log('');
  for (const vp of report.viewports) {
    const badge = vp.passed ? 'PASS' : 'FAIL';
    console.log(`── ${vp.viewport.name.toUpperCase()} ${vp.viewport.width}x${vp.viewport.height} [${badge}] ──`);
    if (vp.screenshot) console.log(`   screenshot: ${vp.screenshot}`);
    if (vp.passed) {
      console.log('   gate: all checks passed');
    } else {
      for (const failure of vp.failures) console.log(`   FAIL: ${failure}`);
    }
    for (const warning of vp.warnings) console.log(`   WARN: ${warning}`);
    if (vp.navigationError) console.log(`   navigation error: ${vp.navigationError}`);
    if (vp.consoleErrors.length) {
      console.log('   console errors:');
      for (const item of vp.consoleErrors.slice(0, 10)) console.log(`     - ${item.text}`);
    }
    if (vp.pageErrors.length) {
      console.log('   page errors:');
      for (const item of vp.pageErrors.slice(0, 10)) console.log(`     - ${item.message}`);
    }
    if (vp.failedRequests.length) {
      console.log('   failed requests:');
      for (const item of vp.failedRequests.slice(0, 10)) console.log(`     - ${item.resourceType} ${item.url} (${item.failure})`);
    }
    if (vp.httpErrors.length) {
      console.log('   HTTP errors:');
      for (const item of vp.httpErrors.slice(0, 10)) console.log(`     - ${item.status} ${item.url}`);
    }
    if (vp.layout && !vp.layout.evaluationError) {
      console.log(`   layout: ${vp.layout.page.docWidth}px document / ${vp.layout.page.layoutWidth}px layout viewport, ` +
        `${vp.layout.interactiveCount} interactive controls, lang=${vp.layout.lang ?? 'unset'}, dir=${vp.layout.dir ?? 'unset'}`);
      if (vp.layout.overlappingInteractive.length) {
        console.log('   overlapping interactive pairs:');
        for (const pair of vp.layout.overlappingInteractive.slice(0, 10)) {
          console.log(`     - ${pair.a.selector} (${pair.a.text || 'no text'}) x ${pair.b.selector} (${pair.b.text || 'no text'}) — ${Math.round(pair.overlapRatio * 100)}% overlap`);
        }
      }
      if (vp.layout.overflowingElements.length) {
        console.log('   elements past viewport edge:');
        for (const item of vp.layout.overflowingElements.slice(0, 10)) {
          console.log(`     - ${item.selector} right+${item.overflowRight}px left+${item.overflowLeft}px "${item.text}"`);
        }
      }
      if (vp.layout.brokenImages.length) {
        console.log('   broken images:');
        for (const img of vp.layout.brokenImages.slice(0, 10)) console.log(`     - ${img.src}`);
      }
      if (vp.layout.clippedText.length) {
        console.log('   clipped text:');
        for (const item of vp.layout.clippedText.slice(0, 10)) {
          console.log(`     - ${item.selector} axis=${item.axis} "${item.text}"${item.hasEllipsis ? ' (ellipsis)' : ''}`);
        }
      }
    } else if (vp.layout?.evaluationError) {
      console.log(`   in-page checks error: ${vp.layout.evaluationError}`);
    }
    console.log('');
  }
  const failed = report.viewports.filter((vp) => !vp.passed);
  console.log(failed.length === 0
    ? 'RESULT: PASS — ready for delivery.'
    : `RESULT: FAIL — ${failed.length} viewport(s) need fixes before delivery.`);
  console.log(`Report: ${report.reportPath}`);
  console.log('');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const desktopViewport = { ...parseViewport(opts.desktop, '1440x900'), name: 'desktop', mobile: false };
  const mobileViewport = { ...parseViewport(opts.mobile, '390x844'), name: 'mobile', mobile: true };

  const loaded = loadPlaywright();
  if (!loaded) {
    die(
      'Playwright is not installed. Run:\n' +
        '  npm --prefix "$HOME/.local/share/ultimate-ui-hub" install playwright\n' +
        '  npx --prefix "$HOME/.local/share/ultimate-ui-hub" playwright install chromium\n' +
        'or set PLAYWRIGHT_MODULE to a playwright package directory.'
    );
  }

  const outDir = path.resolve(process.cwd(), opts.out);
  fs.mkdirSync(outDir, { recursive: true });

  const startedAt = new Date();
  const started = Date.now();
  let browser;
  try {
    browser = await loaded.playwright.chromium.launch({ headless: true });
  } catch (err) {
    die(
      `Could not launch Chromium: ${String(err?.message || err)}\n` +
        'Install the browser with: npx --prefix "$HOME/.local/share/ultimate-ui-hub" playwright install chromium'
    );
  }

  const viewports = [];
  try {
    for (const viewport of [desktopViewport, mobileViewport]) {
      viewports.push(await runViewport(browser, opts.url, viewport, opts, outDir));
    }
  } finally {
    await browser.close().catch(() => {});
  }

  const reportPath = path.join(outDir, 'report.json');
  const report = {
    tool: 'ultimate-ui-agent-skills/live-browser-qa',
    url: opts.url,
    startedAt: startedAt.toISOString(),
    durationMs: Date.now() - started,
    playwrightFrom: loaded.resolvedFrom,
    screenshotsEnabled: opts.screenshots,
    screenshotDir: outDir,
    reportPath,
    options: { timeout: opts.timeout, settle: opts.settle, desktop: opts.desktop, mobile: opts.mobile },
    passed: viewports.every((vp) => vp.passed),
    viewports,
  };
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');

  if (opts.json) {
    console.log(JSON.stringify({ passed: report.passed, url: report.url, reportPath, viewports }, null, 2));
  } else {
    printSummary(report);
  }
  process.exit(report.passed ? 0 : 1);
}

main().catch((err) => {
  console.error(`[live-qa] FATAL: ${err?.stack || err}`);
  process.exit(2);
});
