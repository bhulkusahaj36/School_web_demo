// Area 8: performance — size, time to interactive, long tasks under 4x CPU throttle (360x800).
const L = require('./lib');
const fs = require('fs');
const zlib = require('zlib');
const { check } = L;
const A = 'perf';
(async () => {
  const html = fs.readFileSync(require('path').resolve(__dirname,'..','..','index.html'));
  const gz = zlib.gzipSync(html).length;
  check(A, `index.html size ${(html.length / 1024).toFixed(0)} KB raw, ${(gz / 1024).toFixed(0)} KB gzip (budget 650 KB raw / 180 KB gz, v1.1)`, Buffer.byteLength(html) < 650 * 1024 && gz < 180 * 1024);
  const browser = await L.chromium.launch();
  const runs = [];
  for (let i = 0; i < 3; i++) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.addInitScript(() => { window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push({ start: Math.round(e.startTime), dur: Math.round(e.duration) }))).observe({ type: 'longtask', buffered: true }); } catch (e) { } });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    const t0 = Date.now();
    await page.goto(L.URL, { waitUntil: 'domcontentloaded' });
    // time until UI is rendered and responds: click the role chip and get the dialog
    await page.waitForSelector('#main .hero, #main h1');
    const tRendered = Date.now() - t0;
    const tClick0 = Date.now(); await page.locator('#hdr [data-act="rolePicker"]').first().click(); await page.waitForSelector('#dlg[open]'); const tResp = Date.now() - tClick0;
    const tti = Date.now() - t0;
    const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const fcp = performance.getEntriesByName('first-contentful-paint')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), fcp: fcp ? Math.round(fcp.startTime) : null }; });
    await page.keyboard.press('Escape');
    // route switches under throttle
    const routeTimes = {};
    for (const [role, p] of [['principal', 'principal'], ['trustee', 'trustee'], ['teacher', 'teacher/marks'], ['clerk', 'clerk/register'], ['visitor', 'teachers'], ['parent', 'parent/attendance']]) {
      await page.evaluate(r => { SES.role = r; }, role);
      const t = await page.evaluate(async pth => { const s = performance.now(); location.hash = '#/' + pth; await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); return Math.round(performance.now() - s); }, p);
      routeTimes[p] = t;
    }
    await page.waitForTimeout(500);
    const lt = await page.evaluate(() => window.__lt);
    runs.push({ tRendered, tResp, tti, ...nav, longTasks: lt.length, longest: Math.max(0, ...lt.map(x => x.dur)), totalBlocking: lt.reduce((a, x) => a + Math.max(0, x.dur - 50), 0), routeTimes });
    if (i === 0) await page.screenshot({ path: L.SHOTS + '/perf-m-throttled-home.png' });
    await ctx.close();
  }
  const med = k => runs.map(r => r[k]).sort((a, b) => a - b)[1];
  fs.writeFileSync(__dirname + '/perf-log.json', JSON.stringify(runs, null, 1));
  console.log(JSON.stringify(runs, null, 1));
  check(A, `Time to interactive (navigation -> first UI response) median ${med('tti')} ms < 3000 ms (4x CPU, slow 4G fonts)`, med('tti') < 3000, `FCP ${med('fcp')} ms, DCL ${med('dcl')} ms, load ${med('load')} ms, role-picker response ${med('tResp')} ms`);
  check(A, `Longest task median ${med('longest')} ms < 250 ms`, med('longest') < 250, `long tasks per run: ${runs.map(r => r.longTasks).join('/')}, TBT ${runs.map(r => r.totalBlocking).join('/')} ms`);
  const worstRoute = Object.entries(runs[1].routeTimes).sort((a, b) => b[1] - a[1])[0];
  check(A, `Route render under throttle < 200 ms (worst ${worstRoute[0]} ${worstRoute[1]} ms)`, worstRoute[1] < 200, JSON.stringify(runs[1].routeTimes));
  L.writeResults('t7-results.json');
  await browser.close();
})().catch(e => { console.error('SCRIPT ERROR', e); L.writeResults('t7-results.json'); process.exit(1); });
