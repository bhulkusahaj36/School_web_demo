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
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
            csp: !!window.__ciCsp,
          }));
          const label = width + 'px ' + lang + ' ' + role;
          assert.equal(state.lang, lang, label);
          assert.ok(state.text.length >= 40 && !/આ પાનું બતાવવામાં તકલીફ આવી|આ પાનું મળ્યું નથી/.test(state.text), label + ': missing/error content');
          assert.equal(state.overflow, false, label + ': overflow');
          assert.equal(state.csp, false, label + ': CSP violation');
          console.log('PASS ' + label); checked++;
        }
      }
      assert.deepEqual(requests, [], width + 'px: unexpected external requests');
      assert.deepEqual(errors, [], width + 'px: browser logged errors/warnings');
      await context.close();
    }
  } finally { await browser.close(); }
  console.log(checked + ' role-home checks passed');
}
run().catch(err => { console.error(err); process.exitCode = 1; });
