// v0.7.1 attendance integrity regressions (T03, T04, T05 partial, T06). Offline, fixed school-day clock.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../../index.html')).href;

async function fresh(browser, lang = 'gu') {
  const context = await browser.newContext({ viewport: { width: 360, height: 900 }, timezoneId: 'Asia/Kolkata', reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00+05:30'));
  await page.addInitScript(lang => {
    if (!sessionStorage.getItem('av.init')) { localStorage.clear(); sessionStorage.setItem('av.init', '1'); }
    localStorage.setItem('anandvan.session', JSON.stringify({ v: 2, role: 'teacher', lang, dataSaver: 'on' }));
    sessionStorage.setItem('av.tab', '1');
  }, lang);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.locator('#main').waitFor();
  await page.evaluate(() => { if (typeof LOCK !== 'undefined') { LOCK.locked = false; LOCK.pinOk = true; } go('teacher'); });
  await page.waitForFunction(() => location.hash === '#/teacher');
  return { context, page, errors };
}

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('T03 fresh draft has no silent present; review blocked with message (gu + en)', async browser => {
  for (const lang of ['gu', 'en']) {
    const { context, page } = await fresh(browser, lang);
    const r = await page.evaluate(() => { const { all } = attDraft(); const m = UI.att.marks; return { unmarked: m.filter((x, i) => x === '?' && !all[i].leftOn).length, present: m.filter(x => x === 'P').length }; });
    assert.ok(r.unmarked > 0, 'eligible learners start unmarked');
    assert.equal(r.present, 0, 'nobody defaults to present');
    await page.evaluate(() => { ACT.attReview(); });
    assert.equal(await page.evaluate(() => UI.att.step), 'mark', 'review blocked');
    const toast = await page.locator('#toasts .toast.bad').first().innerText();
    assert.match(toast, lang === 'gu' ? /અંકિત|બાકી|નથી/ : /unmarked|Mark/i, 'message in ' + lang);
    await context.close();
  }
});

test('T03 explicit mark-all-present and quick mode confirm; submit then works', async browser => {
  const { context, page } = await fresh(browser);
  await page.evaluate(() => { attDraft(); });
  await page.locator('[data-act=attAllP]').click();
  let r = await page.evaluate(() => ({ q: UI.att.marks.filter(x => x === '?').length, p: UI.att.marks.filter(x => x === 'P').length }));
  assert.equal(r.q, 0); assert.ok(r.p > 0);
  await page.evaluate(() => { UI.att = null; UI.attQuick = false; attDraft(); });
  await page.evaluate(() => CHG.attQuick({ checked: true }));
  r = await page.evaluate(() => ({ q: UI.att.marks.filter(x => x === '?').length }));
  assert.equal(r.q, 0, 'entering quick mode confirms present');
  await page.evaluate(() => { const i = allRoster('5A').findIndex(s => s.roll === 9); UI.att.marks[i] = 'A'; ACT.attReview(); });
  assert.equal(await page.evaluate(() => UI.att.step), 'review');
  await page.evaluate(() => ACT.attSubmit());
  const rec = await page.evaluate(() => S.attendance['5A'][today()]);
  assert.ok(rec && /A/.test(rec.marks) && !/\?/.test(rec.marks));
  await context.close();
});

test('T03 submit refuses a draft with unmarked learners', async browser => {
  const { context, page } = await fresh(browser);
  await page.evaluate(() => { attDraft(); UI.att.step = 'review'; ACT.attSubmit(); });
  assert.equal(await page.evaluate(() => (S.attendance['5A'] || {})[today()] || null), null);
  await context.close();
});

test('T04 approving B leave keeps A unsaved absent mark and locks B', async browser => {
  const { context, page } = await fresh(browser);
  const r = await page.evaluate(() => {
    attDraft(); ACT.attAllP(); const all = allRoster('5A');
    const a = all.findIndex(s => s.roll === 9), b = all.findIndex(s => s.id === 'S510');
    UI.att.marks[a] = 'A';
    const T = today(); const lv = { id: 'LV-9001', studentId: 'S510', from: T, to: T, type: 'બહારગામ', note: '', status: 'pending', decidedBy: null, decidedAt: null, comment: '', createdAt: nowISO() };
    S.leaves.push(lv);
    ACT.leaveDecide({ dataset: { id: lv.id, v: 'approved' } });
    attDraft();
    return { a: UI.att.marks[a], b: UI.att.marks[b], other: UI.att.marks.filter((x, i) => i !== a && i !== b && x === 'P').length };
  });
  assert.ok(!r.nolv, 'leave injected');
  assert.equal(r.a, 'A'); assert.equal(r.b, 'L'); assert.ok(r.other > 0);
  await context.close();
});

test('T06 storage failure: no success toast, no SMS/notification, draft kept; retry succeeds', async browser => {
  const { context, page } = await fresh(browser);
  await page.evaluate(() => { attDraft(); ACT.attAllP(); const i = allRoster('5A').findIndex(s => s.roll === 9); UI.att.marks[i] = 'A'; ACT.attReview(); window.__n = { sms: S.sms.length, nf: S.notifications.length }; window.__real = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); }; ACT.attSubmit(); });
  const r = await page.evaluate(() => ({ rec: (S.attendance['5A'] || {})[today()] || null, sms: S.sms.length - window.__n.sms, nf: S.notifications.length - window.__n.nf, step: UI.att.step, a: UI.att.marks.includes('A') }));
  assert.equal(r.rec, null); assert.equal(r.sms, 0); assert.equal(r.nf, 0); assert.equal(r.step, 'review'); assert.ok(r.a, 'draft kept');
  assert.equal(await page.locator('#toasts .toast.ok').count(), 0, 'no success toast');
  assert.ok(await page.locator('#toasts .toast.bad').count() >= 1, 'error toast');
  await page.evaluate(() => { Storage.prototype.setItem = window.__real; ACT.attSubmit(); });
  const ok = await page.evaluate(() => ({ rec: !!S.attendance['5A'][today()], sms: S.sms.length - window.__n.sms }));
  assert.ok(ok.rec); assert.equal(ok.sms, 1);
  await context.close();
});

