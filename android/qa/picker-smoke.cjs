/* App pickers: every drop-down, date and time field opens the app's own picker, sets the real field, and respects limits, Back and the lock.
   Usage: node android/qa/picker-smoke.cjs <generated portal>/index.html */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('node:assert/strict');
const file = path.resolve(process.argv[2]); const cases = []; const T = (title, fn) => cases.push({ title, fn });
const ROLES = ['teacher', 'student', 'parent', 'principal', 'trustee', 'clerk'];

async function open(b, lang = 'en') {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, timezoneId: 'Asia/Kolkata', offline: true }); const p = await ctx.newPage(); p.setDefaultTimeout(8000); const t = { p, errs: [], close: async () => { assert.deepEqual(t.errs, []); await ctx.close(); } };
  p.on('pageerror', e => t.errs.push(e.message)); await p.clock.setFixedTime(new Date('2026-12-17T11:05:00+05:30')); await p.goto('file://' + file); await p.waitForFunction(() => typeof ACT === 'object' && !!S && !!document.querySelector('#main h1'));
  await p.evaluate(l => ACT.lang({ dataset: { v: l } }), lang); await p.addStyleTag({ content: '#toasts{display:none!important}' });
  t.role = async (r, h = '') => { await p.evaluate(([r, h]) => { if (SES.role !== r) ACT.setRole({ dataset: { role: r } }); if (r === 'teacher') { SES.tid = 'T05'; SES.tsec = '5A'; } if (h) { history.replaceState(null, '', '#/' + h); render(); } }, [r, h]); await p.waitForTimeout(120); };
  t.tap = s => p.locator(s).evaluate(e => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, clientX: r.x + 5, clientY: r.y + 5 }; e.dispatchEvent(new MouseEvent('mousedown', o)); e.dispatchEvent(new MouseEvent('mouseup', o)); e.dispatchEvent(new MouseEvent('click', o)); });
  t.isOpen = () => p.evaluate(() => document.querySelector('#app-pick').open); t.back = () => p.evaluate(() => AnandvanAndroidBack()); t.val = s => p.locator(s).inputValue(); t.pick = s => p.locator('#app-pick ' + s).click();
  t.probe = (id, html) => p.evaluate(([id, html]) => { document.querySelector('#pk-probe') && document.querySelector('#pk-probe').remove(); document.querySelector('#main').insertAdjacentHTML('afterbegin', `<div id="pk-probe" class="f"><label for="${id}">Probe</label>${html}</div>`); window.EV = []; ['input', 'change'].forEach(n => document.querySelector('#' + id).addEventListener(n, () => EV.push(n))); }, [id, html]);
  return t;
}

