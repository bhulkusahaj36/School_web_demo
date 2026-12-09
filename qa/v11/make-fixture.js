// Builds fixtures/v1-store.json from the frozen v1.0.1 build (fixtures/v1.0.1-index.html):
// fresh v1 store → parent UPI payment (receipt AVR/…/0457) → leave request → clerk audited phone reveal.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const V1 = 'file://' + path.join(__dirname, 'fixtures', 'v1.0.1-index.html');
(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage();
  await page.addInitScript(() => { window.print = () => {}; });
  await page.goto(V1); await page.evaluate(() => localStorage.clear()); await page.goto(V1); await page.waitForTimeout(300);
  const out = await page.evaluate(() => {
    if (S.v !== 1) throw new Error('not a v1 build');
    const due = ledger('S507').installments.find(it => it.amount - it.paid > 0);
    const p = recordPayment('S507', [due.no], due.amount - due.paid, 'upi', 'UPI-DEMO-FIXTURE', 'online');
    SES.role = 'parent';
    S.leaves.push({ id: 'LV-' + pad(++S.meta.counters.leave, 4), studentId: 'S507', from: nextSchoolDay(today(), 1), to: nextSchoolDay(today(), 1), type: 'બીમારી', note: 'fixture', status: 'pending', decidedBy: null, decidedAt: null, comment: '', createdAt: nowISO() });
    SES.role = 'clerk'; audit('reveal', 'parentPhone', 'S507');
    SES.role = 'visitor'; save();
    return { receipt: p.receiptNo, auditN: S.audit.length, v: S.v };
  });
  const raw = await page.evaluate(() => localStorage.getItem('anandvan.v1'));
  fs.writeFileSync(path.join(__dirname, 'fixtures', 'v1-store.json'), raw);
  console.log('fixture written', out, (raw.length / 1024).toFixed(1) + ' KB');
  await browser.close();
})();
