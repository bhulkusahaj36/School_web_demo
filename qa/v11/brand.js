// V11-13 white-label preview AC 1–5 (360, 1440)
const L = require('./lib');
(async () => {
  const browser = await L.chromium.launch();
  for (const w of [360, 1440]) {
    const { ctx, page, log } = await L.open(browser, { viewport: { width: w, height: w > 900 ? 900 : 800 } });
    let dialogs = 0; page.on('dialog', d => { dialogs++; d.dismiss(); });
    await L.as(page, 'visitor', 'brand');
    await page.fill('#br-n', 'સરસ્વતી વિદ્યાલય'); await page.locator('.swc:has(input[value="#1F6E78"])').click(); await page.click('#br-go'); await page.waitForTimeout(200);
    const a = await page.evaluate(() => ({ h: $('.brand').innerText, t: document.title, r: getComputedStyle(document.documentElement).getPropertyValue('--brand').trim(), rc: $('#bp-out .bp-doc .dh b').textContent, seal: $('#bp-out .seal textPath').textContent }));
    L.ok(`${w} AC1 header, title, receipt preview and seal carry the name; --brand = #1F6E78`, a.h.includes('સરસ્વતી વિદ્યાલય') && a.t.includes('સરસ્વતી વિદ્યાલય') && a.rc.includes('સરસ્વતી') && a.seal.includes('સરસ્વતી') && a.r.toUpperCase() === '#1F6E78', JSON.stringify(a));
    L.ok(`${w} header chip "પૂર્વદર્શન"; footer keeps "કાલ્પનિક શાળા — ડેમો"`, await page.locator('#hdr .pvchip').count() === 1 && /કાલ્પનિક શાળા — ડેમો/.test(await page.locator('footer').innerText()));
    /* receipt & certificates use the brand */
    await L.as(page, 'parent', 'parent/fees'); const no = await page.evaluate(() => S.payments.find(p => p.studentId === 'S507').receiptNo); await page.evaluate(n => showReceipt(n), no);
    L.ok(`${w} real receipt header + seal use the brand; watermark still present`, await page.evaluate(() => $('#dlg .doc .dh b').textContent.includes('સરસ્વતી') && $('#dlg .doc .seal textPath').textContent.includes('સરસ્વતી') && !!$('#dlg .doc .wm')));
    await page.evaluate(() => closeDlg());
    /* AC2 XSS */
    await L.as(page, 'visitor', 'brand'); await page.fill('#br-n', '<img src=x onerror=alert(1)>'); await page.click('#br-go'); await page.waitForTimeout(300);
    L.ok(`${w} AC2 markup renders as text, no dialog, no img`, dialogs === 0 && await page.evaluate(() => document.querySelectorAll('img[src="x"]').length === 0 && $('.brand b').textContent === '<img src=x onerror=alert(1)>'));
    /* AC3 41 chars */
    await page.fill('#br-n', 'અ'.repeat(41)); await page.waitForTimeout(100);
    L.ok(`${w} AC3 41 chars → apply disabled, counter "૪૧/૪૦"`, await page.evaluate(() => $('#br-go').disabled && $('#br-nc').innerText.includes('૪૧/૪૦')));
    /* AC5 40-char name: no overflow, ellipsis */
    await page.fill('#br-n', 'અઆ'.repeat(20)); await page.click('#br-go'); await page.waitForTimeout(200);
    /* AC4 reload keeps it */
    await page.reload(); await page.waitForTimeout(300);
    const e = await page.evaluate(() => { const b = $('.brand b'); return { len: Array.from(b.textContent).length, ell: getComputedStyle(b).textOverflow, clip: b.scrollWidth > b.clientWidth, ov: document.documentElement.scrollWidth - innerWidth }; });
    L.ok(`${w} AC4 reload keeps the brand`, e.len === 40, JSON.stringify(e));
    L.ok(`${w} AC5 40-char name: header has no overflow (ellipsis)`, e.ov <= 0 && e.ell === 'ellipsis', JSON.stringify(e));
    await L.shot(page, `b13-brand-long-${w}`);
    L.ok(`${w} data reset keeps the brand`, await page.evaluate(() => { S = seed(); save(); render(); return localStorage.getItem('anandvan.brand') !== null; }));
    await L.as(page, 'visitor', 'brand'); await page.click('[data-act=brandReset]'); await page.waitForTimeout(200);
    L.ok(`${w} AC4 "મૂળ નામ પાછું" restores the name and deletes the key`, await page.evaluate(() => $('.brand b').textContent === 'આનંદવન પ્રાથમિક શાળા' && localStorage.getItem('anandvan.brand') === null && !getComputedStyle(document.documentElement).getPropertyValue('--brand').trim()));
    L.ok(`${w} six 44 px swatches`, await page.evaluate(() => [...document.querySelectorAll('.swc .dot')].filter(d => d.getBoundingClientRect().width >= 44).length === 6));
    L.ok(`${w} no console errors`, !log.errors.length, log.errors.join(' | '));
    await ctx.close();
  }
  await browser.close(); process.exit(L.done('brand.results.json') ? 1 : 0);
})();
