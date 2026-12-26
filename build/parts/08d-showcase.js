/* =========================================================
   V11-14 (part 1) · busy-day seed, presentation mode, cross-role ripple, time saved
   ========================================================= */
/* ---------- busy-day seed: deterministic (rng(+T)), idempotent (demo.busyDay === T → skip) ---------- */
function seedBusyDay(T) {
  T = T || today(); if (!S.demo) S.demo = { busyDay: null, openDay: null, tourEvents: [] };
  if (S.demo.busyDay === T) return false;
  const R = rng(+T.replace(/-/g, '')); const at = hm => T + 'T' + hm + ':00';
  if (!isSchoolDay(T)) S.demo.openDay = T;
  /* attendance: 13 of 16 sections marked; 5-અ, 3-બ, 7-બ pending */
  const pend = ['5A', '3B', '7B'];
  if (S.attendance['5A']) delete S.attendance['5A'][T]; UI.att = null;
  S.sections.filter(s => !s.detailed).forEach((s, i) => {
    const a = S.attendanceAgg[s.id] || (S.attendanceAgg[s.id] = {});
    if (pend.includes(s.id)) { delete a[T]; return; }
    if (a[T] == null) a[T] = Math.round((0.86 + R() * 0.1) * 1000) / 1000;
    log('attendance.submit', `ધો. ${secLabel(s.id)} હાજરી પૂરી (ડેમો)`, s.id + '/' + T, 'teacher', at('10:' + pad(36 + i)));
  });
  /* 8 payments today, ₹48,650 (5 UPI / 3 cash), none for Hetvi */
  const cands = roster('5A').filter(s => s.id !== 'S507' && !s.rte && dueSummary(s.id).remaining >= 3000).sort((a, b) => dueSummary(b.id).remaining - dueSummary(a.id).remaining).slice(0, 8);
  const TOTAL = 48650; const cap = cands.map(s => dueSummary(s.id).remaining); const capSum = sum(cap); let left = TOTAL;
  const times = ['10:42', '11:05', '11:20', '11:48', '12:10', '12:35', '13:02', '13:30'];
  cands.forEach((s, i) => {
    let amt = i === cands.length - 1 ? left : Math.min(cap[i], Math.round(TOTAL * cap[i] / capSum / 10) * 10); amt = Math.min(amt, cap[i]); if (amt <= 0) return; left -= amt;
    const nos = ledger(s.id).installments.filter(it => !it.free && it.amount > it.paid).map(it => it.no); const upi = i % 8 < 5;
    const p = recordPayment(s.id, nos, amt, upi ? 'upi' : 'cash', upi ? 'UPI-' + String(Math.floor(R() * 1e8)).padStart(8, '0') : '', upi ? 'online' : 'counter');
    p.at = at(times[i]); p.by = upi ? 'P' + s.id : 'C01'; p.check = payCheck(p); S.log[0].at = p.at; S.log[0].role = upi ? 'parent' : 'clerk';
  });
  /* latest notice read by 52 % */
  const ln = typeof lastAckNotice === 'function' && lastAckNotice(); if (ln) ln.audience.forEach(r => { if (r !== 'public') ln.seededAckPct[r] = 0.52; });
  if (ln) log('notice.track', `સૂચના "${ln.title.slice(0, 30)}" — ${gu(52)}% વાલીઓએ વાંચી`, ln.id, 'principal', at('12:00'));
  /* 11 demo absence SMS from the 13 marked sections (fictional numbers, never sent) */
  for (let i = 0; i < 11; i++) { const sec = S.sections.filter(s => !s.detailed && !pend.includes(s.id))[i % 13]; sendSms('90000 1' + pad(Math.floor(R() * 9999), 4), `${brandName()}: આપનું બાળક આજે (${fmtDate(T)}) ગેરહાજર છે. – વર્ગશિક્ષક, ધો. ${secLabel(sec.id)}`, 'absence', at('11:' + pad(10 + i * 3))); }
  /* approvals waiting: 2 admissions at principal review (one with all docs), 1 concession, 1 application, 1 data request */
  const adm = S.enquiries.filter(e => e.status === 'principal_review');
  S.enquiries.filter(e => e.status === 'doc_check').slice(0, Math.max(0, 2 - adm.length)).forEach(e => { e.status = 'principal_review'; e.history.push({ status: 'principal_review', at: at('09:50'), by: 'clerk' }); });
  const a2 = S.enquiries.filter(e => e.status === 'principal_review'); if (a2[0] && a2[0].docs) Object.keys(a2[0].docs).forEach(k => a2[0].docs[k] = true);
  /* Hetvi: exactly one instalment due now */
  S.demo.busyDay = T; S.demo.tourEvents = S.demo.tourEvents || [];
  if (S.trustBudget) S.trustBudget.cashNow = null;
  log('demo.busyDay', 'ડેમો: વ્યસ્ત દિવસ શરૂ', T, 'system', at('09:30'));
  presentInvalidate(); return true;
}
ACT.busyDay = () => { if(attHasDraft()){toast(L('પહેલાં હાજરી ડ્રાફ્ટ પૂરો કરો અથવા કાઢો.','Finish or discard the attendance draft first.'),'bad');return;} const done = seedBusyDay(today()); save(); closeDlg(); rerender(); toast(done ? 'વ્યસ્ત દિવસ તૈયાર — ૧૩ વર્ગની હાજરી, ૮ પાવતી, ૧૧ ડેમો SMS' : 'આજનો વ્યસ્ત દિવસ પહેલેથી તૈયાર છે', 'ok'); };
const demoDayChip = () => S && S.demo && S.demo.openDay === today() ? `<span class="chip warn demoday" title="આજે ખરેખર રજા છે; ડેમો માટે શાળા ચાલુ ગણી">${icon('clock')} ડેમો દિવસ</span>` : '';

