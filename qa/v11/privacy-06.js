// V11-06 consent + health note
module.exports = async (browser, L) => {
  const geo = () => { window.__geo = 0; const g = { getCurrentPosition() { window.__geo++; }, watchPosition() { window.__geo++; return 1; }, clearWatch() { } }; try { Object.defineProperty(navigator, 'geolocation', { get: () => g, configurable: true }); } catch (e) { } };
  const { ctx, page, log } = await L.open(browser, { init: geo });
  /* AC1 */
  await page.evaluate(() => { SES.consentPrompted = {}; saveSession(); });
  await L.as(page, 'parent', 'parent');
  const p1 = await page.locator('#main .cprompt').count();
  await L.shot(page, 'v06-interstitial-360');
  await page.click('#main [data-act=cLater]');
  const after = { prompt: await page.locator('#main .cprompt').count(), chip: await page.locator('#main a.creminder[href="#/parent/consent"]').count() };
  await L.as(page, 'parent', 'parent/attendance'); await L.as(page, 'parent', 'parent');
  L.ok('06 AC1 interstitial appears once; "પછી" closes it; reminder chip on home', p1 === 1 && after.prompt === 0 && after.chip === 1 && await page.locator('#main .cprompt').count() === 0, JSON.stringify(after));
  /* AC2 */
  await page.evaluate(() => { S.consents.S507 = blankConsent(); save(); });
  await L.as(page, 'parent', 'parent/consent');
  const sw = await page.evaluate(() => [...document.querySelectorAll('#main [role=switch]')].map(b => b.getAttribute('aria-checked')));
  L.ok('06 AC2 all 6 switches aria-checked="false" on a new child', sw.length === 6 && sw.every(x => x === 'false'), sw.join(','));
  L.ok('06 reminder chip gone after visiting consent', await (async () => { await L.as(page, 'parent', 'parent'); return await page.locator('#main .creminder').count() === 0; })());
  /* first grant needs demo verification */
  await L.as(page, 'parent', 'parent/consent');
  await page.click('#main [data-act=cToggle][data-k=vanLocation]');
  L.ok('06 first grant shows demo verification (GR + last 4 + OTP)', await page.locator('#dlg #cv-otp').count() === 1);
  await L.shot(page, 'v06-verify-360');
  await page.fill('#cv-gr', '૪૫૧૨'); await page.fill('#cv-l4', await page.evaluate(() => toAscii(stu('S507').parentPhone).replace(/\D/g, '').slice(-4))); await page.fill('#cv-otp', '0000');
  await page.click('#dlg [data-act=cConfirm]'); const blocked = await page.evaluate(() => !consentOn('S507', 'vanLocation'));
  await page.fill('#cv-otp', '૧૨૩૪'); await page.click('#dlg [data-act=cConfirm]'); await page.waitForTimeout(100);
  L.ok('06 wrong OTP blocks; "૧૨૩૪" grants', blocked && await page.evaluate(() => consentOn('S507', 'vanLocation')));
  /* AC3 van */
  await L.as(page, 'parent', 'parent/van');
  const on = { map: await page.locator('#main #vanmap').count(), calm: await page.locator('#main .note.calm').count() };
  await L.as(page, 'parent', 'parent/consent'); await page.click('#main [data-act=cToggle][data-k=vanLocation]'); await page.click('#dlg [data-act=cConfirm]'); await page.waitForTimeout(100);
  await L.as(page, 'parent', 'parent/van');
  const off = { map: await page.locator('#main #vanmap').count(), hid: await page.locator('#main [data-van-hidden]').count() };
  L.ok('06 AC3 vanLocation ON → tracker (+ .note.calm banner); OFF → hidden state', on.map === 1 && on.calm === 1 && off.map === 0 && off.hid === 1, JSON.stringify({ on, off }));
  L.ok('06 AC3 no navigator.geolocation calls', (await page.evaluate(() => window.__geo)) === 0);
  /* AC4 health */
  await L.as(page, 'parent', 'parent/consent');
  await page.click('#main [data-act=cToggle][data-k=health]'); await page.click('#dlg [data-act=cConfirm]'); await page.waitForTimeout(100);
  await page.fill('#hl-a', 'મગફળી, દૂધ'); await page.click('form[data-form=health] [type=submit]'); await page.waitForTimeout(100);
  await L.shot(page, 'v06-consent-360', true);
  await L.as(page, 'teacher', 'teacher');
  const chip = await page.evaluate(() => { const c = document.querySelector('#main .roll li[data-sid=S507] .hchip'); return c ? c.innerText : ''; });
  L.ok('06 AC4 teacher roll: Hetvi row shows allergy chip with "નવું"', /મગફળી, દૂધ/.test(chip) && /નવું/.test(chip), chip);
  await page.click('#main .roll li[data-sid=S507] [data-act=healthSeen]'); await page.waitForTimeout(100);
  const chip2 = await page.evaluate(() => document.querySelector('#main .roll li[data-sid=S507] .hchip').innerText); const a0 = await page.evaluate(() => S.audit[0]);
  L.ok('06 AC4 "જોયું" removes "નવું" and writes audit(view, health)', !/નવું/.test(chip2) && a0.action === 'view' && a0.entity === 'health' && a0.recordId === 'S507', JSON.stringify(a0));
  await L.shot(page, 'v06-teacher-chip-360');
  await L.as(page, 'teacher', 'teacher/register');
  L.ok('06 OFF children show "માહિતી આપેલ નથી" on the teacher register', /માહિતી આપેલ નથી/.test(await L.main(page)));
  /* AC5 withdraw all */
  await L.as(page, 'parent', 'parent/consent');
  const before = await page.evaluate(() => ({ on: CONSENT_KEYS.filter(k => consentOn('S507', k)).length, h: S.consents.S507.history.length, a: S.audit.filter(x => x.action === 'consent_change').length }));
  await page.click('#main [data-act=cWithdrawAll]'); await page.click('#dlg [data-act=cWithdrawGo]'); await page.waitForTimeout(100);
  const aft = await page.evaluate(() => ({ on: CONSENT_KEYS.filter(k => consentOn('S507', k)).length, h: S.consents.S507.history.length, a: S.audit.filter(x => x.action === 'consent_change').length }));
  L.ok('06 AC5 withdraw-all in 2 taps; one history row per item + audit(consent_change)', before.on >= 1 && aft.on === 0 && aft.h - before.h === before.on && aft.a > before.a, JSON.stringify({ before, aft }));
  await L.as(page, 'teacher', 'teacher');
  L.ok('06 health OFF → teacher roll shows no health data', await page.locator('#main .roll li[data-sid=S507] .hchip').count() === 0);
  await L.as(page, 'student', 'student');
  L.ok('06 student portal shows the read-only child line', /તારાં મમ્મી-પપ્પાએ પસંદગી કરી છે/.test(await L.main(page)));
  L.ok('06 no console/page errors', !log.errors.length, log.errors.join(' | '));
  await ctx.close();
  const d = await L.open(browser, { viewport: { width: 1440, height: 900 } });
  await d.page.evaluate(() => { SES.consentPrompted = {}; saveSession(); }); await L.as(d.page, 'parent', 'parent'); await L.shot(d.page, 'v06-interstitial-1440');
  await L.as(d.page, 'parent', 'parent/consent'); await L.shot(d.page, 'v06-consent-1440'); await d.ctx.close();
};
