// V11-03 sticky bars + home cards, V11-04 approvals inbox (AC), tap counts and keyboard-only counter. 360 px (+1440 spot checks).
const L = require('./lib');
const SEC = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '';
(async () => {
  const browser = await L.chromium.launch();
  /* ---------- V11-03 ---------- */
  if (!SEC || SEC === '03') {
    const { ctx, page, log } = await L.open(browser);
    await L.as(page, 'teacher', 'teacher');
    const n = await page.locator('#main .roll li').count();
    const nav = await page.evaluate(() => { const b = document.querySelector('.bnav'); return b ? b.getBoundingClientRect().height : 0; });
    const bb = await page.locator('#main [data-act=attReview]').boundingBox();
    L.ok(`03 AC1 "આગળ — સમીક્ષા" visible without scrolling (${n} rows)`, n >= 24 && bb && bb.y >= 0 && bb.y + bb.height <= 800 - nav, JSON.stringify({ bb, nav }));
    await L.shot(page, 'v03-attendance-360');
    /* AC2 focus not obscured */
    const bad = await page.evaluate(async () => {
      const out = []; const bar = document.querySelector('#main .act-bar');
      for (const b of document.querySelectorAll('#main .roll [data-act=attSet][data-v=P]')) { b.focus(); await new Promise(r => requestAnimationFrame(r)); const r = b.getBoundingClientRect(), t = bar.getBoundingClientRect().top; if (r.bottom > t + 0.5) out.push(Math.round(r.bottom) + '>' + Math.round(t)); }
      return out;
    });
    L.ok('03 AC2 focused roll row never covered by the sticky bar (2.4.11)', !bad.length, bad.join(','));
    /* AC3 parent 3 taps */
    await L.as(page, 'parent', 'parent');
    const before = await page.evaluate(() => S.leaves.length);
    await page.click('#main [data-act=qLeave]'); await page.click('#main [data-act=qLeaveType][data-t="તાવ"]'); await page.click('#main [data-act=qLeaveSend]');
    const lv = await page.evaluate(() => S.leaves[S.leaves.length - 1]);
    L.ok('03 AC3 parent leave in 3 taps (આજે રજા → તાવ → મોકલો)', (await page.evaluate(() => S.leaves.length)) === before + 1 && lv.status === 'pending' && lv.from === (await page.evaluate(() => qlDates()[0])), JSON.stringify(lv));
    await L.shot(page, 'v03-parent-home-360');
    await L.as(page, 'teacher', 'teacher');
    const ban = await page.locator(`#main .lvbanner [data-act=leaveDecide][data-id="${lv.id}"]`).count();
    L.ok('03 AC3 teacher banner shows the request', ban === 1 && /હેતવીની રજા અરજી/.test(await page.locator('#main .lvbanner').innerText()));
    await page.click(`#main .lvbanner [data-act=leaveDecide][data-id="${lv.id}"]`); await page.waitForTimeout(150);
    const row = await page.evaluate(() => { const li = document.querySelector('#main .roll li[data-sid=S507]'); return li && { st: li.dataset.status, dis: [...li.querySelectorAll('button')].every(b => b.disabled) }; });
    L.ok('03 AC3 approve → Hetvi row [data-status=L] disabled', row && row.st === 'L' && row.dis, JSON.stringify(row));
    /* quick absent grid */
    await page.check('#main [data-chg=attQuick]'); await page.waitForTimeout(100);
    const g = await page.evaluate(() => ({ n: document.querySelectorAll('#main .rollgrid button').length, l: document.querySelectorAll('#main .rollgrid button:disabled').length }));
    await page.click('#main .rollgrid button:not(:disabled) >> nth=2');
    const qa = await page.evaluate(() => UI.att.marks.filter(x => x === 'A').length);
    L.ok('03 roll-number grid: ૧–૨૪ chips, leave locked, tap marks absent', g.n >= 24 && g.l >= 1 && qa >= 1, JSON.stringify(g) + ' A=' + qa);
    await L.shot(page, 'v03-rollgrid-360');
    await page.uncheck('#main [data-chg=attQuick]');
    /* AC4 clerk keyboard-only */
    await L.as(page, 'clerk', 'clerk/fees');
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
    await page.keyboard.type('હેતવી'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    const af = await page.evaluate(() => document.activeElement && document.activeElement.id);
    await page.keyboard.press('Control+A'); await page.keyboard.type('૫૦૦'); await page.keyboard.press('Control+Enter'); await page.waitForTimeout(200);
    const pr = await page.evaluate(() => ({ doc: (document.querySelector('#print .doc') || {}).innerText || '', last: S.payments[S.payments.length - 1], printed: window.__printed || 0 }));
    L.ok('03 AC4 clerk: autofocus → type → Enter → amount → Ctrl+Enter prints new AVR receipt (0 clicks)', focused === 'ctq' && af === 'ct-amt' && pr.last.amount === 500 && pr.printed >= 1 && pr.doc.includes(await page.evaluate(no => gu(no), pr.last.receiptNo)), JSON.stringify({ focused, af, amt: pr.last.amount, printed: pr.printed }));
    await page.evaluate(() => closeDlg());
    L.ok('03 counter search accepts last 4 of mobile', await page.evaluate(() => searchStudents(stu('S507').parentPhone.replace(/\D/g, '').slice(-4)).some(s => s.id === 'S507')));
    /* AC5 marks phone mode paste */
    await L.as(page, 'teacher', 'teacher/marks');
    await page.selectOption('#mx', 'UT1'); await page.click('#main [data-act=asStart]'); await page.waitForTimeout(150); await page.locator('#dlg [data-act=confirmOk]').click(); await page.waitForTimeout(200); await page.selectOption('#m1s', { index: 1 }); await page.waitForTimeout(150);
    const cnt = await page.locator('#m1 input[data-chg=mark]').count();
    const vals = Array.from({ length: cnt }, (_, i) => String(10 + (i % 20)));
    await page.locator('#m1 input[data-chg=mark]').first().focus();
    await page.evaluate(t => { const dt = new DataTransfer(); dt.setData('text/plain', t); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, vals.map(v => v.replace(/\d/g, d => '૦૧૨૩૪૫૬૭૮૯'[d])).join('\n'));
    await page.waitForTimeout(150);
    const filled = await page.evaluate(() => [...document.querySelectorAll('#m1 input[data-chg=mark]')].filter(i => i.value.trim()).length);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    L.ok(`03 AC5 marks phone mode: pasted column fills ${cnt} inputs`, cnt >= 24 && filled === cnt, filled + '/' + cnt);
    L.ok('03 AC5 marks phone mode: no horizontal scroll at 360', ov <= 0, ov);
    L.ok('03 marks progress line is shown', (await page.locator('#mfill').innerText()).trim().length > 0);
    await L.shot(page, 'v03-marks-one-360');
    L.ok('03 no console/page errors', !log.errors.length, log.errors.join(' | '));
    await ctx.close();
    const d = await L.open(browser, { viewport: { width: 1440, height: 900 } });
    await L.as(d.page, 'teacher', 'teacher'); const b2 = await d.page.locator('#main [data-act=attReview]').boundingBox();
    L.ok('03 desktop 1440: review button visible in viewport', b2 && b2.y + b2.height <= 900, JSON.stringify(b2));
    await L.shot(d.page, 'v03-attendance-1440');
    await L.as(d.page, 'parent', 'parent'); await L.shot(d.page, 'v03-parent-home-1440');
    await d.ctx.close();
  }
  if (!SEC || SEC === '04') { try { await require('./flows-04')(browser, L); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
  await browser.close(); process.exit(L.done('flows.results.json') ? 1 : 0);
})();