/* ---------- presentation mode ---------- */
function setPresent(on) { SES.present = !!on; saveSession(); presentInvalidate(); document.documentElement.toggleAttribute('data-present', SES.present); }
ACT.presentToggle = () => { setPresent(!SES.present); closeDlg(); rerender(); if (typeof tourRail === 'function') tourRail(); toast(SES.present ? L('પ્રસ્તુતિ ચાલુ — બાળકોનાં નામ છુપાં, અક્ષર મોટા', 'Presentation on: names hidden, larger text') : L('પ્રસ્તુતિ બંધ', 'Presentation off'), 'ok'); };
const presentChip = () => SES.present ? `<button class="chip acc prchip" data-act="presentToggle" aria-pressed="true" title="પ્રસ્તુતિ બંધ કરો (p)">${icon('play')} પ્રસ્તુતિ</button>` : '';
/* projector cursor halo */
(() => { let halo = null; document.addEventListener('pointermove', e => { if (!SES.present || e.pointerType !== 'mouse') { if (halo) halo.hidden = true; return; } if (!halo) { halo = document.createElement('div'); halo.className = 'halo'; halo.setAttribute('aria-hidden', 'true'); document.body.appendChild(halo); } halo.hidden = false; halo.style.transform = `translate(${e.clientX - 22}px,${e.clientY - 22}px)`; }, { passive: true }); })();

