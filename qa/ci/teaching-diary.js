/* Teaching diary: plans follow the timetable, only the right teacher can write, carry forward and undo, private notes, monthly counts.
   Usage: node qa/ci/teaching-diary.js [index.html] */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('node:assert/strict');
const file = path.resolve(process.argv[2] || path.join(__dirname, '../../index.html')); const cases = [];
const T = (id, title, fn) => cases.push({ id, title, fn });

async function open(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', offline: true }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const t = { p, errs: [] }; p.on('pageerror', e => t.errs.push(e.message));
  t.at = s => p.clock.setFixedTime(new Date(s + ':00+05:30')); await t.at('2026-12-17T14:05'); /* a Thursday */
  await p.goto('file://' + file, { timeout: 60000 }); t.ready = () => p.waitForFunction(() => typeof ACT === 'object' && !!S && !!document.querySelector('#main h1'), null, { timeout: 60000 }); await t.ready();
  t.ev = (f, a) => p.evaluate(f, a);
  t.go = (d = '', tid = 'T05', sec = '5A', hash = 'teacher/diary') => t.ev(({ d, tid, sec, hash }) => { const r = hash.split('/')[0]; if (SES.role !== r) ACT.setRole({ dataset: { role: r } }); if (r === 'teacher') { SES.tid = tid; SES.tsec = sec; } history.replaceState(null, '', '#/' + hash + (d && '?d=' + d)); rerender(); document.querySelectorAll('.toast').forEach(e => e.remove()); }, { d, tid, sec, hash });
  t.call = (a, d, p) => t.ev(([a, d, p]) => { const el = document.createElement('button'); Object.assign(el.dataset, { d, p }); ACT[a](el); }, [a, d, String(p)]);
  t.periods = (d, tid = 'T05') => t.ev(([d, tid]) => dayPeriods(tid, d).filter(r => r.sec), [d, tid]);
  t.write = async (d, p, x = {}) => { await t.call('diaEdit', d, p); await t.p.fill('#di-t', x.t ?? 'Fractions'); await t.p.fill('#di-n', x.n ?? '5'); await t.p.fill('#di-w', x.w ?? 'Group work'); if (x.v != null) await t.p.fill('#di-v', x.v); for (const k of ['done', 'fin']) if (x[k]) await t.p.check(`#dlg [name=${k}]`); await t.p.click('#dlg [type=submit]'); };
  t.all = () => t.ev(() => JSON.stringify(S.diary || {})); t.get = (d, r) => t.ev(([d, r]) => diaGet(d, r) || null, [d, r]);
  t.open = () => t.p.locator('#dlg[open]').count(); t.en = () => t.ev(() => ACT.lang({ dataset: { v: 'en' } })); t.close = () => ctx.close(); return t;
}
const D = '2026-12-17', N = '2026-12-18', B = '2026-12-16';

