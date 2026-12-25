/* =========================================================
   V11-10 · Verifiable receipts + public #/verify (R1-21, PS-35, PS-17 cool-down)
   ========================================================= */
/* Shared 5-try cool-down (also used by #/track). In memory only: a reload is a fresh start (demo). */
const COOL = {};
function coolDown(key) {
  const c = COOL[key] || (COOL[key] = { fails: [], until: 0 }); const now = Date.now();
  return {
    left: () => Math.max(0, Math.ceil((c.until - Date.now()) / 1000)),
    fail() { c.fails = c.fails.filter(t => now - t < 60000); c.fails.push(Date.now()); if (c.fails.length >= 5) { c.until = Date.now() + 60000; c.fails = []; } },
    ok() { c.fails = []; }
  };
}
function coolBox(key, formSel) {
  const cd = coolDown(key); const left = cd.left(); const f = $(formSel); if (!f) return;
  const box = f.querySelector('.cool') || f.appendChild(Object.assign(document.createElement('p'), { className: 'cool note warn mt mb0' }));
  f.querySelectorAll('input,button[type=submit]').forEach(el => el.disabled = left > 0);
  if (left > 0) {
    box.hidden = false; box.setAttribute('role', 'status'); box.textContent = `ઘણા ખોટા પ્રયત્નો. ${gu(left)} સેકન્ડ પછી ફરી પ્રયત્ન કરો.`;
    TIMERS.push(setTimeout(() => coolBox(key, formSel), 1000));
  } else { box.hidden = true; box.textContent = ''; }
}

const initialsOf = s => (fullName(s) || '').split(/\s+/).filter(Boolean).filter((w, i, a) => i === 0 || i === a.length - 1).map(w => (w.match(/^.[ઁ-ઃ઼ા-્]*/) || [w[0]])[0] + '.').join(' ');
function findReceipt(raw) {
  const r = toAscii(raw || '').toUpperCase().replace(/\s+/g, ''); if (!r) return null;
  if (/^\d{1,4}$/.test(r)) { const tail = '/' + pad(+r, 4); return S.payments.find(p => p.year === AYS() && p.receiptNo.endsWith(tail)) || S.payments.find(p => p.receiptNo.endsWith(tail)) || null; }
  return S.payments.find(p => p.receiptNo.toUpperCase() === r) || null;
}
const VERIFY_MISS = 'પાવતી મળી નથી. નંબર અને ચકાસણી કોડ ફરી તપાસો.';
function verifyReceipt(rno, code) {
  const p = findReceipt(rno); const c = toAscii(code || '').toUpperCase().replace(/[\s-]/g, '');
  if (!p || !c || p.check !== c) return { kind: 'miss' };
  if (p.cancelled) return { kind: 'cancelled', p };
  if (payCheck(p) !== p.check) return { kind: 'tamper', p };
  return { kind: 'ok', p };
}
function verifyOut(res) {
  if (res.kind === 'miss') return `<div class="card note bad vres" role="alert" data-v="miss">${icon('alert')} <span>${VERIFY_MISS}</span></div>`;
  if (res.kind === 'cancelled') return `<div class="card note bad vres" role="alert" data-v="cancelled">${icon('x')} <span><b>આ પાવતી રદ થઈ છે</b>${res.p.cancelled.reason ? ' (કારણ: ' + esc(res.p.cancelled.reason) + ')' : ''} · ${fmtDate(res.p.cancelled.at)}</span></div>`;
  if (res.kind === 'tamper') return `<div class="card note bad vres" role="alert" data-v="tamper">${icon('alert')} <span><b>રેકોર્ડમાં ફેરફાર જણાય છે.</b> આ પાવતીની વિગત મૂળ કોડ સાથે મેળ ખાતી નથી — શાળા કચેરીનો સંપર્ક કરો.</span></div>`;
  const p = res.p; const s = stu(p.studentId); const sec = s ? (s.sectionId === 'NEW' ? 'નવો પ્રવેશ' : 'ધો. ' + secLabel(s.sectionId)) : '';
  return `<div class="card vres vok" role="status" data-v="ok" data-tour="verify-result"><div class="vmark">${icon('verify')}</div><div><b class="vt">માન્ય પાવતી ${demo()}</b><div class="vline"><span data-track="none">${money(p.amount)}</span> · ${fmtDate(p.at)} · ${sec} · ${esc(s ? initialsOf(s) : '')}</div><div class="xs muted">પાવતી નં. ${gu(esc(p.receiptNo))} · ${MODE_GU[p.mode]}</div></div></div>`;
}
VIEWS.verify = {
  title: 'પાવતી ચકાસો', en: 'Verify receipt',
  render(q) {
    const r = q.get('r') || UI.vR || '', c = q.get('c') || UI.vC || '';
    return pageHead('ફી પાવતી', 'પાવતી ચકાસો', 'પાવતી નંબર અને તેની નીચે છાપેલો ૬ અક્ષરનો ચકાસણી કોડ લખો.') + `<div class="g2" style="align-items:start"><form class="card" data-form="verify" id="vform" novalidate>
      <div class="f"><label for="vr">પાવતી નંબર</label><input id="vr" name="r" type="text" value="${esc(r)}" placeholder="AVR/${AYS()}/0457 અથવા 0457" autocomplete="off" spellcheck="false" required></div>
      <div class="f mt"><label for="vc">ચકાસણી કોડ</label><input id="vc" name="c" type="text" value="${esc(c)}" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase;letter-spacing:.12em" required><span class="xs muted">${L('અંગ્રેજી અક્ષર/અંક; નાના-મોટા ચાલશે.', 'English letters/digits; upper or lower case both fine.')}</span></div>
      <button class="btn pri block mt" type="submit" data-tour="verify-go">${icon('verify')} ચકાસો</button>
      <p class="xs muted mt mb0">${demo()} ${L('ચકાસણી ફક્ત આ બ્રાઉઝરના ડેટા સામે થાય છે. સાચી સિસ્ટમમાં શાળાના સર્વર સામે.', 'Verification is done only against this browser\'s data. In a real system, against the school\'s server.')}</p></form>
      <div id="vOut" aria-live="polite">${UI.vRes || ''}</div></div>`;
  },
  after(q) { UI.vRes = ''; coolBox('verify', '#vform'); if (q.get('r') && q.get('c') && q.get('go')) { const f = $('#vform'); if (f && !f.querySelector('#vr').disabled) f.requestSubmit(); } }
};
FORMS.verify = (form, d) => {
  const cd = coolDown('verify'); if (cd.left() > 0) return coolBox('verify', '#vform');
  const res = verifyReceipt(d.r, d.c); UI.vR = d.r; UI.vC = d.c;
  if (res.kind === 'miss') cd.fail(); else cd.ok();
  if (res.kind === 'ok') { log('receipt.verify', 'પાવતી ચકાસણી — ' + gu(res.p.receiptNo), res.p.receiptNo); if (S.demo && SES.tour && SES.tour.active) S.demo.tourEvents.push({ at: nowISO(), k: 'verify' }); save(); }
  const out = $('#vOut'); out.innerHTML = verifyOut(res); const f1 = out.firstElementChild; f1.setAttribute('tabindex', '-1'); f1.focus();
  coolBox('verify', '#vform');
};
function verifyHref(p) { return `#/verify?r=${encodeURIComponent(p.receiptNo.split('/').pop())}&c=${p.check}&go=1`; }
ACT.verifyReceipt = el => { const p = S.payments.find(x => x.receiptNo === el.dataset.no); if (!p) return; closeDlg(); go(verifyHref(p).slice(2)); };
