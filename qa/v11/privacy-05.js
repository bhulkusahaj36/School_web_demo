// V11-05 privacy notice, officer, data request, મારી માહિતી, clerk queue
module.exports = async (browser, L) => {
  const { ctx, page, log } = await L.open(browser);
  /* AC1 + AC2 across all routes */
  const roles = await page.evaluate(() => Object.keys(NAV)); const noFoot = [], tels = [];
  for (const role of roles) for (const p of await page.evaluate(r => NAV[r].map(x => x[0]), role)) {
    await L.as(page, role, p);
    const r = await page.evaluate(() => ({ f: !!document.querySelector('footer a[href="#/privacy"]'), t: [...document.querySelectorAll('a[href^="tel:"]')].map(a => a.getAttribute('href')).filter(h => !['tel:1098', 'tel:112'].includes(h)) }));
    if (!r.f) noFoot.push(role + ':' + p); if (r.t.length) tels.push(role + ':' + p + ' ' + r.t.join(','));
  }
  L.ok('05 AC1 every route footer has a[href="#/privacy"]', !noFoot.length, noFoot.join(' '));
  L.ok('05 AC2 no tel: links except 1098 / 112', !tels.length, tels.join(' | '));
  await L.as(page, 'visitor', 'privacy');
  const pv = await page.evaluate(() => ({ h2: document.querySelectorAll('#main h2').length, t: document.querySelector('#main').innerText }));
  L.ok('05 AC1 #/privacy has ≥ 8 h2 and "૧૦૯૮"', pv.h2 >= 8 && pv.t.includes('૧૦૯૮'), pv.h2 + ' h2');
  L.ok('05 notice shows version, retention table and officer', /આવૃત્તિ ૧\.૦/.test(pv.t) && /કેટલો સમય રાખીએ/.test(pv.t) && /ભારતીબેન ત્રિવેદી \(કાલ્પનિક\)/.test(pv.t) && /૯૦૦૦૦ ૦૦૧૯૯/.test(pv.t));
  L.ok('05 notice has no "RTE" word (PS-02)', !/RTE/.test(pv.t));
  L.ok('05 officer name is not in the staff seed', await page.evaluate(() => !S.staff.some(s => /ભારતીબેન/.test(s.name) && /ત્રિવેદી/.test(s.name))));
  await L.shot(page, 'v05-privacy-360');
  /* AC5 visitor wrong ID / last-4 */
  await L.as(page, 'visitor', 'privacy/request');
  const e = await page.evaluate(() => S.enquiries[0]);
  const tryIt = async (id, l4) => { await page.fill('#dp-id', id); await page.fill('#dp-l4', l4); await page.check('input[name=honest]'); await page.click('#dp-go'); await page.waitForTimeout(100); return page.evaluate(() => (document.querySelector('#main [aria-invalid=true]') ? (document.querySelector('#main .err, #main .ferr, #main [id$=-err]') || {}).textContent || document.querySelector('#main form').innerText : '')); };
  const n0 = await page.evaluate(() => S.dataRequests.length);
  const m1 = await tryIt(e.id, '0000'); const m2 = await tryIt('ANV-0000-9999', await page.evaluate(m => toAscii(m).replace(/\D/g, '').slice(-4), e.mobile));
  L.ok('05 AC5 wrong last-4 or wrong ID → same generic "મળ્યું નથી"', /મળ્યું નથી/.test(m1) && /મળ્યું નથી/.test(m2) && (await page.evaluate(() => S.dataRequests.length)) === n0);
  /* AC3 parent submit */
  await L.as(page, 'parent', 'privacy/request');
  await page.check('input[name=type][value=correction]', { force: true }); await page.waitForTimeout(100);
  const disabled = await page.locator('#dp-go').isDisabled();
  await page.fill('#dp-nv', '90000 00588'); await page.fill('#dp-d', 'QA: નવો નંબર');
  await page.check('input[name=honest]'); const en = await page.locator('#dp-go').isEnabled();
  await page.click('#dp-go'); await page.waitForTimeout(150);
  const r = await page.evaluate(() => ({ r: S.dataRequests[0], t: today() }));
  L.ok('05 AC3 submit disabled until honesty box ticked', disabled && en);
  L.ok('05 AC3 new request id DPR-YYYY-NNNN, status submitted, due = +90 days', /^DPR-\d{4}-\d{4}$/.test(r.r.id) && r.r.status === 'submitted' && r.r.due === await page.evaluate(t => addDays(t, 90), r.t) && r.r.forStudent === 'S507', JSON.stringify({ id: r.r.id, due: r.r.due }));
  L.ok('05 AC3 due date shown in Gujarati', /૯૦ દિવસ/.test(await page.locator('#dlg').innerText()));
  await page.evaluate(() => closeDlg());
  /* AC4 clerk completes the seeded mobile correction */
  await L.as(page, 'parent', 'parent/mydata'); const m0 = await page.locator('[data-mydata-phone]').innerText();
  await L.as(page, 'clerk', 'clerk/privacy');
  const seed = await page.evaluate(() => S.dataRequests.find(x => x.type === 'correction' && x.newValue === '90000 00577').id);
  await page.click(`#main [data-act=dprSet][data-id="${seed}"][data-v=declined]`); await page.waitForTimeout(100);
  L.ok('05 AC4 decline without reason is blocked', await page.evaluate(id => S.dataRequests.find(x => x.id === id).status === 'submitted', seed) && await page.locator(`#dr-${seed}[aria-invalid=true]`).count() === 1);
  await L.shot(page, 'v05-clerk-queue-360');
  L.ok('05 clerk cannot complete a correction before the principal approves', await page.locator(`#main [data-act=dprSet][data-id="${seed}"][data-v=completed]`).count() === 0);
  await L.as(page, 'principal', 'principal/approvals'); await page.evaluate(id => { dprStatus(S.dataRequests.find(x => x.id === id), 'approved', '', 'principal'); save(); }, seed); await L.as(page, 'clerk', 'clerk/privacy');
  await page.click(`#main [data-act=dprSet][data-id="${seed}"][data-v=completed]`); await page.waitForTimeout(100);
  await L.as(page, 'parent', 'parent/mydata'); const m1b = await page.locator('[data-mydata-phone]').innerText();
  L.ok('05 AC4 completed correction changes the parent masked mobile on #/parent/mydata', m0 !== m1b && /૦૫૭૭$/.test(m1b), m0 + ' → ' + m1b);
  const md = await L.main(page);
  L.ok('05 mydata groups + "UDISE+ ફક્ત કુલ આંકડા" + "કોણે જોયું" without staff names', /ઓળખ/.test(md) && /UDISE\+ ફક્ત કુલ આંકડા/.test(md) && /કોણે જોયું/.test(md) && !/મહેશભાઈ|હસમુખભાઈ|નયનાબેન વ્યાસ/.test(md.split('કોણે જોયું')[1] || ''));
  await page.click('#main [data-act=mydataPrint]'); await page.waitForTimeout(100);
  L.ok('05 mydata print goes through the warning dialog', await page.locator('#dlg #xok').count() === 1); await page.evaluate(() => closeDlg());
  await L.shot(page, 'v05-mydata-360');
  L.ok('05 erasure (seeded, completed) is listed for the clerk', await (async () => { await L.as(page, 'clerk', 'clerk/privacy?s=completed'); return /કાઢી/.test(await L.main(page)); })());
  L.ok('05 no console/page errors', !log.errors.length, log.errors.join(' | '));
  await ctx.close();
  const d = await L.open(browser, { viewport: { width: 1440, height: 900 } });
  for (const [r, p, n] of [['visitor', 'privacy', 'v05-privacy-1440'], ['visitor', 'privacy/request', 'v05-request-1440'], ['parent', 'parent/mydata', 'v05-mydata-1440'], ['clerk', 'clerk/privacy', 'v05-clerk-queue-1440']]) { await L.as(d.page, r, p); await L.shot(d.page, n); }
  await d.ctx.close();
};
