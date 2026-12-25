/* =========================================================
   V11-12 · Trustee cash-flow forecast + what-if (R1-27)
   Curve for an instalment: due month (75 − late)%, +1 month (17 + late)·⅔%, +2 months (17 + late)·⅓%, never 8%.
   ========================================================= */
const lakh = n => '₹' + gu((Math.round(n / 10000) / 10).toFixed(1).replace(/\.0$/, '')) + ' લાખ';
const ymOf = s => String(s).slice(0, 7);
const ymAdd = (ym, n) => { const d = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const ymLabel = ym => MON_S[+ym.slice(5, 7) - 1];
const ymLong = ym => MONTHS[+ym.slice(5, 7) - 1];
const FC_LIMITS = { tuitionPct: [-10, 15], enrolPct: [-15, 15], rteDelay: [0, 12], latePct: [0, 50] };
function fcWhatIf(ro) { const d = { tuitionPct: 0, enrolPct: 0, rteDelay: 0, latePct: 20 }; if (ro) return d; const w = Object.assign(d, SES.forecastWhatIf || {}); Object.keys(FC_LIMITS).forEach(k => w[k] = clamp(Math.round(+w[k] || 0), FC_LIMITS[k][0], FC_LIMITS[k][1])); return w; }
/* Remaining (unpaid) fee by due month; RTE students contribute 0. Overdue amounts count as due this month. */
function fcBuckets(T) {
  const cur = ymOf(T); const b = {}; const add = (ym, v, fut) => { if (v <= 0) return; const k = ym < cur ? cur : ym; b[k] = b[k] || { over: 0, fut: 0 }; b[k][fut ? 'fut' : 'over'] += v; };
  const next = instDates(S.meta.ay).find(d => d > T);
  Object.values(S.feeAgg.sections).forEach(a => { add(cur, Math.max(0, a.dueToDate - a.collected), false); if (next) add(ymOf(next), Math.max(0, a.expected - a.dueToDate), true); });
  Object.values(S.feeLedger).forEach(l => { if (l.year !== AYS()) return; l.installments.forEach(it => { if (it.free) return; add(ymOf(it.due), it.amount - it.paid, it.due > T); }); });
  return b;
}
function fcFixed(T) { const f = feeTotals(); const m = f.monthly; const out = {}; Object.keys(m).forEach(k => out[k] = m[k].cash + m[k].upi + m[k].cheque); return out; }
function forecastModel(w, opts) {
  w = w || fcWhatIf(); const T = today(); const cur = ymOf(T); const ay = S.meta.ay; const tb = S.trustBudget;
  const months = []; for (let i = 0; i < 12; i++) months.push(ymAdd(ay + '-06', i));
  const L = w.latePct / 100; const curve = [0.75 - L, (0.17 + L) * 2 / 3, (0.17 + L) / 3];
  const tuitionShare = 0.85; const futF = (1 + w.enrolPct / 100) * (1 + tuitionShare * w.tuitionPct / 100);
  const exp = {}; const bk = fcBuckets(T); let outstanding = 0;
  Object.entries(bk).forEach(([ym, v]) => { const amt = v.over + v.fut * futF; outstanding += v.over + v.fut; curve.forEach((c, j) => { const k = ymAdd(ym, j); exp[k] = (exp[k] || 0) + amt * c; }); });
  const fixed = fcFixed(T); const rteM = ymAdd(tb.rteExpected.month, w.rteDelay);
  const rows = months.map(ym => ({ ym, fixed: fixed[ym] || 0, expected: ym >= cur ? (exp[ym] || 0) : 0, rte: ym === rteM ? tb.rteExpected.amount : 0, expense: tb.monthlyExpense[ym] || 0, past: ym < cur, cur: ym === cur }));
  const cash0 = opts && opts.cash0 != null ? opts.cash0 : fcCashNow();
  let cum = cash0; rows.forEach(r => { r.inflow = r.fixed + r.expected + r.rte; r.net = r.inflow - r.expense; if (r.past) { r.cum = null; r.tight = false; return; } cum += r.net; r.cum = cum; r.tight = cum < tb.reserve; });
  const expectedTotal = sum(Object.entries(exp).filter(([k]) => k >= cur).map(([, v]) => v));
  return { rows, w, outstanding, expectedTotal, rteM, rteOut: rteM > months[11], cur, reserve: tb.reserve, cash0 };
}
/* Demo cash at the start of this month: seeded once so the usual plan (late 20%) sits just above the reserve
   and a 30% late scenario dips below it — the board's decision point. Re-seeded by the busy-day seed. */
function fcCashNow() {
  const tb = S.trustBudget; if (tb.cashNow != null && tb.cashMonth === ymOf(today())) return tb.cashNow;
  const lowest = late => { const m = forecastModel(Object.assign(fcWhatIf(true), { latePct: late }), { cash0: 0 }); return Math.min(...m.rows.filter(r => !r.past).map(r => r.cum)); };
  const a = lowest(20), b = lowest(30); tb.cashNow = Math.round(tb.reserve - (a + b) / 2); tb.cashMonth = ymOf(today()); save(); return tb.cashNow;
}
function fcChart(m, narrow) {
  const W = narrow ? 340 : 720, H = narrow ? 210 : 260, top = 22, base = H - 34, left = narrow ? 8 : 12, n = m.rows.length;
  const slot = (W - left - 4) / n, bw = Math.max(10, slot * 0.62);
  const mx = Math.max(1, ...m.rows.map(r => Math.max(r.inflow, r.expense))); const y = v => base - v / mx * (base - top);
  const bars = m.rows.map((r, i) => {
    const x = left + i * slot + (slot - bw) / 2; const hf = r.fixed / mx * (base - top), he = r.expected / mx * (base - top), hr = r.rte / mx * (base - top);
    const lab = !narrow && r.inflow ? `<text x="${x + bw / 2}" y="${y(r.inflow) - 5}" text-anchor="middle" class="fc-val">${lakh(r.inflow).replace('₹', '').replace(' લાખ', '')}</text>` : '';
    return `<g class="fc-m${r.tight ? ' tight' : ''}${r.cur ? ' cur' : ''}" data-ym="${r.ym}"><title>${ymLong(r.ym)}: આવક ${lakh(r.inflow)}, ખર્ચ ${lakh(r.expense)}${r.tight ? ' — ધ્યાન: તંગ મહિનો' : ''}</title>
      <rect x="${x}" y="${base - hf}" width="${bw}" height="${Math.max(0, hf)}" class="fc-fixed"/>
      <rect x="${x}" y="${base - hf - he}" width="${bw}" height="${Math.max(0, he)}" class="fc-exp${r.tight ? ' hatch' : ''}"/>
      ${hr ? `<rect x="${x}" y="${base - hf - he - hr}" width="${bw}" height="${hr}" class="fc-rte"/>` : ''}${lab}
      <text x="${x + bw / 2}" y="${base + 14}" text-anchor="middle" class="fc-mon">${ymLabel(r.ym).slice(0, narrow ? 3 : 9)}</text>${r.tight ? `<text x="${x + bw / 2}" y="${base + 27}" text-anchor="middle" class="fc-tight">તંગ</text>` : ''}</g>`;
  }).join('');
  const line = m.rows.map((r, i) => `${left + i * slot + slot / 2},${y(r.expense)}`).join(' ');
  const ri = m.rows.findIndex(r => r.ym === m.rteM); const rx = ri >= 0 ? left + ri * slot + slot / 2 : W - 6;
  const cx = left + m.rows.findIndex(r => r.cur) * slot;
  return `<div class="fc-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="૧૨ મહિનાની આવક અને ખર્ચનો અંદાજ — વિગત નીચેના કોષ્ટકમાં">
    <defs><pattern id="fcH" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--kumkum-wash)"/><line x1="0" y1="0" x2="0" y2="6" stroke="var(--kumkum)" stroke-width="2.4"/></pattern></defs>
    <rect x="${cx}" y="${top - 14}" width="${W - cx - 2}" height="${base - top + 14}" class="fc-future"/><text x="${cx + 4}" y="${top - 4}" class="fc-note">${L('અંદાજ →', 'Estimate →')}</text>
    <line x1="${left}" x2="${W - 2}" y1="${base}" y2="${base}" stroke="var(--rule-strong)"/>${bars}
    <polyline points="${line}" class="fc-line"/>
    <g data-marker="rte" data-month="${m.rteM}" class="fc-rtem"><line x1="${rx}" x2="${rx}" y1="${top - 10}" y2="${base}"/><text x="${Math.min(rx + 4, W - 70)}" y="${top + 4}">RTE વળતર${m.rteOut ? ' →' : ''}</text></g></svg></div>
    <div class="legend"><span><i class="lg-fixed"></i>${L('નક્કી (મળી ગયું)', 'Fixed (received)')}</span><span><i class="lg-exp"></i>અપેક્ષિત</span><span><i class="lg-rte"></i>RTE વળતર</span><span><i class="lg-line"></i>ખર્ચ</span><span><i class="lg-tight"></i>તંગ મહિનો</span></div>`;
}
function fcTable(m) {
  return `<div class="tw"><table class="reg fc-t"><caption class="sr-only">${L('મહિના પ્રમાણે આવક, ખર્ચ અને રોકડ અંદાજ', 'Month-wise income, expenses and cash estimate')}</caption><thead><tr><th>મહિનો</th><th class="num">નક્કી</th><th class="num">અપેક્ષિત</th><th class="num">ખર્ચ</th><th class="num">${L('ચોખ્ખું', 'Net')}</th><th class="num">${L('રોકડ (સંચિત)', 'Cash (cumulative)')}</th></tr></thead><tbody>${m.rows.map(r => `<tr class="${r.tight ? 'tight' : ''}${r.past ? ' past' : ''}" data-ym="${r.ym}"><td>${ymLong(r.ym)} ${gu(r.ym.slice(0, 4))}${r.tight ? ' <span class="chip bad">ધ્યાન: તંગ મહિનો</span>' : ''}${r.rte ? ' <span class="chip">RTE</span>' : ''}</td><td class="num">${money(Math.round(r.fixed))}</td><td class="num">${r.past ? '—' : money(Math.round(r.expected + r.rte))}</td><td class="num">${money(r.expense)}</td><td class="num">${r.net < 0 ? '− ' + money(Math.round(-r.net)) : money(Math.round(r.net))}</td><td class="num">${r.cum == null ? '—' : (r.cum < 0 ? '− ' : '') + money(Math.round(Math.abs(r.cum)))}</td></tr>`).join('')}</tbody></table></div>`;
}
function fcSummary(m) {
  const t = m.rows.filter(r => r.tight); const cm = m.rows.find(r => r.cur) || {};
  return `<div class="kpis fc-k"><div class="kpi"><div class="k">${L('આ મહિને આવક (અંદાજ)', 'Income this month (estimate)')}</div><div class="v" data-track="tr.forecast.month">${lakh((cm.fixed || 0) + (cm.expected || 0) + (cm.rte || 0))}</div><div class="s">નક્કી ${lakh(cm.fixed || 0)}</div></div>
    <div class="kpi"><div class="k">બાકી ફી (RTE સિવાય)</div><div class="v">${lakh(m.outstanding)}</div><div class="s">અંદાજે ${gu(92)}% આ વર્ષે મળશે</div></div>
    <div class="kpi ${t.length ? 'bad' : 'ok'}"><div class="k">${L('તંગ મહિના', 'Tight months')}</div><div class="v">${t.length ? gu(t.length) : 'નથી'}</div><div class="s">${t.length ? t.map(r => ymLong(r.ym)).join(', ') : 'અનામત ' + lakh(m.reserve) + 'થી ઉપર'}</div></div></div>`;
}
function fcOut(ro) { const m = forecastModel(fcWhatIf(ro)); const narrow = innerWidth < 640; return fcSummary(m) + `<section class="card mt"><h2>૧૨ મહિનાનો અંદાજ</h2>${fcChart(m, narrow)}</section><section class="card mt"><h2>કોષ્ટક</h2>${fcTable(m)}</section>`; }
const FC_CTL = [['latePct', 'મોડી ચુકવણી', '%', 'late-slider', 'મુદત પછી ભરનાર વાલીઓ'], ['tuitionPct', 'શિક્ષણ ફી ફેરફાર', '%', '', 'FRC મંજૂરી જરૂરી – ડેમો'], ['enrolPct', 'સંખ્યા ફેરફાર', '%', '', 'આગામી હપ્તાથી'], ['rteDelay', 'RTE વળતર મોડું', ' મહિના', 'rte-slider', 'રાજ્ય તરફથી']];
function fcControls(ro) {
  const w = fcWhatIf(ro);
  return `<section class="card fc-ctl" aria-labelledby="fcc-h"><h2 id="fcc-h">${ro ? L('ધારણાઓ (ફક્ત જોવા)', 'Assumptions (view only)') : L('જો આમ થાય તો?', 'What if this happens?')}</h2>${FC_CTL.map(([k, t, u, tour, hint]) => { const [a, b] = FC_LIMITS[k]; return `<div class="fc-row" ${tour ? `data-tour="${tour}"` : ''}><label for="fc-${k}">${t} <span class="xs muted">${hint}</span></label><div class="row" style="flex-wrap:nowrap;gap:10px"><input type="range" id="fc-${k}" min="${a}" max="${b}" step="1" value="${w[k]}" data-inp="fcSet" data-k="${k}" ${ro ? 'disabled' : ''} aria-valuetext="${gu(w[k])}${u}"><input type="number" class="fc-num" min="${a}" max="${b}" step="1" value="${w[k]}" data-inp="fcSet" data-k="${k}" aria-label="${t} (${u.trim()})" ${ro ? 'disabled' : ''}><span class="fc-u" aria-hidden="true">${u.trim()}</span></div></div>`; }).join('')}
    ${ro ? '' : `<button class="btn sm ghost mt" data-act="fcReset">${icon('undo')} ${L('મૂળ ધારણા', 'Original assumption')}</button>`}</section>`;
}
function fcHow() {
  return `<details class="card mt fc-how"><summary><b>${L('આ અંદાજ કેવી રીતે?', 'How is this estimated?')}</b></summary><ul class="small">
    <li>બાકી ફીમાંથી મુદતના મહિને (૭૫ − મોડી)%, પછીના મહિને (૧૭ + મોડી)નો ⅔ ભાગ, ત્યાર પછી ⅓ ભાગ મળે છે; ${gu(8)}% આ વર્ષે નથી મળતા એમ ધાર્યું.</li>
    <li>${L('મુદત વીતી ગયેલી રકમ આ મહિને ભરવાપાત્ર ગણી. RTE વિદ્યાર્થીઓની ફી ગણાતી નથી; રાજ્યનું વળતર અલગ દર્શાવ્યું.', 'Overdue amounts are treated as payable this month. RTE students\' fees are not counted; the State\'s reimbursement is shown separately.')}</li>
    <li>${L('શિક્ષણ ફી અને સંખ્યાનો ફેરફાર ફક્ત આગામી હપ્તા પર લાગે છે. ફી વધારા માટે FRC મંજૂરી જરૂરી (ડેમો).', 'Changes in tuition fee and count apply only to the next instalment. FRC approval is required for fee hikes (demo).')}</li>
    <li>ખર્ચ: ટ્રસ્ટનું માસિક બજેટ (પગાર, વીજળી, વાન). અનામત ${lakh(S.trustBudget.reserve)}થી નીચે જતો મહિનો "તંગ".</li>
    <li>${L('આ મહિનાની શરૂઆતની રોકડ ડેમો માટે ધારેલી છે. અંદાજ છે, હિસાબ નથી.', 'The opening cash of this month is assumed for the demo. An estimate, not accounts.')}</li></ul></details>`;
}
function fcView(ro) {
  return pageHead(ro ? L('આચાર્ય · ફક્ત જોવા', 'Principal · view only') : 'ટ્રસ્ટી', 'આવક અંદાજ ' + demo(), L('અંદાજ છે, હિસાબ નથી. કોઈ બાળકનું નામ નહીં — ફક્ત કુલ.', 'An estimate, not accounts. No child\'s name — totals only.'), `<button class="btn" data-act="fcPrint">${icon('print')} ${L('મીટિંગ માટે છાપો', 'Print for meeting')}</button>`) +
    `<div class="fc-grid"><div>${fcControls(ro)}${fcHow()}</div><div id="fc-out" aria-live="polite">${fcOut(ro)}</div></div>`;
}
VIEWS['trustee/forecast'] = { title: 'આવક અંદાજ', en: 'Cash-flow forecast', render() { return fcView(false); } };
VIEWS['principal/forecast'] = { title: 'આવક અંદાજ', en: 'Cash-flow forecast', render() { return fcView(true); } };
let fcT = null;
INP.fcSet = el => {
  const k = el.dataset.k; const [a, b] = FC_LIMITS[k]; let v = toAscii(el.value).trim(); if (v === '' || v === '-') return; v = clamp(Math.round(+v || 0), a, b);
  SES.forecastWhatIf = Object.assign(fcWhatIf(), { [k]: v }); saveSession();
  $$(`[data-k="${k}"]`).forEach(x => { if (x !== el) x.value = v; if (x.type === 'range') x.setAttribute('aria-valuetext', gu(v) + (k === 'rteDelay' ? ' મહિના' : '%')); });
  cancelAnimationFrame(fcT); fcT = requestAnimationFrame(() => { const o = $('#fc-out'); if (o) { o.innerHTML = fcOut(false); if (typeof rippleScan === 'function') rippleScan(o); } });
};
ACT.fcReset = () => { SES.forecastWhatIf = fcWhatIf(true); saveSession(); rerender(); };
function forecastDoc(ro) {
  const m = forecastModel(fcWhatIf(ro)); const w = m.w;
  return `<div class="doc fc-doc">${wm()}<div class="dh"><b>${esc(brandName())}</b><div class="small">${esc(S.school.trust)}</div><h3 style="margin-top:6px">આવક અંદાજ — ટ્રસ્ટ મીટિંગ (${fmtDate(today())})</h3></div>
    <p class="small"><b>${L('ધારણાઓ:', 'Assumptions:')}</b> મોડી ચુકવણી ${gu(w.latePct)}% · શિક્ષણ ફી ${w.tuitionPct >= 0 ? '+' : '−'}${gu(Math.abs(w.tuitionPct))}% · સંખ્યા ${w.enrolPct >= 0 ? '+' : '−'}${gu(Math.abs(w.enrolPct))}% · RTE વળતર ${gu(w.rteDelay)} મહિના મોડું (${ymLong(m.rteM)}) · અનામત ${money(m.reserve)}</p>
    ${fcChart(m, false)}${fcTable(m).replace('<div class="tw">', '<div>')}
    <p class="fine">${L('અંદાજ છે, હિસાબ નથી — ડેમો. ફી વધારા માટે FRC મંજૂરી જરૂરી. કોઈ વિદ્યાર્થીનું નામ નથી.', 'An estimate, not accounts — demo. FRC approval is required for fee hikes. No student names.')}</p></div>`;
}
ACT.fcPrint = () => { const ro = route().path === 'principal/forecast'; printDoc(forecastDoc(ro)); log('forecast.print', 'આવક અંદાજ છાપ્યો (મીટિંગ)'); save(); };
