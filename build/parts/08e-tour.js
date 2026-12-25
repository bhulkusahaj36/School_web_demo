/* =========================================================
   V11-14 (part 2) · Guided tour #/tour — 10 steps on the real routes, state in SES.tour
   ========================================================= */
const TOUR_SNAP = 'anandvan.tourSnap';
const tourWait = (ms, fast) => fast ? Promise.resolve() : new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.min(ms, 150) : ms));
const tourNav = path => new Promise(r => { const h = '#/' + path; if (location.hash === h) { render(); return setTimeout(r, 30); } const on = () => { window.removeEventListener('hashchange', on); setTimeout(r, 40); }; window.addEventListener('hashchange', on); location.hash = h; });
const hname = () => dispName(stu('S507'), 'first');
const mname = () => SES.present ? 'વાલી ' + aliasOf(stu('S507')) : 'ગીતાબેન';
function tourPulse(sel) { const el = typeof sel === 'string' ? $(sel) : sel; if (!el) return null; $$('.tour-hl').forEach(x => x.classList.remove('tour-hl')); el.classList.add('tour-hl'); const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return el; }
async function tourTap(sel, fast) { const el = $(sel); if (!el) return false; if (!fast) { tourPulse(el); await tourWait(650); } el.click(); await tourWait(250, fast); return true; }

