// V11-08 staff lock + resume prompt
module.exports = async (browser, L) => {
  const { ctx, page, log } = await L.open(browser, { clock: true });
  await L.as(page, 'clerk', 'clerk/fees');
  await page.evaluate(() => { S.privacySettings.lockMinutes = 1; save(); LOCK.last = Date.now(); });
  const hash0 = await page.evaluate(() => location.hash);
  await page.clock.fastForward('01:02'); await page.waitForTimeout(100);
  const warn = await page.evaluate(() => ({ open: document.querySelector('#dlg').open, live: !!document.querySelector('#dlg [aria-live]'), n: (document.querySelector('#lkleft') || {}).textContent }));
  L.ok('08 AC1 lockMinutes=1 → warning dialog with aria-live countdown', warn.open && warn.live && /^[૦-૯]+$/.test(warn.n || ''), JSON.stringify(warn));
  await L.shot(page, 'v08-warning-360');
  await page.clock.fastForward('01:01'); await page.waitForTimeout(100);
  const lk = await page.evaluate(() => ({ ov: !!document.querySelector('.lockov'), childText: [...document.querySelectorAll('#main > :not(.lockov)')].map(e => e.innerText).join('').trim().length, portal: /હેતવી|કાઉન્ટર|બાકીદાર/.test(document.querySelector('#main').innerText) }));
  L.ok('08 AC1 after 60 s: overlay visible and #main has no portal content', lk.ov && lk.childText === 0 && !lk.portal, JSON.stringify(lk));
  L.ok('08 PIN field inputmode=numeric and demo PIN shown', (await page.getAttribute('#lk-pin', 'inputmode')) === 'numeric' && /ડેમો PIN: ૧૨૩૪/.test(await page.locator('.lockov').innerText()));
  await L.shot(page, 'v08-locked-360');
  await page.fill('#lk-pin', '9999'); await page.press('#lk-pin', 'Enter'); await page.waitForTimeout(100);
  const err = await page.locator('#lk-err').innerText();
  await page.fill('#lk-pin', '૧૨૩૪'); await page.press('#lk-pin', 'Enter'); await page.waitForTimeout(150);
  const un = await page.evaluate(() => ({ h: location.hash, ov: !!document.querySelector('.lockov'), a: S.audit.slice(0, 3).map(x => x.action) }));
  L.ok('08 AC2 wrong PIN → error; "૧૨૩૪" → unlocked on the same hash', /ખોટો/.test(err) && !un.ov && un.h === hash0, JSON.stringify({ err, un }));
  L.ok('08 lock and unlock written to audit', un.a[0] === 'unlock' && un.a.includes('unlock') && (await page.evaluate(() => S.audit.some(x => x.action === 'lock'))));
  /* manual lock button */
  await page.click('#hdr [data-act=lockNow]'); await page.waitForTimeout(100);
  L.ok('08 manual "લૉક" button in staff top bar locks', await page.locator('.lockov').count() === 1);
  await page.fill('#lk-pin', '1234'); await page.press('#lk-pin', 'Enter'); await page.waitForTimeout(100);
  /* AC4 parent never auto-locks */
  await L.as(page, 'parent', 'parent');
  await page.clock.fastForward('06:00'); await page.waitForTimeout(100);
  L.ok('08 AC4 parent idle 6 min → no lock overlay / warning', await page.locator('.lockov').count() === 0 && !(await page.evaluate(() => document.querySelector('#dlg').open)));
  await L.as(page, 'student', 'student'); await page.clock.fastForward('06:00'); await page.waitForTimeout(100);
  L.ok('08 AC4 student idle 6 min → no lock', await page.locator('.lockov').count() === 0);
  /* stale staff session: switching back into clerk re-asks PIN */
  await page.evaluate(() => rolePicker()); await page.click('#dlg [data-act=setRole][data-role=clerk]'); await page.waitForTimeout(150);
  L.ok('08 switching back into a staff role after the staff session went idle re-asks the PIN', await page.locator('.lockov #lk-pin').count() === 1);
  await page.fill('#lk-pin', '1234'); await page.press('#lk-pin', 'Enter'); await page.waitForTimeout(100);
  /* tour pauses the lock */
  await page.evaluate(() => { SES.tour.active = true; LOCK.last = Date.now(); }); await page.clock.fastForward('03:00'); await page.waitForTimeout(100);
  L.ok('08 lock paused while SES.tour.active', await page.locator('.lockov').count() === 0 && !(await page.evaluate(() => document.querySelector('#dlg').open)));
  await page.evaluate(() => { SES.tour.active = false; saveSession(); });
  L.ok('08 no console/page errors', !log.errors.length, log.errors.join(' | '));
  await ctx.close();
  /* AC3 resume prompt */
  {
    const { ctx, page, log } = await L.open(browser);
    await L.as(page, 'parent', 'parent');
    await page.evaluate(() => { SES.lastActiveAt = new Date(Date.now() - 31 * 60000).toISOString(); saveSession(); });
    await page.reload(); await page.waitForTimeout(300);
    const m = await page.evaluate(() => ({ t: document.querySelector('#main').innerText, child: /હેતવી/.test(document.querySelector('#main').innerText), yes: !!document.querySelector('#main [data-act=resumeYes]') }));
    L.ok('08 AC3 parent 31 min idle → reload shows resume interstitial, no child data in DOM', m.yes && !m.child && /ગીતાબેન પટેલ \(વાલી\)/.test(m.t), m.t.slice(0, 120));
    await L.shot(page, 'v08-resume-360');
    await page.click('#main [data-act=resumeYes]'); await page.waitForTimeout(150);
    L.ok('08 AC3 "હા" shows the portal', /હેતવી/.test(await L.main(page)));
    L.ok('08 parent role menu has visible "બહાર નીકળો"', await (async () => { await page.click('#hdr [data-act=rolePicker]'); const n = await page.locator('#dlg [data-act=logout]').count(); await page.evaluate(() => closeDlg()); return n === 1; })());
    /* staff resume needs PIN */
    await L.as(page, 'principal', 'principal'); await page.evaluate(() => { SES.lastActiveAt = new Date(Date.now() - 40 * 60000).toISOString(); saveSession(); });
    await page.reload(); await page.waitForTimeout(300);
    L.ok('08 staff resume prompt also needs the PIN', await page.locator('#main #lk-pin').count() === 1 && !/મંજૂરી બાકી/.test(await L.main(page)));
    await page.fill('#lk-pin', '1234'); await page.press('#lk-pin', 'Enter'); await page.waitForTimeout(150);
    L.ok('08 staff resume → PIN → dashboard', /આજની ઝલક/.test(await L.main(page)));
    L.ok('08 no console errors (resume)', !log.errors.length, log.errors.join(' | '));
    await ctx.close();
  }
  const d = await L.open(browser, { viewport: { width: 1440, height: 900 } }); await L.as(d.page, 'clerk', 'clerk'); await d.page.evaluate(() => ACT.lockNow()); await L.shot(d.page, 'v08-locked-1440'); await d.ctx.close();
};
