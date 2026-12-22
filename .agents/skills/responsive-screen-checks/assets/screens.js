// node screens.js   SITE=<url>  ENGINE=chromium (skip WebKit)  ONLY=384x832,820x1180  OUT=<screenshot folder>  CHROME=<path>
const fs = require('fs');
const { chromium, webkit } = require('playwright-core');
const SITE = process.env.SITE || 'http://127.0.0.1:8765/', OUT = process.env.OUT || '/tmp/shots';
const PAGES = ['']; // paths to check, relative to SITE
const BLOCK = []; // regexes for outside sites, payments and form endpoints the test must never really reach
const BUTTONS = 'button, .btn, [role=button], input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea';

// Project-specific checks: open menus and pop-ups, reach the main action. Push a message to `problems` for each fault.
async function journeys({ page, press, layout, problems, size }) {}

const screens = require('./screens.json').map(([w, h, kind, os, tier, share, devices, window]) => ({ w, h, kind, os, tier, share, devices, window }))
  .filter((s) => !process.env.ONLY || process.env.ONLY.split(',').includes(`${s.w}x${s.h}`));
// Browser bars take part of the screen. Sizes flagged "window" already have them taken off.
const pageHeight = (s) => (s.window || s.kind === 'desktop' ? s.h : s.kind === 'tablet' ? s.h - 80 : s.w > s.h ? s.h - 50 : s.h - 160);

// Runs in the page. Pass `root` (a selector) to check only an open pop-up.
const layoutProblems = ({ w, root, buttons }) => {
  const bad = [], name = (e) => `"${(e.innerText || e.getAttribute('aria-label') || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  const box = (e) => e.getBoundingClientRect();
  // Leaves out hidden things: zero size, invisible, screen-reader-only (1px), and skip links parked off screen.
  const all = [...document.querySelectorAll(root ? `${root} *` : 'body *')].filter((e) => {
    const r = box(e); return r.width > 1 && r.height > 1 && r.bottom + scrollY > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[aria-hidden=true], svg, script');
  });
  const scrolls = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth + 1) return true; return false; };
  if (innerWidth !== w || document.documentElement.scrollWidth > w) bad.push(`page is ${Math.max(innerWidth, document.documentElement.scrollWidth)}px wide on a ${w}px screen`);
  const off = all.filter((e) => (box(e).right > w + 1 || box(e).left < -1) && !scrolls(e));
  if (off.length) bad.push(`${off.length} item(s) go off the side, such as ${name(off[off.length - 1])}`);
  for (const e of all) {
    const cs = getComputedStyle(e);
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (parseFloat(cs.fontSize) < 12) bad.push(`text too small (${cs.fontSize}): ${name(e)}`);
    if (cs.display !== 'inline' && !/auto|scroll/.test(cs.overflowX) && e.clientWidth && e.scrollWidth > e.clientWidth + 1) bad.push(`text doesn't fit its box: ${name(e)}`);
  }
  const taps = all.filter((e) => e.matches(`a[href], ${buttons}`));
  for (const e of taps) {
    const isButton = e.matches(buttons), min = isButton ? 44 : 24, r = box(e);
    if (!isButton && getComputedStyle(e).display === 'inline') continue; // links inside a sentence are exempt
    if (r.height < min - 0.5 || r.width < min - 0.5) bad.push(`too small to tap (${Math.round(r.width)}x${Math.round(r.height)}, needs ${min}): ${name(e)}`);
  }
  const pinned = (e) => { for (let p = e; p; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return true; return false; };
  const flow = root ? taps : taps.filter((e) => !pinned(e));
  flow.forEach((a, i) => flow.slice(i + 1).forEach((b) => {
    const p = box(a), q = box(b);
    if (!a.contains(b) && Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) bad.push(`${name(a)} overlaps ${name(b)}`);
  }));
  for (const e of all.filter((e) => e.matches('input, select, textarea'))) if (parseFloat(getComputedStyle(e).fontSize) < 16) bad.push(`field text under 16px makes iPhones zoom in: ${name(e)}`);
  return bad;
};

async function check(browser, s) {
  const problems = [], mobile = s.kind !== 'desktop', size = { width: s.w, height: pageHeight(s) };
  const ctx = await browser.newContext({ viewport: size, screen: { width: s.w, height: s.h }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
  try {
    ctx.setDefaultTimeout(8000);
    for (const re of BLOCK) await ctx.route(re, (r) => r.fulfill({ status: 200, body: 'stub' }));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => problems.push('script error: ' + e.message));
    const press = (sel) => (mobile ? page.locator(sel).tap() : page.locator(sel).click());
    const layout = (root) => page.evaluate(layoutProblems, { w: s.w, root, buttons: BUTTONS });
    for (const path of PAGES) {
      await page.goto(new URL(path, SITE).href, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      // Go to each image and wait for it, the way a visitor would, so lazy images load. A slow browser can miss one that is
      // only scrolled past. Wait for a real width, because Safari calls a lazy image "complete" before it starts loading.
      await page.evaluate(async () => {
        for (const i of document.images) {
          i.scrollIntoView();
          for (let n = 0; n < 100 && !i.naturalWidth && i.offsetParent; n++) await new Promise((r) => setTimeout(r, 50));
        }
      });
      problems.push(...await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth && i.offsetParent).map((i) => 'image did not load: ' + i.getAttribute('src'))));
      await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200);
      problems.push(...(await layout()).map((m) => (path ? `/${path}: ${m}` : m)));
      await page.screenshot({ path: `${OUT}/${s.w}x${s.h}${path.replace(/\W+/g, '-')}.jpg`, type: 'jpeg', quality: 70 });
    }
    await journeys({ page, press, layout, problems, size });
  } catch (e) { problems.push('stopped early: ' + e.message.split('\n')[0]); } finally { await ctx.close(); }
  return [...new Set(problems)];
}

(async () => {
  if (!screens.length) { console.error('no size matches ONLY'); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const engine = (s) => (s.os === 'apple' && process.env.ENGINE !== 'chromium' ? 'webkit' : 'chromium'), browsers = {};
  for (const e of new Set(screens.map(engine))) browsers[e] = await (e === 'webkit' ? webkit.launch() : chromium.launch({ executablePath: process.env.CHROME || undefined }));
  const queue = [...screens];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let s; (s = queue.shift());) s.problems = await check(browsers[engine(s)], s); }));
  await Promise.all(Object.values(browsers).map((b) => b.close()));
  const failed = screens.filter((s) => s.problems.length), headline = failed.length ? `${failed.length} of ${screens.length} screen sizes have a problem` : `All ${screens.length} screen sizes passed`;
  for (const s of screens) { console.log(`${s.problems.length ? 'FAIL' : 'ok  '} ${s.w}x${s.h} ${engine(s)} ${s.devices}`); s.problems.forEach((m) => console.log('     - ' + m)); }
  console.log('\n' + headline);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const cell = (t) => String(t).replace(/\|/g, '\\|').replace(/</g, '&lt;');
    const rows = [...failed, ...screens.filter((s) => !s.problems.length)].map((s) => `| ${s.problems.length ? '❌' : '✅'} | ${s.w} × ${s.h} | ${cell(s.devices)} | ${s.tier} | ${s.share ? s.share + '%' : ''} | ${s.problems.map(cell).join('<br>')} |`);
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## ${headline}\n\n| | Screen | Devices | Tier | Share | Problems |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
  }
  process.exit(failed.length ? 1 : 0);
})();
