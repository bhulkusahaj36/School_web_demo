/* Several teachers and classes: each demo teacher sees and changes only their own class and subjects.
   Usage: node qa/ci/teacher-scope.js [index.html] */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('node:assert/strict');
const file = path.resolve(process.argv[2] || path.join(__dirname, '../../index.html')); const cases = [];
const T = (id, title, fn) => cases.push({ id, title, fn });
const NOW = '2026-12-17T11:05:00+05:30'; /* a Thursday */
const GUJ = 'ગુજરાતી', MATHS = 'ગણિત', EVS = 'પર્યાવરણ';

async function open(b, width = 390) {
  const ctx = await b.newContext({ viewport: { width, height: 844 }, timezoneId: 'Asia/Kolkata', offline: true }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const t = { p, errs: [] }; p.on('pageerror', e => t.errs.push(e.message)); await p.clock.setFixedTime(new Date(NOW));
  t.ready = () => p.waitForFunction(() => typeof ACT === 'object' && !!S && !!document.querySelector('#main h1'), null, { timeout: 60000 });
  await p.goto('file://' + file, { timeout: 60000 }); await t.ready();
  t.ev = (f, a) => p.evaluate(f, a);
  t.go = async (role, hash) => { await p.evaluate(({ role, hash }) => { if (document.querySelector('#dlg').open) closeDlg(); if (SES.role !== role) ACT.setRole({ dataset: { role } }); location.hash = '#/' + hash; }, { role, hash }); await p.waitForTimeout(150); };
  t.act = async (a, extra = '') => { await p.locator(`[data-act="${a}"]${extra}`).filter({ visible: true }).first().click(); await p.waitForTimeout(120); };
  t.as = async (tid, sec, hash = 'teacher') => { await t.go('teacher', 'teacher'); if (await p.evaluate(({ tid, sec }) => ME.teacher !== tid || mySec() !== sec, { tid, sec })) { await t.act('teacherPick'); await t.act('teacherSet', `[data-t="${tid}"][data-sec="${sec}"]`); } await t.go('teacher', hash); };
  t.main = () => p.locator('#main').innerText(); t.ok = () => t.act('confirmOk'); t.close = () => ctx.close(); return t;
}
/* every learner's name that is on the screen now, by class */
const shown = t => t.ev(() => { const x = document.querySelector('#main').innerText; return Object.fromEntries(['5A', '5B'].map(k => [k, roster(k).filter(s => x.includes(fullName(s)) || x.includes(shortName(s))).length])); });
const marksEx = async (t, ex) => { await t.p.selectOption('#mx', ex); await t.p.waitForTimeout(120); };

T('TS-01', 'The first teacher is still the 5-A class teacher', async t => { await t.go('teacher', 'teacher'); assert.deepEqual(await t.ev(() => [ME.teacher, mySec(), MY_SECTION.teacher]), ['T05', '5A', '5A']); assert.deepEqual(await shown(t), { '5A': 24, '5B': 0 }); });
T('TS-02', 'The list offers class and subject teachers from the timetable', async t => {
  await t.go('teacher', 'teacher'); await t.act('teacherPick');
  assert.deepEqual(await t.p.locator('#dlg [data-act=teacherSet]').evaluateAll(e => e.map(x => x.dataset.t + x.dataset.sec)), ['T055A', 'T115A', 'T095B', 'T025B']);
  assert.deepEqual(await t.ev(() => [tSubs('T05', '5A').length, tSubs('T11', '5A'), tSubs('T02', '5B'), tSubs('T11', '5B'), tSubs('T05', '5B'), tSubs('T05', '6A')]), [5, [GUJ], [EVS], [], [], []]);
});
T('TS-03', 'The 5-B class teacher sees only 5-B on every teacher screen', async t => {
  await t.as('T09', '5B'); assert.deepEqual(await shown(t), { '5A': 0, '5B': 26 });
  for (const h of ['teacher/register', 'teacher/marks', 'teacher/leaves']) { await t.go('teacher', h); const n = await shown(t); assert.equal(n['5A'], 0, h); assert.ok(n['5B'] > 0, h); }
  await t.go('teacher', 'teacher/homework'); assert.deepEqual(await t.ev(() => [...document.querySelectorAll('#main [data-act=hwEdit]')].map(e => e.dataset.id).sort()), ['HWB-1', 'HWB-2']);
});
T('TS-04', 'A subject teacher cannot open attendance, leave or the register', async t => {
  await t.as('T11', '5A'); for (const h of ['teacher', 'teacher/leaves', 'teacher/register']) { await t.go('teacher', h); assert.deepEqual(await shown(t), { '5A': 0, '5B': 0 }, h); assert.equal(await t.p.locator('#main .roll').count(), 0); }
  const r = await t.ev(() => { const before = JSON.stringify(S); location.hash = '#/teacher'; ['attDraft', 'attCurrent'].forEach(f => { try { window[f] && window[f](); } catch (e) { /* refused */ } }); ACT.attAllP({ dataset: {} }); ACT.attReview({ dataset: {} }); ACT.attSubmit(); const lv = S.leaves.find(l => l.status === 'pending' && stu(l.studentId).sectionId === '5A'); ACT.leaveOk && ACT.leaveOk({ dataset: { id: lv.id } }); ACT.report({ dataset: { id: 'S501' } }); ACT.printRegister(); return [JSON.stringify(S) === before, document.querySelector('#dlg').open, can('teacher', 'health', stu('S501')), can('teacher', 'attendance', stu('S501')), can('teacher', 'marks', stu('S501')), can('teacher', 'marks', stu('S551'))]; });
  assert.deepEqual(r, [true, false, false, false, true, false]);
});
T('TS-05', '5-B attendance reaches the principal; 5-A is untouched', async t => {
  await t.as('T09', '5B'); const a = await t.ev(() => JSON.stringify(S.attendance['5A']));
  await t.p.locator('#main .roll li').first().locator('[data-v=A]').click(); await t.act('attAllP'); if (await t.p.locator('#dlg[open]').count()) await t.ok(); await t.act('attReview'); await t.act('attSubmit');
  assert.deepEqual(await t.ev(() => { const r = S.attendance['5B'][today()]; return [r.by, r.marks.length, (r.marks.match(/A/g) || []).length, (r.marks.match(/P/g) || []).length, markOf('S551', today()), S.attendanceDraft5B === undefined]; }), ['T09', 26, 1, 25, 'A', true]);
  assert.equal(await t.ev(() => JSON.stringify(S.attendance['5A'])), a);
  await t.go('principal', 'principal'); assert.deepEqual(await t.ev(() => { const x = sectionToday('5B'); return [x.P, x.n, !!document.querySelector('[data-act=sectionEntry][data-id="5B"]'), !!document.querySelector('[data-act=sectionEntry][data-id="4A"]')]; }), [25, 26, false, true]);
});
T('TS-06', 'Each class keeps its own attendance draft, also after a reload', async t => {
  await t.as('T05', '5A'); await t.p.locator('#main .roll li').nth(1).locator('[data-v=A]').click(); await t.as('T09', '5B'); assert.equal(await t.ev(() => UI.att.marks.includes('A')), false);
  await t.p.locator('#main .roll li').nth(2).locator('[data-v=A]').click(); await t.p.reload(); await t.ready();
  assert.deepEqual(await t.ev(() => [S.attendanceDraft.sec, S.attendanceDraft.marks.indexOf('A'), S.attendanceDraft5B.sec, S.attendanceDraft5B.marks.indexOf('A'), ME.teacher, mySec()]), ['5A', 1, '5B', 2, 'T09', '5B']);
});
T('TS-07', '5-B marks: draft, review, return, publish; 5-A results do not change', async t => {
  const a = await t.ev(() => JSON.stringify([resultOf('S507', 'UT1'), resultOf('S501', 'SEM1')])); await t.as('T09', '5B', 'teacher/marks'); await marksEx(t, 'UT1'); await t.act('asStart'); await t.ok();
  await t.p.fill('[data-chg=mark][data-s=S551] >> nth=0', '7'); await t.p.locator('[data-chg=mark][data-s=S551]').first().blur(); await t.act('asReview'); await t.ok();
  await t.go('principal', 'principal/grades'); assert.match(await t.main(), /૫-બ/); await t.p.fill('#as-return-5B-UT1', 'ફરી જુઓ'); await t.act('asReturn', '[data-exam="5B/UT1"]');
  assert.deepEqual(await t.ev(() => [S.assessments['5B/UT1'].draft.phase, S.notifications[0].role, S.notifications[0].to, S.assessments.UT1 === undefined]), ['returned', 'teacher', 'T09', true]);
  await t.as('T09', '5B', 'teacher/marks'); await t.act('asReview'); await t.ok(); const n = await t.ev(() => S.notifications.filter(x => x.role === 'parent').length);
  await t.go('principal', 'principal/grades'); await t.act('asPublish', '[data-exam="5B/UT1"]'); await t.ok();
  assert.deepEqual(await t.ev(() => { const r = resultOf('S551', 'UT1'); return [r.source, r.subs[0].v, S.notifications.filter(x => x.role === 'parent').length]; }), ['published', 7, n]);
  assert.equal(await t.ev(() => JSON.stringify([resultOf('S507', 'UT1'), resultOf('S501', 'SEM1')])), a);
});
T('TS-08', 'A subject teacher enters only their own subject and cannot send or discard', async t => {
  await t.as('T11', '5A', 'teacher/marks'); await marksEx(t, 'UT1'); await t.act('asStart'); await t.ok();
  assert.deepEqual(await t.p.locator('[data-chg=mark]').evaluateAll(e => [...new Set(e.map(x => x.dataset.sub))]), [GUJ]); assert.equal(await t.p.locator('#main [data-act=asReview], #main [data-act=asDiscard], #main [data-act=report], #main [id^=as-tot]').count(), 0);
  await t.p.fill('[data-chg=mark][data-s=S501]', '9'); await t.p.locator('[data-chg=mark][data-s=S501]').blur();
  const r = await t.ev(MATHS => { const d = () => S.assessments.UT1.draft, was = JSON.stringify(d().cells.S501), rev = String(S.assessments.UT1.rev), el = { value: '1', dataset: { exam: 'UT1', rev, s: 'S501', sub: MATHS }, setAttribute() {}, removeAttribute() {} }; CHG.mark(el); const same = JSON.stringify(d().cells.S501) === was; ACT.asReview({ dataset: { exam: 'UT1', rev } }); ACT.asDiscard({ dataset: { exam: 'UT1', rev } }); return [d().cells.S501[0], same, document.querySelector('#dlg').open, d().phase, d().teacher]; }, MATHS);
  assert.deepEqual(r, [9, true, false, 'draft', 'T05']); await t.as('T05', '5A', 'teacher/marks'); assert.ok(await t.p.locator('#main [data-act=asReview]').count());
});
T('TS-09', 'Another class’s mark sheet cannot be changed with a made-up request', async t => {
  await t.as('T09', '5B', 'teacher/marks'); assert.deepEqual(await t.ev(() => { ACT.asStart({ dataset: { exam: 'UT1', rev: '0' } }); ACT.asStart({ dataset: { exam: '6A/UT1', rev: '0' } }); ACT.asStart({ dataset: { exam: '5A/UT1', rev: '0' } }); return [document.querySelector('#dlg').open, S.assessments]; }), [false, undefined]);
});
T('TS-10', 'Homework: own class and subject only', async t => {
  await t.as('T02', '5B', 'teacher/homework'); assert.deepEqual(await t.p.locator('#hw-s option').allInnerTexts(), [EVS]); const n = await t.ev(() => S.notifications.length);
  await t.p.fill('[data-form=hw] [name=title]', 'કસોટી'); await t.p.fill('[data-form=hw] [name=due]', '2026-12-21'); await t.p.locator('[data-form=hw] [type=submit]').click(); await t.p.waitForTimeout(150);
  assert.deepEqual(await t.ev(() => { const h = S.homework[S.homework.length - 1]; return [h.sectionId, h.subject, h.by, S.notifications.length]; }), ['5B', EVS, 'T02', n]);
  const r = await t.ev(MATHS => { const b = JSON.stringify(S.homework), f = document.querySelector('[data-form=hw]'); FORMS.hw(f, { subject: MATHS, title: 'x', due: '2026-12-21', sectionId: '5A' }); FORMS.hw(f, { id: 'HW-0005', subject: MATHS, title: 'x', due: '2026-12-21' }); ACT.hwEdit({ dataset: { id: 'HW-0005' } }); ACT.hwDel({ dataset: { id: 'HWB-1' } }); return [JSON.stringify(S.homework) === b, document.querySelector('#dlg').open]; }, MATHS); assert.deepEqual(r, [true, false]);
  await t.go('parent', 'parent/homework'); assert.ok(!(await t.main()).includes('કસોટી'));
});
T('TS-11', 'Messages reach only the teacher they are for', async t => {
  await t.go('teacher', 'teacher'); await t.ev(() => { S.notifications.forEach(n => { n.read = true; }); notify('teacher', 'substitution', 'x', 'ONLY-T09', '#/teacher/staffleave', undefined, 'T09'); notify('teacher', 'notice', 'y', 'EVERYONE', '#/teacher/notices'); save(); });
  const bell = async () => { await t.ev(() => { openBell(); }); const x = await t.p.locator('#dlg').innerText(); await t.ev(() => { closeDlg(); }); return [x.includes('ONLY-T09'), x.includes('EVERYONE'), await t.ev(() => bellUnread('teacher'))]; };
  assert.deepEqual(await bell(), [false, true, 1]); await t.ev(() => { ACT.readAll(); }); assert.equal(await t.ev(() => S.notifications.find(n => n.text === 'ONLY-T09').read), false); await t.as('T09', '5B'); assert.deepEqual(await bell(), [true, true, 1]);
});
T('TS-12', 'Staff leave belongs to the chosen teacher', async t => { await t.as('T09', '5B', 'teacher/staffleave'); await t.p.fill('[data-form=slvApply] [name=from]', '2026-12-28'); await t.p.fill('[data-form=slvApply] [name=to]', '2026-12-28'); await t.p.fill('[data-form=slvApply] [name=reason]', 'કામ'); await t.p.locator('[data-form=slvApply] [type=submit]').click(); await t.p.waitForTimeout(150); assert.equal(await t.ev(() => S.staffLeaves.filter(l => l.staffId === 'T09' && l.from === '2026-12-28').length), 1); });
T('TS-13', 'A leave request in 5-B is decided by its class teacher', async t => {
  await t.as('T05', '5A', 'teacher/leaves'); assert.equal(await t.p.locator('#main [data-id="LVB-1"]').count(), 0); await t.as('T09', '5B', 'teacher/leaves'); assert.ok(await t.p.locator('#main [data-id="LVB-1"]').count());
});
T('TS-14', 'Saved data from the earlier version gains 5-B once and keeps its own records', async t => {
  await t.ev(() => { const d = JSON.parse(JSON.stringify(S)); delete d.peers; delete d.attendance['5B']; delete d.marks['5B']; d.homework = d.homework.filter(h => h.sectionId === '5A'); d.leaves = d.leaves.filter(l => l.id !== 'LVB-1'); d.notifications.forEach(n => { delete n.to; }); d.remarks.S507 = 'KEEP'; d.homework[0].title = 'KEEP-HW'; localStorage.setItem(KEY, JSON.stringify(d)); const s = JSON.parse(localStorage.getItem(SKEY) || '{}'); delete s.tid; delete s.tsec; localStorage.setItem(SKEY, JSON.stringify(s)); });
  await t.p.reload(); await t.ready(); const look = () => t.ev(() => [roster('5B').length, S.homework.filter(h => h.sectionId === '5B').length, S.leaves.filter(l => l.id === 'LVB-1').length, S.remarks.S507, S.homework[0].title, ME.teacher, S.notifications.filter(n => n.role === 'teacher' && n.kind === 'leave').every(n => n.to === 'T05')]);
  const want = [26, 2, 1, 'KEEP', 'KEEP-HW', 'T05', true]; assert.deepEqual(await look(), want); await t.p.reload(); await t.ready(); assert.deepEqual(await look(), want);
});
T('TS-15', 'Office, fee and enrolment totals still count each child once', async t => { assert.deepEqual(await t.ev(() => [sum(S.sections.map(secCount)), secCount(S.sections.find(s => s.id === '5B')), searchStudents('S551').length, S.students.filter(s => s.sectionId === '5B').length, new Set(S.students.concat(S.peers).map(s => s.gr)).size === S.students.length + S.peers.length]), [412, 26, 0, 0, true]); });
T('TS-16', 'A made-up teacher in the saved session falls back safely', async t => { await t.go('teacher', 'teacher'); await t.ev(() => { const s = JSON.parse(localStorage.getItem(SKEY)); s.tid = 'T00'; s.tsec = '5B'; localStorage.setItem(SKEY, JSON.stringify(s)); }); await t.p.reload(); await t.ready(); await t.go('teacher', 'teacher'); const x = await t.ev(() => [ME.teacher, mySec(), MY_SECTION.teacher || '']); assert.ok(x[0] === 'T05' || (x[0] === 'T00' && x[2] === ''), JSON.stringify(x)); });
T('TS-17', 'Nothing changes on a locked screen or from another role', async t => { await t.go('teacher', 'teacher'); await t.ev(() => { setLock(true); ACT.teacherSet({ dataset: { t: 'T09', sec: '5B' } }); ACT.teacherPick(); }); assert.deepEqual(await t.ev(() => [ME.teacher, document.querySelector('#dlg').open]), ['T05', false]); });
T('TS-18', 'Guided tour always starts as the 5-A teacher', async t => { await t.as('T09', '5B'); await t.ev(() => tourEnter(0)); await t.p.waitForTimeout(400); assert.equal(await t.ev(() => ME.teacher), 'T05'); });
T('TS-19', 'The principal is taken to leave requests waiting by class', async t => { await t.go('principal', 'principal'); await t.p.locator('#main a.kpi[href="#/principal#leave-waiting"]').click(); await t.p.waitForTimeout(500); assert.match(await t.p.locator('#leave-waiting').innerText(), /૫-અ[\s\S]*૫-બ/); assert.ok(await t.ev(() => { const y = document.querySelector('#leave-waiting').getBoundingClientRect().top; return y >= 0 && y < innerHeight; })); });
T('TS-20', 'The fee page does not run off the screen at twice the text size', async t => { for (const l of ['gu', 'en']) { await t.ev(l => { ACT.lang({ dataset: { v: l } }); }, l); await t.go('parent', 'parent/fees'); for (const width of [320, 390]) { await t.p.setViewportSize({ width, height: 800 }); assert.ok(await t.ev(() => { document.documentElement.style.fontSize = '200%'; const o = document.documentElement.scrollWidth - innerWidth; document.documentElement.style.fontSize = ''; return o; }) <= 0, l + width); } } });
for (const lang of ['gu', 'en']) for (const width of [360, 1280]) T(`TS-L-${lang}-${width}`, `All teacher screens fit and are translated (${lang}, ${width}px)`, async t => {
  /* names and typed notes stay as they were written; everything else must be English */
  await t.ev(() => { const names = new Set(allRoster('5A').concat(allRoster('5B')).flatMap(s => [s.name, s.surname, s.fatherName, s.motherName, s.name + 'ની'])); window.leftover = () => (S.leaves.reduce((x, l) => l.note ? x.split(l.note).join('') : x, document.querySelector('#main').innerText).match(/[\u0A80-\u0AFF]+/g) || []).filter(w => !names.has(w)); });
  await t.p.setViewportSize({ width, height: 844 }); await t.ev(l => { ACT.lang({ dataset: { v: l } }); }, lang);
  for (const [tid, sec] of [['T09', '5B'], ['T11', '5A'], ['T02', '5B']]) for (const h of ['teacher', 'teacher/homework', 'teacher/marks', 'teacher/leaves', 'teacher/register', 'teacher/timetable']) {
    await t.as(tid, sec, h); const r = await t.ev(() => ({ over: document.documentElement.scrollWidth - innerWidth, left: SES.lang === 'en' ? leftover() : [] }));
    assert.ok(r.over <= 0, `${tid} ${h} wider by ${r.over}`); assert.deepEqual([...new Set(r.left)], [], `${tid} ${h} untranslated`);
  }
});

T('TS-SEED', 'Demo data is still created when every random draw is the same', async t => {
  const r = await t.ev(() => { const real = rng; try { rng = () => () => .747; const d = JSON.parse(JSON.stringify(S)); delete d.peers; delete d.attendance['5B']; seedClass5B(d); return Object.entries(d.attendance['5B']).map(([k, x]) => [(x.marks.match(/A/g) || []).length, 26 - Math.round(d.attendanceAgg['5B'][k] * 26)]); } finally { rng = real; } });
  assert.ok(r.length > 20); r.forEach(([a, b]) => assert.equal(a, b));
});

(async () => {
  const b = await chromium.launch(); let bad = 0; const queue = cases.slice(), out = {};
  await Promise.all([0, 1, 2, 3].map(async () => { for (let c; (c = queue.shift());) { const t = await open(b); try { await c.fn(t); assert.deepEqual(t.errs, []); out[c.id] = 'PASS ' + c.id + ' ' + c.title; } catch (e) { bad++; out[c.id] = 'FAIL ' + c.id + ' ' + c.title + '\n  ' + String(e.message).slice(0, 2500); } await t.close(); } }));
  cases.forEach(c => console.log(out[c.id])); await b.close(); console.log(`Teacher scope: ${cases.length - bad} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
})();
