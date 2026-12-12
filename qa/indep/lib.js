// Independent QA helpers (QA Lead). Does not reuse the developer's qa-*.js.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const URL = require('url').pathToFileURL(require('path').resolve(__dirname,'..','..','index.html')).href;
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const VIEWPORTS = { m: { width: 360, height: 800 }, t: { width: 768, height: 1024 }, d: { width: 1440, height: 900 } };

const results = [];
function check(area, name, cond, info = '') {
  const r = { area, name, pass: !!cond, info: String(info || '') };
  results.push(r);
  console.log(`${r.pass ? 'PASS' : 'FAIL'} [${area}] ${name}${info ? ' :: ' + String(info).slice(0, 300) : ''}`);
  return !!cond;
}

/* fresh context = clean localStorage. opts.blockStorage makes setItem throw. */
async function fresh(browser, vp = 'm', opts = {}) {
  const ctx = await browser.newContext({ viewport: VIEWPORTS[vp] || vp, deviceScaleFactor: 1, reducedMotion: opts.reducedMotion || 'no-preference' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  const log = { errors: [], warnings: [], requests: [], dialogs: [] };
  page.on('pageerror', e => log.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') log.errors.push('console.error: ' + m.text()); if (m.type() === 'warning') log.warnings.push('console.warn: ' + m.text()); });
  page.on('request', r => log.requests.push(r.url()));
  page.on('dialog', d => { log.dialogs.push(d.type() + ':' + d.message()); d.dismiss().catch(() => {}); });
  await page.addInitScript(() => { window.__printCalls = 0; window.print = () => { window.__printCalls++; }; });
  if (opts.blockStorage) {
    await page.addInitScript(() => {
      const thrower = () => { throw new DOMException('QuotaExceededError (QA simulated)', 'QuotaExceededError'); };
      Storage.prototype.setItem = thrower;
    });
  }
  if (opts.denyStorage) {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('SecurityError (QA simulated)', 'SecurityError'); } });
      Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('SecurityError (QA simulated)', 'SecurityError'); } });
    });
  }
  await page.goto(URL + (opts.hash || ''));
  await page.waitForTimeout(250);
  return { ctx, page, log };
}

/* switch role through the real UI (header role chip -> role card) */
async function asRole(page, role) {
  const cur = await page.evaluate(() => document.body.dataset.role);
  if (cur !== role) {
    await page.locator('#hdr [data-act="rolePicker"]').first().click();
    await page.locator(`#dlg [data-act="setRole"][data-role="${role}"]`).click();
    await page.waitForTimeout(200);
  }
}
async function goto(page, hash) {
  await page.evaluate(h => { if (location.hash === '#/' + h) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/' + h; }, hash);
  await page.waitForTimeout(220);
}
async function nav(page, role, hash) { await asRole(page, role); await goto(page, hash); }
const mainText = page => page.locator('#main').innerText();
const bodyText = page => page.evaluate(() => document.body.innerText);
async function shot(page, name, opts = {}) { const p = path.join(SHOTS, name + '.png'); await page.screenshot({ path: p, ...opts }); return 'qa/indep/shots/' + name + '.png'; }
async function overflow(page) { return page.evaluate(() => ({ sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, w: window.innerWidth })); }
async function wideEls(page) { return page.evaluate(() => { const W = window.innerWidth; return [...document.querySelectorAll('body *')].filter(e => { const b = e.getBoundingClientRect(); if (b.width === 0) return false; if (b.right <= W + 1) return false; let p = e.parentElement; while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(cs.overflowX) && p.getBoundingClientRect().right <= W + 1) return false; p = p.parentElement; } return true; }).slice(0, 5).map(e => `${e.tagName.toLowerCase()}.${String(e.className).slice(0, 40)} right=${Math.round(e.getBoundingClientRect().right)}`); }); }

function writeResults(file) {
  fs.writeFileSync(path.join(__dirname, file), JSON.stringify(results, null, 1));
  const f = results.filter(r => !r.pass);
  console.log(`\n== ${results.length - f.length}/${results.length} passed ==`);
  f.forEach(r => console.log('  FAIL', r.area, r.name, r.info.slice(0, 200)));
}
module.exports = { chromium, URL, SHOTS, VIEWPORTS, check, fresh, asRole, goto, nav, mainText, bodyText, shot, overflow, wideEls, results, writeResults };
