// Area 7: print output — receipt, bonafide, LC, offer letter. Watermark, document-only, one page.
const L = require('./lib');
const fs = require('fs');
const { check } = L;
const A = 'print';
const pdfPages = buf => (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
(async () => {
  const browser = await L.chromium.launch();
  const { ctx, page, log } = await L.fresh(browser, 'm');
  const printCheck = async (name) => {
    await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(150);
    const r = await page.evaluate(() => { const p = document.querySelector('#print'); const vis = [...document.body.children].filter(e => e.id !== 'print' && getComputedStyle(e).display !== 'none' && e.tagName !== 'SCRIPT'); const wm = p.querySelector('.wm'); return { printShown: getComputedStyle(p).display !== 'none', others: vis.map(e => e.tagName + '#' + e.id), wm: wm ? wm.textContent : '', wmVisible: wm ? getComputedStyle(wm).display !== 'none' && getComputedStyle(wm).color : '', text: p.innerText.slice(0, 80) }; });
    const shot = await L.shot(page, `pr-${name}`, { fullPage: true });
    const pdf = await page.pdf({ format: 'A4', printBackground: true }); fs.writeFileSync(`${L.SHOTS}/pr-${name}.pdf`, pdf);
    await page.emulateMedia({ media: 'screen' });
    const pages = pdfPages(pdf);
    check(A, `${name}: print shows only the document`, r.printShown && r.others.length === 0, JSON.stringify(r.others));
    check(A, `${name}: watermark "નમૂનો / ડેમો — માન્ય નથી" present in print`, /નમૂનો \/ ડેમો/.test(r.wm) && !!r.wmVisible, r.wm + ' ' + r.wmVisible);
    check(A, `${name}: fits on one A4 page`, pages === 1, `${pages} pages (${shot})`);
    return r;
  };
  // receipt (parent UPI)
  await L.nav(page, 'parent', 'parent/fees');
  await page.locator('[data-act="upi"]').first().click(); await page.locator('#dlg [data-act="upiPaid"]').click(); await page.waitForTimeout(1300);
  await page.locator('#dlg [data-act="printReceipt"]').click(); await page.waitForTimeout(150);
  check(A, 'Receipt print button calls window.print', await page.evaluate(() => window.__printCalls) === 1);
  await printCheck('receipt');
  await page.keyboard.press('Escape');
  // reprint shows "નકલ"
  await page.locator('[data-act="receipt"]').first().click(); await page.locator('#dlg [data-act="printReceipt"]').click();
  check(A, 'Receipt reprint marked "નકલ" (duplicate)', /નકલ/.test(await page.locator('#print').innerText()));
  await page.keyboard.press('Escape');
  // bonafide + LC (clerk)
  await L.nav(page, 'clerk', 'clerk/certs');
  await page.locator('form[data-form="cert"] [type="submit"]').click(); await page.waitForTimeout(150);
  await L.shot(page, 'pr-bonafide-preview-m');
  await page.locator('#dlg [data-act="certIssue"]').click(); await page.waitForTimeout(150);
  const warn = await page.locator('#dlg').innerText();
  check(A, 'Certificate print shows the personal-data warning dialog first', /અંગત માહિતી/.test(warn));
  await page.locator('#xok').check(); await page.locator('#xgo').click(); await page.waitForTimeout(200);
  check(A, 'Bonafide: birth date in Gujarati words', /\(.*(જાન્યુઆરી|ફેબ્રુઆરી|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઈ|ઑગસ્ટ|ઓગસ્ટ|સપ્ટેમ્બર|ઑક્ટોબર|ઓક્ટોબર|નવેમ્બર|ડિસેમ્બર).*\)/.test(await page.locator('#print').innerText()));
  await printCheck('bonafide');
  await page.locator('#cf-s').selectOption({ index: 3 }); await page.locator('input[name="type"][value="lc"]').check(); await page.locator('input[name="type"][value="lc"]').dispatchEvent('change');
  await page.locator('form[data-form="cert"] [type="submit"]').click(); await page.waitForTimeout(150);
  await page.locator('#dlg [data-act="certIssue"]').click(); await page.waitForTimeout(150); await page.locator('#xok').check(); await page.locator('#xgo').click(); await page.waitForTimeout(200);
  await printCheck('lc');
  // offer letter: use seeded application in 'offer' status if any, else drive one
  await L.nav(page, 'principal', 'principal/staff');
  let offerId = await page.evaluate(() => (S.applications.find(a => a.status === 'offer') || {}).id);
  if (!offerId) {
    const tid = await page.evaluate(() => (S.applications.find(a => a.status === 'trustee') || {}).id);
    await L.nav(page, 'trustee', 'trustee/hiring'); await page.locator(`[data-act="jobOpen"][data-id="${tid}"]`).click(); await page.locator('#dlg [data-act="jobTrustee"][data-v="offer"]').click(); await page.keyboard.press('Escape');
    await L.nav(page, 'principal', 'principal/staff'); offerId = tid;
  }
  await page.locator(`[data-act="jobOpen"][data-id="${offerId}"]`).click(); await page.locator('#dlg [data-act="offerLetter"]').click(); await page.waitForTimeout(150);
  await L.shot(page, 'pr-offer-preview-m');
  await page.locator('#dlg [data-act="printOffer"]').click(); await page.waitForTimeout(200);
  if (await page.locator('#xok').count()) { await page.locator('#xok').check(); await page.locator('#xgo').click(); await page.waitForTimeout(200); }
  await printCheck('offer');
  await page.keyboard.press('Escape');
  // stale print buffer: after clerk/principal printed, a parent pressing Ctrl+P
  await L.asRole(page, 'parent'); await L.goto(page, 'parent');
  const stale = await page.evaluate(() => document.querySelector('#print').innerText.slice(0, 120));
  await page.emulateMedia({ media: 'print' }); await L.shot(page, 'pr-stale-buffer-as-parent', { fullPage: true }); await page.emulateMedia({ media: 'screen' });
  check(A, 'After role switch, #print no longer holds previous role\'s document (browser Ctrl+P leak)', !stale.trim(), stale.replace(/\n/g, ' '));
  // fresh page Ctrl+P prints something meaningful
  const { ctx: c2, page: p2 } = await L.fresh(browser, 'd');
  await p2.emulateMedia({ media: 'print' }); const blank = await p2.evaluate(() => document.querySelector('#print').innerText.trim().length === 0 && [...document.body.children].every(e => e.id === 'print' || getComputedStyle(e).display === 'none'));
  await L.shot(p2, 'pr-browser-print-normal-page', { fullPage: true });
  check(A, 'Browser Ctrl+P on a normal page prints content (not a blank sheet)', !blank, blank ? 'blank page printed' : '');
  await c2.close();
  // receipt dialog at 360: content clipped / overlaps footer buttons
  await L.nav(page, 'parent', 'parent/fees'); await page.locator('[data-act="receipt"]').first().click(); await page.waitForTimeout(200);
  const clip = await page.evaluate(() => { const d = document.querySelector('#dlg .doc'); const btn = document.querySelector('#dlg .dlg-f .btn.pri'); const bb = btn.getBoundingClientRect(); const top = document.elementFromPoint(bb.x + bb.width / 2, bb.y + bb.height / 2); return { docW: d.clientWidth, docSW: d.scrollWidth, btnCovered: !(top === btn || btn.contains(top)), coveredBy: top.tagName }; });
  await L.shot(page, 'pr-receipt-dialog-360');
  check(A, 'Receipt dialog at 360: document not clipped (fits or scrolls)', clip.docSW <= clip.docW + 1, JSON.stringify(clip));
  check(A, 'Receipt dialog at 360: footer "છાપો" button not covered by receipt content', !clip.btnCovered, JSON.stringify(clip));
  check(A, 'No errors in print tests', log.errors.length === 0, log.errors.join('|'));
  L.writeResults('t6-results.json');
  await browser.close();
})().catch(e => { console.error('SCRIPT ERROR', e); L.writeResults('t6-results.json'); process.exit(1); });
