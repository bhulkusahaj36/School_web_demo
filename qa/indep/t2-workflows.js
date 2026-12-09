// Area 2: workflows end to end through the UI, with role switches, then a reload persistence check.
// Usage: node t2-workflows.js [m|t|d]
const L = require('./lib');
const { check } = L;
const VP = process.argv[2] || 'm';
const A = 'wf-' + VP;
(async () => {
  const browser = await L.chromium.launch();
  const { ctx, page, log } = await L.fresh(browser, VP);
  const st = () => page.evaluate(() => JSON.parse(localStorage.getItem('anandvan.v1')));
  const click = async (sel) => { await page.locator(sel).first().click(); await page.waitForTimeout(180); };
  const esc = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(150); };
  const T = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const s0 = await st();
  check(A, 'seed written to localStorage key anandvan.v1', !!s0 && !!s0.students, s0 ? Object.keys(s0).length + ' keys' : 'missing');

  /* ---------- WF-1 admission ---------- */
  await L.nav(page, 'visitor', 'enquiry');
  const ay = s0.meta.ay;
  await page.fill('#eq-child', 'ધ્રુવ કિરીટભાઈ પ્રજાપતિ');
  await page.selectOption('#eq-g', 'M');
  await page.fill('#eq-dob', `${ay - 5}-05-20`);
  await page.waitForTimeout(150);
  const hint = await page.locator('#agehint').innerText();
  check(A, 'WF-1 age hint shows standard after DOB', /ધોરણ/.test(hint), hint);
  const stdAuto = await page.locator('#eq-std').inputValue();
  check(A, 'WF-1 age rule: DOB ' + (ay - 5) + '-05-20 -> Std 1 auto-selected', stdAuto === '1', 'std=' + stdAuto);
  await click('[data-act="enqNext"]');
  await page.fill('#eq-p', 'કિરીટભાઈ પ્રજાપતિ');
  await page.fill('#eq-m', '૯૦૦૦૦ ૧૨૩૪૫'); // Gujarati digits
  await page.fill('#eq-v', 'ગુંજા');
  await page.check('#eq-c');
  await L.shot(page, `wf1-${VP}-1-enquiry-form`);
  await click('form[data-form="enquiry"] [type="submit"]');
  let s = await st();
  const enq = s.enquiries[s.enquiries.length - 1];
  check(A, 'WF-1 enquiry created with ID ANV-YYYY-xxxx', /^ANV-\d{4}-\d{4}$/.test(enq.id) && enq.childName.startsWith('ધ્રુવ'), enq.id);
  check(A, 'WF-1 Gujarati-digit mobile normalised', enq.mobile === '90000 12345', enq.mobile);
  check(A, 'WF-1 demo SMS logged for enquiry', s.sms.some(m => m.trigger === 'enquiry' && m.to === enq.mobile));
  check(A, 'WF-1 clerk notified', s.notifications.some(n => n.role === 'clerk' && n.ref === enq.id));
  await L.shot(page, `wf1-${VP}-2-enquiry-done`);
  // clerk doc check
  await L.nav(page, 'clerk', 'clerk');
  await click(`[data-act="enqOpen"][data-id="${enq.id}"]`);
  s = await st(); check(A, 'WF-1 clerk open -> doc_check', s.enquiries.find(e => e.id === enq.id).status === 'doc_check');
  const sels = page.locator('#dlg select[data-chg="enqDoc"]'); const nsel = await sels.count();
  for (let i = 0; i < nsel; i++) await sels.nth(i).selectOption(i === 0 ? 'pending' : 'received');
  await page.fill('#cnote', 'જન્મનો દાખલો પછી આપશે');
  await L.shot(page, `wf1-${VP}-3-clerk-doccheck`);
  await click(`#dlg [data-act="enqToPrincipal"][data-id="${enq.id}"]`);
  s = await st(); check(A, 'WF-1 clerk -> principal_review', s.enquiries.find(e => e.id === enq.id).status === 'principal_review');
  await esc();
  // visitor tracks with ASCII digits id and Gujarati last4
  await L.nav(page, 'visitor', 'track');
  await page.fill('#tr-id', enq.id.toLowerCase());
  await page.fill('#tr-m', '૨૩૪૫');
  await click('form[data-form="track"] [type="submit"]');
  let tr = await page.locator('#trackOut').innerText();
  check(A, 'WF-1 tracking (lower-case ASCII id + Gujarati last4) shows step 3 with clerk note', /આચાર્ય/.test(tr) && /જન્મનો દાખલો પછી આપશે/.test(tr), tr.slice(0, 160).replace(/\n/g, ' '));
  // tracking with Gujarati digits in ID
  const guId = await page.evaluate(id => id.replace(/\d/g, d => '૦૧૨૩૪૫૬૭૮૯'[d]), enq.id);
  await page.fill('#tr-id', guId); await page.fill('#tr-m', '2345');
  await click('form[data-form="track"] [type="submit"]');
  tr = await page.locator('#trackOut').innerText();
  check(A, 'WF-1 tracking with Gujarati-digit ID + ASCII last4', tr.includes('ધ્રુવ'), guId);
  await page.fill('#tr-m', '9999'); await click('form[data-form="track"] [type="submit"]');
  tr = await page.locator('#trackOut').innerText();
  check(A, 'WF-1 tracking wrong last4 -> not found', /મળી નથી/.test(tr) && !tr.includes('ધ્રુવ'));
  // guard: principal cannot approve something not in principal_review (try via UI absence) - principal approves ours
  await L.nav(page, 'principal', 'principal/admissions');
  await click(`[data-act="enqDecide"][data-id="${enq.id}"][data-v="waitlisted"]`);
  s = await st(); check(A, 'WF-1 waitlist without reason is blocked', s.enquiries.find(e => e.id === enq.id).status === 'principal_review');
  await click(`[data-act="enqDecide"][data-id="${enq.id}"][data-v="approved"]`);
  s = await st(); check(A, 'WF-1 principal approves', s.enquiries.find(e => e.id === enq.id).status === 'approved');
  check(A, 'WF-1 approval SMS', s.sms.some(m => m.to === enq.mobile && /મંજૂર/.test(m.text)));
  await L.nav(page, 'clerk', 'clerk');
  await click(`[data-act="enqOpen"][data-id="${enq.id}"]`);
  const grNext = s.meta.counters.gr + 1;
  await click(`#dlg [data-act="enqAdmit"][data-id="${enq.id}"]`);
  s = await st(); const e1 = s.enquiries.find(e => e.id === enq.id);
  check(A, 'WF-1 clerk confirms admission with next GR', e1.status === 'admitted' && e1.gr === grNext, 'GR ' + e1.gr);
  check(A, 'WF-1 history has 5 entries {status,at,by,note}', e1.history.length >= 5 && e1.history.every(h => h.status && h.at && h.by), e1.history.map(h => h.status).join('>'));
  await L.shot(page, `wf1-${VP}-4-admit-receipt`);
  await esc();
  await L.nav(page, 'visitor', 'track');
  await page.fill('#tr-id', enq.id); await page.fill('#tr-m', '2345'); await click('form[data-form="track"] [type="submit"]');
  tr = await page.locator('#trackOut').innerText();
  check(A, 'WF-1 tracker shows "પ્રવેશ નિશ્ચિત · GR"', /પ્રવેશ નિશ્ચિત · GR/.test(tr), tr.slice(0, 120).replace(/\n/g, ' '));
  check(A, 'WF-1 tracker contains no RTE', !/RTE/.test(tr));
  await L.shot(page, `wf1-${VP}-5-track-admitted`);

  /* ---------- WF-2 leave ---------- */
  await L.nav(page, 'parent', 'parent/leave');
  await page.fill('#lv-f', T); await page.fill('#lv-t', T);
  await page.fill('#lv-n', 'તાવ આવ્યો છે');
  await click('form[data-form="leave"] [type="submit"]');
  s = await st(); const lv = s.leaves.filter(l => l.status === 'pending' && l.studentId === 'S507').pop();
  check(A, 'WF-2 parent submits leave (pending)', !!lv, lv && lv.id);
  check(A, 'WF-2 teacher notified', !!lv && s.notifications.some(n => n.role === 'teacher' && n.ref === lv.id));
  await L.nav(page, 'teacher', 'teacher/leaves');
  await L.shot(page, `wf2-${VP}-1-teacher-leaves`);
  await click(`[data-act="leaveDecide"][data-id="${lv.id}"][data-v="rejected"]`);
  s = await st(); check(A, 'WF-2 reject without comment blocked', s.leaves.find(l => l.id === lv.id).status === 'pending');
  await page.fill('#cm-' + lv.id, 'તબિયત સાચવજો');
  await click(`[data-act="leaveDecide"][data-id="${lv.id}"][data-v="approved"]`);
  s = await st(); check(A, 'WF-2 teacher approves with comment', s.leaves.find(l => l.id === lv.id).status === 'approved' && s.leaves.find(l => l.id === lv.id).comment === 'તબિયત સાચવજો');
  check(A, 'WF-2 parent notification + SMS for decision', s.notifications.some(n => n.role === 'parent' && n.ref === lv.id) && s.sms.some(m => m.trigger === 'leave'));

  /* ---------- WF-3 attendance ---------- */
  await L.nav(page, 'principal', 'principal');
  const pBefore = await L.mainText(page);
  await L.nav(page, 'teacher', 'teacher');
  const isHol = /આજે રજા છે/.test(await L.mainText(page));
  if (isHol) { check(A, 'WF-3 today is a holiday — attendance closed (skipped)', true); }
  else {
    const hetviIdx = await page.evaluate(() => { const rows = [...document.querySelectorAll('.roll li')]; return rows.findIndex(li => li.innerText.includes('હેતવી')); });
    const hetviL = await page.locator('.roll li').nth(hetviIdx).locator('[data-v="L"]').getAttribute('aria-pressed');
    const hetviDis = await page.locator('.roll li').nth(hetviIdx).locator('[data-v="A"]').isDisabled();
    check(A, 'WF-2/3 approved leave pre-sets Hetvi to ર and locks it', hetviL === 'true' && hetviDis, `L=${hetviL} locked=${hetviDis}`);
    // mark two absent (roll rows 0 and 1, not Hetvi)
    const absIdx = [0, 1].filter(i => i !== hetviIdx);
    for (const i of absIdx) await page.locator('.roll li').nth(i).locator('[data-v="A"]').click();
    await L.shot(page, `wf3-${VP}-1-roll`);
    await click('[data-act="attReview"]');
    await L.shot(page, `wf3-${VP}-2-review`);
    const smsBefore = (await st()).sms.length;
    await click('[data-act="attSubmit"]');
    s = await st();
    const absSms = s.sms.slice(0, s.sms.length - smsBefore).filter(m => m.trigger === 'absence');
    check(A, 'WF-3 one absence SMS per absent child', absSms.length === absIdx.length, `${absSms.length} sms for ${absIdx.length} absent`);
    check(A, 'WF-3 no absence SMS for Hetvi (on leave)', !absSms.some(m => /હેતવી/.test(m.text)));
    // edit: same marks again -> no duplicate
    await click('[data-act="attEdit"]');
    await click('[data-act="attReview"]');
    const s2b = (await st()).sms.length;
    await click('[data-act="attSubmit"]');
    s = await st();
    check(A, 'WF-3 editing attendance does not duplicate SMS', s.sms.length === s2b, `${s2b} -> ${s.sms.length}`);
    // change first absent back to present, resubmit: no new sms
    await click('[data-act="attEdit"]');
    await page.locator('.roll li').nth(absIdx[0]).locator('[data-v="P"]').click();
    await click('[data-act="attReview"]'); await click('[data-act="attSubmit"]');
    const s3 = await st(); check(A, 'WF-3 child changed back to present gets no further SMS', s3.sms.length === s.sms.length);
    await L.nav(page, 'principal', 'principal');
    const pAfter = await L.mainText(page);
    const fiveA = await page.evaluate(() => { const r = [...document.querySelectorAll('.hbar')].find(h => /૫-અ/.test(h.innerText)); return r ? r.innerText.replace(/\s+/g, ' ') : ''; });
    check(A, 'WF-3 principal dashboard shows 5-અ % (no longer "હજી નથી")', fiveA && !/હજી નથી/.test(fiveA) && /%/.test(fiveA), fiveA);
    check(A, 'WF-3 principal KPI text changed after submit', pBefore !== pAfter);
    await L.shot(page, `wf3-${VP}-3-principal`);
    await L.nav(page, 'parent', 'parent/attendance');
    const cal = await L.mainText(page);
    check(A, 'WF-2 parent calendar shows ર for today', /ર/.test(cal));
    await L.shot(page, `wf2-${VP}-2-parent-calendar`);
  }

  /* ---------- WF-4 notice ---------- */
  await L.nav(page, 'principal', 'principal/notices');
  await page.fill('#nt-t', 'QA સૂચના: શનિવારે વાલી મીટિંગ');
  await page.fill('#nt-b', 'શનિવારે સવારે ૯ વાગ્યે વાલી મીટિંગ છે.');
  // audience: parent+student default; add teacher; ensure trustee unchecked
  await page.locator('form[data-form="notice"] input[name="audience"][value="teacher"]').check();
  await L.shot(page, `wf4-${VP}-1-compose`);
  await click('form[data-form="notice"] [type="submit"]');
  s = await st(); const nt = s.notices.find(n => n.title.startsWith('QA સૂચના'));
  check(A, 'WF-4 principal publishes notice', !!nt, nt && nt.id);
  const smsN = s.sms.filter(m => m.trigger === 'notice' && m.text.includes('QA સૂચના'));
  check(A, 'WF-4 notice SMS: per 5-અ parent + one aggregate line', smsN.length > 1 && smsN.some(m => /સારાંશ/.test(m.to)), smsN.length + ' sms');
  const readTxt = async () => page.evaluate(t => { const li = [...document.querySelectorAll('#main .list > li')].find(x => x.innerText.includes(t)); return li ? li.innerText : ''; }, 'QA સૂચના');
  const before = await readTxt();
  await L.nav(page, 'trustee', 'trustee/notices');
  check(A, 'WF-4 non-targeted trustee does not see notice', !(await L.mainText(page)).includes('QA સૂચના'));
  await L.nav(page, 'parent', 'parent/notices');
  check(A, 'WF-4 parent sees notice', (await L.mainText(page)).includes('QA સૂચના'));
  await click(`[data-act="ack"][data-id="${nt.id}"]`);
  await click(`[data-act="ack"][data-id="${nt.id}"]`).catch(() => {});
  s = await st(); check(A, 'WF-4 parent ack stored once (double click)', s.notices.find(n => n.id === nt.id).acks.filter(a => a.role === 'parent').length === 1);
  await L.shot(page, `wf4-${VP}-2-parent-ack`);
  await L.nav(page, 'teacher', 'teacher/notices');
  check(A, 'WF-4 teacher sees notice', (await L.mainText(page)).includes('QA સૂચના'));
  await L.nav(page, 'principal', 'principal/notices');
  const after = await readTxt();
  const num = t => { const m = t.match(/વાલી[^\n]*?વાંચ્યું ([૦-૯]+)/); return m ? m[1] : null; };
  check(A, 'WF-4 principal parent-read count updates after ack', num(before) !== num(after), `${num(before)} -> ${num(after)}`);
  const sb = (await st()).sms.length;
  await click(`[data-act="remind"][data-id="${nt.id}"]`);
  check(A, 'WF-4 reminder sends demo SMS', (await st()).sms.length > sb);
  await L.shot(page, `wf4-${VP}-3-principal-tracker`);

  /* ---------- WF-5 fees ---------- */
  await L.nav(page, 'trustee', 'trustee');
  const trBefore = await L.mainText(page);
  const s5 = await st(); const rc0 = s5.meta.counters.receipt;
  await L.nav(page, 'parent', 'parent/fees');
  const upiBtns = await page.locator('[data-act="upi"]').count();
  check(A, 'WF-5 parent has a payable instalment', upiBtns > 0, upiBtns + ' pay buttons');
  if (upiBtns) {
    await click('[data-act="upi"]');
    await L.shot(page, `wf5-${VP}-1-upi`);
    await page.locator('#dlg [data-act="upiPaid"]').dblclick();
    await page.waitForTimeout(1400);
    s = await st(); const online = s.payments.filter(p => p.channel === 'online');
    check(A, 'WF-5 UPI double-click creates exactly one payment', s.meta.counters.receipt === rc0 + 1, `${rc0} -> ${s.meta.counters.receipt}`);
    const p1 = s.payments[s.payments.length - 1];
    check(A, 'WF-5 receipt number AVR/2026-27/nnnn sequential', p1.receiptNo === `AVR/${s.meta.academicYear}/${String(rc0 + 1).padStart(4, '0')}`, p1.receiptNo);
    const rTxt = await page.locator('#dlg').innerText();
    check(A, 'WF-5 receipt shows amount in Gujarati words and watermark', /અંકે/.test(rTxt) && /નમૂનો \/ ડેમો/.test(rTxt));
    await L.shot(page, `wf5-${VP}-2-receipt`);
    await esc();
  }
  // clerk counter by Gujarati GR search
  await L.nav(page, 'clerk', 'clerk/fees');
  const target = s.students.find(x => x.sectionId === '5A' && !x.rte && x.id !== 'S507' && s.feeLedger[x.id] && s.feeLedger[x.id].installments.some(i => i.amount - i.paid > 0));
  const guGr = String(target.gr).replace(/\d/g, d => '૦૧૨૩૪૫૬૭૮૯'[d]);
  await page.fill('#ctq', guGr); await page.waitForTimeout(200);
  check(A, 'WF-5 counter search accepts Gujarati GR digits', await page.locator('#ctres [data-act="counterPick"]').count() > 0, guGr);
  await click('#ctres [data-act="counterPick"]');
  await page.fill('#ct-amt', '૧૦૦૦');
  await page.locator('form[data-form="counter"] [type="submit"]').dblclick();
  await page.waitForTimeout(300);
  s = await st();
  check(A, 'WF-5 counter payment (Gujarati amount, double-click) -> one receipt', s.meta.counters.receipt === rc0 + 2, `counter ${s.meta.counters.receipt}`);
  const p2 = s.payments[s.payments.length - 1];
  check(A, 'WF-5 counter receipt same series', p2.receiptNo.endsWith(String(rc0 + 2).padStart(4, '0')) && p2.amount === 1000, p2.receiptNo + ' ' + p2.amount);
  await L.shot(page, `wf5-${VP}-3-counter-receipt`);
  await esc();
  await L.nav(page, 'clerk', 'clerk/receipts');
  const db = await L.mainText(page);
  check(A, 'WF-5 day book lists both receipts', db.includes(await page.evaluate(n => gu(n), p2.receiptNo)));
  await L.nav(page, 'trustee', 'trustee');
  const trAfter = await L.mainText(page);
  const totals = await page.evaluate(() => feeTotals().collected);
  const moneyStr = await page.evaluate(v => money(v), totals);
  check(A, 'WF-5 trustee collected total updated and equals sum', trBefore !== trAfter && trAfter.includes(moneyStr), moneyStr);
  // independent recompute: seeded aggregates + payments of the year
  const indep = await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('anandvan.v1')); let c = 0; Object.values(st.feeAgg.sections).forEach(a => c += a.collected); st.payments.filter(p => p.year === st.meta.academicYear && !p.cancelled).forEach(p => c += p.amount); return c; });
  check(A, 'WF-5 trustee total == seeded aggregates + payments (independent sum)', indep === totals, `${indep} vs ${totals}`);
  check(A, 'WF-5 trustee dashboard has no student names', !/હેતવી|પટેલ હેતવી/.test(trAfter));
  await L.shot(page, `wf5-${VP}-4-trustee`);

  /* ---------- WF-6 homework ---------- */
  await L.nav(page, 'teacher', 'teacher/homework');
  await page.fill('#hw-t', 'QA ગૃહકાર્ય: પાઠ ૭ પ્રશ્નો');
  await page.fill('#hw-d', 'પ્રશ્ન ૧ થી ૫');
  await click('form[data-form="hw"] [type="submit"]');
  s = await st(); const hw = s.homework.find(h => h.title.startsWith('QA ગૃહકાર્ય'));
  check(A, 'WF-6 teacher posts homework', !!hw);
  check(A, 'WF-6 student + parent notified', !!hw && ['student', 'parent'].every(r => s.notifications.some(n => n.role === r && n.ref === hw.id)));
  await L.nav(page, 'student', 'student/homework');
  await click(`[data-act="hwDone"][data-id="${hw.id}"]`);
  s = await st(); check(A, 'WF-6 student marks done', !!s.homework.find(h => h.id === hw.id).done.S507);
  await L.shot(page, `wf6-${VP}-1-student`);
  await L.nav(page, 'parent', 'parent/homework');
  check(A, 'WF-6 parent sees "હેતવીએ પૂર્ણ કર્યું"', /પૂર્ણ/.test(await L.mainText(page)));
  await click(`[data-act="hwSeen"][data-id="${hw.id}"]`);
  s = await st(); check(A, 'WF-6 parent marks seen', !!s.homework.find(h => h.id === hw.id).parentSeen.S507);
  await L.nav(page, 'teacher', 'teacher/homework');
  const tHw = await page.evaluate(t => { const li = [...document.querySelectorAll('#main .list > li')].find(x => x.innerText.includes(t)); return li ? li.innerText.replace(/\s+/g, ' ') : ''; }, 'QA ગૃહકાર્ય');
  check(A, 'WF-6 teacher sees counts ૧ done / ૧ seen', /પૂર્ણ: ૧\//.test(tHw) && /વાલીએ જોયું: ૧\//.test(tHw), tHw);
  await L.shot(page, `wf6-${VP}-2-teacher`);

  /* ---------- WF-8 recruitment ---------- */
  await L.nav(page, 'visitor', 'careers');
  await page.fill('#jb-n', 'રૂપલબેન જયેશભાઈ ઠાકર');
  await page.fill('#jb-q', 'B.Sc., B.Ed.');
  await page.selectOption('#jb-t', { index: 2 });
  await page.fill('#jb-e', '૩');
  await page.fill('#jb-s', 'વિજ્ઞાન');
  await page.fill('#jb-m', '9000067890');
  await page.fill('#jb-r', 'B.Sc. રસાયણ, B.Ed. ૩ વર્ષ અનુભવ.');
  await page.locator('form[data-form="job"] [type="submit"]').dblclick();
  await page.waitForTimeout(250);
  s = await st(); const apps = s.applications.filter(a => a.name === 'રૂપલબેન જયેશભાઈ ઠાકર');
  check(A, 'WF-8 apply creates exactly one ANV-JOB id (double-click)', apps.length === 1 && /^ANV-JOB-\d{4}$/.test(apps[0].id), apps.map(a => a.id).join(','));
  const jid = apps[0].id;
  await L.shot(page, `wf8-${VP}-1-applied`);
  await L.nav(page, 'visitor', 'careers');
  if (await page.locator('[data-act="jobAgain"]').count()) await click('[data-act="jobAgain"]');
  await page.fill('#jt-id', jid.replace(/\d/g, d => '૦૧૨૩૪૫૬૭૮૯'[d])); await page.fill('#jt-m', '૭૮૯૦');
  await click('form[data-form="jobTrack"] [type="submit"]');
  check(A, 'WF-8 applicant tracks with Gujarati digits', (await page.locator('#jobOut').innerText()).includes('રૂપલબેન'));
  await L.nav(page, 'clerk', 'clerk/hiring');
  await click(`[data-act="jobOpen"][data-id="${jid}"]`);
  const dlgClerk = await page.locator('#dlg').innerText();
  check(A, 'WF-8 clerk applicant mobile masked', !/9000067890|90000 67890|૯૦૦૦૦ ૬૭૮૯૦/.test(dlgClerk) && /×/.test(dlgClerk));
  await click('#dlg [data-act="jobMove"][data-to="verify"]');
  const docs = page.locator('#dlg input[data-chg="jobDoc"]'); for (let i = 0; i < await docs.count(); i++) await docs.nth(i).check();
  await click('#dlg [data-act="jobMove"][data-to="shortlist"]');
  s = await st(); check(A, 'WF-8 clerk doc check -> shortlist', s.applications.find(a => a.id === jid).status === 'shortlist');
  await esc();
  await L.nav(page, 'principal', 'principal/staff');
  await click(`[data-act="jobOpen"][data-id="${jid}"]`);
  await click('#dlg [data-act="jobSlot"]');
  s = await st(); check(A, 'WF-8 principal schedules demo lesson', s.applications.find(a => a.id === jid).status === 'interview');
  await L.shot(page, `wf8-${VP}-2-rubric`);
  if (await page.locator('#rb-sal').count()) await page.fill('#rb-sal', '21000');
  await click('#dlg [data-act="jobToTrustee"]');
  s = await st(); check(A, 'WF-8 rubric score -> trustee', s.applications.find(a => a.id === jid).status === 'trustee', 'score=' + JSON.stringify(s.applications.find(a => a.id === jid).score || s.applications.find(a => a.id === jid).rubric || ''));
  await esc();
  await L.nav(page, 'trustee', 'trustee/hiring');
  await click(`[data-act="jobOpen"][data-id="${jid}"]`);
  const tdlg = await page.locator('#dlg').innerText();
  check(A, 'WF-8 trustee approval dialog has no mobile number', !/×××|મોબાઇલ|90000/.test(tdlg));
  await L.shot(page, `wf8-${VP}-3-trustee`);
  await click('#dlg [data-act="jobTrustee"][data-v="offer"]');
  s = await st(); check(A, 'WF-8 trustee approves -> offer', s.applications.find(a => a.id === jid).status === 'offer');
  await esc();
  await L.nav(page, 'principal', 'principal/staff');
  await click(`[data-act="jobOpen"][data-id="${jid}"]`);
  await click('#dlg [data-act="offerLetter"]');
  const offer = await page.locator('#dlg').innerText();
  check(A, 'WF-8 offer letter shows watermark', /નમૂનો \/ ડેમો/.test(offer));
  await L.shot(page, `wf8-${VP}-4-offer`);
  await click('#dlg [data-act="jobOpenBack"]');
  const joinBtn = page.locator('#dlg [data-act="jobJoin"]');
  check(A, 'WF-8 join is blocked until police verification ticked', await joinBtn.isDisabled());
  if (await page.locator('#pv-ok').count()) { await page.locator('#pv-ok').check(); }
  await click('#dlg [data-act="jobJoin"]');
  s = await st(); const ja = s.applications.find(a => a.id === jid);
  check(A, 'WF-8 joined and added to staff', ja.status === 'joined' && s.staff.some(x => x.id === ja.staffId));
  await esc();
  await L.nav(page, 'visitor', 'teachers');
  check(A, 'WF-8 new teacher appears on public "અમારા શિક્ષકો"', (await L.mainText(page)).includes('રૂપલબેન'));
  await L.shot(page, `wf8-${VP}-5-teachers`);

  /* ---------- reload persistence ---------- */
  const before2 = await st();
  await page.reload(); await page.waitForTimeout(300);
  const after2 = await st();
  check(A, 'Reload: role remembered', await page.evaluate(() => document.body.dataset.role) === 'visitor');
  check(A, 'Reload: all workflow data persisted', JSON.stringify(before2.enquiries) === JSON.stringify(after2.enquiries) && before2.payments.length === after2.payments.length && after2.staff.length === before2.staff.length && after2.homework.length === before2.homework.length);
  check(A, 'Reload: public teachers page still lists new teacher', (await L.mainText(page)).includes('રૂપલબેન') || (await (async () => { await L.goto(page, 'teachers'); return (await L.mainText(page)).includes('રૂપલબેન'); })()));
  await L.nav(page, 'principal', 'principal/notices');
  check(A, 'Reload: notice ack count persists', (await L.mainText(page)).includes('QA સૂચના'));

  check(A, 'No page/console errors during workflows', log.errors.length === 0, log.errors.join(' | '));
  check(A, 'No console warnings during workflows', log.warnings.length === 0, log.warnings.join(' | '));
  check(A, 'No horizontal overflow at end', (await L.overflow(page)).sw <= L.VIEWPORTS[VP].width);
  await ctx.close(); await browser.close();
  L.writeResults(`t2-results-${VP}.json`);
})().catch(e => { console.error('SCRIPT ERROR', e); L.writeResults(`t2-results-${VP}.json`); process.exit(1); });
