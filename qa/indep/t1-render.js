// Area 1: every role x every tab x 3 viewports. Errors, warnings, overflow, render fallbacks, footer.
const L = require('./lib');
// v1.1 test maintenance: NAV list updated for v1.1 (privacy, consent, mydata, audit, clerk privacy, approvals first, forecast tabs)
const NAV_PATHS = {
  visitor: ['', 'notices', 'enquiry', 'teachers', 'track', 'about', 'events', 'gallery', 'careers', 'contact', 'privacy'],
  student: ['student', 'student/homework', 'student/games', 'student/results', 'student/notices'],
  parent: ['parent', 'parent/attendance', 'parent/fees', 'parent/leave', 'parent/homework', 'parent/notices', 'parent/results', 'parent/van', 'parent/consent', 'parent/mydata'],
  teacher: ['teacher', 'teacher/leaves', 'teacher/homework', 'teacher/marks', 'teacher/register', 'teacher/notices'],
  principal: ['principal', 'principal/approvals', 'principal/admissions', 'principal/notices', 'principal/staff', 'principal/grades', 'principal/forecast', 'principal/audit', 'principal/sms'],
  trustee: ['trustee', 'trustee/forecast', 'trustee/defaulters', 'trustee/hiring', 'trustee/rte', 'trustee/enrolment', 'trustee/notices'],
  clerk: ['clerk', 'clerk/fees', 'clerk/receipts', 'clerk/register', 'clerk/certs', 'clerk/hiring', 'clerk/udise', 'clerk/rte', 'clerk/concessions', 'clerk/privacy'],
};
(async () => {
  const browser = await L.chromium.launch();
  const overflowHits = [], fallbacks = [], noFooter = [], errs = [], warns = [], titleSame = [];
  let views = 0;
  // check the app's NAV matches our independent list
  {
    const { ctx, page } = await L.fresh(browser, 'm');
    const nav = await page.evaluate(() => Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v.map(x => x[0])])));
    L.check('render', 'NAV list matches QA list (no untested tab)', JSON.stringify(nav) === JSON.stringify(NAV_PATHS), JSON.stringify(nav));
    await ctx.close();
  }
  for (const vp of ['m', 't', 'd']) {
    for (const [role, paths] of Object.entries(NAV_PATHS)) {
      for (const scale of (vp === 'm' ? ['m', 'l'] : ['m'])) {
        const { ctx, page, log } = await L.fresh(browser, vp);
        await L.asRole(page, role);
        if (scale === 'l') { const hs = page.locator('#hdr [data-act="scale"][data-v="l"]'); if (await hs.isVisible()) await hs.click(); else { /* v1.0.1: phone header moves A−/A/A+ into the "⋯" sheet (round 4 #4) */ await page.locator('#hdr [data-act="hdrMore"]').click(); await page.locator('#dlg [data-act="scale"][data-v="l"]').click(); await page.keyboard.press('Escape'); } await page.waitForTimeout(150); }
        for (const p of paths) {
          await L.goto(page, p);
          await page.waitForTimeout(120);
          views++;
          const tag = `${vp}/${scale}/${role}:#/${p}`;
          const o = await L.overflow(page);
          if (o.sw > o.w || o.bw > o.w) overflowHits.push(`${tag} scrollWidth=${o.sw} vs ${o.w} ${JSON.stringify(await L.wideEls(page))}`);
          const t = await L.mainText(page);
          if (/ક્ષમા કરશો|આ પાનું મળ્યું નથી|આ પાનું .* માટે છે/.test(t)) fallbacks.push(tag + ' :: ' + t.slice(0, 80).replace(/\n/g, ' '));
          if (!/કાલ્પનિક ડેમો વેબસાઇટ/.test(t)) noFooter.push(tag);
          if (scale === 'm') {
            const name = `r1-${vp}-${role}-${(p || 'home').replace(/\//g, '_')}`;
            await L.shot(page, name, { fullPage: vp !== 'm' ? false : false });
          }
        }
        log.errors.forEach(e => errs.push(`${vp}/${scale}/${role}: ${e}`));
        log.warnings.forEach(e => warns.push(`${vp}/${scale}/${role}: ${e}`));
        await ctx.close();
      }
    }
  }
  // full-page captures of key pages at 360 for visual review
  {
    const { ctx, page } = await L.fresh(browser, 'm');
    for (const [r, p] of [['visitor', ''], ['parent', 'parent'], ['principal', 'principal'], ['trustee', 'trustee'], ['teacher', 'teacher'], ['student', 'student'], ['clerk', 'clerk']]) { await L.nav(page, r, p); await page.waitForTimeout(900); await L.shot(page, `r1-full-m-${r}`, { fullPage: true }); }
    await ctx.close();
  }
  {
    const { ctx, page } = await L.fresh(browser, 'd');
    for (const [r, p] of [['visitor', ''], ['principal', 'principal'], ['trustee', 'trustee'], ['clerk', 'clerk']]) { await L.nav(page, r, p); await page.waitForTimeout(900); await L.shot(page, `r1-full-d-${r}`, { fullPage: true }); }
    await ctx.close();
  }
  L.check('render', `views visited (${views})`, views > 0, '');
  L.check('render', 'zero pageerror / console.error on every view', errs.length === 0, errs.slice(0, 10).join(' | '));
  L.check('render', 'zero console warnings (DoD #3)', warns.length === 0, warns.slice(0, 10).join(' | '));
  L.check('render', 'no horizontal scroll at 360/768/1440 (+A+ at 360)', overflowHits.length === 0, overflowHits.slice(0, 12).join(' || '));
  L.check('render', 'no render fallback / 404 / gate on own-role tabs', fallbacks.length === 0, fallbacks.join(' | '));
  L.check('render', 'footer disclaimer on every view', noFooter.length === 0, noFooter.slice(0, 10).join(', '));
  L.writeResults('t1-results.json');
  await browser.close();
})().catch(e => { console.error('SCRIPT ERROR', e); process.exit(1); });
