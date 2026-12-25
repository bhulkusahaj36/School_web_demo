/* Homework follow-up: learner lists, the teacher's check, a note to do it again, reminders and reuse.
   Usage: node qa/ci/homework-follow-up.js [index.html] */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('node:assert/strict');
const file = path.resolve(process.argv[2] || path.join(__dirname, '../../index.html')); const cases = [];
const T = (id, title, fn) => cases.push({ id, title, fn });

async function open(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Kolkata', offline: true }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const t = { p, errs: [] }; p.on('pageerror', e => t.errs.push(e.message));
  t.at = s => p.clock.setFixedTime(new Date(s + ':00+05:30')); await t.at('2026-12-17T11:05'); /* a Thursday */
  await p.goto('file://' + file, { timeout: 60000 }); await p.waitForFunction(() => typeof ACT === 'object' && !!S && !!document.querySelector('#main h1'), null, { timeout: 60000 });
  t.ev = (f, a) => p.evaluate(f, a);
  t.go = async (role, hash, tid = 'T05', sec = '5A') => { await t.ev(({ role, hash, tid, sec }) => { if (SES.role !== role) ACT.setRole({ dataset: { role } }); if (role === 'teacher') { SES.tid = tid; SES.tsec = sec; } history.replaceState(null, '', '#/' + hash); rerender(); }, { role, hash, tid, sec }); };
  /* the first homework of this teacher with work to check and work left */
  t.pick = (sec = '5A') => t.ev(sec => { const h = hwFor(sec).find(h => { const c = hwMine(h) && hwCount(h); return c && c.done > 2 && c.left; }); return h && h.id; }, sec);
  t.follow = async (tid = 'T05', sec = '5A') => { await t.go('teacher', 'teacher/homework', tid, sec); t.id = await t.pick(sec); assert.ok(t.id, 'seed has homework to check'); await t.go('teacher', 'teacher/homework?h=' + t.id, tid, sec); };
  t.tab = k => p.locator(`[data-act=hwFilter][data-v=${k}]`).click();
  t.rows = () => p.locator('[data-testid=hw-follow] li b:first-child').allInnerTexts();
  t.count = () => t.ev(id => hwCount(S.homework.find(h => h.id === id)), t.id);
  t.shown = () => p.locator('[data-act=hwFilter] .n').evaluateAll(e => e.map(x => +x.textContent.replace(/[૦-૯]/g, c => c.charCodeAt(0) - 0xae6)));
  t.st = sid => t.ev(([id, sid]) => hwSt(S.homework.find(h => h.id === id), sid), [t.id, sid]);
  t.saved = () => t.ev(id => { const h = S.homework.find(h => h.id === id); return JSON.stringify([h, S.notifications.length, S.homework.length]); }, t.id);
  t.en = () => t.ev(() => ACT.lang({ dataset: { v: 'en' } }));
  t.call = (a, d) => t.ev(([a, d]) => { const el = document.createElement('button'); Object.assign(el.dataset, d); ACT[a](el); }, [a, d]);
  t.close = () => ctx.close(); return t;
}

