// Usage: node qa/i18n-extract.js [out.json]   -- EN-mode crawl; lists Gujarati text still on screen. Env: SHOW=1 prints residuals.
const { chromium } = require('playwright');
const fs = require('fs');
const URL = require('url').pathToFileURL(require('path').resolve(__dirname,'..','index.html')).href;
const OUT = process.argv[2] || '/tmp/i18n-extract.json';
const collect = () => {
  const NT = (window.__nt = window.__nt || (() => { const t = new Set(['શ્રી','શ્રીમતી','સુશ્રી','ભાઈ','બેન','સ્વ.','પરિવાર','કુમાર','કુ.','કુમારી']); const K = /(^|\.)(name|fatherName|motherName|surname|displayName|childName|parentName|donor)$/; (function w(x, p, d) { if (d > 5 || x == null) return; if (Array.isArray(x)) { x.forEach(i => w(i, p, d + 1)); return; } if (typeof x === 'object') { for (const k in x) w(x[k], p + '.' + k, d + 1); return; } if (typeof x === 'string' && K.test(p) && !/school|trust|settings/.test(p)) x.split(/[\s,()]+/).forEach(s => s && t.add(s)); })(S, 'S', 0); return t; })());
  const nameOnly = t => (t.match(/[\u0A80-\u0AE5\u0AF0-\u0AFF]+/g) || []).every(w => NT.has(w));
  const GU = /[઀-૿]/, out = [], skip = e => !e || e.closest('[lang=gu],[data-i18n=skip],script,style,textarea,.noi18n,.av,.kakko,.qbig');
  let total = 0;
  const vis = e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; return true; };
  const w = document.createTreeWalker(document.body, 5); let n;
  while ((n = w.nextNode())) {
    if (n.nodeType === 3) {
      const t = n.nodeValue.trim(); if (!t) continue; const e = n.parentElement; if (!e || e.closest('script,style') || !vis(e)) continue;
      if (e.closest('dialog:not([open])')) continue;
      total++; if (GU.test(t) && !skip(e) && !nameOnly(t)) out.push(['t', t]);
    } else {
      if (n.closest && n.closest('dialog:not([open])')) continue;
      for (const a of ['placeholder', 'aria-label', 'title', 'alt']) { const v = n.getAttribute(a); if (v) { total++; if (GU.test(v) && !skip(n) && !nameOnly(v)) out.push(['a:' + a, v.trim()]); } }
    }
  }
  return { out, total };
};
(async () => {
  const browser = await chromium.launch(); const res = {}; const cov = []; const errs = [];
  const add = (view, r) => { for (const [k, t] of r.out) { const key = k + '\u0001' + t; (res[key] = res[key] || { kind: k, text: t, n: 0, views: new Set() }); res[key].n++; if (res[key].views.size < 4) res[key].views.add(view); } cov.push({ view, total: r.total, gu: r.out.length }); };
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(`[${w}] PAGEERROR ${e.message}`)); page.on('console', m => { if (m.type() === 'error') errs.push(`[${w}] CONSOLE ${m.text()}`); });
    await page.addInitScript(() => { window.print = () => {}; });
    await page.goto(URL); await page.waitForTimeout(300);
    const nav = await page.evaluate(() => { const o = {}; for (const r in NAV) o[r] = NAV[r].map(x => x[0]); o.visitor = o.visitor || []; return { nav: o, roles: Object.keys(ROLES) }; });
    const extra = ['', 'tour', 'brand', 'verify', 'privacy'];
    for (const role of nav.roles) {
      const paths = [...new Set([...(nav.nav[role] || []), ...extra])];
      for (const p of paths) {
        await page.evaluate(([r, p]) => { SES.role = r; SES.lang = 'en'; saveSession(); document.documentElement.lang = 'en'; location.hash = '#/' + p; render(); I18N && I18N.sync && I18N.sync(); }, [role, p]);
        await page.waitForTimeout(150);
        const view = `${role}:#/${p}@${w}`;
        add(view, await page.evaluate(collect));
        if (process.env.NODLG) continue;
        // dialogs: click distinct data-act buttons (up to 14) and collect when a dialog opens / toast shows
        const acts = await page.evaluate(() => { const seen = new Set(), o = []; document.querySelectorAll('#main [data-act],header [data-act],#app [data-act]').forEach((b, i) => { const k = b.dataset.act + '|' + (b.dataset.v || ''); if (!seen.has(k) && !/^(lang|lockNow|wipe|reset)/.test(b.dataset.act)) { seen.add(k); o.push([k, b.dataset.act, b.dataset.v || '']); } }); return o.slice(0, 14); });
        for (const [k, act, v] of acts) {
          try {
            await page.evaluate(([a, v]) => { const b = [...document.querySelectorAll('[data-act="' + a + '"]')].find(x => (x.dataset.v || '') === v); if (b) b.click(); }, [act, v]);
            await page.waitForTimeout(120);
            add(view + ' >' + k, await page.evaluate(collect));
            await page.keyboard.press('Escape'); await page.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
            const still = await page.evaluate(([r, p]) => SES.role === r && location.hash === '#/' + p, [role, p]);
            if (!still) await page.evaluate(([r, p]) => { SES.role = r; saveSession(); location.hash = '#/' + p; render(); }, [role, p]);
          } catch (e) { errs.push('click ' + k + ' ' + e.message.slice(0, 80)); }
        }
      }
    }
    await ctx.close();
  }
  await browser.close();
  const list = Object.values(res).map(o => ({ ...o, views: [...o.views] })).sort((a, b) => b.n - a.n);
  fs.writeFileSync(OUT, JSON.stringify({ list, cov, errs }, null, 1));
  const by = {}; for (const c of cov) { const r = c.view.split(':')[0]; (by[r] = by[r] || { t: 0, g: 0, min: 100 }); by[r].t += c.total; by[r].g += c.gu; by[r].min = Math.min(by[r].min, c.total ? 100 * (c.total - c.gu) / c.total : 100); }
  console.log('distinct residual:', list.length, 'errors:', errs.length); for (const r in by) console.log(r, 'cov', (100 * (by[r].t - by[r].g) / by[r].t).toFixed(1) + '%', 'worstView', by[r].min.toFixed(1) + '%');
  errs.slice(0, 10).forEach(e => console.log(e));
})();