for (const lang of ['gu', 'en']) T(`Every field on every page of six roles opens an app picker without overflow (${lang})`, async (b) => {
  const t = await open(b, lang); let fields = 0;
  for (const r of ROLES) {
    await t.role(r); const routes = await t.p.evaluate(r => [...new Set(NAV[r].map(n => n[0]))], r); assert.ok(routes.length > 2, r);
    for (const h of routes) {
      await t.role(r, h); const n = await t.p.locator('#main select:visible, #main input[type=date]:visible, #main input[type=time]:visible').count();
      for (let i = 0; i < n; i++) {
        const q = await t.p.evaluate(i => { const e = [...document.querySelectorAll('#main select,#main input[type=date],#main input[type=time]')].filter(e => e.offsetParent)[i]; if (!e || e.disabled) return null; document.querySelectorAll('[data-pk-t]').forEach(x => x.removeAttribute('data-pk-t')); e.setAttribute('data-pk-t', ''); return { n: e.options ? e.options.length : 0, v: e.value }; }, i); if (!q) continue;
        await t.tap('[data-pk-t]'); assert.ok(await t.isOpen(), `${h} field ${i}`); fields++;
        const o = await t.p.evaluate(() => { const d = document.querySelector('#app-pick'); return { opts: d.querySelectorAll('.pk-opt').length, on: d.querySelectorAll('[aria-checked=true]').length, title: d.querySelector('h2').textContent, over: d.scrollWidth - d.clientWidth, page: document.documentElement.scrollWidth - innerWidth, gu: (d.innerText.match(/[\u0a80-\u0aff]+/g) || []).length }; });
        if (q.n) assert.deepEqual([o.opts, o.on], [q.n, 1], h); assert.ok(o.title.length > 1, h + ' title'); assert.ok(o.over <= 0 && o.page <= 0, `${h} overflow ${o.over} ${o.page}`); if (lang === 'en' && !q.n) assert.equal(o.gu, 0, h);
        assert.equal(await t.back(), true); assert.equal(await t.isOpen(), false); assert.equal(await t.val('[data-pk-t]'), q.v);
      }
    }
  }
  assert.ok(fields >= 15, 'fields ' + fields); console.log(`  ${lang}: ${fields} page fields`); assert.deepEqual(t.errs, []); await t.close();
});
T('A drop-down choice sets the field, fires its events once and returns focus', async b => {
  const t = await open(b); await t.role('teacher'); await t.probe('x1', '<select id="x1"><option value="">Choose</option><option value="a">Alpha</option><option value="b" disabled>Beta</option><option value="c">Gamma</option></select>');
  await t.tap('#x1'); assert.equal(await t.p.locator('#app-pick h2').innerText(), 'Probe'); assert.ok(await t.p.locator('#app-pick .pk-opt').nth(2).isDisabled()); await t.pick('.pk-opt >> nth=3'); assert.equal(await t.val('#x1'), 'c'); assert.deepEqual(await t.p.evaluate(() => [EV, document.activeElement.id]), [['input', 'change'], 'x1']);
  await t.tap('#x1'); await t.pick('.pk-opt >> nth=3'); assert.equal(await t.p.evaluate(() => EV.length), 2, 'same choice changes nothing'); await t.p.locator('#x1').press('Enter'); assert.ok(await t.isOpen()); await t.p.keyboard.press('ArrowUp'); await t.p.keyboard.press('Escape'); assert.equal(await t.isOpen(), false); assert.equal(await t.val('#x1'), 'c'); await t.close();
});
T('Long lists can be searched by name or number, in either digit style', async b => {
  const t = await open(b, 'gu'); await t.role('teacher'); await t.probe('x2', `<select id="x2">${Array.from({ length: 40 }, (_, i) => `<option value="s${i + 1}">વિદ્યાર્થી ${i + 1}</option>`).join('')}</select>`);
  await t.tap('#x2'); await t.p.fill('#pk-q', '૩૭'); assert.equal(await t.p.locator('#app-pick .pk-opt:visible').count(), 1); await t.p.fill('#pk-q', 'zzz'); assert.ok(await t.p.locator('.pk-none').isVisible()); await t.p.fill('#pk-q', '37'); await t.pick('.pk-opt:visible'); assert.equal(await t.val('#x2'), 's37'); await t.close();
});
T('Dates respect limits, leap years, month and year jumps, Today and Clear', async b => {
  const t = await open(b); await t.role('teacher'); await t.probe('x3', '<input id="x3" type="date" min="2026-12-10" max="2027-01-05" value="2026-12-18">'); await t.tap('#x3');
  assert.equal(await t.p.locator('#app-pick .pk-day:not([disabled])').count(), 22); assert.ok(await t.p.locator('[data-pick=step][data-v="-1"]').isDisabled()); assert.match(await t.p.locator('.pk-day[data-v="2026-12-25"]').getAttribute('aria-label'), /25 December 2026, Friday, holiday/); await t.pick('[data-pick=step][data-v="1"]'); assert.equal(await t.p.locator('#app-pick .pk-day:not([disabled])').count(), 5); assert.ok(await t.p.locator('[data-pick=step][data-v="1"]').isDisabled()); await t.pick('[data-v="2027-01-04"]'); assert.equal(await t.val('#x3'), '2027-01-04'); assert.equal(await t.p.locator('#x3').getAttribute('data-show'), '04/01/2027');
  await t.tap('#x3'); await t.pick('.dlg-f [data-pick=day]'); assert.equal(await t.val('#x3'), '2026-12-17'); await t.tap('#x3'); await t.pick('[data-pick=clear]'); assert.equal(await t.val('#x3'), ''); assert.equal(await t.p.locator('#x3').getAttribute('data-show'), 'Choose a date');
  await t.probe('x4', '<input id="x4" type="date" required max="2026-12-17">'); await t.tap('#x4'); assert.equal(await t.p.locator('.pk-years').count(), 1, 'a birth date starts with the year'); assert.equal(await t.p.locator('[data-pick=clear]').count(), 0); await t.pick('[data-pick=year][data-v="2020"]'); await t.pick('[data-pick=month][data-v="2020-02"]'); assert.equal(await t.p.locator('.pk-day').count(), 29); assert.equal(await t.p.locator('.pk-off').count(), 0); await t.pick('[data-v="2020-02-29"]'); assert.equal(await t.val('#x4'), '2020-02-29'); await t.close();
});
T('Time covers midnight, noon and single minutes', async b => {
  const t = await open(b); await t.role('teacher'); await t.probe('x5', '<input id="x5" type="time" value="12:30">'); await t.tap('#x5'); assert.match(await t.p.locator('.pk-time').innerText(), /12:30 PM/);  assert.equal(await t.p.locator('[data-pick=time]').evaluate(e => getComputedStyle(e).color === getComputedStyle(e).backgroundColor || getComputedStyle(e).color === getComputedStyle(document.body).color), false, 'Done is readable'); await t.pick('[data-pick=pm][data-v="0"]'); await t.pick('[data-pick=minute][data-v="0"]'); await t.pick('[data-pick=nudge][data-v="-1"]'); assert.match(await t.p.locator('.pk-time').innerText(), /11:59 PM/); await t.pick('[data-pick=time]'); assert.equal(await t.val('#x5'), '23:59'); assert.equal(await t.p.locator('#x5').getAttribute('data-show'), '11:59 PM');
  await t.tap('#x5'); await t.pick('[data-pick=nudge][data-v="1"]'); await t.pick('[data-pick=time]'); assert.equal(await t.val('#x5'), '00:00'); await t.close();
});
T('Inside a dialog, Back closes only the picker, and closing the dialog closes both', async b => {
  const t = await open(b); await t.role('teacher'); await t.p.evaluate(() => openDlg('Form', '<div class="f"><label for="x6">When *</label><input id="x6" type="date" required value="2026-12-17"></div>')); await t.tap('#x6'); assert.ok(await t.isOpen()); assert.equal(await t.back(), true); assert.deepEqual(await t.p.evaluate(() => [document.querySelector('#app-pick').open, document.querySelector('#dlg').open]), [false, true]); await t.tap('#x6'); await t.pick('[data-v="2026-12-21"]'); assert.equal(await t.val('#x6'), '2026-12-21'); await t.tap('#x6'); await t.p.evaluate(() => closeDlg()); await t.p.waitForTimeout(100); assert.equal(await t.isOpen(), false); await t.close();
});
T('Locking, changing page and redrawing close the picker; a locked screen opens none', async b => {
  const t = await open(b); await t.role('teacher'); const X = '<select id="x7"><option>One</option><option>Two</option></select>';
  await t.probe('x7', X); await t.tap('#x7'); assert.ok(await t.isOpen()); await t.p.evaluate(() => { location.hash = '#/teacher/homework'; }); await t.p.waitForTimeout(150); assert.equal(await t.isOpen(), false, 'page'); await t.probe('x7', X); await t.tap('#x7'); assert.ok(await t.isOpen()); await t.p.evaluate(() => rerender()); assert.equal(await t.isOpen(), false, 'redraw'); await t.probe('x7', X); await t.tap('#x7'); assert.ok(await t.isOpen()); await t.p.evaluate(() => { LOCK.locked = true; render(); }); assert.equal(await t.isOpen(), false, 'lock'); await t.probe('x7', X); await t.tap('#x7'); assert.equal(await t.isOpen(), false, 'locked'); await t.close();
});
T('The calendar, list and clock fit 320 px with 200% text in both languages', async b => {
  for (const lang of ['gu', 'en']) { const t = await open(b, lang); await t.p.setViewportSize({ width: 320, height: 640 }); await t.role('teacher'); await t.p.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    for (const [id, h] of [['x8', '<select id="x8"><option>A very long choice with many words that must wrap</option><option selected>Two</option></select>'], ['x9', '<input id="x9" type="date" value="2026-12-17">'], ['x10', '<input id="x10" type="date" required max="2026-12-17">'], ['x11', '<input id="x11" type="time" value="10:37">']]) { await t.probe(id, h); await t.tap('#' + id); assert.ok(await t.isOpen()); for (const step of ['', '[data-pick=years]', '[data-pick=year] >> nth=0']) { if (step) { if (!(await t.p.locator('#app-pick ' + step).count())) continue; await t.pick(step); } const o = await t.p.evaluate(() => { const d = document.querySelector('#app-pick'); return [d.scrollWidth - d.clientWidth, ...[...d.querySelectorAll('button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)]; }); assert.deepEqual(o, [0], lang + id + step); } await t.back(); } await t.close(); }
});

(async () => {
  const b = await chromium.launch(); let bad = 0; const queue = cases.slice(), out = new Map();
  await Promise.all([0, 1, 2, 3].map(async () => { for (let c; (c = queue.shift());) { try { await c.fn(b); out.set(c, 'PASS ' + c.title); } catch (e) { bad++; out.set(c, 'FAIL ' + c.title + '\n  ' + String(e.message).slice(0, 500)); } } }));
  cases.forEach(c => console.log(out.get(c))); await b.close(); console.log(`App pickers: ${cases.length - bad} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
})();