T('DY-01', 'Rows match the timetable for all four teachers; holidays are skipped when moving between days', async t => {
  for (const [tid, sec] of [['T05', '5A'], ['T11', '5A'], ['T09', '5B'], ['T02', '5B']]) for (const d of [B, D, N, '2026-12-19']) { await t.go(d, tid, sec); assert.equal(await t.p.locator('[data-testid=diary] li').count(), (await t.periods(d, tid)).length, tid + d); }
  await t.go('2026-12-24'); assert.deepEqual(await t.p.locator('[data-testid=diary] a').evaluateAll(e => e.map(x => x.hash.split('=')[1])), await t.ev(() => ['2026-12-23', today(), nextSchoolDay('2026-12-24')])); assert.notEqual(await t.ev(() => nextSchoolDay('2026-12-24')), '2026-12-25');
});
T('DY-02', 'A bad or closed day in the address falls back to today, or the next school day', async t => {
  for (const d of ['abc', '2026-13-45', '2026-12-25', '2020-01-01', '2030-01-01', '<b>']) { await t.go(encodeURIComponent(d)); assert.equal(await t.ev(() => diaDay()), D, d); }
  await t.at('2026-12-20T11:00'); await t.go(); assert.equal(await t.ev(() => diaDay()), await t.ev(() => nextSchoolDay('2026-12-20')));
});
T('DY-03', 'Topic and lesson number are checked; the entry survives a reload and shows on Today', async t => {
  await t.en(); await t.go(D); const [r] = await t.periods(D); await t.call('diaEdit', D, r.p); await t.p.click('#dlg [type=submit]'); assert.match(await t.p.locator('#dlg .err').first().innerText(), /Write the topic/);
  await t.p.fill('#di-t', 'Fractions <b>x</b>'); for (const n of ['0', 'x', '-1']) { await t.p.fill('#di-n', n); await t.p.click('#dlg [type=submit]'); assert.equal(await t.open(), 1, n); } await t.p.fill('#di-n', '૫'); await t.p.click('#dlg [type=submit]'); assert.equal(await t.open(), 0);
  await t.p.reload(); await t.ready(); const e = await t.get(D, r); assert.deepEqual([e.t, e.n, e.s, e.by], ['Fractions <b>x</b>', 5, 'plan', 'T05']); await t.go(D); assert.match(await t.p.locator('[data-testid=diary]').innerText(), /Lesson 5 · Fractions <b>x<\/b>/); await t.go('', 'T05', '5A', 'teacher/today'); assert.match(await t.p.locator('[data-testid=today-periods]').innerText(), /Lesson 5 · Fractions/);
});
T('DY-04', 'Marking taught works for today and earlier, never for a future day', async t => {
  await t.go(D); const [a] = await t.periods(D), [b] = await t.periods(N); await t.write(D, a.p); await t.p.locator('[data-act=diaDone]').click(); assert.equal((await t.get(D, a)).s, 'done');
  await t.go(N); await t.call('diaEdit', N, b.p); assert.equal(await t.p.locator('#dlg [type=checkbox]').count(), 0); await t.p.fill('#di-t', 'Next'); await t.p.click('#dlg [type=submit]'); assert.equal(await t.p.locator('[data-act=diaDone]').count(), 0); await t.call('diaDone', N, b.p); assert.equal((await t.get(N, b)).s, 'plan');
});
T('DY-05', 'Carry forward uses the next free period of the same class and subject; Undo brings edits back', async t => {
  await t.go(D); const [a] = await t.periods(D); await t.write(D, a.p, { v: 'mine' }); const want = await t.ev(([d, r]) => { const n = diaNext(d, r); return [n.d, n.r]; }, [D, a]); assert.deepEqual([want[1].sec, want[1].subject], [a.sec, a.subject]); assert.ok(want[0] > D || want[1].p > a.p);
  await t.p.locator('[data-act=diaCarry]').click(); assert.equal((await t.get(D, a)).s, 'carry'); assert.equal((await t.get(...want)).t, 'Fractions'); await t.call('diaEdit', D, a.p); assert.equal(await t.open(), 0, 'a carried entry is closed');
  await t.go(want[0]); await t.write(want[0], want[1].p, { t: 'Fractions again' }); await t.go(D); await t.p.locator('[data-act=diaUndo]').click(); assert.equal(await t.get(...want), null); const e = await t.get(D, a); assert.deepEqual([e.t, e.s, e.to, e.priv.T05], ['Fractions again', 'plan', undefined, 'mine']);
});
T('DY-06', 'Undo is refused once the new period is taught; carrying never overwrites a plan', async t => {
  await t.at('2026-12-19T14:00'); const [a] = await t.periods(B); await t.go(B); const n = await t.ev(([d, r]) => { const n = diaNext(d, r); return [n.d, n.r]; }, [B, a]); await t.go(n[0]); await t.write(n[0], n[1].p, { t: 'Already planned' }); await t.go(B); await t.write(B, a.p); await t.call('diaCarry', B, a.p);
  assert.equal((await t.get(...n)).t, 'Already planned'); const to = (await t.get(B, a)).to; await t.ev(k => commit(() => { S.diary[k].s = 'done'; }), to); await t.call('diaUndo', B, a.p); assert.equal((await t.get(B, a)).s, 'carry');
});
T('DY-07', 'Other teachers, roles, a locked screen and periods that are not theirs cannot write', async t => {
  await t.go(D); const [a] = await t.periods(D); await t.write(D, a.p); const was = await t.all(); const all = async (w, ps = [a.p]) => { for (const x of ['diaEdit', 'diaDone', 'diaCarry', 'diaUndo', 'diaHw']) for (const p of ps) await t.call(x, D, p); assert.equal(await t.open(), 0, w); assert.equal(await t.all(), was, w); };
  const free = (await t.periods(D, 'T02')).map(r => r.p); await t.go(D, 'T02', '5B'); await all('T02', [1, 2, 3, 4, 5, 6, 9].filter(p => !free.includes(p))); for (const r of ['student', 'parent', 'principal']) { await t.go('', '', '', r); await all(r); } await t.go(D); await t.ev(() => { LOCK.locked = true; }); await all('locked');
});
T('DY-08', 'A substitute sees the plan and records it; private notes stay with the writer', async t => {
  await t.en(); await t.go(D); const [a, sub] = await t.ev(() => { for (const r of dayPeriods('T05', today()).filter(r => r.sec)) for (const x of [['T11', '5A'], ['T09', '5B'], ['T02', '5B']]) if (!dayPeriods(x[0], today()).find(y => y.p === r.p && y.sec)) return [r, x]; }); await t.write(D, a.p, { v: 'SECRET-T05' });
  await t.ev(([a, s]) => commit(() => S.substitutions.push({ id: 'SUB-T', date: today(), absentId: 'T05', subId: s, period: a.p, sectionId: a.sec, subject: a.subject, status: 'pending' })), [a, sub[0]]);
  await t.go(D); assert.equal(await t.p.locator(`[data-testid=diary] [data-p="${a.p}"]`).count(), 0); assert.match(await t.p.locator('[data-testid=diary]').innerText(), /Taken by another teacher/); const was = await t.all(); await t.call('diaEdit', D, a.p); assert.equal(await t.open(), 0);
  await t.go(D, ...sub); const m = await t.p.locator('#main').innerText(); assert.match(m, /Fractions/); assert.ok(!m.includes('SECRET')); await t.call('diaEdit', D, a.p); assert.equal(await t.p.inputValue('#di-v'), ''); await t.ev(() => closeDlg()); assert.equal(await t.p.locator(`[data-act=diaCarry][data-p="${a.p}"]`).count(), 0); await t.call('diaDone', D, a.p);
  const e = await t.get(D, a); assert.deepEqual([e.s, e.by, e.priv.T05], ['done', sub[0], 'SECRET-T05']); assert.notEqual(await t.all(), was); await t.go(D); assert.match(await t.p.locator('[data-testid=diary]').innerText(), /Written by/); assert.match(await t.p.locator('[data-testid=diary]').innerText(), /SECRET-T05/);
  for (const r of ['student', 'parent', 'principal', 'principal/sms', 'principal/audit']) { await t.go('', '', '', r); assert.ok(!(await t.p.locator('body').innerText()).includes('SECRET'), r); }
});
T('DY-09', 'This month counts only past timetable periods, and unwritten periods are not taught', async t => {
  await t.en(); await t.go(D); const [a] = await t.periods(D); await t.write(D, a.p, { fin: true }); await t.write(N, (await t.periods(N))[0].p, {}); const m = await t.ev(() => diaMonth());
  const want = await t.ev(([a, D]) => { let n = 0; for (let d = '2026-12-01'; d <= D; d = addDays(d, 1)) if (isSchoolDay(d)) n += dayPeriods('T05', d).filter(r => r.sec === a.sec && r.subject === a.subject && !r.duty && !r.cover).length; return n; }, [a, D]);
  const o = m.find(x => x.r.sec === a.sec && x.r.subject === a.subject); assert.deepEqual([o.n, o.done, o.fin], [want, 1, [5]]); assert.equal(m.reduce((s, x) => s + x.done, 0), 1); assert.match(await t.p.locator('[data-testid=diary-month]').innerText(), new RegExp(`Taught: 1/${want} periods`));
});
T('DY-10', 'When saving fails nothing changes and the typed text stays', async t => {
  await t.go(D); const [a, b] = await t.periods(D); await t.write(D, a.p); const was = await t.all(); await t.ev(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  for (const x of ['diaDone', 'diaCarry']) { await t.call(x, D, a.p); assert.equal(await t.all(), was, x); } await t.write(D, b.p, { t: 'Keep me' }); assert.equal(await t.all(), was); assert.equal(await t.p.inputValue('#di-t'), 'Keep me');
});
T('DY-11', 'A timetable change while the form is open is refused, and the old entry is not shown for another subject', async t => {
  await t.go(D); const [a] = await t.periods(D); await t.write(D, a.p); await t.call('diaEdit', D, a.p); const was = await t.all(); await t.ev(([a]) => { const c = S.timetable.grid[a.sec].thu[a.p - 1]; c.teacherId = 'T12'; }, [a]); await t.p.click('#dlg [type=submit]'); assert.equal(await t.open(), 0); assert.equal(await t.all(), was);
  await t.ev(([a]) => { const c = S.timetable.grid[a.sec].thu[a.p - 1]; c.teacherId = 'T05'; c.subject = 'ચિત્ર'; rerender(); }, [a]); assert.ok(!(await t.p.locator('[data-testid=diary]').innerText()).includes('Fractions'));
});
T('DY-12', 'Give homework fills the homework form for this class only and publishes nothing', async t => {
  const d = await t.ev(() => { for (let x = '2026-12-01'; ; x = nextSchoolDay(x)) { const r = dayPeriods('T05', x).find(r => r.sec === '5A'); if (r) return [x, r]; } }); await t.go(d[0]); await t.write(d[0], d[1].p); const n = await t.ev(() => S.homework.length); await t.p.locator('[data-act=diaHw]').click(); await t.p.waitForFunction(() => (document.querySelector('#hw-t') || {}).value);
  assert.match(await t.p.inputValue('#hw-t'), /Fractions/); assert.equal(await t.p.inputValue('#hw-s'), d[1].subject); assert.equal(await t.ev(() => S.homework.length), n);
});
T('DY-13', 'The printed week has every period and no private notes', async t => {
  await t.ev(() => { window.print = () => {}; }); await t.go(D); const [a] = await t.periods(D); await t.write(D, a.p, { v: 'SECRET-T05' }); await t.p.locator('[data-act=diaPrint]').click(); const n = await t.ev(() => ['14', '15', '16', '17', '18', '19'].map(x => '2026-12-' + x).filter(x => isSchoolDay(x)).reduce((s, x) => s + dayPeriods('T05', x).filter(r => r.sec && (r.duty || !r.cover)).length, 0));
  assert.equal(await t.p.locator('#print tbody tr').count(), n); const h = await t.ev(() => document.querySelector('#print').textContent); assert.ok(h.includes('Fractions') && !h.includes('SECRET'));
});
for (const lang of ['gu', 'en']) T('DY-14-' + lang, `No overflow or missing translation at 320–1440 px and 200% text (${lang})`, async t => {
  await t.ev(v => ACT.lang({ dataset: { v } }), lang); await t.go(D); const ps = await t.periods(D); await t.write(D, ps[0].p, { fin: true, v: 'Note' }); await t.write(D, ps[1].p); await t.call('diaCarry', D, ps[1].p); await t.write(D, ps[2].p); await t.ev(() => { const s = document.createElement('style'); s.id = 'wide'; s.disabled = true; s.textContent = '*{font-family:"DejaVu Sans",Verdana,sans-serif!important}'; document.head.append(s); });
  for (const [h, r] of [['teacher/diary', D], ['teacher/today', ''], ['student', ''], ['parent', '']]) {
    await t.go(r, 'T05', '5A', h); for (const [w, z, wide] of [[320, ''], [390, ''], [768, ''], [1440, ''], [390, '200%'], [320, '200%'], [320, '200%', 1]]) { await t.p.setViewportSize({ width: w, height: 844 }); const o = await t.ev(([z, wide]) => { document.querySelector('#wide').disabled = !wide; document.documentElement.style.fontSize = z; return document.documentElement.scrollWidth - innerWidth; }, [z, wide]); assert.ok(o <= 0, `${h} ${w} ${z} ${wide ? 'wide letters' : ''} +${o}`); }
    await t.ev(() => { document.documentElement.style.fontSize = ''; document.querySelector('#wide').disabled = true; });
    if (lang === 'en' && h === 'teacher/diary') { await t.call('diaEdit', D, ps[2].p); assert.deepEqual(await t.ev(() => (document.querySelector('#main').innerText + document.querySelector('#dlg').innerText).match(/[\u0a80-\u0aff]+/g) || []), []); await t.ev(() => closeDlg()); }
  }
});

(async () => {
  const b = await chromium.launch(); let bad = 0; const queue = cases.slice(), out = {};
  await Promise.all([0, 1, 2, 3].map(async () => { for (let c; (c = queue.shift());) { const t = await open(b); try { await c.fn(t); assert.deepEqual(t.errs, []); out[c.id] = 'PASS ' + c.id + ' ' + c.title; } catch (e) { bad++; out[c.id] = 'FAIL ' + c.id + ' ' + c.title + '\n  ' + String(e.message).slice(0, 500); } await t.close().catch(() => {}); } }));
  cases.forEach(c => console.log(out[c.id])); await b.close(); console.log(`Teaching diary: ${cases.length - bad} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
})();
