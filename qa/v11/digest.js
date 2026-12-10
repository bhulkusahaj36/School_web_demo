// V11-11 daily digest AC 1–6 (360) with page.clock
const L = require('./lib');
const at = (d, hm) => new Date(`${d}T${hm}:00`);
(async () => {
  const browser = await L.chromium.launch();
  const day = '2026-12-09'; /* Wednesday */
  const { ctx, page, log } = await L.open(browser, { clock: true });
  await page.clock.setFixedTime(at(day, '10:00')); await page.reload(); await page.waitForTimeout(300);
  L.ok('seed default: parent P507 in digest mode at 18:00', await page.evaluate(() => notifPref(ME.parent).mode === 'digest' && notifPref(ME.parent).digestAt === '18:00'));
  /* AC1: homework before digestAt → bell unchanged */
  await L.as(page, 'parent', 'parent'); const b0 = await page.evaluate(() => bellUnread('parent'));
  await page.evaluate(() => { notify('parent', 'homework', 'HW-T', 'નવું ગૃહકાર્ય: ગણિત', '#/parent/homework'); save(); });
  const b1 = await page.evaluate(() => bellUnread('parent'));
  L.ok('AC1 teacher posts homework → parent bell count unchanged before 18:00', b1 === b0, b0 + '→' + b1);
  await page.clock.setFixedTime(at(day, '18:30')); await L.as(page, 'parent', 'parent');
  const b2 = await page.evaluate(() => bellUnread('parent'));
  await page.click('[data-act=bell]'); const dg = await page.locator('#dlg [data-act=openDigest]').count();
  L.ok('AC1 after 18:00 → exactly one "આજનો સારાંશ તૈયાર" entry', b2 === b0 + 1 && dg === 1, `bell ${b2}, entries ${dg}`);
  await page.click('#dlg [data-act=openDigest]'); await page.waitForTimeout(200);
  L.ok('opening the digest clears the entry', await page.evaluate(() => bellUnread('parent')) === b0);
  /* AC2 absence instant in both modes */
  for (const mode of ['digest', 'instant']) {
    const r = await page.evaluate(m => { S.prefs.notify[ME.parent].mode = m; const n0 = bellUnread('parent'), s0 = S.sms.length; notify('parent', 'absence', 'X', 'ગેરહાજર', '#/parent'); sendSms('90000 00507', 'ગેરહાજર', 'absence'); return [bellUnread('parent') - n0, S.sms.length - s0]; }, mode);
    L.ok(`AC2 absence → instant bell + demo SMS (${mode})`, r[0] === 1 && r[1] === 1, JSON.stringify(r));
  }
  await page.evaluate(() => { S.prefs.notify[ME.parent].mode = 'digest'; save(); }); await L.as(page, 'parent', 'parent');
  /* AC3 text and WhatsApp link */
  const wa = await page.getAttribute('#digest a[href^="https://wa.me"]', 'href'); const txt = decodeURIComponent(wa.split('text=')[1] || '');
  L.ok('AC3 WhatsApp href ^https://wa.me/?text= with no number', /^https:\/\/wa\.me\/\?text=/.test(wa), wa.slice(0, 40));
  L.ok('AC3 digest text ≤ 600 chars', txt.length > 20 && txt.length <= 600, txt.length);
  /* AC4 viewing twice the same day → S.digests unchanged */
  await page.click('#digest [data-via=copy]'); const n1 = await page.evaluate(() => S.digests.length);
  await L.as(page, 'parent', 'parent/fees'); await L.as(page, 'parent', 'parent'); await page.click('#digest [data-via=copy]');
  L.ok('AC4 viewing/sharing twice the same day → S.digests length unchanged', await page.evaluate(() => S.digests.length) === n1 && n1 >= 1, n1);
  /* AC6 structure */
  L.ok('AC6 card is a <section> with <h2>; lines are <li>', await page.evaluate(() => { const c = $('#digest'); return c.tagName === 'SECTION' && !!c.querySelector('h2') && c.querySelectorAll('li').length >= 1; }));
  const order = await page.evaluate(() => [...document.querySelectorAll('#digest li')].map(l => l.dataset.k));
  const want = ['att', 'hw', 'notice', 'fee', 'leave', 'reply']; L.ok('lines in the fixed order', order.every((k, i) => i === 0 || want.indexOf(order[i - 1]) <= want.indexOf(k)), order.join(','));
  await L.shot(page, 'b11-digest-360');
  /* empty state */
  L.ok('empty digest → "આજે કોઈ નવી વાત નથી."', await page.evaluate(() => digestText('S507', [], today()).includes('આજે કોઈ નવી વાત નથી.')));
  /* AC5 teacher class message contains no roster first names */
  await L.as(page, 'teacher', 'teacher');
  const leak = await page.evaluate(() => { const t = $('#classmsg pre').textContent; return allRoster('5A').map(s => s.name).filter(n => new RegExp('(^|[^\\u0A80-\\u0AFF])' + n + '([^\\u0A80-\\u0AFF]|$)').test(t)); });
  L.ok('AC5 teacher class message contains none of the roster first names', leak.length === 0, leak.join(','));
  L.ok('class message shows an SMS segment count', /SMS ભાગ/.test(await page.locator('#classmsg').innerText()));
  /* settings sheet */
  await page.evaluate(() => { SES.role = 'parent'; saveSession(); render(); }); await page.evaluate(() => ACT.notifPrefs());
  L.ok('"સૂચના પસંદગી" offers instant/digest and 17–20:00', await page.locator('#dlg input[name=mode]').count() === 2 && await page.locator('#np-t option').count() === 4);
  L.ok('no console errors', !log.errors.length, log.errors.join(' | '));
  await ctx.close(); await browser.close(); process.exit(L.done('digest.results.json') ? 1 : 0);
})();
