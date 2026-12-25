/* Principal tools: the to-do list counts real records, the diary view is read-only, the checklist is guarded and saved safely.
   Usage: node qa/ci/principal-tools.js [index.html] */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('node:assert/strict');
const file = path.resolve(process.argv[2] || path.join(__dirname, '../../index.html')); const cases = [];
const T = (id, title, fn) => cases.push({ id, title, fn }); const D = '2026-12-17';
async function open(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', offline: true }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const t = { p, errs: [] }; p.on('pageerror', e => t.errs.push(e.message)); t.at = s => p.clock.setFixedTime(new Date(s + ':00+05:30')); await t.at(D + 'T10:05');
  await p.goto('file://' + file, { timeout: 60000 }); t.ready = () => p.waitForFunction(() => typeof ACT === 'object' && !!S && !!document.querySelector('#main h1'), null, { timeout: 60000 }); await t.ready(); t.ev = (f, a) => p.evaluate(f, a);
  t.go = (h = 'principal', x) => t.ev(([h, x]) => { const r = h.split(/[/?]/)[0]; if (SES.role !== r) ACT.setRole({ dataset: { role: r } }); if (r === 'teacher') [SES.tid, SES.tsec] = x || ['T05', '5A']; history.replaceState(null, '', '#/' + h); rerender(); document.querySelectorAll('.toast').forEach(e => e.remove()); }, [h, x]);
  t.main = () => p.locator('#main').innerText(); t.todo = () => p.locator('[data-testid=today-tasks] li').evaluateAll(e => e.reduce((o, x) => { const k = x.querySelector('a').getAttribute('href').slice(2); o[k] = (o[k] || 0) + +x.querySelector('b').textContent.split('· ').pop().replace(/[૦-૯]/g, c => c.charCodeAt(0) - 0xae6); return o; }, {}));
  t.en = () => t.ev(() => ACT.lang({ dataset: { v: 'en' } })); t.close = () => ctx.close(); return t;
}
T('PT-01', 'Every to-do count equals the saved records, and each link opens its page', async t => {
  await t.en(); await t.go(); const q = await t.todo(); const want = await t.ev(() => { const o = {}, a = apprItems(), put = (k, n) => { if (n) o[k] = n; }; ['adm', 'conc', 'job', 'priv'].forEach(k => put('principal/approvals?k=' + k, a.filter(x => x.k === k).length)); put('principal#section-attendance', S.sections.filter(s => !S.attendance[s.id] && !sectionToday(s.id)).length); return o; });
  for (const k of Object.keys(want)) assert.equal(q[k], want[k], k); assert.ok(Object.keys(want).length >= 4); const n = await t.p.locator('[data-testid=today-tasks] li').count(); assert.equal(+(await t.p.locator('[data-testid=today-tasks] .card-h .chip').innerText()), n);
  for (const h of Object.keys(q)) { await t.go(); await t.p.locator(`[data-testid=today-tasks] a[href="#/${h}"]`).first().click(); await t.p.waitForTimeout(80); assert.equal(await t.ev(() => route().path), h.split(/[?#]/)[0]); }
});
T('PT-02', 'Leave, substitutes and marks appear and disappear with the real work', async t => {
  await t.go(); await t.ev(() => { S.staffLeaves = []; S.substitutions = []; S.assessments = {}; rerender(); }); let q = await t.todo(); assert.ok(!('principal/leaveq' in q) && !('principal/grades' in q));
  await t.ev(() => { S.staffLeaves.push({ id: 'SLX', staffId: 'T05', type: 'CL', from: today(), to: today(), status: 'approved', reason: 'demo' }); rerender(); }); q = await t.todo(); assert.equal(q['principal/leaveq'], await t.ev(() => dayPeriods('T05', today()).filter(r => r.sec).length)); assert.match(await t.p.locator('[data-testid=today-tasks] li').first().innerHTML(), /class="small late"/);
  await t.ev(() => { S.assessments = { UT1: { draft: { phase: 'review' } }, '5B/UT1': { draft: { phase: 'returned' } } }; rerender(); }); assert.equal((await t.todo())['principal/grades'], 1);
});
T('PT-03', 'A closed day asks for no attendance or substitutes; nothing waiting says so', async t => {
  await t.en(); await t.at('2026-12-20T11:30'); await t.go(); const q = await t.todo(); assert.ok(!('principal#section-attendance' in q)); await t.ev(() => { S.enquiries = []; S.concessions = []; S.applications = []; S.dataRequests = []; S.staffLeaves = []; S.assessments = {}; rerender(); }); assert.equal(await t.p.locator('[data-testid=today-tasks] li').count(), 0); assert.match(await t.main(), /Nothing is waiting for you/);
});
T('PT-04', 'Overdue privacy requests come first and are marked', async t => {
  await t.en(); await t.go(); await t.ev(() => { S.staffLeaves = []; S.dataRequests = [{ id: 'D1', type: 'access', role: 'parent', status: 'submitted', at: '2026-11-01T10:00', due: '2026-12-01' }]; rerender(); }); assert.match(await t.p.locator('[data-testid=today-tasks] li').first().innerText(), /Privacy requests · 1\s+Overdue: 1/);
});
T('PT-05', 'Diary list matches each teacher; the page is read-only and never shows private notes', async t => {
  await t.en(); await t.go('teacher/diary'); const p = await t.ev(() => { const r = dayPeriods('T05', today()).find(r => r.sec); commit(() => diaPut(today(), r, { t: 'Fractions', n: 5, w: 'Group work', priv: { T05: 'SECRET' }, s: 'done', fin: true })); return r.p; });
  await t.go('principal/diary'); const m = await t.ev(() => [...new Set(teachOpts().map(o => o.t.id))].map(id => { const x = diaMonth(id); return [id, sum(x.map(o => o.done)), sum(x.map(o => o.n))]; })); assert.equal(m.length, 4); for (const [id, done, n] of m) assert.match(await t.p.locator(`[data-testid=diaries] li:has(a[href*="${id}"])`).innerText(), new RegExp(`Taught: ${done}/${n} periods`)); assert.equal(m.find(x => x[0] === 'T05')[1], 1);
  await t.p.locator('[data-testid=diaries] a[href*="T05"]').click(); await t.p.waitForSelector('[data-testid=diary]'); const x = await t.main(); assert.match(x, /Lesson 5 · Fractions/); assert.match(x, /Nothing written yet/); assert.ok(!(await t.p.content()).includes('SECRET"') && !x.includes('SECRET')); assert.equal(await t.p.locator('#main [data-act^=dia]').count(), 0);
  const was = await t.ev(() => JSON.stringify(S.diary)); await t.ev(([p]) => { for (const a of ['diaEdit', 'diaDone', 'diaCarry', 'diaUndo', 'diaHw', 'diaPrint']) { const el = document.createElement('button'); el.dataset.d = today(); el.dataset.p = p; ACT[a](el); } }, [p]); assert.equal(await t.ev(() => JSON.stringify(S.diary)), was); assert.equal(await t.p.locator('#dlg[open]').count(), 0);
  await t.p.locator('[data-testid=diary] a').first().click(); await t.p.waitForTimeout(80); assert.deepEqual(await t.ev(() => [route().path, route().q.get('t'), diaDay()]), ['principal/diary', 'T05', '2026-12-16']);
});
T('PT-06', 'Other roles cannot open the diary view or checklist, and an unknown teacher shows the list', async t => {
  await t.go('principal/diary?t=T99'); assert.equal(await t.p.locator('[data-testid=diaries]').count(), 1);
  for (const r of ['teacher', 'student', 'parent', 'clerk', 'trustee']) for (const h of ['principal/diary?t=T05', 'principal/inspection']) { await t.go(r); await t.p.evaluate(h => { location.hash = '#/' + h; }, h); await t.p.waitForTimeout(80); assert.equal(await t.p.locator('[data-testid=diaries],[data-testid=diary],[data-testid=inspection]').count(), 0, r + h); await t.ev(() => ACT.insEdit({ dataset: { id: 'att' } })); assert.equal(await t.p.locator('#dlg[open]').count(), 0); }
});
T('PT-07', 'The checklist needs a note to be checked, survives a reload and keeps an audit entry', async t => {
  await t.en(); await t.go('principal/inspection'); assert.match(await t.main(), /Checked: 0\/6/); await t.p.locator('[data-act=insEdit][data-id=drill]').click(); await t.p.selectOption('#in-s', 'ok'); await t.p.click('#dlg [type=submit]'); assert.match(await t.p.locator('#dlg').innerText(), /Write what was checked/); await t.p.fill('#in-note', 'Drill <b>held</b>'); await t.p.fill('#in-due', ''); await t.p.click('#dlg [type=submit]'); assert.equal(await t.p.locator('#dlg[open]').count(), 1); await t.p.fill('#in-due', '2026-12-20'); await t.p.click('#dlg [type=submit]');
  await t.p.reload(); await t.ready(); await t.go('principal/inspection'); assert.match(await t.main(), /Checked: 1\/6[\s\S]*Drill <b>held<\/b>/); assert.equal(await t.ev(() => S.audit[0].entity + S.audit[0].recordId), 'inspectiondrill');
  await t.p.locator('[data-act=insEdit][data-id=room]').click(); await t.p.selectOption('#in-s', 'na'); await t.p.click('#dlg [type=submit]'); assert.match(await t.main(), /Checked: 1\/5/);
});
T('PT-08', 'An item past its date is overdue here and in the to-do list until it is checked', async t => {
  await t.en(); await t.go('principal/inspection'); await t.p.locator('[data-act=insEdit][data-id=staff]').click(); await t.p.fill('#in-due', '2026-12-16'); await t.p.click('#dlg [type=submit]'); assert.match(await t.main(), /Staff records\s+Overdue/); await t.go(); assert.equal((await t.todo())['principal/inspection'], 1);
  await t.go('principal/inspection'); await t.p.locator('[data-act=insEdit][data-id=staff]').click(); await t.p.selectOption('#in-s', 'ok'); await t.p.fill('#in-note', 'Seen'); await t.p.click('#dlg [type=submit]'); await t.go(); assert.ok(!('principal/inspection' in await t.todo()));
});
T('PT-09', 'A failed save, a locked screen and forged values change nothing', async t => {
  await t.go('principal/inspection'); const was = await t.ev(() => JSON.stringify(S.inspect)); const send = x => t.ev(x => { const f = document.createElement('form'); for (const k in x) f.insertAdjacentHTML('beforeend', `<div class="f"><input name="${k}" value="${x[k]}"></div>`); FORMS.ins(f); }, { id: 'att', s: 'todo', by: 'clerk', due: '2026-12-20', note: '', ...x });
  for (const x of [{ id: '__proto__' }, { id: 'zz' }, { s: 'zz' }, { by: 'parent' }, { due: '2026-02-30' }]) await send(x); assert.equal(await t.ev(() => JSON.stringify(S.inspect)), was);
  await t.p.locator('[data-act=insEdit][data-id=att]').click(); await t.p.fill('#in-note', 'Keep me'); await t.ev(() => { window.SI = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; }); await t.p.click('#dlg [type=submit]'); assert.equal(await t.ev(() => JSON.stringify(S.inspect)), was); assert.equal(await t.p.inputValue('#in-note'), 'Keep me');
  await t.ev(() => { Storage.prototype.setItem = SI; LOCK.locked = true; }); await send({}); assert.equal(await t.ev(() => JSON.stringify(S.inspect)), was);
});
for (const lang of ['gu', 'en']) T('PT-10-' + lang, `No overflow or missing translation at 320–1440 px and 200% text (${lang})`, async t => {
  await t.ev(v => ACT.lang({ dataset: { v } }), lang); await t.go('principal/inspection'); await t.ev(() => { principalWrite(() => { S.inspect = { drill: { s: 'todo', by: 'clerk', due: '2026-12-01', note: 'Long note '.repeat(12), at: nowISO() } }; }); const s = document.createElement('style'); s.id = 'wide'; s.disabled = true; s.textContent = '*{font-family:"DejaVu Sans",Verdana,sans-serif!important}'; document.head.append(s); });
  for (const h of ['principal', 'principal/diary', 'principal/diary?t=T05', 'principal/inspection']) { await t.go(h); for (const [w, z, wide] of [[320, ''], [390, ''], [768, ''], [1440, ''], [390, '200%'], [320, '200%'], [320, '200%', 1]]) { await t.p.setViewportSize({ width: w, height: 844 }); const o = await t.ev(([z, wide]) => { document.querySelector('#wide').disabled = !wide; document.documentElement.style.fontSize = z; return document.documentElement.scrollWidth - innerWidth; }, [z, wide]); assert.ok(o <= 0, `${h} ${w} ${z} ${wide || ''} +${o}`); } await t.ev(() => { document.documentElement.style.fontSize = ''; document.querySelector('#wide').disabled = true; });
    if (lang === 'en') { if (h === 'principal/inspection') await t.ev(() => ACT.insEdit({ dataset: { id: 'drill' } })); assert.deepEqual(await t.ev(h => { const m = document.querySelector('#main').cloneNode(true); if (h.endsWith('T05')) m.querySelector('h1,.kick') && m.querySelectorAll('.kick').forEach(e => e.remove()); const s = h === 'principal' ? m.querySelector('[data-testid=today-tasks]').textContent : m.innerText + document.querySelector('#dlg').innerText; const names = S.staff.map(x => x.name).join(' '); return (s.match(/[\u0a80-\u0aff]+/g) || []).filter(w => !names.includes(w)); }, h), [], h); await t.ev(() => closeDlg()); } }
});
(async () => {
  const b = await chromium.launch(); let bad = 0; const queue = cases.slice(), out = {};
  await Promise.all([0, 1, 2, 3].map(async () => { for (let c; (c = queue.shift());) { const t = await open(b); try { await c.fn(t); assert.deepEqual(t.errs, []); out[c.id] = 'PASS ' + c.id + ' ' + c.title; } catch (e) { bad++; out[c.id] = 'FAIL ' + c.id + ' ' + c.title + '\n  ' + String(e.message).slice(0, 500); } await t.close().catch(() => {}); } }));
  cases.forEach(c => console.log(out[c.id])); await b.close(); console.log(`Principal tools: ${cases.length - bad} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
})();