/* Each step: role, route, anchors (first found is highlighted), narration, act(fast) = "મારા માટે કરો" */
const TOUR = [
  { id: 'start', role: 'visitor', route: 'tour', anchors: ['[data-tour=tour-start]'],
    gu: () => 'આ એક કાલ્પનિક ગુજરાતી શાળા છે. સાત ભૂમિકા, એક દિવસ, પાંચ મિનિટ.', en: 'A fictional Gujarati school. Seven roles, one day, five minutes.',
    async act() { } },
  { id: 'visitor', role: 'visitor', route: '', anchors: ['[data-tour=hero]', '[data-tour=today-strip]', '[data-tour=footer-privacy]'],
    gu: () => 'ગુજરાતી પહેલું, કોઈ પણ સસ્તા ફોન પર — અને ધીમા નેટમાં ડેટા બચત.', en: 'Gujarati first, on any cheap phone, with a data-saver for slow networks.',
    async act(fast) { if (fast) return; for (const s of ['[data-tour=hero]', '[data-tour=today-strip]', '[data-tour=footer-privacy]']) { tourPulse(s); await tourWait(1100); } } },
  { id: 'leave', role: 'parent', route: 'parent', anchors: ['[data-tour=digest]', '[data-tour=quick-leave]'],
    gu: () => `${hname()}ને તાવ છે. ${mname()} બે ટૅપમાં શાળાને જાણ કરે છે — ફોન કે ચિઠ્ઠી વગર.`, en: 'Hetvi has a fever. Her mother tells the school in two taps, no call, no note.',
    done: () => S.leaves.some(l => l.studentId === 'S507' && l.status !== 'rejected' && l.createdAt && l.createdAt.slice(0, 10) === today() && l.note === 'તાવ'),
    async act(fast) {
      if (this.done()) return;
      if (fast) { const [f, t] = qlDates(); leaveRequest(f, t, 'બીમારી', 'તાવ'); return; }
      tourPulse('[data-tour=digest]'); await tourWait(900);
      await tourTap('[data-tour=quick-leave] .qbtn'); await tourTap('.qpanel [data-t="તાવ"]'); await tourTap('[data-act=qLeaveSend]');
    } },
  { id: 'attendance', role: 'teacher', route: 'teacher', anchors: ['[data-tour=leave-banner]', '[data-tour=act-bar]'],
    gu: () => `નયનાબેન ગેરહાજર બાળકો પસંદ કરે છે અને બાકીના હાજર હોવાની ખાતરી કરે છે. ${hname()} 'ર' છે, એટલે તેનાં મમ્મીને SMS નહીં જાય.`, en: 'The teacher marks absences and confirms the remaining learners present. Hetvi is on approved leave, so her mother gets no SMS.',
    done: () => !!(S.attendance['5A'] || {})[today()],
    async act(fast) {
      const lv = S.leaves.find(l => l.studentId === 'S507' && l.status === 'pending');
      if (lv) { if (fast) ACT.leaveDecide({ dataset: { id: lv.id, v: 'approved' } }, true); else { const b = $(`[data-act=leaveDecide][data-id="${lv.id}"][data-v=approved]`); if (b) await tourTap(`[data-act=leaveDecide][data-id="${lv.id}"][data-v=approved]`); else ACT.leaveDecide({ dataset: { id: lv.id, v: 'approved' } }); } }
      if (this.done()) return;
      attDraft(); const all = allRoster('5A'); const absent = all.filter(s => [9, 18].includes(s.roll)).map(s => all.indexOf(s));
      if (fast) { absent.forEach(i => { if (UI.att.marks[i] === 'U') UI.att.marks[i] = 'A'; }); attFillUnmarked(); ACT.attSubmit(true); return; }
      UI.attQuick = true; rerender(); await tourWait(500);
      for (const i of absent) await tourTap(`.rollgrid [data-i="${i}"]`);
      await tourTap('[data-act=attAllP]'); await tourTap('#dlg [data-act=confirmOk]');
      tourPulse('[data-tour=act-bar]'); await tourWait(700); await tourTap('[data-act=attReview]'); await tourWait(900); await tourTap('[data-act=attSubmit]');
    } },
  { id: 'principal', role: 'principal', route: 'principal', anchors: ['[data-tour=att-5a]', '[data-tour=approvals-badge]'],
    gu: () => 'આચાર્યને ૧૧ વાગ્યાનું ચિત્ર ફોન વગર મળે છે, અને બધી મંજૂરીઓ એક જ જગ્યાએ.', en: 'The principal sees the 11 o\'clock picture without a phone call, and every approval in one inbox.',
    done: () => !S.concessions.some(c => c.status === 'pending'),
    async act(fast) {
      const c = S.concessions.find(x => x.status === 'pending'); if (!c) return;
      if (fast) { concDo(c, 'approved', ''); return; }
      tourPulse('[data-tour=att-5a]'); await tourWait(1200); await tourNav('principal/approvals'); await tourWait(500);
      await tourTap(`[data-act=apprOk][data-id="${c.id}"]`);
    } },
  { id: 'fees', role: 'parent', route: 'parent/fees', anchors: ['[data-tour=pay-now]', '[data-tour=verify-result]'],
    gu: () => 'રાત્રે UPIથી ફી. પાવતી પર રકમ ગુજરાતી શબ્દોમાં, શાળાની મહોર — અને કોઈ પણ તેની ચકાસણી કરી શકે.', en: 'Fees by UPI at night. Amount in Gujarati words, the school seal, and anyone can verify it.',
    done: () => S.payments.some(p => p.studentId === 'S507' && p.at.slice(0, 10) === today()),
    async act(fast) {
      const it = ledger('S507').installments.find(x => !x.free && x.amount > x.paid);
      if (!this.done() && it) {
        if (fast) { const p = recordPayment('S507', [it.no], it.amount - it.paid, 'upi', 'UPI-DEMO-TOUR', 'online'); log('receipt.verify', 'પાવતી ચકાસણી — ' + gu(p.receiptNo), p.receiptNo); return; }
        await tourTap(`[data-act=upi][data-no="${it.no}"]`); await tourWait(900); await tourTap('#dlg [data-act=upiPaid]'); await tourWait(1500);
        tourPulse('#dlg .seal'); await tourWait(1400);
      }
      const p = S.payments.filter(x => x.studentId === 'S507').slice(-1)[0]; if (!p || fast) return;
      if ($('#dlg').open && $('#dlg [data-act=verifyReceipt]')) await tourTap('#dlg [data-act=verifyReceipt]'); else { closeDlg(); await tourNav(verifyHref(p).slice(2)); }
      await tourWait(700); tourPulse('[data-tour=verify-result]');
    } },
  { id: 'trustee', role: 'trustee', route: 'trustee', anchors: ['[data-tour=tr-collected]', '[data-tour=late-slider]'],
    gu: () => `આ આંકડો હમણાં જ ${SHOWN['tr.collected'] && SHOWN['tr.collected'].d ? SHOWN['tr.collected'].d.replace('+', '') : '₹૩,૧૩૦'} વધ્યો — કોઈ બાળકનું નામ નહીં, ફક્ત કુલ. દસ ટકા વધુ મોડા ભરે તો ${tourTightName()} તંગ બને; નિર્ણય આજે લેવાય.`, en: 'That number just rose, totals only, never a child\'s name. If 10% more pay late, a month gets tight, so the board can decide today.',
    done: () => fcWhatIf().latePct >= 30,
    async act(fast) {
      if (fast) { SES.forecastWhatIf = Object.assign(fcWhatIf(), { latePct: 30 }); saveSession(); return; }
      tourPulse('[data-tour=tr-collected]'); await tourWait(1300); await tourNav('trustee/forecast'); await tourWait(500); tourPulse('[data-tour=late-slider]'); await tourWait(500);
      const r = $('#fc-latePct'); for (let v = fcWhatIf().latePct + 1; v <= 30; v++) { if (r) { r.value = v; INP.fcSet(r); } await tourWait(70); }
      await tourWait(300); tourPulse('.fc-m.tight') || tourPulse('.fc-t tr.tight');
    } },
  { id: 'cert', role: 'clerk', route: 'clerk/certs', anchors: ['form[data-form=cert]', '#dlg .doc'],
    gu: () => 'ત્રણ ટૅપમાં બોનાફાઇડ: જન્મ તારીખ શબ્દોમાં, શાળાની મહોર, અને છાપતાં પહેલાં ગોપનીયતાની ચેતવણી.', en: 'A bonafide in three taps: birth date in words, the seal, and a privacy warning before printing.',
    done: () => S.certificates.some(c => c.studentId === 'S507' && c.type === 'bonafide' && c.status === 'signed' && S.log.some(l => l.action === 'cert.bonafide' && l.ref === c.id && l.at.slice(0, 10) === today())),
    async act(fast) {
      if (this.done()) return;
      const f = $('form[data-form=cert]');
      if (fast || !f) { FORMS.cert(document.createElement('form'), { sid: 'S507', type: 'bonafide', purpose: 'બેંક ખાતા માટે' }); const c = UI.certDraft; UI.certDraft = null; closeDlg(); c.no = 'BF/' + AYS() + '/' + pad(++S.meta.counters.bonafide, 3); c.status = 'signed'; S.certificates.push(c); log('cert.bonafide', `બોનાફાઇડ ${c.no}`, c.id); return; }
      tourPulse(f); const sel = $('#cf-s'); sel.value = 'S507'; sel.dispatchEvent(new Event('change', { bubbles: true })); await tourWait(600);
      const bt = f.querySelector('input[name=type][value=bonafide]'); if (bt) bt.checked = true;
      await tourTap('form[data-form=cert] [type=submit]'); await tourWait(800); tourPulse('#dlg .seal'); await tourWait(1200);
      await tourTap('#dlg [data-act=certIssue]'); await tourWait(1600); if ($('#dlg').open) closeDlg(); clearPrint();
    } },
  { id: 'audit', role: 'principal', route: 'principal/audit', anchors: ['[data-tour=audit-rows]', '[data-tour=lock-btn]'],
    gu: () => 'કોણે શું જોયું અને છાપ્યું તેની નોંધ રહે છે. સ્ટાફની સ્ક્રીન પાંચ મિનિટે જાતે લૉક થાય છે.', en: 'Every view and print is logged. Staff screens lock themselves after five minutes.',
    async act(fast) {
      if (fast) return;
      tourPulse('[data-tour=audit-rows]'); await tourWait(1200); tourPulse('[data-tour=lock-btn]'); await tourWait(600);
      doLock('manual'); tourRail(); await tourWait(900); const i = $('#lk-pin'); if (i) { for (const d of '૧૨૩૪') { i.value += d; await tourWait(160); } }
      await tourWait(300); FORMS.unlock(null, { pin: '1234' });
    } },
  { id: 'summary', role: 'visitor', route: 'tour', anchors: ['[data-tour=time-saved]', '[data-tour=brand-cta]'],
    gu: () => { const t = timeSaved(today()).total; return `આજે આ શાળાએ આશરે ${gu(Math.floor(t / 60))} કલાક ${gu(t % 60)} મિનિટ રજિસ્ટરનું કામ બચાવ્યું — RTE ઓળખ છુપી, નંબર ઢંકાયેલા, કોઈ સાચો SMS નહીં.`; },
    en: () => { const t = timeSaved(today()).total; return `Today this school saved about ${Math.floor(t / 60)} h ${t % 60} min of register work, with RTE identity hidden, numbers masked and no real SMS.`; },
    async act() { } }
];
function tourTightName() { try { const m = forecastModel(Object.assign(fcWhatIf(), { latePct: 30 })); const t = m.rows.find(r => r.tight); return t ? ymLong(t.ym) : 'માર્ચ'; } catch (e) { return 'માર્ચ'; } }

