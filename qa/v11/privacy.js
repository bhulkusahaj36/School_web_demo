// V11-05…08 privacy AC (+ RTE / tel: / name-leak / geolocation / CSV scans). 360 px. Run a section with --only 07|05|06|08.
const L = require('./lib');
const SEC = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '';
const want = s => !SEC || SEC === s;
(async () => {
  const browser = await L.chromium.launch();
  if (want('07')) {
    const { ctx, page, log } = await L.open(browser, { ctxOpts: { acceptDownloads: true } });
    /* AC1 bonafide print dialog */
    await L.as(page, 'clerk', 'clerk/certs');
    await page.evaluate(() => { const c = { id: 'CT-' + pad(++S.meta.counters.cert, 4), type: 'bonafide', studentId: 'S507', fields: { purpose: 'બેંક ખાતું ખોલવા' }, status: 'draft', no: '', createdAt: nowISO(), printCount: 0 }; UI.certDraft = c; ACT.certIssue(); });
    await page.waitForTimeout(150);
    const dis = await page.locator('#dlg #xgo').isDisabled();
    await page.selectOption('#xpurpose', 'સરકારી રિપોર્ટ'); await page.check('#xok');
    const en = await page.locator('#dlg #xgo').isEnabled(); await L.shot(page, 'v07-print-warning-360');
    await page.click('#dlg #xgo'); await page.waitForTimeout(200);
    const a0 = await page.evaluate(() => S.audit[0]);
    L.ok('07 AC1 bonafide: dialog, button disabled until ticked', dis && en);
    L.ok('07 AC1 after print S.audit[0] = print / bonafide / purpose', a0.action === 'print' && a0.entity === 'bonafide' && a0.purpose === 'સરકારી રિપોર્ટ' && (await page.evaluate(() => window.__printed)) >= 1, JSON.stringify(a0));
    /* AC2 parent own receipt */
    await L.as(page, 'parent', 'parent/fees');
    const pr0 = await page.evaluate(() => window.__printed || 0);
    await page.evaluate(() => showReceipt(S.payments.filter(p => p.studentId === 'S507').slice(-1)[0].receiptNo)); await page.waitForTimeout(100);
    await page.click('#dlg [data-act=printReceipt]'); await page.waitForTimeout(150);
    L.ok('07 AC2 parent prints own receipt → no warning dialog', await page.locator('#xok').count() === 0 && (await page.evaluate(() => window.__printed)) === pr0 + 1);
    await page.evaluate(() => closeDlg());
    /* AC3 + AC4 CSV */
    for (const role of ['clerk', 'principal']) {
      await L.as(page, role, role === 'clerk' ? 'clerk/register' : 'principal');
      await page.click('#main [data-act=regCsv]'); await page.waitForTimeout(100);
      const opt = await page.evaluate(() => { const r = document.querySelector('#dlg input[name=csvc][value=rte]'); return r ? (r.checked ? 'checked' : 'unticked') : 'absent'; });
      L.ok(`07 AC4 ${role}: CSV option "RTE" ${role === 'clerk' ? 'absent' : 'present and unticked'}`, opt === (role === 'clerk' ? 'absent' : 'unticked'), opt);
      await page.check('#xok');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dlg #xgo')]);
      const txt = L.fs.readFileSync(await dl.path(), 'utf8').replace(/^﻿/, '');
      const rows = txt.split(/\r\n/); const ten = rows.slice(1).some(r => /\d{10}/.test(toAsciiNode(r)));
      L.ok(`07 AC3 ${role}: CSV header = GR,નામ,ધોરણ,જાતિ,જન્મ તારીખ and no 10-digit number`, rows[0] === 'GR,નામ,ધોરણ,જાતિ,જન્મ તારીખ' && !ten && /^anandvan-register-\d{4}-\d{2}-\d{2}-DEMO\.csv$/.test(dl.suggestedFilename()), rows[0] + ' · ' + dl.suggestedFilename());
      const a = await page.evaluate(() => S.audit[0]);
      L.ok(`07 ${role}: CSV export writes audit(export, register)`, a.action === 'export' && a.entity === 'register', JSON.stringify(a));
    }
    /* AC5 filter */
    await L.as(page, 'principal', 'principal/audit');
    await page.selectOption('#au-r', 'clerk'); await page.waitForTimeout(150);
    const rr = await page.evaluate(() => [...document.querySelectorAll('#main .aulist li')].map(li => li.dataset.role));
    const ctl = await page.evaluate(() => document.querySelectorAll('#main .aulist button, #main .aulist [data-act], #main [data-act*=del i], #main [data-act*=edit i]').length);
    L.ok('07 AC5 role=કારકુન shows only clerk rows', rr.length > 0 && rr.every(r => r === 'clerk'), rr.length + ' rows');
    L.ok('07 AC5 no delete/edit control in the audit DOM', ctl === 0, ctl);
    const sent = await page.locator('#main .aulist li').first().innerText();
    L.ok('07 rows render as Gujarati sentences (કારકુન …એ …)', /કારકુન મહેશભાઈ પંચાલે/.test(await L.main(page)), sent.slice(0, 120));
    await page.selectOption('#au-r', ''); await page.waitForTimeout(100);
    L.ok('07 after-hours export highlighted', await page.locator('#main .aulist li.flag').count() >= 1);
    await L.shot(page, 'v07-audit-360');
    /* logged events */
    await L.as(page, 'clerk', 'clerk/rte'); const rteA = await page.evaluate(() => S.audit[0]);
    L.ok('07 opening the RTE register writes audit(view, rteRegister)', rteA.action === 'view' && rteA.entity === 'rteRegister');
    await L.as(page, 'clerk', 'clerk/fees'); await page.evaluate(() => ACT.counterPick({ dataset: { id: 'S507' } })); await page.waitForTimeout(100);
    const fl = await page.evaluate(() => S.audit[0]);
    L.ok('07 opening an individual fee ledger writes audit(view, feeLedger)', fl.action === 'view' && fl.entity === 'feeLedger' && fl.recordId === 'S507');
    /* AC6 cap */
    const n = await page.evaluate(() => { for (let i = 0; i < 520; i++) audit('view', 'qa', 'S5' + i); return S.audit.length; });
    L.ok('07 AC6 audit never exceeds 500 after 520 writes', n === 500, n);
    L.ok('07 no console/page errors', !log.errors.length, log.errors.join(' | '));
    await ctx.close();
    const d = await L.open(browser, { viewport: { width: 1440, height: 900 } }); await L.as(d.page, 'principal', 'principal/audit'); await L.shot(d.page, 'v07-audit-1440'); await d.ctx.close();
  }
  for (const s of ['05', '06', '08']) if (want(s)) { try { await require('./privacy-' + s)(browser, L); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
  await browser.close(); process.exit(L.done('privacy.results.json') ? 1 : 0);
})();
function toAsciiNode(s) { return s.replace(/[૦-૯]/g, d => '૦૧૨૩૪૫૬૭૮૯'.indexOf(d)); }