/* ---------- cross-role ripple: KPI values carry data-track; render compares with SES.kpiPrev ---------- */
const TRACK = {
  'pr.att.5A': () => { const t = sectionToday('5A'); return t?.n ? Math.round(t.pct * 100) : null; },
  'pr.att.school': () => { const t = schoolToday(); return t.n ? Math.round(t.pct * 100) : null; },
  'pr.approvals': () => apprCount(),
  'tr.collected': () => feeTotals().collected,
  'tr.outstanding': () => sum(Object.values(defaulters().by).map(x => x.amount)),
  'tr.forecast.month': () => { const m = forecastModel(); const r = m.rows.find(x => x.cur); return r ? Math.round(r.fixed + r.expected + r.rte) : 0; },
  'cl.daybook': () => sum(S.payments.filter(p => p.at.slice(0, 10) === today() && !p.cancelled).map(p => p.amount)),
  'pa.due': () => dueSummary('S507').remaining
};
const TRACK_FMT = { 'pr.att.5A': v => gu(v) + '%', 'pr.att.school': v => gu(v) + '%', 'pr.approvals': v => gu(v), 'tr.forecast.month': v => lakh(v) };
const trackFmt = (k, v) => (TRACK_FMT[k] || money)(v);
const SHOWN = {}; /* key → {d: delta text, until: ms | 'step'} */
function kpiPrime(force) { SES.kpiPrev = SES.kpiPrev || {}; Object.keys(TRACK).forEach(k => { if (force || !(k in SES.kpiPrev)) { try { SES.kpiPrev[k] = TRACK[k](); } catch (e) { SES.kpiPrev[k] = null; } } }); saveSession(); }
function rippleScan(root) {
  const els = (root || document).querySelectorAll('[data-track]'); if (!els.length) return; let dirty = false; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  els.forEach(el => {
    const k = el.dataset.track; if (!TRACK[k]) return; let v; try { v = TRACK[k](); } catch (e) { return; }
    const prev = SES.kpiPrev ? SES.kpiPrev[k] : undefined;
    if (prev !== undefined && prev !== v) {
      el.classList.add('rippled'); dirty = true;
      if (typeof prev === 'number' && typeof v === 'number') {
        const dd = v - prev; const dtx = trackFmt(k, Math.abs(dd)); if (/^₹?[૦0](\.[૦0])?( લાખ)?%?$/.test(dtx.trim())) { SES.kpiPrev[k] = v; dirty = true; return; } SHOWN[k] = { d: (dd > 0 ? '+' : '−') + trackFmt(k, Math.abs(dd)).replace(/^\+/, ''), until: SES.present && SES.tour && SES.tour.active ? 'step' : Date.now() + 4000 };
        if (!reduce && k !== 'tr.forecast.month') { const t0 = performance.now(); const tick = now => { const f = Math.min(1, (now - t0) / 600); el.textContent = trackFmt(k, Math.round(prev + (v - prev) * (1 - Math.pow(1 - f, 3)))); if (f < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
      } else SHOWN[k] = { d: '', until: Date.now() + 4000 };
      SES.kpiPrev[k] = v;
    } else if (prev === undefined) { SES.kpiPrev = SES.kpiPrev || {}; SES.kpiPrev[k] = v; dirty = true; }
    const sh = SHOWN[k]; if (sh && (sh.until === 'step' || sh.until > Date.now())) {
      if (sh.d && !el.parentNode.querySelector('.delta[data-k="' + k + '"]')) { const b = document.createElement('span'); b.className = 'delta'; b.dataset.k = k; b.setAttribute('role', 'status'); b.textContent = sh.d; el.insertAdjacentElement('afterend', b); if (sh.until !== 'step') setTimeout(() => { b.remove(); }, Math.max(0, sh.until - Date.now())); }
      el.classList.add('rippled');
    }
  });
  if (dirty) saveSession();
}
function rippleClearStep() { Object.keys(SHOWN).forEach(k => { if (SHOWN[k].until === 'step') delete SHOWN[k]; }); }

/* ---------- time saved: Σ log actions × minutes (conservative estimate) ---------- */
const SAVE_MIN = [[/^attendance\.submit$/, 6, 'વર્ગ હાજરી'], [/^leave\.request$/, 3, 'એપથી રજા અરજી'], [/^fee\.pay$/, 4, 'પાવતી'], [/^concession\.(approved|rejected)$/, 5, 'ફી રાહત નિર્ણય'], [/^admission\.(approved|rejected|waitlisted)$/, 5, 'પ્રવેશ નિર્ણય'], [/^cert\.(bonafide|lc)$/, 15, 'પ્રમાણપત્ર'], [/^receipt\.verify$/, 5, 'પાવતી ચકાસણી'], [/^notice\.(track|publish)$/, 10, 'સૂચના વાંચ્યાની ગણતરી']];
function timeSaved(from, to) {
  to = to || from; const inR = at => { const d = String(at || '').slice(0, 10); return d >= from && d <= to; };
  const rows = SAVE_MIN.map(([re, min, t]) => { const n = S.log.filter(l => inR(l.at) && re.test(l.action)).length; return { t, n, min, total: n * min }; });
  const sms = S.sms.filter(m => m.trigger === 'absence' && inR(m.at)).length; rows.unshift({ t: 'ગેરહાજરી SMS', n: sms, min: 2, total: sms * 2 });
  return { total: sum(rows.map(r => r.total)), rows: rows.filter(r => r.n) };
}
const hmText = m => (m >= 60 ? gu(Math.floor(m / 60)) + ' કલાક ' : '') + gu(m % 60) + ' મિનિટ';
function savedTile() { const T = today(); const t = timeSaved(T.slice(0, 8) + '01', T); return `<a class="kpi ok" href="#/tour"><div class="k">${L('આ મહિને બચેલો સમય', 'Time saved this month')}</div><div class="v">${hmText(t.total)}</div><div class="s">અંદાજ, ઓછામાં ઓછો ગણ્યો (ડેમો)</div></a>`; }
