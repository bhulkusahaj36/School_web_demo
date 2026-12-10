// V11-12 cash-flow forecast + what-if AC 1–5 (1440; 360 smoke)
const L = require('./lib');
(async () => {
  const browser = await L.chromium.launch();
  const { ctx, page, log } = await L.open(browser, { viewport: { width: 1440, height: 900 } });
  await L.as(page, 'trustee', 'trustee/forecast');
  /* AC1 */
  const r1 = await page.evaluate(() => { const m = forecastModel(fcWhatIf(true)); const f = feeTotals(); return { e: m.expectedTotal, o: m.outstanding, fo: f.expected - f.collected }; });
  L.ok('AC1 defaults: Σ forecast inflow (rest of year) = outstanding × 0.92 ± ₹1', Math.abs(r1.e - r1.o * 0.92) <= 1 && Math.abs(r1.o - r1.fo) <= 1, JSON.stringify(r1));
  L.ok('AC1 RTE students contribute 0', await page.evaluate(() => Object.values(S.feeLedger).filter(l => l.installments.every(i => i.free)).every(l => l.installments.every(i => i.amount === 0))));
  /* AC2 parent pays → "નક્કી" this month rises by the amount, no reload */
  const fx = () => page.evaluate(() => forecastModel().rows.find(r => r.cur).fixed);
  const f0 = await fx(); const paid = await page.evaluate(() => { const it = ledger('S507').installments.find(x => !x.free && x.amount > x.paid); const p = recordPayment('S507', [it.no], it.amount - it.paid, 'upi', 'T', 'online'); save(); return p.amount; });
  L.ok('AC2 parent payment raises this month\'s "નક્કી" by that amount', Math.abs((await fx()) - f0 - paid) < 0.5, `${f0} + ${paid}`);
  /* AC3 busy day, late 20 → 30 */
  await page.evaluate(() => { seedBusyDay(today()); S.trustBudget.cashNow = null; SES.forecastWhatIf = fcWhatIf(true); saveSession(); save(); }); await L.as(page, 'trustee', 'trustee/forecast');
  const t20 = await page.locator('#fc-out .fc-m.tight').count();
  await page.locator('#fc-latePct').fill('30'); await page.locator('#fc-latePct').dispatchEvent('input'); await page.waitForTimeout(200);
  const t30 = await page.locator('#fc-out .fc-m.tight').count(); const word = await page.locator('#fc-out').innerText();
  L.ok('AC3 late 20→30 with busy day → a month gains .tight and "તંગ"', t30 > t20 && /તંગ/.test(word), `${t20} → ${t30}`);
  L.ok('slider and number input stay in sync; value kept in SES.forecastWhatIf', await page.evaluate(() => document.querySelector('.fc-num[data-k=latePct]').value === '30' && SES.forecastWhatIf.latePct === 30));
  await L.shot(page, 'b12-forecast-1440');
  /* AC4 RTE delay moves the marker */
  const m0 = await page.getAttribute('[data-marker=rte]', 'data-month');
  await page.locator('#fc-rteDelay').fill('2'); await page.locator('#fc-rteDelay').dispatchEvent('input'); await page.waitForTimeout(200);
  const m2 = await page.getAttribute('[data-marker=rte]', 'data-month');
  const exp = await page.evaluate(m => ymAdd(m, 2), m0);
  L.ok('AC4 RTE delay 2 → [data-marker=rte] moves to month + 2', m2 === exp, `${m0} → ${m2}`);
  /* AC5 digits, table, print */
  const t = await page.locator('#fc-out').innerText();
  L.ok('AC5 all numbers in Gujarati digits', !/[0-9]/.test(t), (t.match(/.{0,12}[0-9].{0,12}/) || [''])[0]);
  L.ok('AC5 Indian grouping in the table (₹x,xx,xxx)', /₹[૦-૯]{1,2},[૦-૯]{2},[૦-૯]{3}/.test(t));
  L.ok('AC5 <table> alternative present', await page.locator('#fc-out table').count() === 1);
  L.ok('header "અંદાજ છે, હિસાબ નથી" and assumptions disclosure', /અંદાજ છે, હિસાબ નથી/.test(await L.main(page)) && await page.locator('details.fc-how').count() === 1);
  await page.click('[data-act=fcPrint]'); await page.waitForTimeout(200); const wm = await page.locator('#print .fc-doc .wm').count();
  await page.emulateMedia({ media: 'print' }); const pdf = await page.pdf({ format: 'A4', printBackground: true }); await page.emulateMedia({ media: 'screen' });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  L.ok('AC5 "મીટિંગ માટે છાપો" fits one A4 page with the watermark', pages === 1 && wm === 1 && pdf.length > 20000, pages + ' page(s), ' + pdf.length + ' bytes');
  /* principal read-only */
  await L.as(page, 'principal', 'principal/forecast');
  L.ok('principal sees the forecast read-only', await page.locator('#main input[type=range]:not([disabled])').count() === 0 && await page.locator('#main .fc-chart svg').count() === 1);
  await ctx.close();
  const s = await L.open(browser); await L.as(s.page, 'trustee', 'trustee/forecast');
  L.ok('360: no horizontal overflow', await s.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await L.shot(s.page, 'b12-forecast-360');
  L.ok('no console errors', !log.errors.length && !s.log.errors.length, log.errors.concat(s.log.errors).join(' | '));
  await s.ctx.close(); await browser.close(); process.exit(L.done('forecast.results.json') ? 1 : 0);
})();