/* ---------- engine ---------- */
let TOUR_BUSY = false;
const tourOn = () => !!(SES.tour && SES.tour.active);
/* The tour changes roles by itself, so it must not run past a locked staff screen. */
function tourLocked() { if (LOCK.locked) toast(L('પહેલાં સ્ટાફ સ્ક્રીન PIN વડે ખોલો.', 'Unlock the staff screen with the PIN first.'), 'bad'); return LOCK.locked; }
async function tourEnter(i, opts) {
  if (tourLocked()) return;
  opts = opts || {}; i = clamp(i, 0, TOUR.length - 1); const st = TOUR[i];
  SES.tour = Object.assign({}, SES.tour, { active: true, step: i }); rippleClearStep();
  if (typeof LOCK !== 'undefined') { LOCK.warnLeft = 0; LOCK.last = Date.now(); LOCK.staffAt = Date.now(); } RESUME = false;
  if (SES.role !== st.role) SES.role = st.role; SES.tid = 'T05'; SES.tsec = ''; saveSession(); closeDlg(); clearPrint();
  S.demo.tourEvents.push({ at: nowISO(), k: 'step', i }); if (S.demo.tourEvents.length > 200) S.demo.tourEvents.splice(0, 100); save();
  await tourNav(st.route); tourRail(true);
}
async function tourStart() {
  if (tourLocked()) return;
  if (attHasDraft()) { toast(L('પ્રવાસ પહેલાં હાજરી ડ્રાફ્ટ પૂરો કરો અથવા કાઢો.','Finish or discard the attendance draft before the tour.'),'bad'); return; }
  const pres = $('#tr-pres'); setPresent(pres ? pres.checked : true);
  seedBusyDay(today()); S.demo.tourEvents = [{ at: nowISO(), k: 'start' }]; kpiPrime(true); save();
  try { localStorage.setItem(TOUR_SNAP, JSON.stringify(S)); } catch (e) { /* snapshot unavailable: re-run still works from current data */ }
  SES.tour = { active: true, step: 0, startedAt: nowISO() }; saveSession();
  await tourEnter(0);
}
function tourSnapDrop() { try { localStorage.removeItem(TOUR_SNAP); } catch (e) { } }
function tourRestore() {
  let snap = null; try { snap = localStorage.getItem(TOUR_SNAP); } catch (e) { }
  if (!snap) return false; const live = S;
  try { S = keepPrivacy(JSON.parse(snap), live); delete S.attendanceDraft; delete S.attendanceDraft5B; migrateAttendance(S); if (!save()) throw Error(); } catch (e) { S = live; return false; }
  UI.att = null; UI.attDraftSaved=true; UI.certDraft = null; presentInvalidate(); kpiPrime(true); return true;
}
async function tourRedo() {
  if (tourLocked()) return;
  if (attHasDraft()) { toast(L('પહેલાં હાજરી ડ્રાફ્ટ પૂરો કરો અથવા કાઢો.','Finish or discard the attendance draft first.'),'bad'); return; }
  if (TOUR_BUSY) return; TOUR_BUSY = true; const n = SES.tour.step;
  try { if (tourRestore()) { for (let k = 0; k < n; k++) { SES.role = TOUR[k].role; await TOUR[k].act.call(TOUR[k], true); } save(); kpiPrime(true); } await tourEnter(n); toast('પગલું શરૂઆતથી — ડેટા એ જ જગ્યાએ', 'ok'); }
  finally { TOUR_BUSY = false; tourRail(); }
}
async function tourDo() {
  if (TOUR_BUSY) return; TOUR_BUSY = true; tourRail();
  const st = TOUR[SES.tour.step];
  try { await st.act.call(st, false); save(); } catch (e) { console.warn(e); }
  finally { TOUR_BUSY = false; tourRail(); const nx = $('#tourRail [data-act=tourNext]'); if (nx) nx.focus(); }
}
function tourClose() { SES.tour = Object.assign({}, SES.tour, { active: false }); saveSession(); $$('.tour-hl').forEach(x => x.classList.remove('tour-hl')); const r = $('#tourRail'); if (r) r.remove(); document.documentElement.removeAttribute('data-touring'); document.documentElement.removeAttribute('data-phone'); toast('પ્રવાસ બંધ — ડેટા જેમ છે તેમ રહે છે. ફરી: #/tour', 'ok'); }
ACT.tourStart = () => tourStart();
ACT.tourNext = () => { if (TOUR_BUSY) return; if (SES.tour.step >= TOUR.length - 1) return tourClose(); tourEnter(SES.tour.step + 1); };
ACT.tourPrev = () => { if (TOUR_BUSY || SES.tour.step <= 0) return; tourEnter(SES.tour.step - 1); };
ACT.tourDo = () => tourDo();
ACT.tourRedo = () => tourRedo();
ACT.tourClose = () => tourClose();
ACT.tourRestore = () => { if(attHasDraft()){toast(L('પહેલાં હાજરી ડ્રાફ્ટ પૂરો કરો અથવા કાઢો.','Finish or discard the attendance draft first.'),'bad');return;} if (tourRestore()) { SES.tour = { active: false, step: 0, startedAt: null }; saveSession(); rerender(); toast(L('પ્રવાસની શરૂઆતની સ્થિતિ પાછી આવી', 'Tour start state restored'), 'ok'); } };
ACT.tourFresh = () => confirmDlg(L('બધું શરૂઆતથી?', 'Start over?'), L('ડેમો ડેટા, શાળાનું નામ (પૂર્વદર્શન) અને પ્રવાસ — બધું મૂળ સ્થિતિમાં.', 'Demo data, school name and tour will all be reset.'), L('હા, શરૂઆતથી', 'Yes, start over'), () => {
  S = seed(); save(); tourSnapDrop(); saveBrand(null); UI.brand = null; UI.att = null; UI.attDraftSaved=true; setPresent(false);
  SES.tour = { active: false, step: 0, startedAt: null }; SES.forecastWhatIf = fcWhatIf(true); kpiPrime(true); go('tour'); toast('બધું શરૂઆતથી', 'ok');
});

