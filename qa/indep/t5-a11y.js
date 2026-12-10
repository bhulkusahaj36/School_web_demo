// Area 6: accessibility basics.
const L = require('./lib');
const { check } = L;
const A = 'a11y';
const AUDIT = () => {
  // runs in page
  const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map(v => { v = +v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const alpha = c => { const m = c.match(/[\d.]+/g); return m && m.length > 3 ? +m[3] : 1; };
  const bgOf = el => { let e = el; while (e) { const cs = getComputedStyle(e); if (cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) return null; if (alpha(cs.backgroundColor) > 0.9) return cs.backgroundColor; e = e.parentElement; } return 'rgb(255,255,255)'; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); if (x == null || y == null) return null; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const low = []; const seen = new Set();
  document.querySelectorAll('#main *, #hdr *, #bnav *, #side *').forEach(el => {
    if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < 0.5) return;
    if (el.closest('[disabled],[aria-hidden="true"],.wm')) return;
    const bg = bgOf(el); if (!bg) return; const fg = cs.color; if (alpha(fg) < 0.95) { /* translucent text */ }
    const cr = ratio(fg, bg); const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700; const large = size >= 24 || (bold && size >= 18.66);
    const need = large ? 3 : 4.5; if (cr != null && cr < need) { const key = fg + bg + el.className; if (!seen.has(key)) { seen.add(key); low.push(`${cr.toFixed(2)}:1 "${el.textContent.trim().slice(0, 24)}" ${el.tagName.toLowerCase()}.${String(el.className).slice(0, 20)} fg=${fg} bg=${bg} ${size}px`); } }
  });
  const unlabeled = [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e => { if (e.closest('dialog:not([open])')) return false; if (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby')) return false; if (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)) return false; if (e.closest('label')) return false; return true; }).map(e => e.outerHTML.slice(0, 90));
  const svgs = [...document.querySelectorAll('svg')].filter(s => !s.closest('[aria-hidden="true"]') && s.getAttribute('aria-hidden') !== 'true' && !(s.getAttribute('role') === 'img' && (s.getAttribute('aria-label') || s.querySelector('title'))) && !s.closest('dialog:not([open])')).map(s => (s.parentElement.tagName + '.' + s.parentElement.className).slice(0, 50));
  const nameless = [...document.querySelectorAll('button, a[href], [role=button]')].filter(b => { if (b.closest('dialog:not([open])')) return false; const r = b.getBoundingClientRect(); if (!r.width) return false; return !((b.innerText || '').trim() || b.getAttribute('aria-label') || b.getAttribute('title') || b.getAttribute('aria-labelledby')); }).map(b => b.outerHTML.slice(0, 80));
  const imgs = [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length;
  const ids = {}; document.querySelectorAll('[id]').forEach(e => ids[e.id] = (ids[e.id] || 0) + 1); const dup = Object.entries(ids).filter(([, n]) => n > 1).map(([k]) => k);
  const h1 = document.querySelectorAll('#main h1').length;
  const smallT = [...document.querySelectorAll('#main button, #main a[href], #main input[type=checkbox], #main input[type=radio], #main select, #hdr button, #bnav a, #bnav button')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.width < 24 || r.height < 24); }).map(e => `${e.tagName.toLowerCase()}.${String(e.className).slice(0, 16)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)} "${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 16)}"`);
  return { low, unlabeled, svgs, nameless, imgs, dup, h1, smallT };
};
(async () => {
  const browser = await L.chromium.launch();
  /* ---- static audit of every view at 360 ---- */
  {
    const { ctx, page } = await L.fresh(browser, 'm');
    const roles = await page.evaluate(() => Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v.map(x => x[0])])));
    const agg = { low: new Set(), unlabeled: new Set(), svgs: new Set(), nameless: new Set(), imgs: 0, dup: new Set(), h1: [], smallT: new Set() };
    for (const [r, ps] of Object.entries(roles)) {
      await L.asRole(page, r);
      for (const p of ps) {
        await L.goto(page, p); await page.waitForTimeout(500);
        const a = await page.evaluate(AUDIT); const tag = `${r}:#/${p}`;
        a.low.forEach(x => agg.low.add(x)); a.unlabeled.forEach(x => agg.unlabeled.add(tag + ' ' + x)); a.svgs.forEach(x => agg.svgs.add(x)); a.nameless.forEach(x => agg.nameless.add(tag + ' ' + x)); agg.imgs += a.imgs; a.dup.forEach(x => agg.dup.add(tag + ' #' + x)); if (a.h1 !== 1) agg.h1.push(`${tag}=${a.h1}`); a.smallT.forEach(x => agg.smallT.add(x));
      }
    }
    const lowArr = [...agg.low].sort((a, b) => parseFloat(a) - parseFloat(b));
    require('fs').writeFileSync(__dirname + '/contrast-log.txt', lowArr.join('\n') + '\n\nSMALL TARGETS (<24px)\n' + [...agg.smallT].join('\n'));
    check(A, 'Contrast: text >= 4.5:1 (3:1 large) on all views', lowArr.length === 0, `${lowArr.length} distinct failures; worst: ` + lowArr.slice(0, 6).join(' | '));
    check(A, 'Every input/select/textarea has a label', agg.unlabeled.size === 0, [...agg.unlabeled].slice(0, 5).join(' | '));
    check(A, 'Every SVG is aria-hidden or has role=img + label', agg.svgs.size === 0, [...agg.svgs].slice(0, 6).join(' | '));
    check(A, 'Every button/link has an accessible name', agg.nameless.size === 0, [...agg.nameless].slice(0, 5).join(' | '));
    check(A, 'Every <img> has alt', agg.imgs === 0, agg.imgs);
    check(A, 'No duplicate ids', agg.dup.size === 0, [...agg.dup].slice(0, 8).join(', '));
    check(A, 'Exactly one h1 in #main per view', agg.h1.length === 0, agg.h1.join(', '));
    check(A, 'Touch targets >= 24x24 px (WCAG 2.5.8) at 360', agg.smallT.size === 0, [...agg.smallT].slice(0, 8).join(' | '));
    check(A, '<html lang="gu">', await page.evaluate(() => document.documentElement.lang) === 'gu');
    await ctx.close();
  }
  /* ---- keyboard: tab order, visible focus, not obscured ---- */
  for (const vp of ['m', 'd']) {
    const { ctx, page } = await L.fresh(browser, vp);
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => ({ cls: document.activeElement.className, txt: document.activeElement.textContent, vis: document.activeElement.getBoundingClientRect().top >= 0 }));
    check(A, `[${vp}] First Tab lands on visible skip link`, /skip/.test(first.cls) && first.vis, JSON.stringify(first));
    const seq = []; const noRing = []; const hidden = [];
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press('Tab'); await page.waitForTimeout(30);
      const f = await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + Math.min(r.height / 2, 10); const top = document.elementFromPoint(Math.min(Math.max(cx, 0), innerWidth - 1), Math.min(Math.max(cy, 0), innerHeight - 1)); return { tag: e.tagName, txt: (e.innerText || e.getAttribute('aria-label') || e.value || '').trim().slice(0, 18), ring: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2) || cs.boxShadow !== 'none', covered: !!top && top !== e && !e.contains(top) && !top.contains(e), coveredBy: top ? top.tagName + '.' + top.className : '' }; });
      seq.push(f.tag + ':' + f.txt); if (f.tag === 'BODY') continue; /* v1.1: focus briefly on BODY between stops is a browser artefact */ if (!f.ring) noRing.push(f.tag + ':' + f.txt); if (f.covered) { if (!hidden.length) await L.shot(page, `a-${vp}-focus-obscured`); hidden.push(`${f.tag}:${f.txt} under ${f.coveredBy}`); }
    }
    check(A, `[${vp}] Visible focus indicator on every tab stop (45 stops)`, noRing.length === 0, noRing.slice(0, 6).join(', '));
    check(A, `[${vp}] Focused element never hidden behind sticky header/bottom nav (2.4.11)`, hidden.length === 0, hidden.slice(0, 5).join(' | '));
    require('fs').writeFileSync(__dirname + `/taborder-${vp}.txt`, seq.join('\n'));
    await ctx.close();
  }
  /* ---- keyboard-only enquiry + tracking (DoD #11) ---- */
  {
    const { ctx, page, log } = await L.fresh(browser, 'm', { hash: '#/enquiry' });
    const ay = await page.evaluate(() => S.meta.ay);
    const tabTo = async (pred, max = 12) => { for (let i = 0; i < max; i++) { if (await page.evaluate(pred)) return true; await page.keyboard.press('Tab'); } return page.evaluate(pred); };
    await page.focus('#eq-child'); await page.keyboard.type('કીબોર્ડ ટેસ્ટ');
    await page.keyboard.press('Tab'); await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab'); await page.keyboard.type(`0101${ay - 5}`);
    await tabTo(() => document.activeElement.dataset.act === 'enqNext'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    const onP = await page.evaluate(() => document.activeElement.id);
    await page.keyboard.type('વાલી'); await page.keyboard.press('Tab'); await page.keyboard.type('9000077777'); await page.keyboard.press('Tab'); await page.keyboard.type('ગામ');
    await tabTo(() => document.activeElement.id === 'eq-c'); await page.keyboard.press('Space');
    await tabTo(() => document.activeElement.type === 'submit'); await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const e = await page.evaluate(() => S.enquiries.find(x => x.childName === 'કીબોર્ડ ટેસ્ટ'));
    check(A, 'Keyboard-only enquiry: step 2 focuses parent name and submit works', onP === 'eq-p' && !!e, `focus=${onP} id=${e && e.id}`);
    await L.shot(page, 'a-m-keyboard-enquiry');
    if (e) {
      await L.goto(page, 'track'); await page.focus('#tr-id'); await page.keyboard.type(e.id); await page.keyboard.press('Tab'); await page.keyboard.type('7777'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
      check(A, 'Keyboard-only tracking works and moves focus to result', (await page.locator('#trackOut').innerText()).includes('કીબોર્ડ') && await page.evaluate(() => document.activeElement.closest('#trackOut') !== null));
    }
    check(A, 'No errors in keyboard run', log.errors.length === 0, log.errors.join('|'));
    await ctx.close();
  }
  /* ---- modal: focus trap, Esc, return focus ---- */
  {
    const { ctx, page } = await L.fresh(browser, 'm');
    await page.locator('#hdr [data-act="rolePicker"]').first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    let out = 0; const stops = [];
    for (let i = 0; i < 25; i++) { await page.keyboard.press('Tab'); const inDlg = await page.evaluate(() => !!document.activeElement.closest('#dlg') || document.activeElement === document.body); stops.push(await page.evaluate(() => document.activeElement.tagName)); if (!inDlg) out++; }
    check(A, 'Role-picker modal traps focus (25 Tabs stay inside)', out === 0, `${out} stops outside: ${stops.join(',')}`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(100);
    const back = await page.evaluate(() => ({ open: document.querySelector('#dlg').open, act: document.activeElement.dataset.act }));
    check(A, 'Esc closes modal and focus returns to trigger', !back.open && back.act === 'rolePicker', JSON.stringify(back));
    // palette
    await page.keyboard.press('Control+k'); await page.waitForTimeout(100);
    check(A, 'Ctrl+K opens palette with focus in search box', await page.evaluate(() => document.activeElement.id) === 'palq');
    await page.keyboard.type('shikshak'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    check(A, 'Palette arrow + Enter navigates', !(await page.evaluate(() => document.querySelector('#dlg').open)));
    const role = await page.evaluate(() => document.querySelector('#dlg').getAttribute('aria-labelledby'));
    await page.locator('#hdr [data-act="rolePicker"]').first().click();
    check(A, 'Dialog has accessible name (aria-labelledby)', !!(await page.evaluate(() => document.querySelector('#dlg').getAttribute('aria-labelledby'))));
    await page.keyboard.press('Escape');
    // toast announcements while modal open: is #toasts inert?
    await L.nav(page, 'clerk', 'clerk/fees'); await page.fill('#ctq', 'હેતવી'); await page.waitForTimeout(150); await page.locator('#ctres [data-act="counterPick"]').click(); await page.waitForTimeout(150);
    await page.locator('form[data-form="counter"] [type="submit"]').click(); await page.waitForTimeout(300);
    const inert = await page.evaluate(async () => { const t = document.querySelector('#toasts'); return { dlgOpen: document.querySelector('#dlg').open, toastInTopLayer: t.matches(':modal') || !!t.closest('dialog'), toastCount: t.children.length }; });
    const snap = await page.accessibility ? null : null;
    const ax = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree');
    const toastNode = ax.nodes.find(n => n.properties && n.name && /જમા · પાવતી/.test(n.name.value || ''));
    check(A, 'Toast shown while a modal is open is exposed to AT (not inert)', !!toastNode && !toastNode.ignored, `dialogOpen=${inert.dlgOpen} toastNode=${toastNode ? (toastNode.ignored ? 'ignored/inert' : 'exposed') : 'absent from AX tree'}`);
    await L.shot(page, 'a-m-toast-behind-modal');
    await ctx.close();
  }
  /* ---- reduced motion ---- */
  {
    const { ctx, page } = await L.fresh(browser, 'm', { reducedMotion: 'reduce' });
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => ({ running: document.getAnimations().filter(a => a.playState === 'running' && (a.effect.getTiming().duration > 50 || a.effect.getTiming().iterations === Infinity)).map(a => (a.animationName || a.transitionProperty || 'anim') + '@' + (a.effect.target && a.effect.target.className && String(a.effect.target.className.baseVal || a.effect.target.className).slice(0, 20))), rvHidden: [...document.querySelectorAll('.rv')].filter(e => getComputedStyle(e).opacity < 0.99).length, draw: [...document.querySelectorAll('.draw .d')].filter(e => parseFloat(getComputedStyle(e).strokeDashoffset) > 0).length }));
    check(A, 'prefers-reduced-motion: no long/infinite animations running on home', r.running.length === 0, r.running.slice(0, 5).join(', '));
    check(A, 'prefers-reduced-motion: reveal content visible immediately, line art fully drawn', r.rvHidden === 0 && r.draw === 0, JSON.stringify(r));
    await L.nav(page, 'parent', 'parent/van'); await page.waitForTimeout(300);
    const v = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && (a.effect.getTiming().iterations === Infinity || a.effect.getTiming().duration > 50)).length);
    const moving = await page.evaluate(async () => { const el = document.querySelector('#main circle, #main .vandot, #main [class*=van]'); if (!el) return 'no-el'; const a = JSON.stringify(el.getBoundingClientRect()); await new Promise(r => setTimeout(r, 1500)); return a !== JSON.stringify(el.getBoundingClientRect()) ? 'moved' : 'static'; });
    check(A, 'prefers-reduced-motion: van tracker has no running animation', v === 0, `anims=${v} dot=${moving}`);
    await L.shot(page, 'a-m-reduced-motion-van');
    // without reduced motion, reveal elements below the fold start hidden (sanity)
    const { ctx: c2, page: p2 } = await L.fresh(browser, 'm');
    const hiddenNoPref = await p2.evaluate(() => [...document.querySelectorAll('.rv')].filter(e => getComputedStyle(e).opacity < 0.99).length);
    check(A, '(info) without reduce, below-fold .rv sections start hidden until scrolled', true, `${hiddenNoPref} hidden .rv`);
    await c2.close(); await ctx.close();
  }
  L.writeResults('t5-results.json');
  await browser.close();
})().catch(e => { console.error('SCRIPT ERROR', e); L.writeResults('t5-results.json'); process.exit(1); });
