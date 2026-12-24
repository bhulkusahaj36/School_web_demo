// V11-14 guided tour AC 1–9: scripted "મારા માટે કરો" run, presentation leak scan, ripple, time saved, snapshot, keyboard, lock, Sunday
const L = require('./lib');
const STATE = { /* what each step must leave behind for the next one */
  2: () => S.leaves.some(l => l.studentId === 'S507' && l.status === 'pending' && l.createdAt.slice(0, 10) === today()),
  3: () => !!S.attendance['5A'][today()] && S.leaves.some(l => l.studentId === 'S507' && l.status === 'approved' && (l.decidedAt || '').slice(0, 10) === today()) && S.attendance['5A'][today()].marks[allRoster('5A').findIndex(s => s.id === 'S507')] === 'L',
  4: () => !S.concessions.some(c => c.status === 'pending'),
  5: () => S.payments.some(p => p.studentId === 'S507' && p.at.slice(0, 10) === today()) && /માન્ય પાવતી/.test(($('#vOut') || {}).innerText || ''),
  6: () => SES.forecastWhatIf.latePct === 30 && document.querySelectorAll('#fc-out .fc-m.tight').length > 0,
  7: () => S.certificates.some(c => c.studentId === 'S507' && c.type === 'bonafide' && c.status === 'signed'),
  8: () => !LOCK.locked && S.audit.slice(0, 6).some(a => a.action === 'unlock')
};
async function names(page) { return page.evaluate(() => { const t = document.body.innerText; return [].concat(S.students, S.newStudents || []).flatMap(s => [fullName(s), shortName(s)]).filter(n => n && t.includes(n)); }); }
async function run(browser, w, opts = {}) {
  const tag = `${w}${opts.sunday ? ' Sunday' : ''}`;
  const o = await L.open(browser, { viewport: { width: w, height: w > 900 ? 900 : 800 }, clock: !!opts.sunday });
  const { page, log } = o; page.on('dialog', d => d.dismiss());
  if (opts.sunday) { await page.clock.setFixedTime(new Date('2026-12-13T10:00:00')); await page.reload(); await page.waitForTimeout(300); }
  await L.as(page, 'visitor', 'tour'); await page.click('[data-act=tourStart]'); await page.waitForTimeout(500);
  L.ok(`${tag} AC1 "શરૂ કરો" → rail reads "૧/૧૦"`, (await page.locator('#tourRail .tr-count').innerText()) === '૧/૧૦');
  if (opts.sunday) L.ok(`${tag} AC9 Sunday: tour runs with the "ડેમો દિવસ" chip`, await page.locator('#hdr .demoday').count() === 1 && await page.evaluate(() => isSchoolDay(today())));
  const snap = await page.evaluate(() => localStorage.getItem('anandvan.tourSnap'));
  const bad = [], leaks = [], rte = [], times = [];
  for (let i = 0; i < 10; i++) {
    const t0 = Date.now();
    if (opts.present) { const n = await names(page); if (n.length) leaks.push(i + ':' + n.slice(0, 2).join('/')); }
    if ([1, 2, 3, 5].includes(i) && /\bRTE\b/.test(await page.evaluate(() => document.body.innerText))) rte.push(i);
    const d = page.locator('#tourRail [data-act=tourDo]:not([disabled])');
    if (await d.count()) { await d.click(); await page.waitForFunction(() => !TOUR_BUSY, null, { timeout: 40000 }); await page.waitForTimeout(250); }
    if (opts.present) { const n = await names(page); if (n.length) leaks.push(i + '*:' + n.slice(0, 2).join('/')); }
    if (STATE[i]) { const s = await page.evaluate(`(${STATE[i]})()`); if (!s) bad.push(i); }
    if (i === 6) { const r = await page.evaluate(() => SES.role); }
    times.push(((Date.now() - t0) / 1000).toFixed(1));
    if (i < 9) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(450); }
    if (i === 5) { /* AC4: entering the trustee step after the payment */
      const rp = await page.evaluate(() => { const el = $('[data-track="tr.collected"]'); const b = el && el.parentNode.querySelector('.delta'); return [!!el && el.classList.contains('rippled'), b ? b.textContent : '']; });
      L.ok(`${tag} AC4 after the step-5 payment trustee tr.collected has .rippled and a "+₹" badge`, rp[0] && /^\+₹/.test(rp[1]), JSON.stringify(rp));
    }
  }
  L.ok(`${tag} AC2 "મારા માટે કરો" leaves each step in the state the next one expects`, !bad.length, 'steps failing: ' + bad.join(','));
  L.ok(`${tag} AC1 → 9 times reaches the summary`, await page.evaluate(() => SES.tour.step === 9 && location.hash === '#/tour') && await page.locator('[data-tour=time-saved]').count() === 1);
  const ts = await page.evaluate(() => [timeSaved(today()).total, +$('#ts-count').dataset.total]);
  L.ok(`${tag} AC5 summary time saved = timeSaved(today) and ≥ 120 min`, ts[0] === ts[1] && ts[0] >= 120, JSON.stringify(ts));
  L.ok(`${tag} no RTE word on steps 1, 2, 3, 5`, !rte.length, rte.join(','));
  if (opts.present) L.ok(`${tag} AC3 presentation on: no seeded child/parent full name on any tour route`, !leaks.length, leaks.join(' | '));
  console.log(`   timing ${tag}: ${times.join(' / ')} s (scripted; narration budget 25 s/step)`);
  await L.shot(page, `b14-summary-${w}${opts.sunday ? '-sun' : ''}`);
  /* AC6 snapshot restore; brand untouched */
  await page.evaluate(() => localStorage.setItem('anandvan.brand', JSON.stringify({ v: 1, name: 'કસોટી શાળા', nameEn: '', place: '', accent: '#2D3B7A' })));
  await page.click('[data-act=tourRestore]'); await page.waitForTimeout(300);
  /* consent, health, privacy requests and the audit log are never rolled back (see keepPrivacy) */
  const eq = await page.evaluate(sn => { const cut = o => { const c = JSON.parse(JSON.stringify(o)); ['consents', 'health', 'dataRequests', 'audit'].forEach(k => delete c[k]); delete c.meta.counters.audit; delete c.meta.counters.dpr; return JSON.stringify(c); }; const a = cut(JSON.parse(sn)); return cut(JSON.parse(localStorage.getItem('anandvan.v1'))) === a && cut(S) === a && S.audit.length >= JSON.parse(sn).audit.length; }, snap);
  L.ok(`${tag} AC6 "પ્રવાસની શરૂઆતમાં પાછા" → demo records equal the snapshot, privacy records kept; brand key untouched`, eq && await page.evaluate(() => !!localStorage.getItem('anandvan.brand')));
  /* AC8 busy day twice */
  const pc = await page.evaluate(() => { const n = S.payments.length; seedBusyDay(today()); seedBusyDay(today()); return [n, S.payments.length]; });
  L.ok(`${tag} AC8 busy-day seed twice the same day → payment count unchanged`, pc[0] === pc[1], JSON.stringify(pc));
  L.ok(`${tag} 0 console / page errors`, !log.errors.length, log.errors.slice(0, 3).join(' | '));
  await o.ctx.close();
}
(async () => {
  const browser = await L.chromium.launch();
  await run(browser, 360, { present: true });
  await run(browser, 1440, { present: true });
  await run(browser, 360, { sunday: true });
  /* AC3 off restores names; AC7 keyboard, Esc, Tab, no idle lock in a 6-minute tour */
  const o = await L.open(browser, { viewport: { width: 1440, height: 900 }, clock: true }); const { page, log } = o;
  await L.as(page, 'visitor', 'tour'); await page.click('[data-act=tourStart]'); await page.waitForTimeout(300);
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(500);
  L.ok('AC7 → / ← move between steps', await page.evaluate(() => SES.tour.step === 3 && SES.role === 'teacher'));
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(400); L.ok('AC7 ← goes back', await page.evaluate(() => SES.tour.step === 2));
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(400);
  const btns = await page.locator('#tourRail button:not([disabled])').count(); const seen = new Set();
  await page.evaluate(() => { const f = $('#tourRail .tr-ib'); f.focus(); }); seen.add(await page.evaluate(() => document.activeElement.dataset.act)); for (let k = 0; k < 14; k++) { await page.keyboard.press('Tab'); const id = await page.evaluate(() => { const e = document.activeElement; return e && e.closest('#tourRail') && e.tagName === 'BUTTON' ? e.dataset.act : null; }); if (id) seen.add(id); }
  L.ok('AC7 Tab reaches every rail button', seen.size >= btns, [...seen].join(','));
  L.ok('rail is a labelled non-modal dialog with the ડેમો chip and a progressbar', await page.evaluate(() => { const r = $('#tourRail'); return r.getAttribute('role') === 'dialog' && r.getAttribute('aria-modal') === 'false' && !!r.querySelector('.demo-chip') && !!r.querySelector('[role=progressbar]'); }));
  await page.clock.fastForward('06:10'); await page.waitForTimeout(300);
  L.ok('AC7 no idle lock during a 6-minute tour on a staff step', await page.evaluate(() => !LOCK.locked && !LOCK.warnLeft && !$('#dlg').open));
  await page.keyboard.press('p'); await page.waitForTimeout(200); const pr = await page.evaluate(() => SES.present);
  L.ok('`p` toggles presentation', await page.evaluate(() => document.documentElement.hasAttribute('data-present')) === pr);
  if (pr) { await page.keyboard.press('p'); await page.waitForTimeout(200); }
  L.ok('AC3 presentation off restores names', (await names(page)).length > 0);
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  L.ok('AC7 Esc closes the tour', await page.evaluate(() => !SES.tour.active && !$('#tourRail')));
  await page.evaluate(() => { touchActive(); closeDlg(); }); await L.as(page, 'principal', 'principal');
  L.ok('principal dashboard tile "આ મહિને બચેલો સમય"', /આ મહિને બચેલો સમય/.test(await L.main(page)), (await L.main(page)).slice(0, 120));
  L.ok('no console errors', !log.errors.length, log.errors.join(' | '));
  await o.ctx.close(); await browser.close(); process.exit(L.done('tour.results.json') ? 1 : 0);
})();