/* rail: step counter, progress, narration (GU bold + EN muted), buttons — non-modal dialog, docked */
function tourRail(focus) {
  let r = $('#tourRail');
  if (!tourOn()) { if (r) r.remove(); document.documentElement.removeAttribute('data-touring'); document.documentElement.removeAttribute('data-phone'); return; }
  const i = SES.tour.step, st = TOUR[i], n = TOUR.length; const en = typeof st.en === 'function' ? st.en() : st.en;
  if (!r) { r = document.createElement('aside'); r.id = 'tourRail'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'false'); r.setAttribute('aria-labelledby', 'tr-gu'); document.body.appendChild(r); }
  document.documentElement.setAttribute('data-touring', ''); document.documentElement.toggleAttribute('data-phone', innerWidth >= 1100 && ['parent', 'student'].includes(st.role));
  const done = st.done ? st.done() : false; const ro = ROLES[st.role];
  r.innerHTML = `<div class="tr-in" data-step="${i}"><div class="tr-top"><span class="demo-chip">ડેમો</span><b class="tr-count" aria-label="પગલું ${gu(i + 1)} / ${gu(n)}">${gu(i + 1)}/${gu(n)}</b><span class="tr-role">${icon(ro.ic)} ${esc(ro.gu)}</span><span class="grow"></span>
      <button class="tr-ib" data-act="presentToggle" aria-pressed="${!!SES.present}" title="પ્રસ્તુતિ (p)">${icon('play')}<span class="tr-lab">પ્રસ્તુતિ</span></button><button class="tr-ib" data-act="tourClose" aria-label="${L('પ્રવાસ બંધ (Esc)', 'Close tour (Esc)')}" title="${L('પ્રવાસ બંધ (Esc)', 'Close tour (Esc)')}">${icon('x')}</button></div>
    <div class="tr-prog" role="progressbar" aria-label="${L('પ્રવાસની પ્રગતિ', 'Tour progress')}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i + 1}" aria-valuetext="${gu(i + 1)} / ${gu(n)}"><i style="width:${(i + 1) * 100 / n}%"></i></div>
    <div class="tr-body" tabindex="-1"><p class="tr-gu" id="tr-gu"><b>${esc(st.gu())}</b></p><p class="tr-en" lang="en">${esc(en)}</p></div>
    <div class="tr-btns"><button class="btn sm ghost" data-act="tourPrev" ${i === 0 ? 'disabled' : ''} aria-keyshortcuts="ArrowLeft">← પાછળ</button><button class="btn sm ghost" data-act="tourRedo" ${TOUR_BUSY ? 'disabled' : ''}>${icon('undo')} ${L('આ પગલું ફરી', 'This step again')}</button>
      ${i > 0 && i < n - 1 ? `<button class="btn sm${done ? ' ghost' : ''}" data-act="tourDo" ${TOUR_BUSY || done ? 'disabled' : ''}>${TOUR_BUSY ? icon('clock') + ' ચાલુ…' : done ? icon('check') + ' થઈ ગયું' : icon('sparkle') + ' મારા માટે કરો'}</button>` : ''}
      <button class="btn sm pri" data-act="tourNext" aria-keyshortcuts="ArrowRight" ${TOUR_BUSY ? 'disabled' : ''}>${i === n - 1 ? icon('check') + ' પૂરો' : 'આગળ →'}</button></div></div>`;
  presentScrub(r);
  requestAnimationFrame(() => { document.documentElement.style.setProperty('--rail-h', r.offsetHeight + 'px'); });
  if (focus) { const a = st.anchors.map(s => $(s)).find(Boolean); if (a) tourPulse(a); setTimeout(() => { const b = r.querySelector('.tr-body'); if (b) b.focus({ preventScroll: true }); }, 30); }
}

