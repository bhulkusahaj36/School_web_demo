/* The teacher's Today screen: periods, waiting work and holidays, compared with the saved records.
   Usage: node qa/ci/teacher-today.js [index.html] */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('node:assert/strict');
const file = path.resolve(process.argv[2] || path.join(__dirname, '../../index.html')); const cases = [];
const T = (id, title, fn) => cases.push({ id, title, fn });

async function open(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', offline: true }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const t = { p, errs: [] }; p.on('pageerror', e => t.errs.push(e.message));
  t.at = s => p.clock.setFixedTime(new Date(s + ':00+05:30')); await t.at('2026-12-17T11:05'); /* a Thursday, period 1 */
  await p.goto('file://' + file, { timeout: 60000 }); await p.waitForFunction(() => typeof ACT === 'object' && !!S && !!document.querySelector('#main h1'), null, { timeout: 60000 });
  t.ev = (f, a) => p.evaluate(f, a);
  t.as = (tid, sec, hash = 'teacher/today') => t.ev(({ tid, sec, hash }) => { if (SES.role !== 'teacher') ACT.setRole({ dataset: { role: 'teacher' } }); SES.tid = tid; SES.tsec = sec; UI.att = null; if (location.hash !== '#/' + hash) location.hash = '#/' + hash; rerender(); }, { tid, sec, hash }).then(() => p.waitForTimeout(80));
  t.draw = () => t.ev(() => rerender());
  t.tasks = () => p.locator('[data-testid=today-tasks] li').evaluateAll(e => e.map(x => ({ t: x.querySelector('b').textContent, s: x.querySelector('.small').textContent, to: x.querySelector('a').getAttribute('href'), pri: x.querySelector('a').classList.contains('pri') })));
  t.count = () => p.locator('[data-testid=today-tasks] .card-h .chip').innerText();
  t.rows = () => p.locator('[data-testid=today-periods] li').evaluateAll(e => e.map(x => ({ k: x.className, t: x.innerText.replace(/\s+/g, ' ') })));
  t.en = () => t.ev(() => ACT.lang({ dataset: { v: 'en' } }));
  t.close = () => ctx.close(); return t;
}
const ALL = [['T05', '5A'], ['T11', '5A'], ['T09', '5B'], ['T02', '5B']];

