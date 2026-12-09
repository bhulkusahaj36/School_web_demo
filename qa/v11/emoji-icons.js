// V11-02 · line icons + seal (AC 1–5). Every role × nav route at 360 px.
const L = require('./lib');
const EMOJI = /[\u{1F300}-\u{1FAFF}☀-➿⭐⏳]/u;
(async () => {
  const browser = await L.chromium.launch();
  const { ctx, page, log } = await L.open(browser);
  const roles = await page.evaluate(() => Object.keys(NAV));
  const badEmoji = [], badSvg = []; let n = 0;
  for (const role of roles) {
    const paths = await page.evaluate(r => NAV[r].map(x => x[0]).filter(p => !/^https?:/.test(p)), role);
    for (const p of paths) {
      await L.as(page, role, p.replace(/^#?\/?/, '')); n++;
      const r = await page.evaluate(re => {
        const c = document.body.cloneNode(true); c.querySelectorAll('[data-emoji-ok],script,style').forEach(e => e.remove());
        const m = (c.innerText || c.textContent).match(new RegExp(re, 'u'));
        const lonely = [...document.querySelectorAll('#main svg')].filter(s => {
          if (s.closest('.doc') || s.closest('[role=img]') || s.getAttribute('role') === 'img' || s.getAttribute('aria-label')) return false;
          if (s.closest('.chart,.spark,.gal,.draw,.hero,figure')) return false;
          let el = s.parentElement; for (let i = 0; i < 3 && el; i++, el = el.parentElement) { if ((el.innerText || '').trim().length || el.getAttribute('aria-label') || el.title) return false; }
          return true;
        }).map(s => (s.parentElement.outerHTML || '').slice(0, 120));
        return { m: m && m[0], lonely };
      }, EMOJI.source);
      if (r.m) badEmoji.push(role + ' ' + p + ' ' + r.m);
      if (r.lonely.length) badSvg.push(role + ' ' + p + ' ' + r.lonely[0]);
    }
  }
  L.ok(`AC1 no emoji outside [data-emoji-ok] (${n} routes)`, !badEmoji.length, badEmoji.join(' | '));
  L.ok('AC2 every #main svg icon has a visible text label nearby', !badSvg.length, badSvg.slice(0, 5).join(' | '));
  L.ok('student greeting emoji is wrapped in [data-emoji-ok]', await (async () => { await L.as(page, 'student', 'student'); return page.evaluate(() => !!document.querySelector('#main [data-emoji-ok]')); })());
  /* AC3 seals in the four previews */
  const seal = async () => page.evaluate(() => { const d = document.querySelectorAll('#dlg .doc'); const s = document.querySelectorAll('#dlg .doc svg.seal'); const t = s[0] && s[0].querySelector('textPath'); return { docs: d.length, seals: s.length, text: t ? t.textContent : '' }; });
  const name = await page.evaluate(() => S.school.name);
  await L.as(page, 'clerk', 'clerk/receipts');
  await page.evaluate(() => showReceipt(S.payments[S.payments.length - 1].receiptNo)); await page.waitForTimeout(200);
  let r = await seal(); L.ok('AC3 receipt preview: exactly one seal with school name', r.seals === 1 && r.text.includes(name), JSON.stringify(r));
  await page.evaluate(() => closeDlg());
  for (const type of ['bonafide', 'lc']) {
    await page.evaluate(t => { const c = { id: 'CT-QA-' + t, type: t, studentId: 'S507', fields: t === 'lc' ? { reason: 'સ્થળાંતર', progress: 'સારી', conduct: 'સારું', leftOn: today(), remarks: '' } : { purpose: 'બેંક ખાતા માટે' }, status: 'signed', no: t === 'lc' ? 'LC/QA/001' : 'BF/QA/001', createdAt: nowISO(), printCount: 0 }; S.certificates.push(c); ACT.certView({ dataset: { id: c.id } }); }, type);
    await page.waitForTimeout(200); r = await seal();
    L.ok(`AC3 ${type} preview: exactly one seal with school name`, r.seals === 1 && r.text.includes(name), JSON.stringify(r));
    await page.evaluate(() => closeDlg());
  }
  await L.as(page, 'principal', 'principal');
  const hasOffer = await page.evaluate(() => { const a = S.applications[0]; if (!a) return false; a.salary = a.salary || 18000; ACT.offerLetter({ dataset: { id: a.id } }); return true; });
  await page.waitForTimeout(200); r = await seal();
  L.ok('AC3 offer letter preview: exactly one seal with school name', hasOffer && r.seals === 1 && r.text.includes(name), JSON.stringify(r));
  await L.shot(page, 'v02-offer-seal-360');
  await page.evaluate(() => closeDlg());
  /* stamp only on first render */
  await L.as(page, 'clerk', 'clerk/receipts');
  const st = await page.evaluate(() => { const p = Object.assign({}, S.payments[0], { receiptNo: 'AVR/QA/0001', printCount: 0 }); const a = receiptDoc(p); const b = receiptDoc(p); return [/seal stamp/.test(a), /seal stamp/.test(b)]; });
  L.ok('stamp animation not repeated on re-render', st[0] && !st[1], JSON.stringify(st));
  L.ok('no console/page errors', !log.errors.length, log.errors.join(' | '));
  await ctx.close();
  /* AC4 reduced motion */
  {
    const { ctx, page } = await L.open(browser, { reducedMotion: 'reduce' });
    await L.as(page, 'clerk', 'clerk/receipts');
    await page.evaluate(() => { const p = S.payments[S.payments.length - 1]; p.printCount = 0; STAMPED.delete(p.receiptNo); showReceipt(p.receiptNo); }); await page.waitForTimeout(150);
    const an = await page.evaluate(() => { const s = document.querySelector('#dlg .doc svg.seal'); return { cls: s.getAttribute('class'), an: getComputedStyle(s).animationName }; });
    L.ok('AC4 reduced motion → .stamp animation-name none', /stamp/.test(an.cls) && an.an === 'none', JSON.stringify(an));
    await ctx.close();
  }
  /* AC5 print emulation */
  {
    const { ctx, page } = await L.open(browser, { viewport: { width: 794, height: 1123 } });
    await L.as(page, 'clerk', 'clerk/receipts');
    await page.evaluate(() => printDoc(receiptDoc(S.payments[S.payments.length - 1])));
    await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200);
    const b = await page.evaluate(() => {
      const d = document.querySelector('#print .doc'), s = d.querySelector('svg.seal'); const w = [...d.querySelectorAll('p')].find(p => /અંકે/.test(p.textContent));
      const R = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom }; };
      return { doc: R(d), seal: R(s), words: R(w), vis: getComputedStyle(s).display !== 'none' && +getComputedStyle(s).opacity > .5 };
    });
    const inter = !(b.seal.r < b.words.x || b.seal.x > b.words.r || b.seal.b < b.words.y || b.seal.y > b.words.b);
    const inside = b.seal.x >= b.doc.x && b.seal.r <= b.doc.r && b.seal.y >= b.doc.y && b.seal.b <= b.doc.b;
    L.ok('AC5 print: seal visible and inside the page box', b.vis && inside, JSON.stringify(b));
    L.ok('AC5 print: seal does not overlap amount-in-words', !inter, JSON.stringify({ seal: b.seal, words: b.words }));
    await L.shot(page, 'v02-receipt-print');
    await ctx.close();
  }
  await browser.close(); process.exit(L.done('emoji-icons.results.json') ? 1 : 0);
})();
