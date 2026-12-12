const { chromium } = require('playwright');
const URL = require('url').pathToFileURL(require('path').resolve(__dirname,'..','index.html')).href;
const SH = require('path').resolve(__dirname,'shots')+'/';
const results = []; const errs = [];
const ok = (name, cond, info = '') => { console.error((cond ? 'PASS ' : 'FAIL ') + name); results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); page.setDefaultTimeout(8000);
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await page.addInitScript(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; });
  await page.goto(URL); await page.evaluate(() => { localStorage.clear(); }); await page.goto(URL); await page.waitForTimeout(300);
  const as = async (role, path) => { await page.evaluate(([r, p]) => { SES.role = r; saveSession(); if (location.hash === '#/' + p) render(); else location.hash = '#/' + p; }, [role, path]); await page.waitForTimeout(250); };
  const fill = async (sel, v) => { const el = page.locator(sel).first(); const tag = await el.evaluate(e => e.tagName); if (tag === 'SELECT') await el.selectOption(v); else await el.fill(v); };
  const click = async sel => { await page.locator(sel).first().click(); await page.waitForTimeout(200); };
  const shot = async n => page.screenshot({ path: SH + 'wf-' + n + '.png' });

  /* role switch via UI once */
  await as('visitor', '');
  await click('[data-act="rolePicker"]'); await click('#dlg [data-act="setRole"][data-role="parent"], #dlg [data-act="setRole"][data-v="parent"]');
  ok('Role picker switches to parent', await page.evaluate(() => SES.role === 'parent'));

  /* ---------- WF leave ---------- */
  const T = await page.evaluate(() => today());
  await as('parent', 'parent/leave');
  await fill('#lv-f', T); await fill('#lv-t', T); await fill('#lv-n', 'તાવ આવ્યો છે');
  await click('form[data-form="leave"] [type="submit"]');
  const lv = await page.evaluate(() => S.leaves.find(l => l.studentId === 'S507' && l.status === 'pending'));
  ok('Leave: parent submits', !!lv, lv && lv.id);
  await shot('leave-1-parent');
  await as('teacher', 'teacher/leaves');
  await click(`[data-act="leaveDecide"][data-id="${lv.id}"][data-v="approved"]`);
  ok('Leave: teacher approves', await page.evaluate(id => S.leaves.find(l => l.id === id).status === 'approved', lv.id));
  await as('teacher', 'teacher');
  const hetviL = await page.evaluate(() => { const idx = allRoster('5A').findIndex(s => s.id === 'S507'); const b = document.querySelectorAll('[data-act="attSet"][data-i="' + idx + '"][data-v="L"]')[0]; return b ? b.getAttribute('aria-pressed') : 'none'; });
  ok('Leave: attendance roll shows ર for Hetvi', hetviL === 'true', 'aria-pressed=' + hetviL);
  await shot('leave-2-teacher-roll');
  // submit attendance with review + undo
  await page.locator('[data-act="attSet"][data-i="2"][data-v="A"]').click(); await page.waitForTimeout(100);
  await click('[data-act="attReview"]');
  const reviewTxt = await page.locator('#main').innerText();
  ok('Attendance: review step lists absentee before SMS', /ગેરહાજર/.test(reviewTxt) && await page.locator('[data-act="attUndo"], [data-act="attEdit"]').count() > 0);
  await shot('att-review');
  await click('[data-act="attSubmit"]');
  ok('Attendance: submitted for today', await page.evaluate(() => !!(S.attendance['5A'] || {})[today()]));
  await as('parent', 'parent/attendance');
  ok('Leave: parent calendar shows ર', (await page.locator('.cal').innerText()).includes('ર'));
  ok('Leave: parent sees notification', await page.evaluate(id => S.notifications.some(n => n.role === 'parent' && n.ref === id), lv.id));

  /* ---------- WF admission ---------- */
  await as('visitor', 'enquiry');
  const ny = await page.evaluate(() => S.meta.ay + 1);
  await fill('[name="childName"]', 'આરવ મહેશભાઈ દેસાઈ'); await fill('[name="gender"]', 'M'); await fill('[name="dob"]', (ny - 6) + '-03-10'); await fill('[name="stdSought"]', '1');
  await page.locator('[name="dob"]').dispatchEvent('change'); await page.waitForTimeout(100);
  const hint = await page.locator('#agehint').innerText();
  ok('Enquiry: immediate age check', hint.length > 3, hint.slice(0, 60));
  await click('[data-act="enqNext"]');
  await fill('[name="parentName"]', 'મહેશભાઈ દેસાઈ'); await fill('[name="mobile"]', '9000012345'); await fill('[name="village"]', 'કાંસા');
  await click('form[data-form="enquiry"] [type="submit"]');
  ok('Enquiry: consent required', await page.evaluate(() => S.enquiries.length) === 12);
  await page.locator('[name="consent"]').check(); await click('form[data-form="enquiry"] [type="submit"]');
  const eid = await page.evaluate(() => S.enquiries[S.enquiries.length - 1].childName === 'આરવ મહેશભાઈ દેસાઈ' ? S.enquiries[S.enquiries.length - 1].id : (S.enquiries.find(e => e.childName === 'આરવ મહેશભાઈ દેસાઈ') || {}).id);
  ok('Enquiry: submitted with ID', !!eid, eid);
  await shot('adm-1-done');
  await as('clerk', 'clerk');
  await click(`[data-act="enqOpen"][data-id="${eid}"]`);
  for (const s of await page.locator('#dlg select[data-chg="enqDoc"]').all()) { await s.selectOption('received'); await s.dispatchEvent('change'); }
  await click(`#dlg [data-act="enqToPrincipal"][data-id="${eid}"]`);
  ok('Admission: clerk → principal', await page.evaluate(id => S.enquiries.find(e => e.id === id).status === 'principal_review', eid));
  await page.keyboard.press('Escape');
  await as('principal', 'principal/admissions');
  await click(`[data-act="enqDecide"][data-id="${eid}"][data-v="approved"]`);
  ok('Admission: principal approves', await page.evaluate(id => S.enquiries.find(e => e.id === id).status === 'approved', eid));
  await as('clerk', 'clerk');
  await click(`[data-act="enqOpen"][data-id="${eid}"]`);
  await click(`#dlg [data-act="enqAdmit"][data-id="${eid}"]`);
  const gr = await page.evaluate(id => S.enquiries.find(e => e.id === id).gr, eid);
  ok('Admission: clerk admits with GR', !!gr && await page.evaluate(id => S.enquiries.find(e => e.id === id).status === 'admitted', eid), 'GR ' + gr);
  await shot('adm-2-receipt');
  await page.keyboard.press('Escape');
  await as('visitor', 'track?id=' + eid);
  const trackVal = await page.locator('form[data-form="track"] [name="id"]').inputValue();
  ok('Track: link pre-fills ID', trackVal.length > 0, trackVal);
  await page.locator('#tr-m').fill('2345'); await click('form[data-form="track"] [type="submit"]');
  const tr = await page.locator('#trackOut').innerText();
  ok('Track: shows admitted, no RTE word', /પ્રવેશ નિશ્ચિત/.test(tr) && !/RTE/.test(tr));

  /* ---------- WF notice ---------- */
  await as('principal', 'principal/notices');
  await fill('form[data-form="notice"] [name="title"]', 'QA: વાલી મીટિંગ સૂચના');
  await fill('form[data-form="notice"] [name="body"]', 'શનિવારે સવારે ૯ વાગ્યે વાલી મીટિંગ છે.');
  const ackBox = page.locator('form[data-form="notice"] [name="ack"]'); if (!(await ackBox.isChecked())) await ackBox.check();
  await click('form[data-form="notice"] [type="submit"]');
  const nidv = await page.evaluate(() => (S.notices.find(n => n.title === 'QA: વાલી મીટિંગ સૂચના') || {}).id);
  ok('Notice: principal publishes', !!nidv, nidv);
  const before = await page.evaluate(id => ackStats(S.notices.find(n => n.id === id)).parent.read, nidv);
  await as('parent', 'parent/notices');
  await click(`[data-act="ack"][data-id="${nidv}"]`);
  const after = await page.evaluate(id => ackStats(S.notices.find(n => n.id === id)).parent.read, nidv);
  ok('Notice: parent ack increments principal count', after === before + 1, `${before} → ${after}`);
  await as('principal', 'principal/notices');
  await shot('notice-tracker');

  /* ---------- WF fee ---------- */
  const t0 = await page.evaluate(() => feeTotals().collected);
  await as('parent', 'parent/fees');
  await click('[data-act="upi"]'); await click('#dlg [data-act="upiPaid"]'); await page.waitForTimeout(1300);
  const t1 = await page.evaluate(() => feeTotals().collected);
  ok('Fee: parent UPI payment recorded', t1 > t0, `${t0} → ${t1}`);
  await shot('fee-1-parent-receipt');
  await page.keyboard.press('Escape');
  await as('clerk', 'clerk/fees');
  await page.locator('#ctrq, [data-inp="ctrQ"]').first().fill('4510'); await page.waitForTimeout(250);
  await click('[data-act="counterPick"]');
  await click('form[data-form="counter"] [type="submit"]');
  const t2 = await page.evaluate(() => feeTotals().collected);
  ok('Fee: clerk counter payment recorded', t2 > t1, `${t1} → ${t2}`);
  await page.keyboard.press('Escape');
  await as('trustee', 'trustee'); await page.waitForTimeout(800); /* KPI ripple count-up runs 600 ms */
  const trTxt = await page.locator('#main').innerText();
  ok('Fee: trustee dashboard reflects totals', trTxt.includes(await page.evaluate(v => money(v), t2)), await page.evaluate(v => money(v), t2));
  ok('Privacy: trustee sees no student names', !/હેતવી/.test(trTxt));
  await shot('fee-2-trustee');

  /* ---------- WF-8 recruitment ---------- */
  await as('visitor', 'careers');
  const vac = await page.evaluate(() => S.vacancies.find(v => v.status === 'open').id);
  await fill('#jb-v', vac); await fill('#jb-n', 'કિંજલબેન રમેશભાઈ ત્રિવેદી'); await fill('#jb-g', 'F'); await fill('#jb-q', 'B.A., B.Ed.');
  const tetTag = await page.locator('#jb-t').evaluate(e => e.tagName);
  if (tetTag === 'SELECT') await page.locator('#jb-t').selectOption({ index: 1 }); else { await page.locator('#jb-t').fill('TET-2 પાસ'); }
  if (await page.locator('#jb-r').count()) await page.locator('#jb-r').fill('B.A. (અંગ્રેજી), B.Ed. — ૪ વર્ષ ખાનગી શાળામાં અંગ્રેજી શિક્ષક.'); await fill('#jb-e', '4'); await fill('#jb-s', 'અંગ્રેજી'); await fill('#jb-m', '9000054321'); await fill('#jb-note', 'બાળકો સાથે વાર્તા દ્વારા ભણાવવું ગમે છે.');
  await click('form[data-form="job"] [type="submit"]');
  const jid = await page.evaluate(() => (S.applications.find(a => a.name === 'કિંજલબેન રમેશભાઈ ત્રિવેદી') || {}).id);
  ok('WF-8: apply gives ANV-JOB id', /^ANV-JOB-\d{4}$/.test(jid || ''), jid);
  await shot('wf8-1-applied');
  await click('[data-act="jobAgain"]');
  ok('WF-8: track form pre-filled', (await page.locator('form[data-form="jobTrack"] [name="id"]').inputValue()) === jid);
  await page.locator('form[data-form="jobTrack"] [name="last4"]').fill('4321'); await click('form[data-form="jobTrack"] [type="submit"]');
  ok('WF-8: applicant can track', (await page.locator('#jobOut').innerText()).includes('નવી અરજી'));
  await as('clerk', 'clerk/hiring');
  await click(`[data-act="jobOpen"][data-id="${jid}"]`);
  await click(`#dlg [data-act="jobMove"][data-to="verify"]`);
  for (const c of await page.locator('#dlg input[data-chg="jobDoc"]').all()) { await c.check(); }
  await click(`#dlg [data-act="jobMove"][data-to="shortlist"]`);
  ok('WF-8: clerk verifies docs → shortlist', await page.evaluate(id => S.applications.find(a => a.id === id).status === 'shortlist', jid));
  await page.keyboard.press('Escape');
  await as('principal', 'principal/staff');
  await click(`[data-act="jobOpen"][data-id="${jid}"]`);
  await click(`#dlg [data-act="jobSlot"]`);
  ok('WF-8: principal sets demo-lesson slot', await page.evaluate(id => S.applications.find(a => a.id === id).status === 'interview', jid));
  await fill('#rb-sal', '22000');
  await click(`#dlg [data-act="jobToTrustee"]`);
  ok('WF-8: rubric + salary → trustee', await page.evaluate(id => S.applications.find(a => a.id === id).status === 'trustee', jid));
  await page.keyboard.press('Escape');
  await as('trustee', 'trustee/hiring');
  await shot('wf8-2-trustee');
  await click(`[data-act="jobOpen"][data-id="${jid}"]`);
  ok('Privacy: trustee dialog has no mobile', !(await page.locator('#dlg').innerText()).includes('મોબાઇલ'));
  await click(`#dlg [data-act="jobTrustee"][data-v="offer"]`);
  ok('WF-8: trustee approves salary + post', await page.evaluate(id => S.applications.find(a => a.id === id).status === 'offer', jid));
  await page.keyboard.press('Escape');
  await as('principal', 'principal/staff');
  await click(`[data-act="jobOpen"][data-id="${jid}"]`);
  await click(`#dlg [data-act="offerLetter"]`);
  ok('WF-8: offer letter has watermark', (await page.locator('#dlg').innerText()).includes('નમૂનો'));
  await shot('wf8-3-offer');
  await click(`#dlg [data-act="printOffer"]`);
  ok('WF-8: print watermark in #print', (await page.locator('#print').innerHTML()).includes('માન્ય નથી'));
  await click(`#dlg [data-act="jobOpenBack"]`);
  await page.locator('#pv-ok').check(); await page.locator('#pv-ok').dispatchEvent('change');
  await click(`#dlg [data-act="jobJoin"]`);
  ok('WF-8: joined → staff', await page.evaluate(id => { const a = S.applications.find(x => x.id === id); return a.status === 'joined' && !!S.staff.find(s => s.id === a.staffId); }, jid));
  await page.keyboard.press('Escape');
  const staffTxt = await page.locator('#main').innerText();
  ok('WF-8: on principal staff list', staffTxt.includes('કિંજલબેન'));
  await as('visitor', 'teachers');
  ok('WF-8: visible on public teachers page', (await page.locator('#main').innerText()).includes('કિંજલબેન'));
  await shot('wf8-4-teachers');

  /* ---------- privacy spot checks ---------- */
  await as('teacher', 'teacher/register');
  const reg = await page.locator('#main').innerText();
  ok('PS-02: teacher register has no RTE', !/RTE|આરટીઈ/.test(reg));
  ok('PS-03: teacher register phones masked', /×/.test(reg) && !/90000 00507/.test(reg));
  await as('teacher', 'principal/sms');
  ok('PS-04: SMS outbox gated for teacher', !(await page.locator('#main').innerText()).includes('આઉટબોક્સ') || await page.locator('#main .gate').count() > 0);
  await as('visitor', '');
  const pub = await page.evaluate(() => document.body.innerText);
  const mainPub = await page.evaluate(() => { const m = document.querySelector('#main').cloneNode(true); m.querySelectorAll('.rolecards').forEach(x => x.remove()); return m.innerText; }); ok('PS-01: public home has no student names', !/હેતવી/.test(mainPub), /હેતવી/.test(pub) ? 'body match: ' + pub.slice(Math.max(0, pub.indexOf('હેતવી') - 80), pub.indexOf('હેતવી') + 40).replace(/\n/g, ' | ') : '');
  ok('Round 3: hero promise line', pub.includes('માતૃભાષામાં મજબૂત પાયો, દુનિયા માટે ખુલ્લી બારી.'));
  await as('visitor', 'gallery');
  ok('Round 3: no Navratri gallery tile', !(await page.locator('#main').innerText()).includes('નવરાત્રી'));
  await as('student', 'student');
  const stu = await page.evaluate(() => document.body.innerText);
  ok('Round 3: no streak words for student', !/સળંગ|streak/i.test(stu));
  ok('Round 3: house chip on student home', /ગૃહ/.test(stu));
  // focus ring contrast
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  const oc = await page.evaluate(() => getComputedStyle(document.activeElement).outlineColor);
  ok('Round 3: focus ring uses ink', oc === 'rgb(42, 32, 25)', oc);
  await as('visitor', 'track'); const ib = await page.evaluate(() => getComputedStyle(document.querySelector('#tr-id')).borderTopColor);
  ok('Round 3: input border ≥3:1 token', ib === 'rgb(138, 122, 105)', ib);
  // number inputs
  ok('No horizontal overflow after flows', await page.evaluate(() => document.documentElement.scrollWidth <= 360));

  await browser.close();
  console.log(results.join('\n'));
  console.log('\nERRORS:', errs.length ? '\n' + errs.join('\n') : 'none');
  console.log(`\n${results.filter(r => r.startsWith('PASS')).length}/${results.length} passed`);
})().catch(e => { console.log(results.join('\n')); console.log('SCRIPT ERROR', e.message); process.exit(1); });
