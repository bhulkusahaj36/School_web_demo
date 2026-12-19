/* v0.13 app-design checks: icon-island nav, role tile grid, no horizontal scroll, size budget. Run: node qa/v13/app-design.js */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const FILE = path.resolve(__dirname, '..', '..', 'index.html'); const URL = require('url').pathToFileURL(FILE).href;
let fail = 0; const ok = (n, c, i = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i ? ' — ' + i : '')); if (!c) fail++; };
(async () => {
  const size = fs.statSync(FILE).size; ok('index.html ≤ 1,000,000 bytes', size <= 1000000, size + ' B');
  const artKb = ['school-welcome', 'campus-roles', 'campus-scenes'].map(f => fs.statSync(path.resolve(__dirname, '..', '..', 'art', f + '.webp')).size).reduce((a, b) => a + b, 0);
  ok('art ≤ 250,000 bytes (Android art budget)', artKb <= 250000, artKb + ' B');
  const b = await chromium.launch();
  const open = async (w, lang) => { const c = await b.newContext({ viewport: { width: w, height: 800 } }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.goto(URL); await p.waitForTimeout(300);
    await p.evaluate(l => { SES.lang = l; saveSession(); document.documentElement.lang = l; rerender(); I18N.sync(); }, lang); p.errs = errs; return p; };
  const go = async (p, role, h) => { await p.evaluate(([r, h]) => { SES.role = r; saveSession(); location.hash = '#/' + h; rerender(); }, [role, h]); await p.waitForTimeout(350); };
  const hscroll = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  for (const lang of ['gu', 'en']) {
    const p = await open(390, lang);
    await go(p, 'parent', 'parent');
    const nav = await p.evaluate(() => { const a = [...document.querySelectorAll('#bnav a,#bnav button')]; const cur = document.querySelector('#bnav [aria-current="page"]'); const r = document.querySelector('#bnav').getBoundingClientRect(); return { n: a.length, island: a.every(x => x.querySelector('.ni svg') && x.querySelector('.nl')), minH: Math.min(...a.map(x => x.getBoundingClientRect().height)), fixed: getComputedStyle(document.querySelector('#bnav')).position, bottom: Math.round(innerHeight - r.bottom), curBg: cur && getComputedStyle(cur.querySelector('.ni')).backgroundColor }; });
    ok(`[${lang}] 390px bottom nav: icon islands + labels, fixed to bottom`, nav.island && nav.fixed === 'fixed' && nav.bottom === 0, JSON.stringify(nav));
    ok(`[${lang}] bottom nav targets ≥ 48px, active island is forest`, nav.minH >= 48 && nav.curBg === 'rgb(18, 85, 59)');
    await p.click('#bnav [data-act="moreNav"]'); await p.waitForTimeout(250);
    const sh = await p.evaluate(() => { const d = document.querySelector('#dlg'); const r = d.getBoundingClientRect(); return { sheet: d.classList.contains('sheet'), full: Math.round(r.width) === innerWidth, role: !!d.querySelector('.menu-role .cp'), rows: d.querySelectorAll('.navlink .mi').length }; });
    ok(`[${lang}] More menu is a bottom sheet with role card and icon rows`, sh.sheet && sh.full && sh.role && sh.rows > 4, JSON.stringify(sh));
    await p.evaluate(() => closeDlg());
    await go(p, 'visitor', '');
    const tiles = await p.evaluate(() => { const t = [...document.querySelectorAll('.hero ~ section .rolecards .rcard')]; return { n: t.length, cp: t.filter(x => x.querySelector('.cp')).length, h: Math.min(...t.map(x => x.getBoundingClientRect().height)), cols: new Set(t.map(x => Math.round(x.getBoundingClientRect().left))).size }; });
    ok(`[${lang}] role tile grid: six roles with campus portraits, 2 columns at 390px`, tiles.n === 6 && tiles.cp === 6 && tiles.cols === 2 && tiles.h >= 48, JSON.stringify(tiles));
    ok(`[${lang}] role tiles' mix: no "gu / en" labels`, await p.evaluate(() => !/[\u0A80-\u0AFF]\s*\/\s*[A-Za-z]|[A-Za-z]\s*\/\s*[\u0A80-\u0AFF]/.test(document.querySelector('.rolecards').textContent)));
    await p.context().close();
  }
  for (const w of [360, 1440]) {
    const p = await open(w, 'gu'); const bad = [];
    for (const [r, h] of [['visitor', ''], ['visitor', 'admissions'], ['parent', 'parent'], ['teacher', 'teacher'], ['principal', 'principal'], ['trustee', 'trustee'], ['clerk', 'clerk']]) { await go(p, r, h); const d = await hscroll(p); if (d > 0) bad.push(r + '/' + h + ' +' + d); }
    ok(`no horizontal scroll at ${w}px (7 screens)`, !bad.length, bad.join(', ')); ok(`no page errors at ${w}px`, !p.errs.length, p.errs.join('; ')); await p.context().close();
  }
  { const p = await open(1440, 'gu'); await go(p, 'principal', 'principal');
    const w = await p.evaluate(() => ({ bnav: getComputedStyle(document.querySelector('#bnav')).display, side: getComputedStyle(document.querySelector('#side')).display, hdr: getComputedStyle(document.querySelector('#hdr')).backgroundColor }));
    ok('1440px: side rail replaces the bottom nav; forest header', w.bnav === 'none' && w.side !== 'none' && w.hdr === 'rgb(18, 85, 59)', JSON.stringify(w)); }
  await b.close(); console.log(fail ? fail + ' FAILED' : 'all passed'); process.exit(fail ? 1 : 0);
})();