/* #/tour: start card (agenda) and the summary */
const TOUR_T = ['શરૂઆત: કાલ્પનિક શાળા', 'જાહેર વેબસાઇટ — ગુજરાતી પહેલું', 'વાલી: બે ટૅપમાં રજા', 'શિક્ષક: ફક્ત ગેરહાજર', 'આચાર્ય: ૧૧ વાગ્યાનું ચિત્ર, મંજૂરીઓ', 'વાલી: UPIથી ફી, પાવતી ચકાસો', 'ટ્રસ્ટી: આવક અંદાજ', 'કારકુન: ત્રણ ટૅપમાં બોનાફાઇડ', 'આચાર્ય: ઓડિટ લોગ, સ્ક્રીન લૉક', 'સાર: આજે બચેલો સમય'];
function tourAgenda() { return `<ol class="tagenda">${TOUR.map((t, i) => `<li class="${tourOn() && SES.tour.step === i ? 'cur' : ''}"><span class="ta-n">${gu(i + 1)}</span><span class="ta-r">${icon(ROLES[t.role].ic)} ${esc(ROLES[t.role].gu)}</span><span class="ta-t">${esc(TOUR_T[i])}</span></li>`).join('')}</ol>`; }
function tourSummary() {
  const t = timeSaved(today()); let snap = false; try { snap = !!localStorage.getItem(TOUR_SNAP); } catch (e) { }
  return pageHead('પ્રવાસ પૂરો ' + demo(), 'આજે બચેલો સમય', 'અંદાજ, ઓછામાં ઓછો ગણ્યો (ડેમો).') + `<div class="g2 tsum" style="align-items:start">
    <section class="card tsaved" data-tour="time-saved"><p class="ts-big"><span id="ts-count" data-total="${t.total}">${hmText(t.total)}</span></p><p class="muted">રજિસ્ટર, ફોન અને ચિઠ્ઠીનું કામ — આજે, આ એક શાળામાં.</p>
      <ul class="tslist">${t.rows.map(r => `<li><span>${esc(r.t)}</span><span class="muted">${gu(r.n)} × ${gu(r.min)} મિ.</span><b>${hmText(r.total)}</b></li>`).join('')}</ul>
      <p class="xs muted mb0">ગણતરી: દરેક કામ માટે ઓછામાં ઓછો સમય (દા.ત. પાવતી ૪ મિ., પ્રમાણપત્ર ૧૫ મિ.). ડેમો અંદાજ — માપેલો નથી.</p></section>
    <div class="stack"><section class="card"><h2>ગોપનીયતા સાથે</h2><ul class="tbadges"><li>${icon('eyeOff')} સરકારી યોજનાની ઓળખ છુપી</li><li>${icon('phone')} ફોન નંબર ઢંકાયેલા</li><li>${icon('sms')} કોઈ સાચો SMS નહીં</li><li>${icon('shield')} દરેક જોવા-છાપવાની નોંધ</li></ul></section>
      <section class="card tcta"><h2>આપની શાળાના નામે?</h2><p class="small">આ આખો ડેમો આપની શાળાના નામ અને રંગમાં જુઓ.</p><a class="btn pri" href="#/brand" data-tour="brand-cta">${icon('sparkle')} તમારી શાળાના નામે જુઓ</a></section>
      <section class="card"><div class="row">${snap ? `<button class="btn" data-act="tourRestore">${icon('undo')} ${L('પ્રવાસની શરૂઆતમાં પાછા', 'Back to start of tour')}</button>` : ''}<button class="btn ghost" data-act="tourFresh">${icon('refresh')} બધું શરૂઆતથી</button></div></section></div></div>`;
}
VIEWS.tour = {
  title: 'પ્રવાસ', en: 'Guided tour',
  render() {
    if (tourOn() && SES.tour.step === TOUR.length - 1) return tourSummary();
    let snap = false; try { snap = !!localStorage.getItem(TOUR_SNAP); } catch (e) { }
    return pageHead('પાંચ મિનિટ · દસ પગલાં ' + demo(), 'ડેમો પ્રવાસ', L('એક વ્યસ્ત શાળા-દિવસ, સાત ભૂમિકાની નજરે. દરેક પગલે "મારા માટે કરો" દબાવો કે જાતે કરો.', 'One busy school day, through the eyes of seven roles. At each step press "Do it for me" or do it yourself.')) + `<div class="g2 tstart" style="align-items:start">
      <section class="card tcard" data-tour="tour-start"><div class="tc-emb">${emblem(64)}</div><h2>${esc(brandName())}</h2><p class="small muted">${esc(brandPlace())} · કાલ્પનિક શાળા</p>
        <p class="tc-q"><b>આ એક કાલ્પનિક ગુજરાતી શાળા છે. સાત ભૂમિકા, એક દિવસ, પાંચ મિનિટ.</b><br><span class="muted small" lang="en">A fictional Gujarati school. Seven roles, one day, five minutes.</span></p>
        ${tourOn() ? `<p class="note">${L('પ્રવાસ ચાલુ છે — નીચેની પટ્ટીમાં "આગળ →" દબાવો.', 'Tour is on — press "Next →" in the bar below.')}</p>` : `<label class="check"><input type="checkbox" id="tr-pres" ${SES.present || !SES.tour.startedAt ? 'checked' : ''}> ${L('પ્રસ્તુતિ મોડ', 'Presentation mode')} <span class="xs muted">${L('(નામ છુપાં, અક્ષર મોટા — પ્રોજેક્ટર માટે)', '(names hidden, large letters — for projector)')}</span></label>
        <div class="row mt"><button class="btn pri tc-go" data-act="tourStart">${icon('play')} શરૂ કરો</button>${snap ? `<button class="btn ghost" data-act="tourRestore">${icon('undo')} ${L('પ્રવાસની શરૂઆતમાં પાછા', 'Back to start of tour')}</button>` : ''}</div>`}
        <p class="xs muted mt mb0">${L('"શરૂ કરો" આજના દિવસને વ્યસ્ત બનાવે છે (ડેમો હાજરી, પાવતી, SMS) અને તેની નકલ સાચવે છે. કીબોર્ડ: → આગળ · ← પાછળ · Esc બંધ · p પ્રસ્તુતિ.', '"Start" makes today a busy day (demo attendance, receipts, SMS) and saves a copy of it. Keyboard: → next · ← back · Esc close · p presentation.')}</p>
        <a class="small" href="#/brand">${icon('pen')} તમારી શાળાનું નામ (પૂર્વદર્શન) →</a></section>
      <section class="card"><h2>દસ પગલાં</h2>${tourAgenda()}</section></div>`;
  },
  after() {
    const c = $('#ts-count'); if (!c) return; const tot = +c.dataset.total; if (matchMedia('(prefers-reduced-motion: reduce)').matches || !tot) return;
    const t0 = performance.now(); const tick = now => { const f = Math.min(1, (now - t0) / 1400); c.textContent = hmText(Math.round(tot * (1 - Math.pow(1 - f, 3)))); if (f < 1 && c.isConnected) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  }
};

/* keyboard: → ← Esc p (not while typing, not while a dialog is open) */
document.addEventListener('keydown', e => {
  if (!tourOn() || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target; const typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
  if ($('#dlg').open) return;
  if (e.key === 'Escape') { e.preventDefault(); tourClose(); return; }
  if (typing) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); ACT.tourNext(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); ACT.tourPrev(); } else if (e.key === 'p' || e.key === 'P') { e.preventDefault(); ACT.presentToggle(); }
});

