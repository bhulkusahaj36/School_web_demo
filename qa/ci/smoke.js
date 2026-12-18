// Independent offline smoke gate, not a full privacy/accessibility/E2E audit.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../../index.html')).href;
const roles = ['visitor', 'parent', 'student', 'teacher', 'principal', 'trustee', 'clerk'];

async function run() {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  let checked = 0;
  const failures = [];
  const record = (label, ok, details = '') => {
    if (!ok) { failures.push(label + (details ? ': ' + details : '')); console.error('FAIL ' + failures[failures.length - 1]); }
  };
  try {
    for (const width of [360, 768, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: 'Asia/Kolkata', reducedMotion: 'reduce' });
      // The demo must operate offline in data-saver mode.
      const requests = [];
      await context.route(/^https?:\/\//, async route => { requests.push(route.request().url()); await route.abort(); });
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date('2026-12-14T10:00:00+05:30'));
      await page.addInitScript(() => {
        const key = 'anandvan.session';
        const session = JSON.parse(localStorage.getItem(key) || '{}');
        localStorage.setItem(key, JSON.stringify({ ...session, role: 'visitor', dataSaver: 'on' }));
        sessionStorage.setItem('av.tab', '1');
        document.addEventListener('securitypolicyviolation', () => { window.__ciCsp = true; });
      });
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));
      page.on('console', msg => { if (msg.type() === 'error' || msg.type() === 'warning') errors.push(msg.text()); });
      await page.goto(url);
      await page.locator('#main').waitFor();
      assert.equal(await page.locator('html').getAttribute('data-saver'), 'on');
      await page.locator('#hdr [data-act=rolePicker]').first().click();
      await page.locator('#dlg[open]').waitFor();
      await page.keyboard.press('Escape');
      await page.locator('#dlg[open]').waitFor({ state: 'hidden' });
      for (const lang of ['gu', 'en']) {
        for (const role of roles) {
          // State-level switching tests rendering, not authorization.
          const route = role === 'visitor' ? '' : role;
          await page.evaluate(({ role, route, lang }) => {
            SES.role = role; SES.lang = lang; saveSession();
            document.documentElement.lang = lang;
            if (typeof LOCK !== 'undefined') { LOCK.locked = false; LOCK.pinOk = true; }
            go(route); I18N.sync();
          }, { role, route, lang });
          await page.waitForFunction(({ role, route }) => document.body.dataset.role === role && location.hash === '#/' + route, { role, route });
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const state = await page.evaluate(() => ({
            lang: document.documentElement.lang,
            text: document.querySelector('#main').innerText.trim(),
            viewport: innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            offenders: [...document.querySelectorAll('#main *')].map(el => ({
              tag: el.tagName, class: typeof el.className === 'string' ? el.className : '',
              right: Math.round(el.getBoundingClientRect().right), clientWidth: el.clientWidth, scrollWidth: el.scrollWidth,
              contained: !!el.closest('.tw,.kanban,.tt-wrap,.scroll-x,dialog'),
            })).filter(x => x.right > innerWidth + 1 && !x.contained).slice(0, 10),
            gate: !!document.querySelector('#main .gate'),
            csp: !!window.__ciCsp,
          }));
          const label = width + 'px ' + lang + ' ' + role;
          const before = failures.length;
          record(label + ' document language', state.lang === lang);
          record(label + ' missing/error/gated content', !state.gate && state.text.length >= 40 && !/આ પાનું બતાવવામાં તકલીફ આવી|આ પાનું મળ્યું નથી/.test(state.text));
          record(label + ' horizontal overflow', state.scrollWidth <= state.viewport + 1,
            state.scrollWidth + ' > ' + state.viewport + ' ' + JSON.stringify(state.offenders));
          record(label + ' CSP violation', !state.csp);
          if (failures.length === before) console.log('PASS ' + label);
          checked++;
        }
      }
      record(width + 'px unexpected external requests', requests.length === 0, String(requests.length));
      record(width + 'px browser errors/warnings', errors.length === 0, String(errors.length));
      await context.close();
    }
  } finally { await browser.close(); }
  console.log(checked + ' role-home views checked; ' + failures.length + ' failed assertions');
  if (failures.length) process.exitCode = 1;
}
run().catch(err => { console.error(err); process.exitCode = 1; });