T('HW-01', 'Lists show the same learners as the saved record, for all four teachers', async t => {
  for (const [tid, sec] of [['T05', '5A'], ['T11', '5A'], ['T09', '5B'], ['T02', '5B']]) {
    await t.go('teacher', 'teacher/homework', tid, sec);
    for (const id of await t.ev(sec => hwFor(sec).filter(hwMine).map(h => h.id), sec)) {
      t.id = id; await t.go('teacher', 'teacher/homework?h=' + id, tid, sec); const c = await t.count(); assert.deepEqual(await t.shown(), [c.done, c.left, c.redo, c.ok]); assert.equal(c.done + c.left + c.redo + c.ok, await t.ev(sec => roster(sec).length, sec));
      await t.tab('left'); assert.deepEqual(await t.rows(), await t.ev(([id, sec]) => roster(sec).filter(s => !S.homework.find(h => h.id === id).done[s.id]).map(fullName), [id, sec]));
    }
  }
});
T('HW-02', 'Checking one learner moves them, keeps the keyboard place, survives a reload, and Undo restores it', async t => {
  await t.follow(); const c = await t.count(), names = await t.rows(); const btn = t.p.locator('[data-act=hwOk]').first(); const sid = await btn.getAttribute('data-s'); await btn.click();
  assert.deepEqual(await t.rows(), names.slice(1)); assert.equal(await t.ev(() => document.activeElement.dataset.act), 'hwOk'); assert.deepEqual(await t.count(), { ...c, done: c.done - 1, ok: 1 });
  await t.p.reload(); await t.p.waitForFunction(() => typeof ACT === 'object' && !!S); assert.equal(await t.st(sid), 'ok'); await t.go('teacher', 'teacher/homework?h=' + t.id);
  await t.tab('ok'); await t.p.locator('[data-act=hwUndo]').click(); assert.deepEqual(await t.count(), c); assert.equal(await t.ev(() => document.activeElement.dataset.act), 'hwFilter');
});
T('HW-03', 'Paper homework: checking a "not done" learner counts as done, and Undo returns it to not done', async t => {
  await t.follow(); const c = await t.count(); await t.tab('left'); const sid = await t.p.locator('[data-act=hwOk]').first().getAttribute('data-s'); await t.p.locator('[data-act=hwOk]').first().click();
  assert.equal(await t.st(sid), 'ok'); await t.tab('ok'); await t.p.locator('[data-act=hwUndo]').click(); assert.equal(await t.st(sid), 'left'); assert.deepEqual(await t.count(), c);
});
T('HW-04', 'Mark all as checked asks first, and only takes finished work', async t => {
  await t.follow(); const c = await t.count(); await t.p.locator('[data-act=hwOkAll]').click(); await t.p.locator('#dlg [data-act=closeDlg]').last().click(); assert.deepEqual(await t.count(), c);
  await t.p.locator('[data-act=hwOkAll]').click(); await t.p.locator('#dlg [data-act=confirmOk]').click(); assert.deepEqual(await t.count(), { ...c, done: 0, ok: c.done });
});
T('HW-05', 'Do again: a note is required, child and parent see it, the child redoes it, the teacher checks it', async t => {
  await t.en(); await t.follow(); await t.ev(id => commit(() => { S.homework.find(h => h.id === id).done.S507 = nowISO(); }), t.id); const stars = await t.ev(() => S.homework.filter(h => h.done.S507).length);
  await t.p.locator('[data-act=hwRedo][data-s=S507]').click(); await t.p.locator('#dlg [type=submit]').click(); assert.match(await t.p.locator('#dlg .err').innerText(), /Write what/); assert.equal(await t.st('S507'), 'done');
  await t.p.locator('#hw-n').fill('Show the <b>steps</b>'); await t.p.locator('#dlg [type=submit]').click(); assert.equal(await t.st('S507'), 'redo'); assert.equal(await t.p.locator('#dlg[open]').count(), 0);
  assert.deepEqual(await t.ev(id => S.notifications.filter(n => n.ref === id && /ફરી કરો/.test(n.text)).map(n => n.role).sort(), t.id), ['parent', 'student']);
  for (const r of ['parent', 'student']) { await t.go(r, r + '/homework'); const m = await t.p.locator('#main').innerText(); assert.match(m, /Do again/); assert.match(m, /Teacher's note: Show the <b>steps<\/b>/); }
  await t.p.locator(`[data-act=hwDone][data-id="${t.id}"]`).click(); assert.equal(await t.st('S507'), 'done'); assert.equal(await t.ev(() => S.homework.filter(h => h.done.S507).length), stars, 'no extra star');
  await t.p.locator(`[data-act=hwDone][data-id="${t.id}"]`).click(); assert.equal(await t.st('S507'), 'redo', 'unticking keeps the note'); await t.p.locator(`[data-act=hwDone][data-id="${t.id}"]`).click();
  await t.go('teacher', 'teacher/homework?h=' + t.id); await t.tab('done'); await t.p.locator('[data-act=hwOk][data-s=S507]').click(); await t.go('student', 'student/homework');
  assert.match(await t.p.locator('#main').innerText(), /Checked by teacher/); assert.equal(await t.p.locator(`[data-act=hwDone][data-id="${t.id}"]`).count(), 0); await t.call('hwDone', { id: t.id }); assert.equal(await t.st('S507'), 'ok');
});
T('HW-06', 'Another learner\'s note never reaches this family', async t => {
  await t.follow(); const sid = await t.p.locator('[data-act=hwRedo]:not([data-s=S507])').first().getAttribute('data-s'); const n = await t.ev(() => S.notifications.length); await t.p.locator(`[data-act=hwRedo][data-s=${sid}]`).click(); await t.p.locator('#hw-n').fill('PRIVATE-NOTE'); await t.p.locator('#dlg [type=submit]').click();
  assert.equal(await t.st(sid), 'redo'); assert.equal(await t.ev(() => S.notifications.length), n); for (const h of ['student', 'student/homework', 'parent', 'parent/homework']) { await t.go(h.split('/')[0], h); assert.ok(!(await t.p.locator('body').innerText()).includes('PRIVATE-NOTE'), h); }
});
T('HW-07', 'Remind works once a day, says nothing real is sent, and only counts work left', async t => {
  await t.en(); await t.go('teacher', 'teacher/homework'); t.id = await t.ev(() => hwFor('5A').find(h => hwMine(h) && hwOpen(h, 'S507')).id); await t.go('teacher', 'teacher/homework?h=' + t.id); await t.tab('left'); const c = await t.count(), n = await t.ev(() => S.notifications.length);
  const b = t.p.locator('[data-act=hwRemind]'); assert.equal((await b.innerText()).trim(), 'Remind ' + (c.left + c.redo)); await b.click(); assert.ok(await b.isDisabled()); assert.match(await t.p.locator('#toasts').innerText(), /No real message is sent/); assert.equal(await t.ev(() => S.notifications.length), n + 2);
  await t.call('hwRemind', { id: t.id }); assert.equal(await t.ev(() => S.notifications.length), n + 2); await t.at('2026-12-18T11:05'); await t.ev(() => rerender()); assert.ok(await b.isEnabled());
});
T('HW-08', 'Use again fills the form without publishing, and asks before replacing typed text', async t => {
  await t.en(); await t.follow(); await t.go('teacher', 'teacher/homework'); const h = await t.ev(id => { const x = S.homework.find(h => h.id === id); return { title: x.title, details: x.details, subject: x.subject, n: S.homework.length }; }, t.id);
  await t.p.locator('#hw-t').fill('My own text'); await t.p.locator(`[data-act=hwCopy][data-id="${t.id}"]`).click(); await t.p.locator('#dlg [data-act=closeDlg]').last().click(); assert.equal(await t.p.locator('#hw-t').inputValue(), 'My own text');
  await t.p.locator(`[data-act=hwCopy][data-id="${t.id}"]`).click(); await t.p.locator('#dlg [data-act=confirmOk]').click(); await t.p.waitForFunction(v => document.querySelector('#hw-t').value === v, h.title);
  assert.deepEqual([await t.p.locator('#hw-d').inputValue(), await t.p.locator('#hw-s').inputValue(), await t.ev(() => S.homework.length)], [h.details, h.subject, h.n]); assert.ok(await t.p.locator('#hw-due').inputValue() > '2026-12-17');
  await t.p.locator('#main form[data-form=hw] [type=submit]').click(); const x = await t.ev(() => S.homework[S.homework.length - 1]); assert.equal(x.title, h.title); assert.deepEqual([x.done, x.parentSeen, x.rev], [{}, {}, undefined]); assert.equal(x.ids.length, await t.ev(() => roster('5A').length));
});
T('HW-09', 'The class is fixed on the day it was given: leavers and later joiners do not change it wrongly', async t => {
  await t.follow(); const c = await t.count(); const sid = await t.p.locator('[data-act=hwOk]').first().getAttribute('data-s');
  await t.ev(([id, sid]) => commit(() => { const h = S.homework.find(h => h.id === id); h.ids = roster('5A').map(s => s.id); const s = S.students.concat(S.peers || []).find(s => s.id === sid); s.leftOn = today(); const n = JSON.parse(JSON.stringify(s)); n.id = 'S599'; n.roll = 99; delete n.leftOn; S.students.push(n); }), [t.id, sid]);
  assert.deepEqual(await t.count(), { ...c, done: c.done - 1 }); const was = await t.saved(); for (const s of [sid, 'S599']) for (const a of ['hwOk', 'hwRedo', 'hwUndo']) await t.call(a, { id: t.id, s }); assert.equal(await t.saved(), was); assert.equal(await t.p.locator('#dlg[open]').count(), 0);
  await t.go('teacher', 'teacher/homework'); assert.ok(!/NaN|Infinity/.test(await t.p.locator('#main').innerText()));
});
T('HW-10', 'Other subjects, the other class, a locked screen and other roles cannot change it', async t => {
  await t.follow(); const was = await t.saved(), sid = await t.p.locator('[data-act=hwOk]').first().getAttribute('data-s'); const all = async w => { for (const a of ['hwOk', 'hwRedo', 'hwOkAll', 'hwRemind', 'hwCopy', 'hwEdit', 'hwDel']) await t.call(a, { id: t.id, s: sid }); assert.equal(await t.saved(), was, w); assert.equal(await t.p.locator('#dlg[open]').count(), 0, w); };
  for (const [tid, sec] of [['T11', '5A'], ['T09', '5B'], ['T02', '5B']]) { await t.go('teacher', 'teacher/homework?h=' + t.id, tid, sec); assert.equal(await t.p.locator('[data-testid=hw-follow]').count(), 0, tid); await all(tid); }
  for (const r of ['student', 'parent', 'principal']) { await t.go(r, r); await all(r); }
  await t.go('teacher', 'teacher/homework?h=' + t.id); await t.ev(() => { LOCK.locked = true; }); await all('locked');
});
T('HW-11', 'After the due date, edit and delete are refused even from an old screen', async t => {
  await t.go('teacher', 'teacher/homework'); t.id = await t.ev(() => hwFor('5A').find(h => hwMine(h) && h.due === today())?.id || hwFor('5A').find(h => hwMine(h) && h.due >= today()).id); const due = await t.ev(id => S.homework.find(h => h.id === id).due, t.id);
  await t.p.locator(`[data-act=hwEdit][data-id="${t.id}"]`).click(); await t.p.locator('#dlg #hw-t').fill('Too late'); const was = await t.saved(); await t.ev(id => { S.homework.find(h => h.id === id).due = '2026-12-16'; }, t.id); await t.p.locator('#dlg #hw-due').fill('2026-12-21'); await t.p.locator('#dlg [type=submit]').click();
  assert.equal(await t.ev(id => S.homework.find(h => h.id === id).title, t.id), JSON.parse(was)[0].title); assert.equal(await t.p.locator('#dlg[open]').count(), 0); for (const a of ['hwEdit', 'hwDel']) { await t.call(a, { id: t.id }); assert.equal(await t.p.locator('#dlg[open]').count(), 0); } assert.ok(due);
});
T('HW-12', 'When saving fails nothing changes', async t => {
  await t.follow(); const was = await t.saved(), sid = await t.p.locator('[data-act=hwOk]').first().getAttribute('data-s'); await t.ev(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await t.call('hwOk', { id: t.id, s: sid }); assert.equal(await t.saved(), was); await t.call('hwRemind', { id: t.id }); assert.equal(await t.saved(), was);
  await t.p.locator('[data-act=hwRedo]').first().click(); await t.p.locator('#hw-n').fill('Keep me'); await t.p.locator('#dlg [type=submit]').click(); assert.equal(await t.saved(), was); assert.equal(await t.p.locator('#hw-n').inputValue(), 'Keep me');
});
T('HW-13', 'Absent that day is shown to the class teacher only', async t => {
  const mark = sid => t.ev(([id, sid]) => { const h = S.homework.find(h => h.id === id); return markOf(sid, h.assignedOn) === 'A'; }, [t.id, sid]);
  await t.en(); await t.go('teacher', 'teacher/homework'); let seen = 0;
  /* date one homework to a day when a learner who has not done it was absent */
  await t.ev(() => commit(() => { const h = hwFor('5A').find(h => hwMine(h) && !hwCount(h).done); h.assignedOn = Object.keys(S.attendance['5A']).find(d => hwKids(h).some(s => markOf(s.id, d) === 'A')); }));
  for (const id of await t.ev(() => hwFor('5A').filter(hwMine).map(h => h.id))) { t.id = id; await t.go('teacher', 'teacher/homework?h=' + id); await t.tab('left'); for (const li of await t.p.locator('[data-testid=hw-follow] li').all()) { const chip = /Absent that day/.test(await li.innerText()); assert.equal(chip, await mark(await li.locator('[data-s]').first().getAttribute('data-s'))); seen += chip; if (chip) t.absent = id; } }
  assert.ok(seen, 'seed has an absent learner'); const own = await t.ev(() => tSubs('T11', '5A')[0]); await t.ev(([id, s]) => commit(() => { S.homework.find(h => h.id === id).subject = s; }), [t.absent, own]); await t.go('teacher', 'teacher/homework?h=' + t.absent, 'T11', '5A'); await t.tab('left'); assert.ok((await t.rows()).length); assert.ok(!/Absent that day/.test(await t.p.locator('#main').innerText()));
});
T('HW-14', 'Today counts work left and work to check, and opens that homework', async t => {
  await t.en(); await t.go('teacher', 'teacher/today'); const a = t.p.locator('[data-testid=today-tasks] li:has(a[href*="homework?h="])').first(); const id = (await a.locator('a').getAttribute('href')).split('h=')[1]; t.id = id; const c = await t.count(); const s = await a.innerText();
  if (c.left + c.redo) assert.ok(s.includes(`${c.left + c.redo} not done`)); if (c.done) assert.ok(s.includes(`${c.done} to check`)); await a.locator('a').click(); await t.p.locator('[data-testid=hw-follow]').waitFor();
  await t.ev(id => commit(() => { const h = S.homework.find(h => h.id === id); hwKids(h).forEach(s => hwPass(h, s.id)); }), id); await t.go('teacher', 'teacher/today'); assert.equal(await t.p.locator(`[data-testid=today-tasks] a[href$="h=${id}"]`).count(), 0);
});
for (const lang of ['gu', 'en']) T('HW-15-' + lang, `No overflow or missing translation at 320–1440 px and 200% text (${lang})`, async t => {
  await t.ev(v => ACT.lang({ dataset: { v } }), lang); const over = () => t.ev(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('#main form *,#main [data-testid=hw-follow] *')].map(e => Math.round(e.getBoundingClientRect().right - innerWidth))));
  await t.follow(); await t.ev(id => commit(() => { S.homework.find(h => h.id === id).rev = { S507: { s: 'redo', note: 'Write it neatly' } }; S.homework.find(h => h.id === id).done.S507 = nowISO(); }), t.id);
  for (const h of ['teacher/homework', 'teacher/homework?h=' + t.id, 'student/homework', 'parent/homework']) {
    await t.go(h.split('/')[0], h); for (const z of ['', '200%']) for (const w of z ? [320, 390] : [320, 360, 768, 1440]) { await t.p.setViewportSize({ width: w, height: 844 }); await t.ev(z => { document.documentElement.style.fontSize = z; }, z); assert.ok(await over() <= 0, `${h} ${w} ${z}`); }
    /* phones and computers fall back to wider letters than the bundled font */
    await t.p.setViewportSize({ width: 320, height: 844 }); await t.ev(() => { const s = document.createElement('style'); s.id = 'wide'; s.textContent = '*{font-family:"DejaVu Sans",Verdana,sans-serif!important}'; document.head.append(s); }); assert.ok(await over() <= 0, `${h} wide letters`); await t.ev(() => document.querySelector('#wide').remove());
    await t.ev(() => { document.documentElement.style.fontSize = ''; });
    if (lang === 'en') for (const k of h.includes('?') ? ['done', 'left', 'redo', 'ok'] : ['']) { if (k) await t.tab(k); assert.deepEqual(await t.ev(() => { const n = new Set(allRoster('5A').flatMap(s => fullName(s).split(' '))); return document.querySelector('#main').innerText.match(/[\u0a80-\u0aff]+/g)?.filter(x => !n.has(x)) || []; }), [], h + k); }
  }
});

(async () => {
  const b = await chromium.launch(); let bad = 0; const queue = cases.slice(), out = {};
  await Promise.all([0, 1, 2, 3].map(async () => { for (let c; (c = queue.shift());) { const t = await open(b); try { await c.fn(t); assert.deepEqual(t.errs, []); out[c.id] = 'PASS ' + c.id + ' ' + c.title; } catch (e) { bad++; out[c.id] = 'FAIL ' + c.id + ' ' + c.title + '\n  ' + String(e.message).slice(0, 500); } await t.close().catch(() => {}); } }));
  cases.forEach(c => console.log(out[c.id])); await b.close(); console.log(`Homework follow-up: ${cases.length - bad} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
})();