/* ---------- post-render hooks: presentation scrub, ripple, chips, rail ---------- */
(() => {
  const r0 = render;
  render = function () {
    r0(); document.documentElement.toggleAttribute('data-present', !!SES.present);
    const bar = $('#hdr .bar'); if (bar && !bar.querySelector('.hchips')) { const c = document.createElement('span'); c.className = 'hchips'; c.innerHTML = presentChip() + demoDayChip(); if (c.innerHTML) bar.insertBefore(c, bar.querySelector('.tools')); }
    presentScrub($('#hdr')); presentScrub($('#main')); rippleScan($('#main'));
    if (tourOn()) tourRail(); else { const r = $('#tourRail'); if (r) r.remove(); document.documentElement.removeAttribute('data-touring'); document.documentElement.removeAttribute('data-phone'); }
  };
  const d0 = openDlg; openDlg = function () { const v = d0.apply(this, arguments); presentScrub($('#dlg')); return v; };
  const t0 = toast; toast = function (msg, kind) { return t0(SES.present ? presentText(String(msg)) : msg, kind); };
  /* toasts built outside toast() (e.g. the approvals undo toast) */
  new MutationObserver(ms => { if (!SES.present) return; ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) presentScrub(n); })); }).observe($('#toasts'), { childList: true });
  const p0 = printDoc; printDoc = function (html) { p0(html); presentScrub($('#print')); };
})();
