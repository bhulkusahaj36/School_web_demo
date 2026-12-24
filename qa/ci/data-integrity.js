/* Browser regression for data safety: honest saves, consent, restore, staff lock and leave vs check-in.
   Usage: node qa/ci/data-integrity.js [path/to/index.html]. Synthetic data only; offline. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const url = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../../index.html'))).href;
let browser, clock, failed = 0, passed = 0;

async function test(name, fn) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, offline: true, timezoneId: 'Asia/Kolkata' });
  const page = await context.newPage(); const errors = [];
  page.setDefaultTimeout(5000); page.on('pageerror', e => errors.push(e.message));
  clock = new Date('2026-12-17T11:05:00+05:30').getTime(); // a Thursday school day
  await page.clock.setFixedTime(clock);
  const t = {
    page,
    tick: async () => { clock += 61000; await page.clock.setFixedTime(clock); },
    open: async () => { await page.goto(url); await page.waitForFunction(() => typeof ACT === 'object' && !!S && !!document.querySelector('#main').innerHTML); },
    role: async (role, hash) => { await page.evaluate(r => ACT.setRole({ dataset: { role: r } }), role); await page.waitForTimeout(60); if (hash) { await page.evaluate(h => { location.hash = '#/' + h; }, hash); await page.waitForTimeout(120); } },
    toasts: () => page.evaluate(() => [...document.querySelectorAll('.toast')].map(e => e.className.includes('ok') ? 'ok' : e.className.includes('bad') ? 'bad' : 'info')),
    clear: () => page.evaluate(() => document.querySelectorAll('.toast').forEach(e => e.remove())),
    full: on => page.evaluate(v => { window.__set = window.__set || Storage.prototype.setItem; Storage.prototype.setItem = v ? () => { throw new DOMException('full', 'QuotaExceededError'); } : window.__set; }, on),
    disk: () => page.evaluate(() => localStorage.getItem('anandvan.v1')),
  };
  try { await t.open(); await fn(t); assert.deepEqual(errors, []); passed++; console.log('PASS ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).split('\n')[0]); }
  await context.close();
}

(async () => {
  browser = await chromium.launch();
  const jobs = [];
  /* ---- a failed save is never reported as success, and nothing half-done stays in memory ---- */
  const writes = {
    'consent withdrawal': ['parent', 'parent/consent', () => ACT.cConfirm({ dataset: { k: 'health', v: '0' } })],
    'withdraw all': ['parent', 'parent/consent', () => ACT.cWithdrawGo()],
    'health note': ['parent', 'parent/consent', () => FORMS.health(null, { allergy: 'demo' })],
    'student leave': ['parent', 'parent', () => { UI.qLeave = 'તાવ'; ACT.qLeaveSend(); }],
    'homework signature': ['parent', 'parent/homework', () => ACT.hwSeen({ dataset: { id: S.homework.find(h => !h.parentSeen.S507).id } })],
    'notification choice': ['parent', 'parent', () => FORMS.notifPrefs(null, { mode: 'instant', at: '18:00' })],
    'counter fee receipt': ['clerk', 'clerk/fees', () => { const sid = Object.keys(S.feeLedger).find(k => dueSummary(k).remaining > 0 && stu(k)); const no = S.feeLedger[sid].installments.find(i => i.amount > i.paid).no; const f = document.createElement('form'); FORMS.counter(f, { sid, inst: String(no), amount: '100', mode: 'cash' }); }],
    'privacy request': ['clerk', 'clerk/privacy', () => ACT.dprSet({ dataset: { id: S.dataRequests.find(r => r.status === 'submitted').id, v: 'completed' } })],
    'RTE claim': ['clerk', 'clerk', () => ACT.rteClaim({ dataset: { i: '0' } })],
    'admission to principal': ['clerk', 'clerk', () => { const e = S.enquiries.find(x => ['submitted', 'doc_check'].includes(x.status)); openDlg('t', '<input id="cnote">'); e.status = 'doc_check'; save(); ACT.enqToPrincipal({ dataset: { id: e.id } }); }],
    'staff check-in': ['teacher', 'teacher/myatt', () => ACT.satIn()],
    'staff leave request': ['teacher', 'teacher/staffleave', () => FORMS.slvApply(document.createElement('form'), { type: 'CL', from: today(), to: today(), reason: 'demo' })],
    'homework': ['teacher', 'teacher/homework', () => { const f = document.createElement('form'); FORMS.hw(f, { title: 'Demo', subject: 'ગણિત', due: '2026-12-18' }); }],
    'timetable copy day': ['principal', 'principal/timetable', () => ACT.ttCopyDay()],
    'demo reset': ['principal', 'principal', () => { ACT.reset(); ACT.confirmOk(); }],
  };
  for (const [name, [role, hash, act]] of Object.entries(writes)) jobs.push(['storage full: ' + name, async t => {
    await t.role(role, hash); await t.clear();
    const src = '(' + act + ')()';
    const before = await t.page.evaluate(() => { const c = JSON.parse(JSON.stringify(S)); delete c.meta.counters; return JSON.stringify([c.consents, c.health, c.payments, c.feeLedger, c.leaves, c.staffLeaves, c.staffAttendance, c.homework, c.dataRequests, c.rteReimbursement, c.prefs, c.ttDraft, c.notifications.length, c.sms.length]); });
    await t.full(true); await t.page.evaluate(s => { eval(s); }, src); await t.page.waitForTimeout(80);
    const seen = await t.toasts(); assert.ok(!seen.includes('ok'), 'reported success: ' + seen); assert.ok(seen.includes('bad'), 'no failure message');
    assert.equal(await t.page.evaluate(() => { const c = S; return JSON.stringify([c.consents, c.health, c.payments, c.feeLedger, c.leaves, c.staffLeaves, c.staffAttendance, c.homework, c.dataRequests, c.rteReimbursement, c.prefs, c.ttDraft, c.notifications.length, c.sms.length]); }), before, 'change left in memory');
    assert.ok(await t.page.evaluate(() => !!document.querySelector('.storage-warn')), 'no storage warning');
    /* the same action works once there is space again, and the warning clears */
    await t.full(false); await t.clear(); await t.page.evaluate(s => { eval(s); }, src); await t.page.waitForTimeout(80);
    assert.ok((await t.toasts()).includes('ok') , 'retry did not succeed: ' + await t.toasts());
    assert.ok(await t.page.evaluate(() => !document.querySelector('.storage-warn')), 'warning stuck');
    assert.ok(await t.page.evaluate(() => localStorage.getItem('anandvan.v1') === JSON.stringify(S)), 'memory and disk differ');
  }]);
  jobs.push(['storage full: online payment shows no receipt', async t => {
    await t.role('parent', 'parent/fees'); const n = await t.page.evaluate(() => S.payments.length); await t.clear();
    await t.full(true); await t.page.evaluate(() => { const b = document.createElement('button'); b.dataset.no = S.feeLedger.S507.installments.find(i => i.amount > i.paid).no; ACT.upiPaid(b); });
    await t.page.waitForTimeout(1200);
    assert.equal(await t.page.evaluate(() => S.payments.length), n); assert.ok(!(await t.toasts()).includes('ok'));
    assert.equal(await t.page.evaluate(() => document.querySelector('#dlg').open), false, 'receipt dialog shown');
  }]);
  jobs.push(['storage blocked from the start: demo works in this tab and says so', async t => {
    await t.page.addInitScript(() => { for (const m of ['getItem', 'setItem', 'removeItem']) Storage.prototype[m] = () => { throw new DOMException('blocked', 'SecurityError'); }; });
    await t.open(); await t.role('parent', 'parent/consent'); await t.page.evaluate(() => ACT.cConfirm({ dataset: { k: 'health', v: '0' } }));
    assert.equal(await t.page.evaluate(() => consentOn('S507', 'health')), false); assert.match(await t.page.textContent('.storage-warn'), /ટૅબ બંધ/);
    await t.page.evaluate(() => { ACT.reset(); ACT.confirmOk(); }); assert.equal(await t.page.evaluate(() => consentOn('S507', 'health')), true);
  }]);
  /* ---- consent ---- */
  const csv = t => t.page.evaluate(() => { let out = ''; const d = download; download = (_n, x) => { out = x; }; regCsvRun({ cols: ['health'] }); download = d; return out; });
  jobs.push(['register CSV leaves health out after withdrawal', async t => {
    await t.role('parent', 'parent/consent'); const allergy = await t.page.evaluate(() => S.health.S507.allergy);
    assert.ok((await csv(t)).includes(allergy), 'consented value missing');
    await t.tick(); await t.page.evaluate(() => ACT.cConfirm({ dataset: { k: 'health', v: '0' } }));
    assert.ok(!(await csv(t)).includes(allergy), 'withdrawn health value exported');
    await t.tick(); await t.page.evaluate(() => ACT.cConfirm({ dataset: { k: 'health', v: '1' } }));
    assert.ok((await csv(t)).includes(allergy), 'value missing after consent was given again');
  }]);
  /* ---- tour restore ---- */
  jobs.push(['tour restore keeps withdrawal, erasure, requests and audit', async t => {
    await t.role('principal'); await t.page.evaluate(() => { localStorage.setItem('anandvan.tourSnap', JSON.stringify(S)); });
    await t.tick(); await t.role('parent', 'parent/consent'); await t.page.evaluate(() => ACT.cWithdrawGo());
    await t.tick(); await t.page.evaluate(() => { const r = S.dataRequests.find(x => x.status === 'submitted'); r.type = 'erasure'; commit(() => dprStatus(r, 'completed', '', 'clerk')); commit(() => { S.homework = []; }); });
    const live = await t.page.evaluate(() => JSON.stringify([S.consents, S.dataRequests, S.audit])); assert.equal(await t.page.evaluate(() => !!S.health.S507), false);
    await t.tick(); assert.equal(await t.page.evaluate(() => tourRestore()), true);
    assert.equal(await t.page.evaluate(() => JSON.stringify([S.consents, S.dataRequests, S.audit])), live);
    assert.equal(await t.page.evaluate(() => !!S.health.S507 || consentOn('S507', 'health')), false, 'health data came back');
    assert.ok(await t.page.evaluate(() => S.homework.length > 0), 'demo records were not restored');
    await t.page.reload(); await t.page.waitForFunction(() => !!S); assert.equal(await t.page.evaluate(() => consentOn('S507', 'health')), false, 'consent came back after reload');
  }]);
  jobs.push(['older copy: a newer consent wins, and erased notes do not return with it', async t => {
    await t.page.evaluate(() => { SES.role = 'parent'; window.__old = JSON.stringify(S); setConsent('S507', 'photoMedia', true); });
    await t.tick(); await t.page.evaluate(() => { setConsent('S507', 'health', false); delete S.health.S507; }); await t.tick(); await t.page.evaluate(() => setConsent('S507', 'health', true));
    const r = await t.page.evaluate(() => { const o = keepPrivacy(JSON.parse(window.__old), S); return [o.consents.S507.items.photoMedia.granted, o.consents.S507.items.health.granted, !!o.health.S507, o.audit.length === S.audit.length, new Set(o.audit.map(a => a.id)).size === o.audit.length]; });
    assert.deepEqual(r, [true, true, false, true, true]);
    /* reset, then restore a copy that itself holds a withdrawal */
    await t.tick(); const q = await t.page.evaluate(() => { setConsent('S507', 'health', false); const old = JSON.parse(JSON.stringify(S)); resetData(); audit('view', 'health', 'S507'); const o = keepPrivacy(old, S); return [o.consents.S507.items.health.granted, new Set(o.audit.map(a => a.id)).size === o.audit.length, o.meta.counters.audit >= o.audit.length]; });
    assert.deepEqual(q, [false, true, true]);
  }]);
  jobs.push(['demo reset removes the tour snapshot; a damaged snapshot is ignored', async t => {
    await t.page.evaluate(() => localStorage.setItem('anandvan.tourSnap', '{bad')); const b = await t.disk();
    assert.equal(await t.page.evaluate(() => tourRestore()), false); assert.equal(await t.disk(), b);
    await t.page.evaluate(() => resetData()); assert.equal(await t.page.evaluate(() => localStorage.getItem('anandvan.tourSnap')), null);
  }]);
  /* ---- staff lock ---- */
  const locked = t => t.page.evaluate(() => !!document.querySelector('.lockov'));
  jobs.push(['staff lock survives reload, role changes, sign-out, search and the tour', async t => {
    await t.role('clerk', 'clerk/fees'); await t.page.evaluate(() => ACT.lockNow()); assert.ok(await locked(t));
    await t.page.reload(); await t.page.waitForFunction(() => !!S); assert.ok(await locked(t), 'reload removed the lock');
    await t.page.evaluate(() => { ACT.palette(); ACT.bell(); }); assert.equal(await t.page.evaluate(() => document.querySelector('#dlg').open), false, 'search or alerts opened behind the lock');
    await t.role('principal'); assert.ok(await locked(t), 'staff to staff switch removed the lock');
    await t.role('parent'); assert.ok(!(await locked(t)), 'family roles must stay usable');
    await t.role('teacher'); assert.ok(await locked(t), 'staff to family to staff removed the lock');
    await t.page.evaluate(() => ACT.logout()); await t.role('teacher'); assert.ok(await locked(t), 'sign-out removed the lock');
    await t.role('visitor', 'tour'); await t.page.evaluate(() => tourStart()); await t.page.waitForTimeout(150); await t.role('clerk'); assert.ok(await locked(t), 'tour removed the lock');
    await t.page.fill('#lk-pin', '1111'); await t.page.click('form[data-form=unlock] button'); assert.ok(await locked(t), 'wrong PIN accepted');
    await t.page.fill('#lk-pin', '1234'); await t.page.click('form[data-form=unlock] button'); await t.page.waitForTimeout(100); assert.ok(!(await locked(t)), 'PIN did not unlock');
    await t.page.reload(); await t.page.waitForFunction(() => !!S); assert.ok(!(await locked(t)), 'unlock was not remembered'); await t.role('principal'); assert.ok(!(await locked(t)));
  }]);
  /* ---- staff leave and check-in ---- */
  const T05 = t => t.page.evaluate(() => { const r = S.staffAttendance[today()].T05; return r ? [r.status, r.in, r.leaveId ? 1 : 0] : null; });
  const apply = async (t, half) => { await t.page.evaluate(h => { FORMS.slvApply(document.createElement('form'), { type: 'CL', from: today(), to: today(), reason: 'demo', half: h }); }, half); await t.role('principal', 'principal/leaveq'); await t.page.evaluate(() => ACT.slvOk({ dataset: { id: S.staffLeaves[0].id } })); await t.page.waitForTimeout(80); };
  jobs.push(['approving full-day leave warns and keeps the check-in time', async t => {
    await t.role('teacher', 'teacher/staffleave'); await t.page.evaluate(() => ACT.satIn()); assert.deepEqual(await T05(t), ['P', '11:05', 0]); await t.tick(); await apply(t, false);
    assert.equal(await t.page.evaluate(() => S.staffLeaves[0].status), 'pending', 'approved without a warning');
    await t.page.evaluate(() => ACT.confirmOk()); await t.page.waitForTimeout(80); assert.deepEqual(await T05(t), ['L', '11:05', 1]);
    assert.equal(await t.page.evaluate(() => S.staffAttendance[today()].T05.history.slice(-1)[0].from.status), 'P');
    await t.page.evaluate(() => { ACT.slvVoid({ dataset: { id: S.staffLeaves[0].id } }); ACT.confirmOk(); }); assert.deepEqual(await T05(t), ['P', '11:05', 0]);
  }]);
  jobs.push(['no check-in over approved full-day leave; half day keeps its status', async t => {
    await t.role('teacher', 'teacher/staffleave'); await apply(t, false); assert.deepEqual(await T05(t), ['L', null, 1]);
    await t.role('teacher', 'teacher/myatt'); assert.ok(await t.page.locator('#main [data-act=satIn]').first().isDisabled()); await t.page.evaluate(() => ACT.satIn()); assert.deepEqual(await T05(t), ['L', null, 1]);
    await t.role('principal', 'principal/leaveq'); await t.page.evaluate(() => { ACT.slvVoid({ dataset: { id: S.staffLeaves[0].id } }); ACT.confirmOk(); }); assert.equal(await T05(t), null);
    await t.role('teacher', 'teacher/staffleave'); await apply(t, true); assert.deepEqual(await T05(t), ['HD', null, 1]);
    await t.role('teacher', 'teacher/myatt'); await t.page.evaluate(() => ACT.satIn()); assert.deepEqual(await T05(t), ['HD', '11:05', 1]);
  }]);
  for (const [name, fn] of jobs) await test(name, fn);
  await browser.close();
  console.log(`Data integrity: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
