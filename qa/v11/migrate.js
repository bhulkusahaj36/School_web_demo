// V11-01 · schema v:2 + migration (AC 1–4) using fixtures/v1-store.json (made by make-fixture.js from the v1.0.1 build)
const L = require('./lib');
const FIX = L.fs.readFileSync(L.path.join(__dirname, 'fixtures', 'v1-store.json'), 'utf8');
(async () => {
  const browser = await L.chromium.launch();
  const old = JSON.parse(FIX);
  const oldAudit = old.audit.length; const p457 = old.payments.find(p => /\/0457$/.test(p.receiptNo));
  L.ok('fixture is v:1 with payment 0457', old.v === 1 && !!p457, p457 && p457.receiptNo);
  /* AC1 + AC2 */
  {
    const { ctx, page, log } = await L.open(browser);
    await page.evaluate(f => localStorage.setItem('anandvan.v1', f), FIX); await page.reload(); await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({ v: S.v, mig: S.meta.migratedAt, p: S.payments.find(p => /\/0457$/.test(p.receiptNo)), audit: S.audit.filter(a => a.migrated), all: S.audit.map(a => a.id), leaves: S.leaves.length, keys: ['consents', 'health', 'dataRequests', 'privacySettings', 'prefs', 'digests', 'trustBudget', 'demo'].filter(k => S[k] == null), stored: JSON.parse(localStorage.getItem('anandvan.v1')).v }));
    L.ok('AC1 reload → S.v === 2 and saved as v:2', r.v === 2 && r.stored === 2, JSON.stringify({ v: r.v, stored: r.stored }));
    L.ok('AC1 meta.migratedAt set', !!r.mig, r.mig);
    L.ok('AC1 payment 0457 still present with 6-char check', r.p && /^[2-9A-HJ-NP-Z]{6}$/.test(r.p.check) && r.p.amount === p457.amount, r.p && r.p.check);
    L.ok('AC1 leaves preserved (incl. fixture leave)', r.leaves === old.leaves.length, r.leaves + ' vs ' + old.leaves.length);
    L.ok('AC1 every v:2 key added', !r.keys.length, r.keys.join(','));
    L.ok('AC2 old audit row count preserved', r.audit.length === oldAudit, r.audit.length + ' vs ' + oldAudit);
    L.ok('AC2 every audit row has id AU-NNNN', r.all.every(id => /^AU-\d{4}$/.test(id)) && new Set(r.all).size === r.all.length);
    const mig = await page.evaluate(() => S.audit.find(a => a.migrated));
    L.ok('AC2 old row mapped field→entity, ref→recordId, userId', mig && mig.entity === 'parentPhone' && mig.recordId === 'S507' && mig.userId === 'C01', JSON.stringify(mig));
    await page.reload(); await page.waitForTimeout(300);
    L.ok('migration runs once (second load keeps migratedAt)', await page.evaluate(m => S.meta.migratedAt === m && S.v === 2, r.mig));
    L.ok('no console/page errors during migration', !log.errors.length, log.errors.join(' | '));
    await ctx.close();
  }
  /* AC3 corrupt JSON */
  {
    const { ctx, page, log } = await L.open(browser);
    await page.evaluate(() => localStorage.setItem('anandvan.v1', '{"v":1,"meta":{bad json')); await page.reload(); await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({ v: S.v, h1: (document.querySelector('#main h1') || {}).textContent, warn: document.querySelector('#swarn').innerText }));
    L.ok('AC3 corrupt JSON → home renders, S.v === 2', r.v === 2 && /આનંદવન/.test(r.h1 || ''), JSON.stringify(r));
    L.ok('AC3 no storage warning for corrupt data', !r.warn.trim(), r.warn);
    L.ok('AC3 zero console errors', !log.errors.length, log.errors.join(' | '));
    await ctx.close();
  }
  /* AC4 reset keeps brand key */
  {
    const { ctx, page } = await L.open(browser);
    const brand = JSON.stringify({ v: 1, name: 'સરસ્વતી વિદ્યાલય', nameEn: '', place: 'વિસનગર', accent: '#1F6E78', at: '2026-12-09T10:00:00' });
    await page.evaluate(b => localStorage.setItem('anandvan.brand', b), brand);
    await page.locator('footer [data-act="reset"]').first().click(); await page.locator('#dlg [data-act="confirmOk"]').click(); await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({ v: S.v, b: localStorage.getItem('anandvan.brand'), sv: JSON.parse(localStorage.getItem('anandvan.v1')).v }));
    L.ok('AC4 reset → S.v === 2', r.v === 2 && r.sv === 2);
    L.ok('AC4 anandvan.brand unchanged', r.b === brand);
    await ctx.close();
  }
  /* fresh seed shape */
  {
    const { ctx, page } = await L.open(browser);
    const r = await page.evaluate(() => ({ v: S.v, codes: S.payments.map(p => p.check), aud: S.audit.length, dr: S.dataRequests.length, ses: JSON.parse(localStorage.getItem('anandvan.session') || '{}') }));
    L.ok('fresh seed v:2 with unique receipt check codes', r.v === 2 && r.codes.every(c => /^[2-9A-HJ-NP-Z]{6}$/.test(c)) && new Set(r.codes).size === r.codes.length);
    L.ok('fresh seed has ~15 audit rows and 2 data requests', r.aud >= 14 && r.aud <= 20 && r.dr === 2, r.aud + '/' + r.dr);
    await page.evaluate(() => saveSession()); const ses = await page.evaluate(() => JSON.parse(localStorage.getItem('anandvan.session')));
    L.ok('session saved as v:2 with new keys', ses.v === 2 && 'present' in ses && 'dataSaver' in ses && 'consentPrompted' in ses && 'forecastWhatIf' in ses);
    await ctx.close();
  }
  await browser.close();
  process.exitCode = L.done('migrate-results.json') ? 1 : 0;
})();
