// V11-09 data-saver AC 1–6
const L = require('./lib');
const FONT = /fonts\.(googleapis|gstatic)\.com/;
const setMode = m => ({ fn: mm => { try { const k = 'anandvan.session'; const o = JSON.parse(localStorage.getItem(k) || '{}'); o.dataSaver = mm; if (!o.role) o.role = 'visitor'; localStorage.setItem(k, JSON.stringify(o)); } catch (e) { } }, arg: m });
(async () => {
  const browser = await L.chromium.launch();
  const tokens = async page => page.evaluate(() => { const r = getComputedStyle(document.documentElement), b = getComputedStyle(document.body); return ['--paper', '--ink', '--accent', '--rule'].map(k => r.getPropertyValue(k).trim()).concat([b.backgroundColor, b.backgroundImage.slice(0, 60), b.color]).join('|'); });
  /* off (baseline) */
  const off = await L.open(browser, { init: setMode('off') });
  const tOff = await tokens(off.page); const fontReqOff = off.log.requests.filter(u => FONT.test(u)).length;
  L.ok('saver off → html[data-saver=off] and the font stylesheet is requested', (await off.page.getAttribute('html', 'data-saver')) === 'off' && fontReqOff >= 1, fontReqOff + ' font requests');
  await off.ctx.close();
  /* AC1 on */
  const on = await L.open(browser, { init: setMode('on') });
  const roles = await on.page.evaluate(() => Object.keys(NAV));
  for (const role of roles) for (const p of await on.page.evaluate(r => NAV[r].map(x => x[0]), role)) await L.as(on.page, role, p);
  const fr = on.log.requests.filter(u => FONT.test(u));
  L.ok('09 AC1 on → zero requests to fonts.googleapis.com / fonts.gstatic.com (all routes)', fr.length === 0, fr.slice(0, 3).join(' '));
  await L.as(on.page, 'visitor', '');
  const tOn = await tokens(on.page);
  L.ok('09 AC2 --paper, --ink, --accent and body background identical on vs off', tOn === tOff, tOn + ' vs ' + tOff);
  /* AC3 durations */
  const slow = [];
  for (const [r, p] of [['visitor', ''], ['visitor', 'gallery'], ['parent', 'parent'], ['principal', 'principal'], ['teacher', 'teacher']]) {
    await L.as(on.page, r, p);
    slow.push(...await on.page.evaluate(() => { const out = []; for (const el of document.querySelectorAll('body *')) { if (el.closest('#toasts')) continue; for (const ps of [null, '::before', '::after']) { const cs = getComputedStyle(el, ps); const mx = s => Math.max(...s.split(',').map(x => parseFloat(x) * (/ms/.test(x) ? 0.001 : 1) || 0)); if (mx(cs.transitionDuration) > 0.01 || mx(cs.animationDuration) > 0.01) out.push(el.tagName + '.' + (el.className.baseVal != null ? el.className.baseVal : el.className) + (ps || '') + ' ' + cs.transitionDuration + '/' + cs.animationDuration); } } return out.slice(0, 5); }).then(x => x.map(y => r + ':' + p + ' ' + y)));
  }
  L.ok('09 AC3 on → every transition/animation duration ≤ 0.01 s (except #toasts)', !slow.length, slow.slice(0, 4).join(' | '));
  await L.as(on.page, 'visitor', 'gallery');
  L.ok('09 on → gallery shows caption tiles (illustrations hidden)', await on.page.evaluate(() => [...document.querySelectorAll('#main .tile svg')].every(s => getComputedStyle(s).display === 'none')));
  await L.shot(on.page, 'v09-gallery-saver-360');
  const foot = await on.page.locator('footer .saverbar').innerText();
  L.ok('09 footer control "ડેટા બચત: આપોઆપ / ચાલુ / બંધ" + "આ પાનું ≈ NN KB"', /ડેટા બચત/.test(foot) && /આપોઆપ/.test(foot) && /ચાલુ/.test(foot) && /બંધ/.test(foot) && /≈ [૦-૯]+ KB/.test(foot), foot);
  L.ok('09 bytesSavedEst accumulates when on', await on.page.evaluate(() => SES.bytesSavedEst > 0));
  L.ok('09 no console/page errors (on)', !on.log.errors.length, on.log.errors.join(' | '));
  await on.ctx.close();
  /* change reloads once + toast */
  const sw = await L.open(browser); let loads = 0; sw.page.on('load', () => loads++);
  await L.as(sw.page, 'visitor', 'about');
  await Promise.all([sw.page.waitForEvent('load'), sw.page.click('footer [data-act=saverSet][data-v=on]')]); await sw.page.waitForTimeout(700);
  L.ok('09 switching mode reloads once and shows a toast', loads === 1 && (await sw.page.getAttribute('html', 'data-saver')) === 'on' && /ડેટા બચત/.test(await sw.page.locator('#toasts').innerText()), 'loads=' + loads);
  await sw.ctx.close();
  /* AC4 saveData stub */
  const stub = () => { Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g' }, configurable: true }); };
  const a = await L.open(browser, { init: [stub, setMode('auto')] });
  const autoOn = await a.page.getAttribute('html', 'data-saver'); await a.ctx.close();
  const b = await L.open(browser, { init: [stub, setMode('off')] });
  const offOv = await b.page.getAttribute('html', 'data-saver'); await b.ctx.close();
  L.ok('09 AC4 navigator.connection.saveData + auto → data-saver="on"; "off" overrides', autoOn === 'on' && offOv === 'off', autoOn + '/' + offOv);
  /* AC5 360 A+ system fonts, no horizontal scroll */
  const c = await L.open(browser, { init: setMode('on') }); const over = [];
  await c.page.evaluate(() => { SES.textScale = 'l'; saveSession(); });
  for (const role of roles) for (const p of await c.page.evaluate(r => NAV[r].map(x => x[0]), role)) { await L.as(c.page, role, p); const w = await c.page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) over.push(role + ':' + p + ' +' + w); }
  L.ok('09 AC5 360 px, A+ text, system fonts → no horizontal scroll on any route', !over.length, over.join(' '));
  await L.as(c.page, 'parent', 'parent'); await L.shot(c.page, 'v09-parent-saver-Aplus-360'); await c.ctx.close();
  /* AC6 localStorage throws */
  const thrower = () => { const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); }, clear() { throw new Error('blocked'); }, key() { return null; }, length: 0 }; Object.defineProperty(window, 'localStorage', { get: () => bad, configurable: true }); };
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } }); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.addInitScript(thrower); await page.goto(L.URL); await page.waitForTimeout(400);
  const r = await page.evaluate(() => ({ mode: document.documentElement.getAttribute('data-saver-mode'), main: document.querySelector('#main').innerText.length }));
  L.ok('09 AC6 localStorage throwing → page renders in auto, 0 console errors', r.mode === 'auto' && r.main > 200 && !errs.length, JSON.stringify(r) + ' ' + errs.join(' | '));
  await ctx.close();
  await browser.close(); process.exit(L.done('saver.results.json') ? 1 : 0);
})();
