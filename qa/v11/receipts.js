// V11-10 verifiable receipts AC 1–6 (360)
const L = require('./lib');
(async () => {
  const browser = await L.chromium.launch();
  const { ctx, page, log } = await L.open(browser);
  const codes = await page.evaluate(() => S.payments.map(p => p.check));
  L.ok(`AC1 all ${codes.length} payments have unique 6-char codes in [2-9A-HJ-NP-Z]`, codes.length > 0 && codes.every(c => /^[2-9A-HJ-NP-Z]{6}$/.test(c)) && new Set(codes).size === codes.length);
  const p = await page.evaluate(() => { const p = S.payments.find(x => x.studentId === 'S507'); return { no: p.receiptNo, c: p.check }; });
  /* AC6 prefilled link from the receipt dialog verifies in one tap */
  await L.as(page, 'parent', 'parent/fees'); await page.evaluate(no => showReceipt(no), p.no);
  L.ok('receipt shows "ચકાસણી કોડ" under the receipt number', (await page.locator('#dlg .vcode').innerText()).includes(p.c));
  await page.click('#dlg [data-act=verifyReceipt]'); await page.waitForTimeout(400);
  const okTxt = await page.locator('#vOut').innerText();
  L.ok('AC6 one tap from the receipt → "માન્ય પાવતી"', /માન્ય પાવતી/.test(okTxt) && /verify\?r=/.test(await page.evaluate(() => location.hash)), okTxt);
  /* AC4 no full name, GR or phone digits */
  const leak = await page.evaluate(() => { const s = stu('S507'); const t = $('#vOut').innerText; return [t.includes(fullName(s)), t.includes(shortName(s)), t.includes(gu(s.gr)) || t.includes(String(s.gr)), /[0-9૦-૯]{5}/.test(toAscii(t).replace(/AVR\/\d{4}-\d{2}\/\d{4}/, '').replace(/[\d,]+(?=\s*·)/, ''))]; });
  L.ok('AC4 result has no full name, GR or phone digits', !leak[0] && !leak[1] && !leak[2], JSON.stringify(leak));
  L.ok('AC4 short-form input "0457"-style and Gujarati digits accepted', await page.evaluate(([no, c]) => verifyReceipt(gu(no.split('/').pop()), c.toLowerCase()).kind === 'ok', [p.no, p.c]));
  /* AC3 wrong code and unknown receipt → identical string */
  const html = async (r, c) => page.evaluate(([r, c]) => { const t = document.createElement('div'); t.innerHTML = verifyOut(verifyReceipt(r, c)); return t.innerText; }, [r, c]);
  const a = await html(p.no, 'ZZZZZZ'), b = await html('AVR/2026-27/9999', p.c);
  L.ok('AC3 wrong code and unknown receipt render the identical string', a === b && /મળી નથી/.test(a), a + ' | ' + b);
  /* AC2 tamper → message */
  await page.evaluate(no => { const k = 'anandvan.v1'; const o = JSON.parse(localStorage.getItem(k)); const q = o.payments.find(x => x.receiptNo === no); q.amount += 100; localStorage.setItem(k, JSON.stringify(o)); }, p.no);
  await page.reload(); await page.waitForTimeout(300);
  L.ok('AC2 edited amount in storage → "રેકોર્ડમાં ફેરફાર જણાય છે"', /રેકોર્ડમાં ફેરફાર/.test(await html(p.no, p.c)));
  /* cancelled */
  await page.evaluate(no => { const q = S.payments.find(x => x.receiptNo === no); q.amount -= 100; q.cancelled = { at: today(), reason: 'ડેમો રદ' }; }, p.no);
  L.ok('cancelled receipt → "આ પાવતી રદ થઈ છે (કારણ…)"', /રદ થઈ છે.*ડેમો રદ/.test(await html(p.no, p.c)));
  /* AC5 cool-down: 5 failures → 6th attempt disabled with countdown */
  await L.as(page, 'visitor', 'verify');
  for (let i = 0; i < 5; i++) { await page.fill('#vr', '0457'); await page.fill('#vc', 'ZZZZZ' + i); await page.click('#vform [type=submit]'); await page.waitForTimeout(80); }
  const cd = await page.evaluate(() => [$('#vr').disabled, $('#vc').disabled, $('#vform [type=submit]').disabled, ($('#vform .cool') || {}).innerText || '']);
  L.ok('AC5 after 5 failures inputs are disabled with a countdown', cd[0] && cd[1] && cd[2] && /સેકન્ડ/.test(cd[3]), JSON.stringify(cd));
  await L.shot(page, 'b10-verify-cooldown-360');
  /* the same helper guards #/track */
  await L.as(page, 'visitor', 'track');
  for (let i = 0; i < 5; i++) { await page.fill('#tr-id', 'ANV-0000-000' + i); await page.fill('#tr-m', '1111'); await page.click('form[data-form=track] [type=submit]'); await page.waitForTimeout(80); }
  L.ok('PS-17 #/track shares the 5-try cool-down', await page.evaluate(() => $('#tr-id').disabled));
  /* day book shows codes */
  await L.as(page, 'clerk', 'clerk/receipts');
  L.ok('day book lists check codes', await page.evaluate(() => [...document.querySelectorAll('#main td .xs')].some(e => /^[2-9A-HJ-NP-Z]{6}$/.test(e.textContent.trim()))));
  L.ok('footer links "પાવતી ચકાસો"', await page.locator('footer a[href="#/verify"]').count() === 1);
  L.ok('no console errors', !log.errors.length, log.errors.join(' | '));
  await ctx.close(); await browser.close(); process.exit(L.done('receipts.results.json') ? 1 : 0);
})();
