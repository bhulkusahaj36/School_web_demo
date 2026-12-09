// .wm = decorative 'sample' watermark on printed docs (aria-hidden; incidental text, 1.4.3 exempt). preload:false stops axe re-fetching the font CSS (blocked by connect-src).
// axe-core (local node_modules) on key routes at 360 / 1440: 0 serious/critical; target size; focus not obscured by sticky bars.
const L = require('./lib');
let AXE = null; for (const p of [__dirname, process.env.AXE_DIR || '']) { try { AXE = require.resolve('axe-core/axe.min.js', { paths: [p] }); break; } catch (e) { } }
const ROUTES = [['visitor', ''], ['visitor', 'privacy'], ['visitor', 'privacy/request'], ['visitor', 'enquiry'], ['visitor', 'gallery'], ['parent', 'parent'], ['parent', 'parent/consent'], ['parent', 'parent/mydata'], ['parent', 'parent/van'], ['parent', 'parent/fees'], ['student', 'student'], ['teacher', 'teacher'], ['teacher', 'teacher/marks'], ['teacher', 'teacher/register'], ['principal', 'principal'], ['principal', 'principal/approvals'], ['principal', 'principal/audit'], ['clerk', 'clerk/fees'], ['clerk', 'clerk/privacy'], ['trustee', 'trustee']];
(async () => {
  const browser = await L.chromium.launch();
  for (const w of [360, 1440]) {
    const { ctx, page, log } = await L.open(browser, { viewport: { width: w, height: w > 900 ? 900 : 800 }, reducedMotion: 'reduce' });
    const found = [], small = [];
    for (const [r, p] of ROUTES) {
      await L.as(page, r, p); await page.waitForTimeout(150);
      if (AXE) {
        if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: AXE });
        const v = await page.evaluate(async () => (await axe.run({ exclude: [['.wm']] }, { resultTypes: ['violations'], preload: false })).violations.filter(x => ['serious', 'critical'].includes(x.impact)).map(x => x.id + '×' + x.nodes.length + ' ' + (x.nodes[0] && x.nodes[0].target.join(' '))));
        v.forEach(x => found.push(`${r}:${p} ${x}`));
      }
      /* 2.5.8 target size ≥ 24 px (inline text links exempt); primary actions ≥ 44 px */
      small.push(...await page.evaluate(() => [...document.querySelectorAll('#main button, #main a.btn, #main [role=switch], .bnav a, #hdr button')].filter(e => e.offsetParent && !e.closest('p,li.small,.small') || e.classList.contains('btn')).map(e => { const b = e.getBoundingClientRect(); const min = e.classList.contains('pri') ? 44 : 24; return b.width && (b.height < min - 0.5 || b.width < 24) ? (e.innerText || e.getAttribute('aria-label') || e.className).trim().slice(0, 30) + ' ' + Math.round(b.width) + '×' + Math.round(b.height) : null; }).filter(Boolean)).then(a => a.map(x => r + ':' + p + ' ' + x)));
    }
    /* 2.4.11 focus not obscured: Tab through pages with sticky act-bar; the focused element must not be fully hidden by .act-bar / bottom nav / header */
    const hid = [];
    for (const [r, p] of [['teacher', 'teacher'], ['teacher', 'teacher/marks'], ['clerk', 'clerk/fees'], ['parent', 'parent/consent']]) {
      await L.as(page, r, p); await page.waitForTimeout(100); await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab');
        const h = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body || !e.closest('#main')) return null; const b = e.getBoundingClientRect(); const bars = [...document.querySelectorAll('.act-bar,.bnav,#hdr,header')].filter(x => x.offsetParent && /sticky|fixed/.test(getComputedStyle(x).position)).map(x => x.getBoundingClientRect()); return bars.some(o => b.top >= o.top - 0.5 && b.bottom <= o.bottom + 0.5 && b.left >= o.left - 0.5 && b.right <= o.right + 0.5) || bars.length === 0 ? null : (b.bottom <= 0 || b.top >= innerHeight ? null : bars.some(o => o.top <= b.top && o.bottom >= b.bottom && !e.closest('.act-bar,.bnav,#hdr,header')) ? (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 24) : null); });
        if (h) hid.push(r + ':' + p + ' ' + h);
      }
    }
    L.ok(`a11y ${w}px focus not obscured by sticky bars (2.4.11)`, !hid.length, [...new Set(hid)].slice(0, 5).join(' | '));
    /* reduced motion: new seal/stamp/lock animations are off */
    await L.as(page, 'parent', 'parent/fees');
    L.ok(`a11y ${w}px prefers-reduced-motion: no running CSS animations`, await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a.effect && a.effect.target && a.effect.target.closest('.toast'))).length === 0));
    if (AXE) L.ok(`a11y ${w}px axe: 0 serious/critical on ${ROUTES.length} routes`, !found.length, found.slice(0, 6).join(' | ')); else L.ok('a11y axe-core available (npm i --prefix qa/v11 axe-core)', false, 'SKIPPED: axe-core not installed');
    L.ok(`a11y ${w}px target size: ≥ 24 px, primary ≥ 44 px`, !small.length, [...new Set(small)].slice(0, 6).join(' | '));
    L.ok(`a11y ${w}px no console errors`, !log.errors.length, log.errors.join(' | '));
    await ctx.close();
  }
  await browser.close(); process.exit(L.done('a11y.results.json') ? 1 : 0);
})();