T('TD-01', 'A teacher starts on Today; attendance is one tap away', async t => {
  await t.ev(() => ACT.setRole({ dataset: { role: 'teacher' } })); await t.p.waitForFunction(() => location.hash === '#/teacher/today');
  assert.deepEqual(await t.p.locator('#bnav > *').evaluateAll(e => e.map(x => x.getAttribute('href'))), ['#/teacher/today', '#/teacher', '#/teacher/homework', '#/teacher/marks', null]);
  assert.equal(await t.p.locator('#main .btn.pri[href]').count(), 1);
  await t.p.locator('[data-testid=today-tasks] a[href="#/teacher"]').click(); await t.p.locator('#main [data-act=attReview]').waitFor();
});
T('TD-02', 'Periods match the timetable for all four teachers', async t => {
  await t.en(); for (const [tid, sec] of ALL) {
    await t.as(tid, sec); const want = await t.ev(() => ttCellsOf(S.timetable.grid, ME.teacher, 'thu').map(c => c.p)); const rows = await t.rows();
    assert.equal(rows.length, 6); assert.deepEqual(rows.map((r, i) => /Free period/.test(r.t) ? 0 : i + 1).filter(Boolean), want, tid);
  }
});
T('TD-03', '"Now" and "Next" follow the clock', async t => {
  await t.as('T05', '5A'); for (const [h, i, k] of [['07:00', 0, 'next'], ['10:44', 0, 'next'], ['10:45', 0, 'now'], ['11:34', 0, 'now'], ['11:35', 1, 'now'], ['13:30', 3, 'next'], ['15:45', 5, 'now']]) {
    await t.at('2026-12-17T' + h); await t.draw(); const r = await t.rows(); assert.deepEqual(r.map((x, n) => /now|next/.test(x.k) ? [n, x.k] : 0).filter(Boolean), [[i, k]], h); assert.ok(r.slice(0, i).every(x => x.k === 'past'), h);
  }
  await t.at('2026-12-17T18:00'); await t.draw(); assert.ok((await t.rows()).every(x => !x.k)); await t.en(); assert.match(await t.p.locator('#main').innerText(), /No more periods today/);
});
T('TD-04', 'Saturday uses the morning timetable', async t => {
  await t.at('2026-12-19T07:50'); await t.as('T05', '5A'); const n = await t.ev(() => [S.periods.sat.length, gu(hm12(S.periods.sat[0].start).t)]); const r = await t.rows();
  assert.equal(r.length, n[0]); assert.ok(r[0].t.includes(n[1])); assert.equal(r[0].k, 'now');
});
T('TD-05', 'A holiday and a Sunday show no attendance task and the next school day', async t => {
  for (const d of ['2026-12-25', '2026-12-20']) {
    await t.at(d + 'T11:00'); await t.as('T05', '5A'); const s = await t.tasks(); assert.ok(!s.some(x => x.to === '#/teacher'), d); assert.equal(await t.p.locator('#main [data-act=satIn]').count(), 0);
    assert.ok(await t.ev(() => document.querySelector('[data-testid=today-periods] h2').innerText.includes(fmtDate(nextSchoolDay(today()))))); assert.ok((await t.rows()).every(x => !x.k));
  }
});
T('TD-06', 'Attendance: not started, unfinished, then done with the saved counts', async t => {
  await t.en(); await t.as('T05', '5A'); let x = (await t.tasks())[0]; assert.deepEqual([x.t, x.s, x.pri], ['Take attendance', '5-A · 24 learners', true]);
  await t.p.locator('[data-testid=today-tasks] a[href="#/teacher"]').click(); await t.p.locator('#main .roll li').first().locator('[data-v=A]').click();
  await t.as('T05', '5A'); x = (await t.tasks())[0]; assert.deepEqual([x.t, x.s], ['Attendance not finished', '23 learners left']); const n = +await t.count();
  await t.p.locator('[data-testid=today-tasks] a[href="#/teacher"]').click(); await t.p.locator('[data-act=attResume]').click(); await t.p.locator('[data-act=attAllP]').click(); if (await t.p.locator('#dlg[open]').count()) await t.p.locator('#dlg [data-act=confirmOk]').click();
  await t.p.locator('[data-act=attReview]').click(); await t.p.locator('[data-act=attSubmit]').click();
  await t.as('T05', '5A'); x = (await t.tasks())[0]; const m = await t.ev(() => { const k = S.attendance['5A'][today()].marks; return [...'PAL'].map(c => k.split(c).length - 1); });
  assert.deepEqual([x.t, x.s, x.pri], ['Attendance done', `Present ${m[0]} · Absent ${m[1]} · Leave ${m[2]}`, false]); assert.equal(+await t.count(), n - 1);
});
T('TD-07', 'Leave requests reach only the class teacher and go away once decided', async t => {
  const has = async () => (await t.tasks()).some(x => x.to === '#/teacher/leaves'); await t.as('T11', '5A'); assert.equal(await has(), false); assert.ok(!(await t.tasks()).some(x => x.to === '#/teacher'));
  await t.as('T05', '5A'); assert.equal(await has(), true); await t.as('T05', '5A', 'teacher/leaves'); await t.ev(() => S.leaves.filter(l => l.status === 'pending' && stu(l.studentId).sectionId === '5A').forEach(l => ACT.leaveDecide({ dataset: { id: l.id, v: 'approved' } }))); await t.as('T05', '5A'); assert.equal(await has(), false);
});
T('TD-08', 'Homework lists only this teacher\'s work, with the real numbers left and to check', async t => {
  const hw = async () => (await t.tasks()).filter(y => y.to.startsWith('#/teacher/homework?h='));
  await t.en(); for (const [tid, sec] of ALL) {
    await t.as(tid, sec); const r = await t.ev(() => hwFor(mySec()).filter(h => hwMine(h)).map(h => { const left = roster(mySec()).filter(s => !h.done[s.id]).length; return { id: h.id, left, check: roster(mySec()).length - left }; })); const x = await hw();
    assert.equal(x.length, Math.min(3, r.length), tid); x.forEach(y => { const h = r.find(h => y.to.endsWith('=' + h.id)); assert.ok(y.s.endsWith([h.left && `${h.left} not done`, h.check && `${h.check} to check`].filter(Boolean).join(' · ')), tid + y.s); });
  }
  await t.ev(() => S.homework.forEach(h => roster(h.sectionId).forEach(s => { hwPass(h, s.id); }))); await t.as('T05', '5A'); assert.equal((await hw()).length, 0);
});
T('TD-09', 'A returned marks draft appears for its teachers only', async t => {
  await t.en(); await t.as('T09', '5B', 'teacher/marks'); const ok = await t.ev(() => { const e = S.exams.find(x => asExam(x.id)); const id = asKey('5B', e.id); return [id, !!asRec(id)]; });
  await t.p.selectOption('#mx', ok[0].split('/').pop()); await t.p.waitForTimeout(100); const b = t.p.locator('#main [data-act=asStart]'); await b.first().click(); await t.p.locator('#dlg [data-act=confirmOk]').click();
  const made = await t.ev(id => { const r = asRec(id); return !!(r && r.draft); }, ok[0]); if (!made) await t.ev(id => { throw new Error('no draft for ' + id); }, ok[0]);
  const row = async () => (await t.tasks()).filter(x => x.to === '#/teacher/marks'); await t.as('T09', '5B'); assert.equal((await row())[0].s, 'Ready to send for review');
  await t.ev(id => { const d = asRec(id).draft; d.cells[d.ids[0]][0] = null; }, ok[0]); await t.as('T09', '5B'); assert.equal((await row())[0].s, 'Marks missing: 1');
  await t.ev(id => { asRec(id).draft.phase = 'returned'; }, ok[0]); await t.as('T09', '5B'); assert.equal((await row())[0].s, 'Returned for revision');
  await t.as('T05', '5A'); assert.equal((await row()).length, 0);
  await t.ev(id => { asRec(id).draft.phase = 'review'; }, ok[0]); await t.as('T09', '5B'); assert.equal((await row())[0].s, 'Waiting for the principal'); const n = +await t.count(); await t.ev(id => { delete asRec(id).draft; }, ok[0]); await t.as('T09', '5B'); assert.equal(+await t.count(), n);
});
T('TD-10', 'Substitute duty and covered periods are shown in the right rows', async t => {
  await t.en(); const c = await t.ev(() => { S.substitutions = S.substitutions.filter(s => s.date !== today()); const free = [1, 2, 3, 4, 5, 6].find(p => !ttCellsOf(S.timetable.grid, 'T05', 'thu').some(x => x.p === p)); const own = ttCellsOf(S.timetable.grid, 'T05', 'thu')[0]; const other = S.staff.filter(s => ['T09', 'T02', 'T11'].includes(s.id)).flatMap(s => ttCellsOf(S.timetable.grid, s.id, 'thu').map(x => ({ ...x, id: s.id }))).find(x => x.p === (free || own.p));
    S.substitutions.push({ id: 'q1', date: today(), period: other.p, sectionId: other.sec, subject: other.subject, absentId: other.id, subId: 'T05' }); return { cls: { T09: '5B', T02: '5B', T11: '5A' }[other.id], p: other.p, sec: other.sec.replace(/(\d)/, '$1-'), oid: other.id }; });
  await t.as('T05', '5A'); let r = (await t.rows())[c.p - 1].t; assert.ok(r.includes('Substitute') && r.includes(c.sec), r);
  await t.as(c.oid, c.cls); r = (await t.rows())[c.p - 1].t; assert.match(r, /Covered by/);
});
T('TD-11', 'Reading a notice removes it; with nothing left the list says so', async t => {
  await t.en(); await t.as('T02', '5B'); assert.ok((await t.tasks()).some(x => x.to === '#/teacher/notices'));
  await t.ev(() => { noticesFor('teacher').forEach(n => { n.ackRequired = false; }); S.homework = []; S.assessments = {}; }); await t.as('T02', '5B');
  assert.deepEqual(await t.tasks(), []); assert.equal(await t.count(), '0'); assert.match(await t.p.locator('[data-testid=today-tasks]').innerText(), /Nothing is waiting for you/);
});
T('TD-12', 'Approved staff leave is stated, and check-in works from here', async t => {
  await t.en(); await t.as('T05', '5A'); await t.p.locator('#main [data-act=satIn]').click(); if (await t.p.locator('#dlg[open] [data-act=confirmOk]').count()) await t.p.locator('#dlg [data-act=confirmOk]').click(); await t.p.waitForTimeout(100);
  assert.match(await t.p.locator('[data-testid=home-checkin]').innerText(), /Checked in/);
  await t.ev(() => { const r = S.staffAttendance; attOf(today(), 'T09'); (r[today()] = r[today()] || {}).T09 = { status: 'L' }; }); await t.as('T09', '5B'); assert.match(await t.p.locator('#main').innerText(), /approved leave today/i);
});
T('TD-13', 'The open page moves on when a period ends', async t => {
  await t.close(); const ctx = await t.p.context().browser().newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', offline: true }); const p = await ctx.newPage();
  await p.clock.install({ time: new Date('2026-12-17T11:34:30+05:30') }); await p.goto('file://' + file); await p.waitForFunction(() => typeof ACT === 'object' && !!S && !!document.querySelector('#main h1')); await p.evaluate(() => ACT.setRole({ dataset: { role: 'teacher' } }));
  const now = () => p.locator('[data-testid=today-periods] li').evaluateAll(e => e.findIndex(x => x.className === 'now')); await p.locator('[data-testid=today-periods]').waitFor(); assert.equal(await now(), 0); await p.clock.runFor(50000); assert.equal(await now(), 1); await ctx.close();
});
for (const lang of ['gu', 'en']) T('TD-14-' + lang, `No overflow or missing translation at 320–1440 px (${lang})`, async t => {
  await t.ev(v => ACT.lang({ dataset: { v } }), lang); const over = () => t.ev(() => document.documentElement.scrollWidth - innerWidth);
  for (const d of ['2026-12-17T11:05', '2026-12-25T11:05']) for (const [tid, sec] of ALL) {
    await t.at(d); await t.as(tid, sec); for (const w of [320, 360, 768, 1440]) { await t.p.setViewportSize({ width: w, height: 844 }); assert.ok(await over() <= 0, `${tid} ${w}`); }
    if (lang === 'en') assert.deepEqual(await t.ev(() => { const n = new Set(allRoster('5A').concat(allRoster('5B')).flatMap(s => [s.name, s.surname])); return document.querySelector('#main').innerText.match(/[\u0a80-\u0aff]+/g)?.filter(x => !n.has(x)) || []; }), [], tid);
  }
  await t.at('2026-12-17T11:05'); await t.as('T05', '5A'); await t.p.setViewportSize({ width: 320, height: 844 }); await t.ev(() => { document.documentElement.style.fontSize = '200%'; }); assert.ok(await over() <= 0, '200% text');
});
T('TD-16', 'Taking and correcting attendance shows whole English sentences, never half-translated ones', async t => {
  await t.en(); const left = async at => assert.deepEqual(await t.ev(() => { const n = new Set(JSON.stringify([S.students, S.peers, S.staff]).match(/[\u0a80-\u0aff]+/g)); return ['#main', '#dlg', '#toasts'].flatMap(q => document.querySelector(q)?.innerText.match(/[\u0a80-\u0aff]+/g) || []).filter(x => !n.has(x)); }), [], at);
  await t.ev(() => ACT.setRole({ dataset: { role: 'parent' } })); assert.match(await t.p.locator('.toast').last().innerText(), /^\W*Now viewing as Parent/);
  for (const [tid, sec] of [['T05', '5A'], ['T09', '5B']]) {
    await t.as(tid, sec, 'teacher'); await t.ev(() => document.querySelectorAll('.toast').forEach(e => e.remove())); await left('start ' + sec); const tap = (s, n = 0) => t.p.locator(s).nth(n).click();
    await tap('#main [data-act=attSet]', 22); await tap('#main [data-act=attSet]', 29); await tap('#main [data-act=attAllP]'); await left('confirm ' + sec); await tap('#dlg [data-act=confirmOk]');
    await tap('#main [data-act=attReview]'); await left('review ' + sec); assert.match(await t.p.locator('#main').innerText(), /Absent: 1:[\s\S]*Demo SMS will go[\s\S]*no SMS\./);
    await tap('#main [data-act=attSubmit]'); await left('done ' + sec); assert.match(await t.p.locator('#main').innerText(), /Attendance done for today[\s\S]*done at 11:05 AM\.[\s\S]*The principal now sees 5-[AB]\./);
    await tap('#main [data-act=attEdit]'); await left('correct ' + sec);
  }
  await t.ev(() => ACT.lang({ dataset: { v: 'gu' } })); await t.as('T05', '5A', 'teacher'); assert.match(await t.p.locator('#main').innerText(), /આજની હાજરી પૂરી[\s\S]*વાગ્યે પૂરી\.[\s\S]*વાલીઓને \(દરેક બાળક દીઠ દિવસમાં એક જ\)\. આચાર્યની "આજની ઝલક"માં ૫-અ હવે દેખાય છે\./);
});
T('TD-17', 'Reset, start over, lock, presentation and sign-out messages are whole sentences in both languages', async t => {
  await t.as('T05', '5A'); const seen = {};
  for (const lang of ['en', 'gu']) {
    await t.ev(l => ACT.lang({ dataset: { v: l } }), lang); const got = seen[lang] = [];
    const take = async q => got.push((await t.p.locator(q).last().innerText()).replace(/\s+/g, ' ').trim());
    const clear = () => t.ev(() => { closeDlg(); document.querySelectorAll('.toast').forEach(e => e.remove()); });
    for (const a of ['reset', 'tourFresh']) { await clear(); await t.ev(a => ACT[a](), a); await take('#dlg'); }
    for (const x of [1, 2]) { await clear(); await t.ev(() => ACT.presentToggle()); await take('.toast'); }
    await clear(); await t.ev(() => ACT.lockNow()); await take('.lockcard'); await t.p.fill('#lk-pin', '9'); await t.p.locator('.lockcard [type=submit]').click(); await take('#lk-err');
    await t.p.fill('#lk-pin', '1234'); await t.p.locator('.lockcard [type=submit]').click(); await take('.toast');
    await clear(); await t.ev(() => ACT.reset()); await t.p.locator('#dlg [data-act=confirmOk]').click(); await take('.toast');
  }
  assert.deepEqual(seen.en.filter(x => /[\u0a80-\u0aff]/.test(x)), []); assert.match(seen.en[0], /^Reset demo data\? .*All changes will be erased.*Yes, reset/);
  assert.equal(seen.gu.length, 8); assert.ok(seen.gu.every(x => /[\u0a80-\u0aff]/.test(x))); assert.match(seen.gu[0], /બધા ફેરફારો ભૂંસાઈ જશે અને મૂળ ડેમો ડેટા ફરી આવશે/);
});

(async () => {
  const b = await chromium.launch(); let bad = 0; const queue = cases.slice(), out = {};
  await Promise.all([0, 1, 2, 3].map(async () => { for (let c; (c = queue.shift());) { const t = await open(b); try { await c.fn(t); assert.deepEqual(t.errs, []); out[c.id] = 'PASS ' + c.id + ' ' + c.title; } catch (e) { bad++; out[c.id] = 'FAIL ' + c.id + ' ' + c.title + '\n  ' + String(e.message).slice(0, 700); } await t.close(); } }));
  cases.forEach(c => console.log(out[c.id])); await b.close(); console.log(`Teacher today: ${cases.length - bad} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
})();
