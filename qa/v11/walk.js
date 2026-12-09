// Every role × nav route renders: ≥ 40 chars, 0 console/page errors, 0 horizontal overflow, 0 CSP violations. 360 / 768 / 1440.
const L = require('./lib');
(async () => {
  const browser = await L.chromium.launch();
  for (const w of [360, 768, 1440]) {
    const { ctx, page, log } = await L.open(browser, { viewport: { width: w, height: w > 900 ? 900 : 800 } });
    const roles = await page.evaluate(() => Object.keys(NAV)); const bad = [], over = [], short = []; let n = 0;
    for (const role of roles) for (const p of await page.evaluate(r => NAV[r].map(x => x[0]), role)) {
      await L.as(page, role, p); n++;
      const r = await page.evaluate(() => ({ t: (document.querySelector('#main').innerText || '').trim().length, ov: document.documentElement.scrollWidth - innerWidth, err: /ક્ષમા કરશો|આ પાનું મળ્યું નથી|આ પાનું .* માટે છે/.test(document.querySelector('#main').innerText) }));
      if (r.t < 40) short.push(role + ':' + p); if (r.ov > 0) over.push(role + ':' + p + ' +' + r.ov); if (r.err) bad.push(role + ':' + p);
    }
    const csp = await page.evaluate(() => window.__csp || 0);
    L.ok(`walk ${w}px: ${n} routes render ≥ 40 chars`, !short.length, short.join(' '));
    L.ok(`walk ${w}px: no error / 404 / gate screens`, !bad.length, bad.join(' '));
    L.ok(`walk ${w}px: 0 horizontal overflow`, !over.length, over.join(' '));
    L.ok(`walk ${w}px: 0 console/page errors`, !log.errors.length, log.errors.slice(0, 3).join(' | '));
    L.ok(`walk ${w}px: 0 CSP violations (DOM event + console)`, csp === 0 && log.csp === 0, csp + '/' + log.csp);
    L.ok(`walk ${w}px: no theme toggle (theme|dark controls = 0)`, await page.evaluate(() => document.querySelectorAll('[data-act*=theme i],[data-act*=dark i],[aria-label*=theme i],[aria-label*=dark i]').length === 0));
    await ctx.close();
  }
  await browser.close(); process.exit(L.done('walk.results.json') ? 1 : 0);
})();
