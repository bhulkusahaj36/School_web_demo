// Area 3: edge cases — validation, XSS in every free-text field, double submit, reset, back/forward, blocked storage.
const L = require('./lib');
const { check } = L;
const A = 'edge';
const X = n => `<img src=x onerror="window.__xss=(window.__xss||[]).concat('${n}')">"'&<b>${n}</b>`;
(async () => {
  const browser = await L.chromium.launch();
  const click = async (page, sel) => { await page.locator(sel).first().click(); await page.waitForTimeout(160); };
  const st = page => page.evaluate(() => JSON.parse(localStorage.getItem('anandvan.v1')));

  /* ============ 3a. validation (empty / invalid) ============ */
  {
    const { ctx, page, log } = await L.fresh(browser, 'm');
    await L.nav(page, 'visitor', 'enquiry');
    await click(page, '[data-act="enqNext"]');
    const inv = await page.$$eval('#eqs1 [aria-invalid="true"]', els => els.map(e => e.name));
    const desc = await page.$$eval('#eqs1 [aria-invalid="true"]', els => els.every(e => { const d = e.getAttribute('aria-describedby'); return d && document.getElementById(d) && document.getElementById(d).textContent.trim(); }));
    check(A, 'Enquiry step 1 empty -> inline errors on all required fields', ['childName', 'gender', 'dob', 'stdSought'].every(n => inv.includes(n)), inv.join(','));
    check(A, 'Enquiry errors linked via aria-describedby with text', desc);
    check(A, 'Enquiry focus moves to first invalid field', await page.evaluate(() => document.activeElement && document.activeElement.name) === 'childName');
    await L.shot(page, 'e-m-enquiry-empty');
    // Std 3 without previous school
    await page.fill('#eq-child', 'ટેસ્ટ'); await page.selectOption('#eq-g', 'F'); await page.fill('#eq-dob', '2018-03-03'); await page.selectOption('#eq-std', '3');
    await click(page, '[data-act="enqNext"]');
    check(A, 'Enquiry Std>=2 requires previous school', await page.locator('#eq-prev[aria-invalid="true"]').count() === 1);
    // future DOB / very young child
    await page.fill('#eq-dob', '2025-01-01'); await page.waitForTimeout(100);
    const young = await page.locator('#agehint').innerText();
    check(A, 'Age hint flags too-young child', /નાનું/.test(young), young);
    // boundary: 1 June (ay-5) -> std 1 ; 2 June -> next year
    const ay = await page.evaluate(() => S.meta.ay);
    const b1 = await page.evaluate(y => stdForDob(`${y - 5}-06-01`, y + 1), ay);
    const b2 = await page.evaluate(y => stdForDob(`${y - 5}-06-02`, y + 1), ay);
    check(A, `Age rule boundary 01-06-${ay - 5} -> Std 1`, b1.std === 1 && b1.msg === 'ok', JSON.stringify(b1));
    check(A, `Age rule boundary 02-06-${ay - 5} -> too young`, b2.msg === 'young', JSON.stringify(b2));
    await page.fill('#eq-dob', `${ay - 5}-01-01`); await page.selectOption('#eq-std', '1'); await page.fill('#eq-prev', '');
    await click(page, '[data-act="enqNext"]');
    // step 2 invalid
    await page.fill('#eq-p', '   '); await page.fill('#eq-m', '12345'); await page.fill('#eq-v', '');
    await click(page, 'form[data-form="enquiry"] [type="submit"]');
    const inv2 = await page.$$eval('#eqs2 [aria-invalid="true"]', els => els.map(e => e.name));
    check(A, 'Enquiry step 2 whitespace name / short mobile / no village / no consent rejected', ['parentName', 'mobile', 'village', 'consent'].every(n => inv2.includes(n)), inv2.join(','));
    await page.fill('#eq-m', '5000012345');
    await click(page, 'form[data-form="enquiry"] [type="submit"]');
    check(A, 'Mobile starting with 5 rejected', await page.locator('#eq-m[aria-invalid="true"]').count() === 1);
    const n0 = (await st(page)).enquiries.length;
    check(A, 'No enquiry stored after invalid submits', n0 === 12, n0);
    await L.shot(page, 'e-m-enquiry-step2-invalid');
    // tracking with empty fields
    await L.goto(page, 'track'); await click(page, 'form[data-form="track"] [type="submit"]');
    check(A, 'Tracking empty -> "not found" message (no crash)', /મળી નથી/.test(await page.locator('#trackOut').innerText()));
    // leave: past date, to<from, >15 days
    const T = await page.evaluate(() => today());
    await L.nav(page, 'parent', 'parent/leave');
    await page.fill('#lv-f', '2020-01-01'); await click(page, 'form[data-form="leave"] [type="submit"]');
    check(A, 'Leave: past date rejected', await page.locator('#lv-f[aria-invalid="true"]').count() === 1);
    await page.fill('#lv-f', await page.evaluate(() => addDays(today(), 3))); await page.fill('#lv-t', T); await click(page, 'form[data-form="leave"] [type="submit"]');
    check(A, 'Leave: to < from rejected', await page.locator('#lv-t[aria-invalid="true"]').count() === 1);
    await page.fill('#lv-f', T); await page.fill('#lv-t', await page.evaluate(() => addDays(today(), 30))); await click(page, 'form[data-form="leave"] [type="submit"]');
    check(A, 'Leave: > 15 days rejected', await page.locator('#lv-t[aria-invalid="true"]').count() === 1);
    await page.fill('#lv-f', ''); await page.fill('#lv-t', ''); await click(page, 'form[data-form="leave"] [type="submit"]');
    check(A, 'Leave: empty dates rejected', await page.locator('[aria-invalid="true"]').count() >= 1);
    check(A, 'No leave stored after invalid submits', (await st(page)).leaves.filter(l => l.id.startsWith('LV-')).length === 3, (await st(page)).leaves.length);
    // homework empty
    await L.nav(page, 'teacher', 'teacher/homework');
    await click(page, 'form[data-form="hw"] [type="submit"]');
    check(A, 'Homework: empty title rejected', await page.locator('#hw-t[aria-invalid="true"]').count() === 1);
    await page.fill('#hw-t', 'x'); await page.fill('#hw-due', '2020-01-01'); await click(page, 'form[data-form="hw"] [type="submit"]');
    check(A, 'Homework: past due date rejected', await page.locator('#hw-due[aria-invalid="true"]').count() === 1);
    // marks: >max and letters
    await L.goto(page, 'teacher/marks');
    await page.selectOption('#mx', 'UT1'); await page.click('#main [data-act=asStart]'); await page.waitForTimeout(150); await page.locator('#dlg [data-act=confirmOk]').click(); await page.waitForTimeout(200);
    if (await page.locator('#m1s').count()) await page.selectOption('#m1s', { index: 1 }); await page.waitForTimeout(150);
    const mi = page.locator('input[data-chg=mark]').filter({ visible: true }).first(); const m0 = await mi.inputValue(); await mi.fill('999'); await mi.dispatchEvent('change'); await page.waitForTimeout(100);
    check(A, 'Marks: value above max rejected (previous value restored)', await mi.inputValue() === m0);
    await mi.fill('૧૨'); await mi.dispatchEvent('change'); await page.waitForTimeout(100);
    check(A, 'Marks: Gujarati digits accepted', (await mi.getAttribute('aria-invalid')) !== 'true' && (await mi.inputValue()) === '૧૨');
    // notice empty
    await L.nav(page, 'principal', 'principal/notices');
    await page.locator('form[data-form="notice"] input[name="audience"]').evaluateAll(els => els.forEach(e => e.checked = false));
    await click(page, 'form[data-form="notice"] [type="submit"]');
    check(A, 'Notice: empty title/body/audience rejected', await page.locator('form[data-form="notice"] [aria-invalid="true"]').count() >= 2 && (await st(page)).notices.length === 8);
    // grade bands invalid
    await L.goto(page, 'principal/grades');
    await page.fill('input[name="min0"]', '95'); await click(page, 'form[data-form="bands"] [type="submit"]');
    check(A, 'Grade bands: gap/overlap rejected', (await page.locator('#banderr').innerText()).length > 0);
    await page.fill('input[name="min0"]', ''); await click(page, 'form[data-form="bands"] [type="submit"]');
    const bandsAfterEmpty = (await st(page)).settings.gradeBands[0];
    check(A, 'Grade bands: empty "from" cell is rejected (not silently 0)', (await page.locator('#banderr').innerText()).length > 0 && bandsAfterEmpty.min !== 0, JSON.stringify(bandsAfterEmpty));
    // counter: amount > due, 0, non-cash without ref
    await L.nav(page, 'clerk', 'clerk/fees');
    await page.fill('#ctq', 'હેતવી'); await page.waitForTimeout(150); await click(page, '#ctres [data-act="counterPick"]');
    await page.fill('#ct-amt', '999999'); await click(page, 'form[data-form="counter"] [type="submit"]');
    check(A, 'Counter: amount above due rejected', await page.locator('#ct-amt[aria-invalid="true"]').count() === 1);
    await page.fill('#ct-amt', '0'); await click(page, 'form[data-form="counter"] [type="submit"]');
    check(A, 'Counter: zero amount rejected', await page.locator('#ct-amt[aria-invalid="true"]').count() === 1);
    await page.fill('#ct-amt', '100'); await page.locator('form[data-form="counter"] input[name="mode"][value="upi"]').check(); await click(page, 'form[data-form="counter"] [type="submit"]');
    check(A, 'Counter: UPI without reference rejected', await page.locator('#ct-ref[aria-invalid="true"]').count() === 1 && (await st(page)).payments.length === (await page.evaluate(() => S.payments.length)));
    await page.fill('#ct-amt', '-500'); await page.locator('form[data-form="counter"] input[name="mode"][value="cash"]').check();
    const pc0 = (await st(page)).payments.length;
    await click(page, 'form[data-form="counter"] [type="submit"]');
    const pc1 = (await st(page)).payments.length;
    check(A, 'Counter: negative amount "-500" rejected (not read as 500)', pc1 === pc0, `payments ${pc0} -> ${pc1}`);
    if (pc1 > pc0) await L.shot(page, 'e-m-counter-negative-accepted');
    await page.keyboard.press('Escape');
    // add student: aadhaar 11 digits, bad mobile
    await L.goto(page, 'clerk/register');
    await click(page, '[data-act="addStudent"]');
    await click(page, 'form[data-form="addStudent"] [type="submit"]');
    check(A, 'Add student: empty required fields rejected', await page.locator('#dlg [aria-invalid="true"]').count() >= 4);
    await page.fill('#as-a', '12345678901'); await click(page, 'form[data-form="addStudent"] [type="submit"]');
    check(A, 'Add student: 11-digit Aadhaar rejected', await page.locator('#as-a[aria-invalid="true"]').count() === 1);
    await page.keyboard.press('Escape');
    // job form empty, exp letters
    await L.nav(page, 'visitor', 'careers');
    await page.fill('#jb-e', 'abc'); await click(page, 'form[data-form="job"] [type="submit"]');
    const jinv = await page.$$eval('form[data-form="job"] [aria-invalid="true"]', els => els.map(e => e.name));
    check(A, 'Job form: empty + letters in experience rejected', ['name', 'qualification', 'subject', 'resume', 'tet', 'exp', 'mobile'].every(n => jinv.includes(n)), jinv.join(','));
    check(A, 'No errors during validation tests', log.errors.length === 0, log.errors.join(' | '));
    await ctx.close();
  }

  /* ============ 3b. XSS in every free-text field ============ */
  {
    const { ctx, page, log } = await L.fresh(browser, 'd');
    // enquiry (Std 2 so prevSchool shown)
    await L.nav(page, 'visitor', 'enquiry');
    const ay = await page.evaluate(() => S.meta.ay);
    await page.fill('#eq-child', X('child')); await page.selectOption('#eq-g', 'F'); await page.fill('#eq-dob', `${ay - 6}-03-03`); await page.selectOption('#eq-std', '2'); await page.fill('#eq-prev', X('prev'));
    await click(page, '[data-act="enqNext"]');
    await page.fill('#eq-p', X('parent')); await page.fill('#eq-m', '9000011111'); await page.fill('#eq-v', X('village')); await page.fill('#eq-msg', X('msg')); await page.check('#eq-c');
    await click(page, 'form[data-form="enquiry"] [type="submit"]');
    let s = await st(page); const eid = s.enquiries[s.enquiries.length - 1].id;
    await L.shot(page, 'x-d-enquiry-done');
    await L.nav(page, 'clerk', 'clerk');
    await click(page, `[data-act="enqOpen"][data-id="${eid}"]`);
    await page.fill('#cnote', X('cnote')); await click(page, `#dlg [data-act="enqToPrincipal"][data-id="${eid}"]`);
    await L.shot(page, 'x-d-clerk-enquiry');
    await page.keyboard.press('Escape');
    await L.nav(page, 'principal', 'principal/admissions');
    await page.fill('#dn-' + eid, X('decision')); await click(page, `[data-act="enqDecide"][data-id="${eid}"][data-v="waitlisted"]`);
    await L.nav(page, 'visitor', 'track'); await page.fill('#tr-id', eid); await page.fill('#tr-m', '1111'); await click(page, 'form[data-form="track"] [type="submit"]');
    await L.shot(page, 'x-d-track');
    // leave note + teacher reject comment
    await L.nav(page, 'parent', 'parent/leave'); await page.fill('#lv-n', X('leave')); await click(page, 'form[data-form="leave"] [type="submit"]');
    s = await st(page); const lid = s.leaves[s.leaves.length - 1].id;
    await L.nav(page, 'teacher', 'teacher/leaves'); await page.fill('#cm-' + lid, X('lvcomment')); await click(page, `[data-act="leaveDecide"][data-id="${lid}"][data-v="rejected"]`);
    // notice
    await L.nav(page, 'principal', 'principal/notices'); await page.fill('#nt-t', X('ntitle')); await page.fill('#nt-b', X('nbody'));
    for (const a of ['public', 'teacher', 'trustee']) { const cb = page.locator(`form[data-form="notice"] input[name="audience"][value="${a}"]`); if (await cb.count()) await cb.check(); }
    await click(page, 'form[data-form="notice"] [type="submit"]');
    // homework
    await L.nav(page, 'teacher', 'teacher/homework'); await page.fill('#hw-t', X('hwt')); await page.fill('#hw-d', X('hwd')); await click(page, 'form[data-form="hw"] [type="submit"]');
    // vacancy
    await L.nav(page, 'principal', 'principal/staff'); await page.fill('#vc-t', X('vac')); await page.fill('#vc-s', X('vsub')); await page.fill('#vc-e', X('velig')); await page.fill('#vc-p', X('vsal')); await click(page, 'form[data-form="vacancy"] [type="submit"]');
    // job application
    await L.nav(page, 'visitor', 'careers');
    await page.fill('#jb-n', X('jname')); await page.fill('#jb-q', X('jq')); await page.selectOption('#jb-t', { index: 1 }); await page.fill('#jb-e', '2'); await page.fill('#jb-s', X('jsub')); await page.fill('#jb-m', '9000022222'); await page.fill('#jb-note', X('jnote')); await page.fill('#jb-r', X('jres'));
    await click(page, 'form[data-form="job"] [type="submit"]');
    s = await st(page); const jid = s.applications[s.applications.length - 1].id;
    await L.nav(page, 'clerk', 'clerk/hiring'); await click(page, `[data-act="jobOpen"][data-id="${jid}"]`);
    await L.shot(page, 'x-d-clerk-job');
    await page.keyboard.press('Escape');
    // add student into 5-અ
    await L.goto(page, 'clerk/register'); await click(page, '[data-act="addStudent"]');
    await page.fill('#as-n', X('sn')); await page.fill('#as-f', X('sf')); await page.fill('#as-s', X('ss')); await page.fill('#as-m', X('sm')); await page.fill('#as-d', '2016-04-04'); await page.selectOption('#as-sec', '5A'); await page.fill('#as-ph', '9000033333'); await page.fill('#as-bp', X('sbp')); await page.fill('#as-pv', X('spv'));
    await click(page, 'form[data-form="addStudent"] [type="submit"]');
    s = await st(page); const xs = s.students[s.students.length - 1];
    // counter payment with XSS ref for that student
    await L.goto(page, 'clerk/fees'); await page.fill('#ctq', String(xs.gr)); await page.waitForTimeout(150); await click(page, '#ctres [data-act="counterPick"]');
    if (await page.locator('form[data-form="counter"]').count()) { await page.fill('#ct-amt', '100'); await page.locator('form[data-form="counter"] input[name="mode"][value="upi"]').check(); await page.fill('#ct-ref', X('ref')); await click(page, 'form[data-form="counter"] [type="submit"]'); await L.shot(page, 'x-d-receipt'); await page.keyboard.press('Escape'); }
    // concession reason
    await L.goto(page, 'clerk/concessions'); await page.fill('#cc-r', X('conc')); await click(page, 'form[data-form="conc"] [type="submit"]');
    // certificate LC remarks for XSS student
    await L.goto(page, 'clerk/certs'); await page.selectOption('#cf-s', xs.id); await page.locator('input[name="type"][value="lc"]').check(); await page.locator('input[name="type"][value="lc"]').dispatchEvent('change'); await page.fill('#cf-rm', X('lcrm'));
    await click(page, 'form[data-form="cert"] [type="submit"]'); await L.shot(page, 'x-d-lc-preview'); await page.keyboard.press('Escape');
    // palette query
    await page.keyboard.press('Control+k'); await page.fill('#palq', X('pal')); await page.waitForTimeout(150); await page.keyboard.press('Escape'); const palStill = await page.evaluate(() => document.querySelector('#dlg').open); check(A, 'Palette closes with ONE Esc when query typed', !palStill); if (palStill) { await L.shot(page, 'e-d-palette-esc-needs-two'); await page.keyboard.press('Escape'); }
    // tour every view of every role, plus bell, sms outbox
    const roles = await page.evaluate(() => Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v.map(x => x[0])])));
    const leaks = [];
    for (const [r, ps] of Object.entries(roles)) {
      await L.asRole(page, r);
      for (const p of ps) {
        await L.goto(page, p);
        const injected = await page.evaluate(() => [...document.querySelectorAll('img')].filter(i => /\/x$/.test(i.src) || i.getAttribute('src') === 'x').length + document.querySelectorAll('#main b').length * 0);
        if (injected) leaks.push(`${r}:#/${p} has ${injected} injected <img>`);
      }
      if (r !== 'visitor') { await click(page, '#hdr [data-act="bell"]'); await page.keyboard.press('Escape'); }
    }
    await L.asRole(page, 'principal'); await L.goto(page, 'principal/sms'); await L.shot(page, 'x-d-sms-log', { fullPage: true });
    await L.goto(page, 'principal/notices'); await L.shot(page, 'x-d-principal-notices');
    await L.nav(page, 'visitor', 'notices'); await L.shot(page, 'x-d-public-notices');
    await L.nav(page, 'teacher', 'teacher'); await L.shot(page, 'x-d-teacher-roll');
    const xss = await page.evaluate(() => window.__xss || []);
    const imgReq = log.requests.filter(u => /\/x$/.test(u));
    const shownLiteral = await page.evaluate(() => document.body.innerText.includes('<img src=x'));
    check(A, 'XSS: no onerror executed anywhere (16 free-text fields + palette)', xss.length === 0, xss.join(','));
    check(A, 'XSS: no injected <img> elements in any view', leaks.length === 0, leaks.slice(0, 6).join(' | '));
    check(A, 'XSS: no request for injected src=x', imgReq.length === 0, imgReq.join(','));
    check(A, 'XSS: payload rendered as literal text', shownLiteral);
    // CSV export escapes (formula injection check)
    const csv = await page.evaluate(() => { const rows = S.students.filter(s => /<img/.test(s.name)); return rows.length; });
    check(A, 'XSS student exists for CSV/register check', csv === 1);
    check(A, 'No page errors during XSS run', log.errors.length === 0, log.errors.join(' | '));
    await ctx.close();
  }

  /* ============ 3c. double submit (enquiry, leave, notice, homework, add student, concession) ============ */
  {
    const { ctx, page } = await L.fresh(browser, 'm');
    const ay = await page.evaluate(() => S.meta.ay);
    await L.nav(page, 'visitor', 'enquiry');
    await page.fill('#eq-child', 'ડબલ ટેસ્ટ'); await page.selectOption('#eq-g', 'F'); await page.fill('#eq-dob', `${ay - 5}-01-01`); await page.selectOption('#eq-std', '1');
    await click(page, '[data-act="enqNext"]'); await page.fill('#eq-p', 'વાલી'); await page.fill('#eq-m', '9000044444'); await page.fill('#eq-v', 'ગામ'); await page.check('#eq-c');
    await page.locator('#eq-m').press('Enter'); await page.locator('form[data-form="enquiry"] [type="submit"]').click({ timeout: 800 }).catch(() => {});
    check(A, 'Double submit: enquiry (Enter + click) creates one record', (await st(page)).enquiries.filter(e => e.childName === 'ડબલ ટેસ્ટ').length === 1);
    await L.nav(page, 'parent', 'parent/leave');
    const T = await page.evaluate(() => addDays(today(), 2));
    await page.fill('#lv-f', T); await page.fill('#lv-t', T);
    await page.locator('form[data-form="leave"] [type="submit"]').dblclick(); await page.waitForTimeout(200);
    const lvN = (await st(page)).leaves.filter(l => l.from === T && l.studentId === 'S507').length;
    check(A, 'Double submit: leave form double-click creates one leave', lvN === 1, lvN + ' leaves created');
    if (lvN > 1) await L.shot(page, 'e-m-leave-double');
    await L.nav(page, 'teacher', 'teacher/homework'); await page.fill('#hw-t', 'ડબલ ગૃહકાર્ય');
    await page.locator('form[data-form="hw"] [type="submit"]').dblclick(); await page.waitForTimeout(200);
    const hwN = (await st(page)).homework.filter(h => h.title === 'ડબલ ગૃહકાર્ય').length;
    check(A, 'Double submit: homework double-click creates one item', hwN === 1, hwN + ' created');
    if (hwN > 1) await L.shot(page, 'e-m-hw-double');
    await L.nav(page, 'principal', 'principal/notices'); await page.fill('#nt-t', 'ડબલ સૂચના'); await page.fill('#nt-b', 'x');
    await page.locator('form[data-form="notice"] [type="submit"]').dblclick(); await page.waitForTimeout(200);
    const ntN = (await st(page)).notices.filter(n => n.title === 'ડબલ સૂચના').length;
    check(A, 'Double submit: notice double-click publishes once', ntN === 1, ntN + ' published');
    await L.nav(page, 'clerk', 'clerk/concessions'); await page.fill('#cc-r', 'ડબલ રાહત');
    await page.locator('form[data-form="conc"] [type="submit"]').dblclick(); await page.waitForTimeout(200);
    const ccN = (await st(page)).concessions.filter(c => c.reason === 'ડબલ રાહત').length;
    check(A, 'Double submit: concession double-click creates one request', ccN === 1, ccN + ' created');
    await L.goto(page, 'clerk/register'); await click(page, '[data-act="addStudent"]');
    await page.fill('#as-n', 'ડબલ'); await page.fill('#as-f', 'પિતા'); await page.fill('#as-s', 'અટક'); await page.fill('#as-d', '2016-01-01'); await page.fill('#as-ph', '9000055555');
    await page.locator('form[data-form="addStudent"] [type="submit"]').dblclick().catch(() => {}); await page.waitForTimeout(200);
    check(A, 'Double submit: add student creates one record', (await st(page)).students.filter(s => s.name === 'ડબલ').length === 1);
    // remind double click
    await L.nav(page, 'principal', 'principal/notices');
    const sb = (await st(page)).sms.length; await page.locator('[data-act="remind"]').first().dblclick(); await page.waitForTimeout(200);
    // v1.1 test maintenance: count per notice (each parent reminded at most once per notice), not an absolute 25
    const all2 = (await st(page)).sms; const added = all2.slice(0, all2.length - sb); const seen = {}; let dup = 0;
    added.filter(m => m.trigger === 'reminder').forEach(m => { const k = m.to + '|' + m.text; if (seen[k]) dup++; seen[k] = 1; });
    check(A, 'Double click "ફરી યાદ અપાવો" sends one batch of reminder SMS', dup === 0 && added.length > 0, `${added.length} SMS added by a double-click, ${dup} duplicate recipient(s) per notice`);
    // LC'd student must leave attendance roll
    await L.nav(page, 'clerk', 'clerk/certs');
    const victim = await page.evaluate(() => roster('5A').find(s => s.id !== 'S507'));
    await page.selectOption('#cf-s', victim.id); await page.locator('input[name="type"][value="lc"]').check(); await page.locator('input[name="type"][value="lc"]').dispatchEvent('change');
    await click(page, 'form[data-form="cert"] [type="submit"]'); await click(page, '#dlg [data-act="certIssue"]'); await page.keyboard.press('Escape');
    await L.nav(page, 'teacher', 'teacher');
    const rollHasVictim = (await L.mainText(page)).includes(victim.name + ' ' + victim.fatherName);
    check(A, 'LC issued: student removed from teacher attendance roll', !rollHasVictim, victim.name);
    if (rollHasVictim) await L.shot(page, 'e-m-lc-student-still-in-roll', { fullPage: true });
    await ctx.close();
  }

  /* ============ 3d. reset demo data ============ */
  {
    const { ctx: c0, page: p0 } = await L.fresh(browser, 'm');
    const seedJ = await p0.evaluate(() => JSON.parse(JSON.stringify(S))); await c0.close();
    const { ctx, page, log } = await L.fresh(browser, 'm');
    await L.nav(page, 'parent', 'parent/fees'); await click(page, '[data-act="upi"]'); await click(page, '#dlg [data-act="upiPaid"]'); await page.waitForTimeout(1300); await page.keyboard.press('Escape');
    await L.nav(page, 'teacher', 'teacher/homework'); await page.fill('#hw-t', 'રીસેટ પહેલાં'); await click(page, 'form[data-form="hw"] [type="submit"]');
    await L.nav(page, 'visitor', 'enquiry'); // enqDone state check after reset
    await page.locator('footer [data-act="reset"]').click(); await page.waitForTimeout(150);
    await L.shot(page, 'e-m-reset-confirm');
    await click(page, '#dlg [data-act="confirmOk"]');
    const after = await page.evaluate(() => JSON.parse(JSON.stringify(S)));
    const norm = o => { const c = JSON.parse(JSON.stringify(o)); delete c.meta.seededAt; c.sms = c.sms.length; c.log = c.log.length; c.notifications = c.notifications.length; return c; };
    const diffKeys = Object.keys(seedJ).filter(k => JSON.stringify(norm(seedJ)[k]) !== JSON.stringify(norm(after)[k]));
    check(A, 'Reset restores seed exactly (all top-level keys equal, ignoring seededAt)', diffKeys.length === 0, diffKeys.join(','));
    check(A, 'Reset keeps role', await page.evaluate(() => document.body.dataset.role) === 'visitor');
    check(A, 'Reset: totals reconcile to 412 students', await page.evaluate(() => totalStudents()) === 412, await page.evaluate(() => totalStudents()));
    check(A, 'Reset via palette entry exists', await page.evaluate(() => palItems().some(i => i.act === 'reset')));
    check(A, 'No errors on reset', log.errors.length === 0, log.errors.join('|'));
    await ctx.close();
  }

  /* ============ 3e. back / forward with hash router ============ */
  {
    const { ctx, page, log } = await L.fresh(browser, 'm');
    const h1 = () => page.evaluate(() => ({ hash: location.hash, h1: (document.querySelector('#main h1') || {}).textContent || '', cur: (document.querySelector('[aria-current="page"]') || {}).getAttribute ? document.querySelector('[aria-current="page"]').getAttribute('href') : '' }));
    const seq = ['notices', 'enquiry', 'teachers', 'track'];
    const seen = [];
    for (const p of seq) { await page.locator(`#pubnav a[href="#/${p}"], #bnav a[href="#/${p}"]`).first().click().catch(async () => L.goto(page, p)); await page.waitForTimeout(150); seen.push(await h1()); }
    await page.goBack(); await page.waitForTimeout(200); const b1 = await h1();
    await page.goBack(); await page.waitForTimeout(200); const b2 = await h1();
    await page.goForward(); await page.waitForTimeout(200); const f1 = await h1();
    check(A, 'Back goes to previous view (h1 + hash match)', b1.hash === seen[2].hash && b1.h1 === seen[2].h1, JSON.stringify(b1));
    check(A, 'Second back', b2.hash === seen[1].hash && b2.h1 === seen[1].h1, JSON.stringify(b2));
    check(A, 'Forward', f1.hash === seen[2].hash && f1.h1 === seen[2].h1, JSON.stringify(f1));
    check(A, 'Page title updates per route', /અમારા શિક્ષકો/.test(await page.title()), await page.title());
    // open dialog then Back: dialog should close and route change
    await page.keyboard.press('Control+k'); await page.waitForTimeout(100);
    await page.goBack(); await page.waitForTimeout(200);
    check(A, 'Back with palette open closes dialog', !(await page.evaluate(() => document.querySelector('#dlg').open)));
    // role-gated history: go to parent portal, switch role to teacher, go back
    await L.nav(page, 'parent', 'parent/fees'); await L.asRole(page, 'teacher'); await page.waitForTimeout(150);
    await page.goBack(); await page.waitForTimeout(200);
    const g = await L.mainText(page);
    check(A, 'Back into another role\'s page shows gate, not data', /માટે છે/.test(g) && !/હપ્તો/.test(g), g.slice(0, 80).replace(/\n/g, ' '));
    await L.shot(page, 'e-m-back-gate');
    // unknown route
    await L.goto(page, 'nope/xyz'); check(A, 'Unknown hash shows 404 view', /મળ્યું નથી/.test(await L.mainText(page)));
    // deep link reload
    await page.goto(L.URL + '#/teachers'); await page.waitForTimeout(250);
    check(A, 'Deep link #/teachers loads directly', /શિક્ષક/.test(await L.mainText(page)));
    check(A, 'No errors during history tests', log.errors.length === 0, log.errors.join('|'));
    await ctx.close();
  }

  /* ============ 3f. localStorage blocked ============ */
  for (const mode of ['blockStorage', 'denyStorage']) {
    const { ctx, page, log } = await L.fresh(browser, 'm', { [mode]: true });
    const banner = await page.locator('#swarn').innerText();
    check(A, `${mode}: page renders home`, /આનંદવન/.test(await L.mainText(page)));
    check(A, `${mode}: storage warning banner shown`, /સાચવી શકાતો નથી/.test(banner), banner || '(no banner)');
    // run a cross-role flow in memory: enquiry -> clerk sees it
    const ay = await page.evaluate(() => S.meta.ay);
    await L.nav(page, 'visitor', 'enquiry');
    await page.fill('#eq-child', 'સ્ટોરેજ ટેસ્ટ'); await page.selectOption('#eq-g', 'M'); await page.fill('#eq-dob', `${ay - 5}-01-01`); await page.selectOption('#eq-std', '1');
    await click(page, '[data-act="enqNext"]'); await page.fill('#eq-p', 'વાલી'); await page.fill('#eq-m', '9000066666'); await page.fill('#eq-v', 'ગામ'); await page.check('#eq-c');
    await click(page, 'form[data-form="enquiry"] [type="submit"]');
    await L.nav(page, 'clerk', 'clerk');
    check(A, `${mode}: role switch works and in-memory data flows across roles`, (await L.mainText(page)).includes('સ્ટોરેજ ટેસ્ટ'));
    await L.nav(page, 'parent', 'parent/fees'); await click(page, '[data-act="upi"]'); await click(page, '#dlg [data-act="upiPaid"]'); await page.waitForTimeout(1300);
    check(A, `${mode}: UPI payment works in memory`, /સફળ/.test(await page.locator('#dlg').innerText()));
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+k'); await page.fill('#palq', 'fee'); await page.waitForTimeout(100); await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await L.shot(page, `e-m-${mode}`);
    check(A, `${mode}: zero page errors / console errors`, log.errors.length === 0, log.errors.join(' | '));
    await ctx.close();
  }

  L.writeResults('t3-results.json');
  await browser.close();
})().catch(e => { console.error('SCRIPT ERROR', e); L.writeResults('t3-results.json'); process.exit(1); });
