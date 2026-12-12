// EN-mode checks: console errors, per-render translation cost, GU restore round-trip. Usage: node qa/i18n-verify.js
const { chromium } = require('playwright');
const URL = require('url').pathToFileURL(require('path').resolve(__dirname,'..','index.html')).href;
(async () => {
  const browser = await chromium.launch(); const errs = []; const all = []; let worst = 0, worstView = '', views = 0, bad = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await page.addInitScript(() => { window.print = () => {}; });
  await page.goto(URL); await page.waitForTimeout(300);
  const nav = await page.evaluate(() => { const o = {}; for (const r in NAV) o[r] = NAV[r].map(x => x[0]); return o; });
  for (const role of Object.keys(nav)) for (const p of [...nav[role], 'tour', 'brand', 'verify', 'privacy']) {
    const txt = async lang => page.evaluate(async ([r, p, l]) => { SES.role = r; SES.lang = l; saveSession(); document.documentElement.lang = l; I18N.mutMax = 0; location.hash = '#/' + p; render(); I18N.sync(); await new Promise(x => setTimeout(x, 120)); return [document.querySelector('#main').innerText, Math.max(I18N.mutMax, I18N.last)]; }, [role, p, lang]);
    const gu0 = (await txt('gu'))[0]; const [en, ms] = await txt('en'); const gu1 = (await txt('gu'))[0];
    views++; all.push(ms); if (ms > worst) { worst = ms; worstView = role + '/' + p; } if (gu0 !== gu1) bad.push(role + '/' + p); if (en === gu0) bad.push('NOCHANGE ' + role + '/' + p);
  }
  all.sort((a, b) => a - b); console.log('median', all[all.length >> 1].toFixed(1), 'p95', all[Math.floor(all.length * .95)].toFixed(1), 'ms'); console.log('views', views, 'worst mutation-pass ms', worst.toFixed(1), worstView, '| GU round-trip mismatches:', bad.length, bad.slice(0, 5).join(','), '| errors', errs.length); errs.slice(0, 5).forEach(e => console.log(e));
  await browser.close();
})();
