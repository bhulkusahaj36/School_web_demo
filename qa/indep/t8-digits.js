// DoD #4: no raw ASCII digits in displayed numbers (except ID copy / inputs / English fragments).
const L = require('./lib'); const { check } = L;
(async () => { const b = await L.chromium.launch(); const { page } = await L.fresh(b, 'd');
 const roles = await page.evaluate(() => Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v.map(x => x[0])])));
 const hits = [];
 for (const [r, ps] of Object.entries(roles)) { await L.asRole(page, r); for (const p of ps) { await L.goto(page, p);
   const h = await page.evaluate(() => { const out = []; const w = document.createTreeWalker(document.querySelector('#main'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const el = n.parentElement; if (el.closest('[lang="en"],code,kbd,pre,input,textarea,select,option,footer')) continue; if (getComputedStyle(el).display === 'none') continue; const t = n.textContent.replace(/ANV-[A-Z0-9-]+|AVR\/\S+|UDISE\+?|A1|A2|B1|B2|C1|C2|D\b|TET-\d|TAT|D\.El\.Ed\.|B\.Ed\.|UPI-DEMO-\d+|PTC|M\.A\.|B\.A\.|B\.Sc\.|M\.Sc\.|PS-\d+|12\(1\)\(c\)|wa\.me|\b(?:4G|5G|3G)\b|Lesson \d+/g, ''); const m = t.match(/\d+/g); if (m) out.push(t.trim().slice(0, 50)); } return out; });
   if (h.length) hits.push(`${r}:#/${p} -> ${h.slice(0, 3).map(x => '"' + x + '"').join(', ')}`); } }
 require('fs').writeFileSync(__dirname + '/ascii-digits-log.txt', hits.join('\n'));
 check('content', 'DoD #4: no raw ASCII digits in displayed numbers', hits.length === 0, `${hits.length} views; ` + hits.slice(0, 6).join(' || '));
 L.writeResults('t8-results.json'); await b.close(); })();
