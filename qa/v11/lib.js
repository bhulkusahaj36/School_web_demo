// Shared helpers for the v1.1 Batch A checks (qa/v11/*.js). Playwright Chromium, file:// URL, window.print stubbed.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const URL = process.env.V11_URL || require('url').pathToFileURL(require('path').resolve(__dirname,'..','..','index.html')).href;
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
const results = [];
function ok(name, cond, info = '') { results.push({ name, pass: !!cond, info: String(info || '') }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + String(info).slice(0, 240) : '')); return !!cond; }
async function open(browser, opts = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: opts.viewport || { width: 360, height: 800 }, deviceScaleFactor: 1, reducedMotion: opts.reducedMotion || 'no-preference', acceptDownloads: true }, opts.ctxOpts || {}));
  const page = await ctx.newPage(); page.setDefaultTimeout(8000);
  const log = { errors: [], csp: 0, requests: [] };
  page.on('pageerror', e => log.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') log.errors.push('console: ' + m.text()); if (/Content Security Policy|securitypolicyviolation/i.test(m.text())) log.csp++; });
  page.on('request', r => log.requests.push(r.url()));
  await page.addInitScript(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; document.addEventListener('securitypolicyviolation', () => { window.__csp = (window.__csp || 0) + 1; }); try { sessionStorage.setItem('av.tab', '1'); } catch (e) { } });
  if (opts.init) for (const f of [].concat(opts.init)) await page.addInitScript(f.fn || f, f.arg);
  if (opts.clock) await page.clock.install();
  if (!opts.keep) { await page.goto(URL); await page.evaluate(() => { localStorage.clear(); }); }
  await page.goto(URL + (opts.hash || '')); await page.waitForTimeout(300);
  return { ctx, page, log };
}
/* switch role without the PIN / resume prompts (state-level), then route */
async function as(page, role, p) {
  await page.evaluate(([r, p]) => { SES.role = r; SES.consentPrompted = Object.assign(SES.consentPrompted || {}, window.__keepConsent ? {} : {}); saveSession(); if (typeof LOCK !== 'undefined') { LOCK.locked = false; LOCK.pinOk = true; } if (location.hash === '#/' + p) render(); else location.hash = '#/' + p; }, [role, p]);
  await page.waitForTimeout(250);
}
const main = page => page.locator('#main').innerText();
async function shot(page, name, full) { await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: !!full }); }
function done(file) {
  const f = results.filter(r => !r.pass);
  fs.writeFileSync(path.join(__dirname, file), JSON.stringify(results, null, 1));
  console.log(`\n== ${file}: ${results.length - f.length}/${results.length} passed ==`); f.forEach(r => console.log('  FAIL', r.name, r.info.slice(0, 200)));
  return f.length;
}
module.exports = { chromium, URL, SHOTS, ok, open, as, main, shot, done, results, fs, path };
