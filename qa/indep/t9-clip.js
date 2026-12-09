// Visual: text clipped by an overflow:hidden ancestor (e.g. KPI tiles) at 360 / 768.
const L = require('./lib'); const { check } = L;
(async () => { const b = await L.chromium.launch();
 for (const vp of ['m', 't']) { const { page } = await L.fresh(b, vp);
 const roles = await page.evaluate(() => Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v.map(x => x[0])])));
 const hits = []; let shots = 0;
 for (const [r, ps] of Object.entries(roles)) { await L.asRole(page, r); for (const p of ps) { await L.goto(page, p); await page.waitForTimeout(80);
   const h = await page.evaluate(() => { const out = []; document.querySelectorAll('#main *').forEach(e => { if (e.closest('.sr,svg,.tw,.kanban,.preview,.tt-wrap,.scroll-x,.hbar')) return; if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const r = e.getBoundingClientRect(); if (!r.width) return; const rng = document.createRange(); rng.selectNodeContents(e); const tr = rng.getBoundingClientRect(); let a = e.parentElement; while (a && a.id !== 'main') { const cs = getComputedStyle(a); if (/hidden|clip/.test(cs.overflowX) || /hidden|clip/.test(cs.overflow)) { const ar = a.getBoundingClientRect(); if (tr.right > ar.right + 2 || tr.left < ar.left - 2) { out.push(`${e.tagName.toLowerCase()}.${String(e.className).slice(0, 10)} "${e.textContent.trim().slice(0, 18)}" text ${Math.round(tr.right)} > box ${Math.round(ar.right)} (${a.className.slice(0, 12)})`); } break; } a = a.parentElement; } }); return out; });
   if (h.length) { hits.push(`${r}:#/${p}: ${h.slice(0, 3).join(' | ')}`); if (shots < 4) { await L.shot(page, `v-${vp}-clip-${r}-${p.replace(/\//g, '_') || 'home'}`); shots++; } } } }
 require('fs').writeFileSync(__dirname + `/clip-log-${vp}.txt`, hits.join('\n'));
 check('visual', `[${vp}] no text clipped by overflow:hidden containers`, hits.length === 0, `${hits.length} views; ` + hits.slice(0, 5).join(' || ')); }
 L.writeResults('t9-results.json'); await b.close(); })();
