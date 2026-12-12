const { chromium } = require('playwright');
const URL = require('url').pathToFileURL(require('path').resolve(__dirname,'..','index.html')).href;
const SHOTS = require('path').resolve(__dirname,'shots')+'/';
(async () => {
  const browser = await chromium.launch();
  const issues = []; let count = 0;
  for (const [w, h] of [[360, 800], [1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    let cur = '';
    page.on('pageerror', e => issues.push(`[${w}] PAGEERROR ${cur}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') issues.push(`[${w}] CONSOLE ${cur}: ${m.text()}`); });
    await page.addInitScript(() => { window.print = () => {}; });
    await page.goto(URL); await page.waitForTimeout(300);
    const nav = await page.evaluate(() => NAV);
    for (const role of Object.keys(nav)) {
      await page.evaluate(r => { SES.role = r; saveSession(); }, role);
      for (const [path] of nav[role]) {
        cur = role + ':#/' + path;
        await page.evaluate(p => { location.hash = '#/' + p; }, path);
        await page.waitForTimeout(250);
        const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, h1: (document.querySelector('#main h1') || {}).textContent || '', gate: !!document.querySelector('#main .gate'), txt: document.querySelector('#main').innerText.length }));
        if (r.sw > w || r.bw > w) {
          const wide = await page.evaluate((W) => [...document.querySelectorAll('body *')].filter(e => { const b = e.getBoundingClientRect(); return b.right > W + 1 && !e.closest('.tw,.kanban,.tt-wrap,.scroll-x,dialog'); }).slice(0, 4).map(e => e.tagName + '.' + e.className + ' r=' + Math.round(e.getBoundingClientRect().right)), w);
          issues.push(`[${w}] OVERFLOW ${cur}: ${r.sw} ${JSON.stringify(wide)}`);
        }
        if (r.txt < 40) issues.push(`[${w}] EMPTY ${cur}`);
        const name = `${w}-${role}-${(path || 'home').replace(/\//g, '_')}.png`;
        await page.screenshot({ path: SHOTS + name, fullPage: w === 360 ? false : false });
        count++;
      }
    }
    await ctx.close();
  }
  await browser.close();
  console.log('views visited:', count);
  console.log(issues.length ? issues.join('\n') : 'NO ISSUES');
})();