test('T05 submit rechecks day and roster; duplicate submit sends nothing twice', async browser => {
  const { context, page } = await fresh(browser);
  let r = await page.evaluate(() => { attDraft(); ACT.attAllP(); UI.att.marks[allRoster('5A').findIndex(s => s.roll === 9)] = 'A'; ACT.attReview(); UI.att.day = '2026-12-11'; const n = S.sms.length; ACT.attSubmit(); return { rec: (S.attendance['5A'] || {})[today()] || null, sms: S.sms.length - n }; });
  assert.equal(r.rec, null, 'stale day not saved'); assert.equal(r.sms, 0);
  assert.ok(await page.locator('#toasts .toast.bad').count() >= 1, 'message shown');
  r = await page.evaluate(() => { attDraft(); ACT.attAllP(); ACT.attReview(); UI.att.n += 1; ACT.attSubmit(); return { rec: (S.attendance['5A'] || {})[today()] || null }; });
  assert.equal(r.rec, null, 'roster mismatch not saved');
  r = await page.evaluate(() => { attDraft(); ACT.attAllP(); UI.att.marks[allRoster('5A').findIndex(s => s.roll === 9)] = 'A'; UI.att.step = 'review'; const n0 = S.sms.length; ACT.attSubmit(); const n1 = S.sms.length, nf1 = S.notifications.length; ACT.attSubmit(); return { first: n1 - n0, again: S.sms.length - n1, nf: S.notifications.length - nf1 }; });
  assert.equal(r.first, 1); assert.equal(r.again, 0); assert.equal(r.nf, 0);
  await context.close();
});

(async () => {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  let failed = 0;
  for (const [name, fn] of tests) {
    try { await fn(browser); console.log('PASS ' + name); } catch (e) { failed++; console.error('FAIL ' + name + '\n  ' + String(e.message).split('\n')[0]); }
  }
  await browser.close();
  if (failed) { console.error(failed + ' failing'); process.exit(1); }
})();
