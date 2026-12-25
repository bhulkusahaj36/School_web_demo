
/* =========================================================
   TRUSTEE (aggregates only — PS-05)
   ========================================================= */
function monthlyChart(monthly) {
  const ms = Object.keys(monthly).sort(); const vals = ms.map(m => monthly[m].cash + monthly[m].upi + monthly[m].cheque); const mx = Math.max(1, ...vals);
  const W = 340, H = 170, bw = Math.min(30, (W - 40) / ms.length - 8);
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('મહિના પ્રમાણે વસૂલાત', 'Month-wise collection')}">${[0, .5, 1].map(f => `<line x1="30" x2="${W}" y1="${140 - f * 120}" y2="${140 - f * 120}" stroke="var(--rule)" stroke-dasharray="${f ? '2 4' : ''}"/>`).join('')}<text x="30" y="12" font-size="10">મહત્તમ ₹${gu((mx / 1e5).toFixed(1))} લાખ</text>
  ${ms.map((m, i) => { const x = 36 + i * ((W - 40) / ms.length); let y = 140; return ['cash', 'upi', 'cheque'].map((k, j) => { const h = monthly[m][k] / mx * 120; y -= h; return `<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(0, h)}" fill="${['var(--accent)', 'var(--haldi)', 'var(--rule-strong)'][j]}" ${j === 0 ? 'rx="2"' : ''}><title>${MONTHS[+m.slice(5) - 1]}: ${MODE_GU[k]} ${money(monthly[m][k])}</title></rect>`; }).join('') + `<text x="${x + bw / 2}" y="156" text-anchor="middle">${MON_S[+m.slice(5) - 1]}</text>`; }).join('')}</svg></div>
  <div class="legend"><span><i style="background:var(--accent)"></i>રોકડ</span><span><i style="background:var(--haldi)"></i>UPI</span><span><i style="background:var(--rule-strong)"></i>ચેક</span></div>`;
}
VIEWS.trustee = {
  title: 'નાણાકીય ઝલક', en: 'Finance overview',
  render() {
    const f = feeTotals(); const pc = f.due ? f.collected * 100 / f.due : 0; const r = S.rteReimbursement.find(x => x.year === AYS()); const df = defaulters();
    const tot = f.mode.cash + f.mode.upi + f.mode.cheque; const bf = S.buildingFund; const raised = bf.raisedBefore + sum(S.donations.filter(d => d.purpose === 'building').map(d => d.amount));
    return pageHead('શૈક્ષણિક વર્ષ ' + gu(AYS()), 'નાણાકીય ઝલક', L('દરેક ચુકવણી પછી તરત અપડેટ થાય છે. માત્ર સારાંશ — કોઈ બાળકનું નામ નહીં.', 'Updates right after every payment. Summary only — no child\'s name.')) + `
    <div class="kpis"><div class="kpi"><div class="k">${L('વાર્ષિક અપેક્ષિત ફી', 'Expected annual fees')} <span class="xs">(RTE સિવાય)</span></div><div class="v">${money(f.expected)}</div><div class="s">આજ સુધી ભરવાપાત્ર ${money(f.due)}</div></div>
    <div class="kpi ok"><div class="k">${L('મળેલ ફી', 'Fees received')}</div><div class="v" id="t-coll" data-track="tr.collected" data-tour="tr-collected">${money(f.collected)}</div><div class="s">${gu(f.receipts)} પાવતી</div></div>
    <div class="kpi bad"><div class="k">બાકી (મુદત વીતી)</div><div class="v" data-track="tr.outstanding">${money(sum(Object.values(df.by).map(x => x.amount)))}</div><div class="s">${gu(sum(Object.values(df.by).map(x => x.count)))} વિદ્યાર્થી</div></div>
    <div class="kpi"><div class="k">વસૂલાત</div><div class="v">${gu(Math.round(pc))}%</div>${bdots(pc, 'ok')}</div></div>
    <div class="g2 mt" style="align-items:start"><section class="card"><h2>${L('મહિના પ્રમાણે વસૂલાત', 'Month-wise collection')}</h2>${monthlyChart(f.monthly)}</section>
    <section class="card"><h2 id="trustee-mode-heading">${L('ચુકવણી રીત', 'Payment mode')}</h2><div class="stack-bar" role="img" aria-label="રોકડ ${pctS(f.mode.cash, tot)}, UPI ${pctS(f.mode.upi, tot)}, ચેક ${pctS(f.mode.cheque, tot)}"><i style="width:${f.mode.cash * 100 / tot}%;background:var(--accent)"></i><i style="width:${f.mode.upi * 100 / tot}%;background:var(--haldi)"></i><i style="width:${f.mode.cheque * 100 / tot}%;background:var(--rule-strong)"></i></div>
      <div class="tw mt" role="region" aria-labelledby="trustee-mode-heading"><table class="reg trustee-summary"><tbody>${['cash', 'upi', 'cheque'].map(k => `<tr><td>${MODE_GU[k]}</td><td class="num">${money(f.mode[k])}</td><td class="num">${pctS(f.mode[k], tot)}</td></tr>`).join('')}</tbody></table></div>
      <h3 id="trustee-heads-heading" class="mt2">ફી પ્રકાર પ્રમાણે</h3><div class="tw" role="region" aria-labelledby="trustee-heads-heading"><table class="reg trustee-summary"><tbody>${Object.entries(f.heads).map(([h, v]) => `<tr><td>${HEAD_GU[h]}${h === 'tuition' ? ' (રાહત બાદ)' : ''}</td><td class="num">${money(v)}</td></tr>`).join('')}</tbody></table></div>
      <p class="small mt mb0">ફી રાહત: <b>${money(f.concT)}</b> (${gu(f.concN)} વિદ્યાર્થી) · આગામી વર્ષ પ્રવેશ ફી: ${money(f.nextYear)} (${gu(f.nextYearN)})</p></section>
    <section class="card"><h2 id="trustee-rte-heading">${L('રાજ્ય તરફથી મળવાપાત્ર (RTE)', 'Receivable from the State (RTE)')} ${demo()}</h2><div class="tw" role="region" aria-labelledby="trustee-rte-heading"><table class="reg trustee-summary"><tbody><tr><td>RTE વિદ્યાર્થીઓ</td><td class="num">${gu(r.students)}</td></tr><tr><td>${L('દાવો કરેલ', 'Claimed')}</td><td class="num">${money(r.claimedAmount)}</td></tr><tr><td>મળેલ</td><td class="num">${money(r.receivedAmount)}</td></tr><tr><td>બાકી</td><td class="num">${money(r.students * r.ratePerStudent - r.receivedAmount)}</td></tr><tr><td>સ્થિતિ</td><td>${rteStatusChip(r.status)}</td></tr></tbody></table></div><p class="xs muted mt mb0">વિદ્યાર્થી દીઠ ${money(r.ratePerStudent)} — કાલ્પનિક દર, સાચો સરકારી દર નથી.</p></section>
    <section class="card"><h2>મકાન ભંડોળ</h2><p class="display" style="font-size:1.6rem;margin:0">${money(raised)} <span class="small muted">/ ${money(bf.target)}</span></p>${bdots(raised * 100 / bf.target, 'haldi')}<p class="small muted mt">${gu(Math.round(raised * 100 / bf.target))}% · દાન વિગત "સંખ્યા અને દાન" ટૅબમાં.</p></section></div>`;
  }
};
function rteStatusChip(s) { return `<span class="chip ${s === 'received' ? 'ok' : s === 'claimed' ? 'warn' : ''}">${s === 'received' ? icon('check') + ' રકમ મળી' : s === 'claimed' ? 'દાવો મોકલ્યો' : L('દાવો બાકી', 'Claim pending')}</span>`; }
VIEWS['trustee/defaulters'] = {
  title: 'બાકીદારો', en: 'Fees overdue',
  render() {
    const df = defaulters(); const rows = Object.entries(df.by).sort((a, b) => a[0] - b[0]);
    return pageHead('સારાંશ', 'બાકીદારો (ધોરણ પ્રમાણે)', L('ટ્રસ્ટીને માત્ર સંખ્યા અને રકમ — નામ કારકુન અને આચાર્ય પાસે રહે છે.', 'Trustees see only counts and amounts — names stay with the Clerk and Principal.')) + `<div class="tw"><table class="reg"><thead><tr><th>ધોરણ</th><th class="num">${L('મુદત વીતી હોય તેવા વિદ્યાર્થી', 'Students whose fees are overdue')}</th><th class="num">${L('અંદાજિત બાકી', 'Estimated dues')}</th></tr></thead><tbody>${rows.map(([s, x]) => `<tr><td>${stdName(s)}</td><td class="num">${gu(x.count)}</td><td class="num">${money(x.amount)}</td></tr>`).join('')}</tbody><tfoot><tr><td>કુલ</td><td class="num">${gu(sum(rows.map(r => r[1].count)))}</td><td class="num">${money(sum(rows.map(r => r[1].amount)))}</td></tr></tfoot></table></div>`;
  }
};
VIEWS['trustee/hiring'] = {
  title: 'ભરતી મંજૂરી', en: 'Hiring approval',
  render() {
    const pend = S.applications.filter(a => a.status === 'trustee'); const later = S.applications.filter(a => ['offer', 'joined'].includes(a.status));
    return pageHead('ટ્રસ્ટ મંડળ', 'ભરતી મંજૂરી', L('આચાર્યએ ભલામણ કરેલ ઉમેદવાર — પગાર અને જગ્યા મંજૂર કરો.', 'Candidate recommended by Principal — approve salary and post.')) + `<div class="note">${esc(HIRE_NOTE)}</div>
    <div class="g2 mt">${pend.map(a => { const tot = a.rubric ? sum(Object.values(a.rubric)) : 0; return `<section class="card"><div class="card-h"><h2>${esc(a.name)}</h2><span class="chip warn">મંજૂરી બાકી</span></div><p class="small muted">${esc((vacBy(a.vacancyId) || {}).title || '')}</p><table class="reg wrap"><tbody><tr><td>લાયકાત</td><td>${esc(a.qualification)} · ${esc(a.tet)}</td></tr><tr><td>અનુભવ</td><td>${gu(a.exp)} વર્ષ</td></tr><tr><td>મૂલ્યાંકન</td><td>${gu(tot)} / ${gu(20)}</td></tr><tr><td>સૂચિત પગાર</td><td><b>${money(a.salary)}</b> / માસ</td></tr></tbody></table><button class="btn pri mt" data-act="jobOpen" data-id="${a.id}">નિર્ણય લો</button></section>`; }).join('') || `<div class="card empty">${kolamEmpty()}<p>કોઈ ભરતી મંજૂરી બાકી નથી.</p></div>`}</div>
    <section class="card mt"><h2>${L('મંજૂર થયેલ', 'Approved')}</h2>${later.length ? `<ul class="list">${later.map(a => `<li><div class="grow"><b>${esc(a.name)}</b> — ${esc((vacBy(a.vacancyId) || {}).title || '')} · ${money(a.salary)} <span class="chip ok">${JOB_LABEL[a.status]}</span></div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${L('હજી કોઈ નથી.', 'None yet.')}</p></div>`}</section>`;
  }
};
VIEWS['trustee/rte'] = {
  title: 'RTE વળતર', en: 'RTE reimbursement',
  render() { return pageHead('ડેમો', L('RTE વળતર — રાજ્ય તરફથી મળવાપાત્ર', 'RTE reimbursement — receivable from the State'), 'RTE ૧૨(૧)(ગ) હેઠળ પ્રવેશ મેળવેલ બાળકોની ફી રાજ્ય ભરપાઈ કરે છે. માત્ર સારાંશ.') + rteYears(false); }
};
function rteYears(editable) {
  return `<div class="tw"><table class="reg"><thead><tr><th>વર્ષ</th><th class="num">વિદ્યાર્થી</th><th class="num">${L('દર (કાલ્પનિક)', 'Rate (fictional)')}</th><th class="num">દાવો</th><th class="num">મળેલ</th><th>સ્થિતિ</th>${editable ? '<th></th>' : ''}</tr></thead><tbody>${S.rteReimbursement.map((r, i) => `<tr><td>${gu(r.year)}</td><td class="num">${gu(r.students)}</td><td class="num">${money(r.ratePerStudent)}</td><td class="num">${money(r.claimedAmount)}${r.claimedOn ? `<br><span class="xs muted">${fmtDate(r.claimedOn)}</span>` : ''}</td><td class="num">${money(r.receivedAmount)}${r.receivedOn ? `<br><span class="xs muted">${fmtDate(r.receivedOn)}</span>` : ''}</td><td>${rteStatusChip(r.status)}</td>${editable ? `<td>${r.status === 'not_claimed' ? `<button class="btn sm" data-act="rteClaim" data-i="${i}">દાવો મોકલ્યો</button>` : r.status === 'claimed' ? `<button class="btn sm ok" data-act="rteRecv" data-i="${i}">રકમ મળી</button>` : '—'}</td>` : ''}</tr>`).join('')}</tbody></table></div><p class="xs muted mt">${demo()} ${L('કોઈ સરકારી પોર્ટલ સાથે જોડાણ નથી. દર કાલ્પનિક છે.', 'No connection to any government portal. Rates are fictional.')}</p>`;
}
VIEWS['trustee/enrolment'] = {
  title: 'સંખ્યા અને દાન', en: 'Enrolment & donations',
  render() {
    const tr = S.enrolTrend.slice(); tr[tr.length - 1] = [tr[tr.length - 1][0], totalStudents()]; const mn = 360, mx = 420; const W = 320, H = 150;
    const pts = tr.map(([y, v], i) => [30 + i * ((W - 50) / (tr.length - 1)), 130 - (v - mn) / (mx - mn) * 110]);
    const pipe = {}; S.enquiries.forEach(e => pipe[e.status] = (pipe[e.status] || 0) + 1);
    const bySt = [1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, sum(S.sections.filter(s => s.std === n).map(secCount))]);
    return pageHead('વલણ', 'સંખ્યા અને દાન', '') + `<div class="g2" style="align-items:start"><section class="card"><h2>૫ વર્ષની વિદ્યાર્થી સંખ્યા</h2><div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('વિદ્યાર્થી સંખ્યાનું વલણ', 'Student count trend')}"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/><text x="${p[0]}" y="${p[1] - 10}" text-anchor="middle" font-weight="700" fill="var(--ink)">${gu(tr[i][1])}</text><text x="${p[0]}" y="146" text-anchor="middle">${gu(tr[i][0])}</text>`).join('')}</svg></div></section>
    <section class="card"><h2>પ્રવેશ ${gu(S.meta.nextAdmissionYear)} — અરજીઓની સ્થિતિ</h2><table class="reg"><tbody>${Object.entries(ENQ_LABEL).map(([k, t]) => `<tr><td>${t}</td><td class="num">${gu(pipe[k] || 0)}</td></tr>`).join('')}</tbody><tfoot><tr><td>${L('કુલ પૂછપરછ', 'Total enquiries')}</td><td class="num">${gu(S.enquiries.length)}</td></tr></tfoot></table></section>
    <section class="card"><h2>ધોરણ પ્રમાણે</h2><div class="hbars">${bySt.map(([n, c]) => `<div class="hbar"><span>ધો. ${gu(n)}</span><span class="tr"><i style="width:${c / 60 * 100}%"></i></span><span class="v">${gu(c)}</span></div>`).join('')}</div><p class="small mt mb0">કુલ <b>${gu(totalStudents())}</b></p></section>
    <section class="card"><h2>${L('દાન રજિસ્ટર', 'Donation register')} <span class="xs muted">${L('(કાલ્પનિક દાતાઓ)', '(fictional donors)')}</span></h2><ul class="list">${S.donations.map(d => `<li><div class="grow"><b>${esc(d.donor)}</b> <span class="small muted">${esc(d.village)}</span><div class="meta">${{ building: 'મકાન ભંડોળ', library: 'પુસ્તકાલય', prize: 'ઇનામ ભંડોળ' }[d.purpose]} · ${fmtDate(d.date)} · ${gu(d.receiptNo)}</div></div><b>${money(d.amount)}</b></li>`).join('')}</ul><p class="xs muted mb0">${L('કર-મુક્તિ વિગત ડેમોમાં નથી.', 'Tax-exemption details are not in the demo.')}</p></section></div>`;
  }
};
VIEWS['trustee/notices'] = { title: 'સૂચનાઓ', en: 'Notices', render() { return pageHead('ટ્રસ્ટી', 'સૂચનાઓ', '') + noticesView('trustee'); } };

/* =========================================================
   CLERK (મહેશભાઈ પંચાલ)
   ========================================================= */
VIEWS.clerk = {
  title: 'પ્રવેશ', en: 'Admissions',
  render() {
    const q = (UI.enqQ || '').toLowerCase(); const fs = UI.enqStd || '';
    const list = S.enquiries.filter(e => (!fs || String(e.stdSought) === fs) && (!q || (e.id + ' ' + e.childName + ' ' + toAscii(e.id)).toLowerCase().includes(toAscii(q))));
    const cols = [['submitted', 'નવી'], ['doc_check', 'દસ્તાવેજ ચકાસણી'], ['principal_review', 'આચાર્ય પાસે'], ['approved', 'મંજૂર — ફી બાકી'], ['waitlisted', 'રાહ યાદી / અસ્વીકાર'], ['admitted', 'પ્રવેશ નિશ્ચિત']];
    return pageHead('પ્રવેશ ' + gu(S.meta.nextAdmissionYear), L('પ્રવેશ પૂછપરછ યાદી', 'Admission enquiry list'), L('કાર્ડ ખોલો → દસ્તાવેજ ટિક કરો → આચાર્યને મોકલો → મંજૂર થાય પછી GR આપો.', 'Open card → tick documents → send to Principal → issue GR after approval.')) +
      `<div class="fgrid two" style="max-width:640px"><div class="f"><label for="eqq">${L('શોધો (નામ / નંબર)', 'Search (name / number)')}</label><input id="eqq" type="search" value="${esc(UI.enqQ || '')}" data-inp="enqQ"></div><div class="f"><label for="eqs">ધોરણ</label><select id="eqs" data-chg="enqStd"><option value="">બધાં</option>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${fs === String(n) ? 'selected' : ''}>${stdName(n)}</option>`).join('')}</select></div></div>
      <div class="kanban mt" id="enqk">${cols.map(([k, t]) => { const it = list.filter(e => e.status === k || (k === 'waitlisted' && e.status === 'rejected')); return `<div class="kcol"><h3><span>${t}</span><span>${gu(it.length)}</span></h3>${it.map(e => `<button class="kitem" data-act="enqOpen" data-id="${e.id}"><b>${esc(e.childName)}</b><span class="xs muted">${gu(esc(e.id))}</span><span class="meta"><span class="chip">ધો. ${gu(e.stdSought)}</span>${e.docs.birth === 'pending' && k !== 'submitted' ? '<span class="chip warn">જન્મનો દાખલો બાકી</span>' : ''}${e.gr ? `<span class="chip ok">GR ${gu(e.gr)}</span>` : ''}${e.status === 'rejected' ? '<span class="chip bad">અસ્વીકાર</span>' : ''}</span></button>`).join('') || `<p class="xs muted" style="text-align:center;padding:12px 0">ખાલી</p>`}</div>`; }).join('')}</div>`;
  }
};
INP.enqQ = el => { UI.enqQ = el.value; const pos = el.selectionStart; rerender(); const n = $('#eqq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
CHG.enqStd = el => { UI.enqStd = el.value; rerender(); };
function enqDetail(e) {
  const editable = ['doc_check'].includes(e.status);
  let act = '';
  if (e.status === 'doc_check') act = `<div class="f mt"><label for="cnote">${L('કચેરીની નોંધ (અરજદારને દેખાશે)', 'Office note (visible to applicant)')}</label><input id="cnote" type="text" maxlength="120" value="${esc(e.clerkNote)}" placeholder="${L('દા.ત. જન્મનો દાખલો પછી આપશે', 'e.g. will give birth certificate later')}"></div><button class="btn pri mt" data-act="enqToPrincipal" data-id="${e.id}">${icon('send')} આચાર્યને મોકલો</button><p class="xs muted">દસ્તાવેજ બાકી હોય તો પણ મોકલી શકાય (RTE કલમ ૧૪).</p>`;
  if (e.status === 'approved') { const std1 = e.stdSought === S.settings.rteEntryStd; act = `<h3 class="mt">પ્રવેશ નિશ્ચિત કરો</h3><p class="small">આગામી GR નં.: <b>${gu(S.meta.counters.gr + 1)}</b></p><fieldset style="border:0;padding:0"><legend class="flabel">પ્રવેશ ફી (${money(500)})</legend><label class="check"><input type="radio" name="admfee" value="cash" checked> રોકડ લીધી</label><label class="check"><input type="radio" name="admfee" value="upi"> UPI</label><label class="check"><input type="radio" name="admfee" value="later"> પછી લેશું</label>${std1 ? '<label class="check"><input type="radio" name="admfee" value="rte"> રાજ્ય ઓનલાઈન RTE ફાળવણી — ફી ₹૦</label>' : ''}</fieldset><button class="btn pri mt" data-act="enqAdmit" data-id="${e.id}">${icon('check')} પ્રવેશ નિશ્ચિત કરો</button>`; }
  return `<p class="small muted">${gu(esc(e.id))} · ${fmtDT(e.createdAt)}</p><span class="chip ${ENQ_CHIP[e.status]}">${ENQ_LABEL[e.status]}</span>
  <table class="reg wrap mt" style="font-stretch:100%"><tbody><tr><th>બાળક</th><td>${esc(e.childName)} (${e.gender === 'F' ? 'છોકરી' : 'છોકરો'})</td></tr><tr><th>જન્મ તારીખ</th><td>${fmtDate(e.dob)} · ૧ જૂને ${gu(ageOn(e.dob, (S.meta.ay + 1) + '-06-01'))} વર્ષ</td></tr><tr><th>ધોરણ</th><td>${gu(e.stdSought)}</td></tr><tr><th>વાલી</th><td>${esc(e.parentName)}</td></tr><tr><th>મોબાઇલ</th><td>${phoneHtml(e.mobile, 'enquiry', e.id)}</td></tr><tr><th>ગામ</th><td>${esc(e.village)}</td></tr>${e.prevSchool ? `<tr><th>અગાઉની શાળા</th><td>${esc(e.prevSchool)}</td></tr>` : ''}${e.message ? `<tr><th>સંદેશ</th><td>${esc(e.message)}</td></tr>` : ''}${e.decisionNote ? `<tr><th>આચાર્યનું કારણ</th><td>${esc(e.decisionNote)}</td></tr>` : ''}</tbody></table>
  <h3 class="mt">દસ્તાવેજ</h3><div class="tw"><table class="reg"><tbody>${DOCS.map(([k, t]) => `<tr><td style="white-space:normal">${esc(t)}</td><td>${editable ? `<select data-chg="enqDoc" data-id="${e.id}" data-k="${k}" aria-label="${esc(t)}" style="min-height:38px;padding:4px 8px">${[['received', 'મળ્યું'], ['pending', 'બાકી'], ['na', 'લાગુ નથી']].map(([v, l]) => `<option value="${v}" ${e.docs[k] === v ? 'selected' : ''}>${l}</option>`).join('')}</select>` : (e.docs[k] === 'received' ? icon('check') + ' મળ્યું' : e.docs[k] === 'na' ? 'લાગુ નથી' : icon('clock') + ' બાકી')}</td></tr>`).join('')}</tbody></table></div>${act}
  <details class="mt"><summary class="small" style="cursor:pointer">ઇતિહાસ</summary><ol class="tl small mt">${e.history.map(h => `<li><time>${fmtDT(h.at)} · ${esc((ROLES[h.by] || {}).gu || h.by)}</time>${ENQ_LABEL[h.status]}${h.note ? ' — ' + esc(h.note) : ''}</li>`).join('')}</ol></details>`;
}
ACT.enqOpen = el => {
  const e = S.enquiries.find(x => x.id === el.dataset.id);
  if (e.status === 'submitted') { if (!localWrite(() => { moveEnq(e, 'doc_check', '', 'clerk'); log('admission.doc_check', `${e.childName} — દસ્તાવેજ ચકાસણી શરૂ`, e.id); })) return; }
  openDlg(esc(e.childName), enqDetail(e), '', { wide: true, onClose: () => rerender() });
};
CHG.enqDoc = el => { const e = S.enquiries.find(x => x.id === el.dataset.id); const was = e.docs[el.dataset.k]; if (!localWrite(() => { e.docs[el.dataset.k] = el.value; })) el.value = was; };
ACT.enqToPrincipal = el => {
  const e = S.enquiries.find(x => x.id === el.dataset.id);
  if (!localWrite(() => {
  e.clerkNote = ($('#cnote').value || '').trim().slice(0, 120);
  if (!moveEnq(e, 'principal_review', e.clerkNote, 'clerk')) return false;
  notify('principal', 'admission', e.id, `પ્રવેશ મંજૂરી માટે: ${e.childName} (ધો. ${gu(e.stdSought)})`, '#/principal/admissions'); log('admission.principal_review', `${e.childName} — આચાર્યને મોકલી`, e.id);
  })) return;
  openDlg(esc(e.childName), enqDetail(e), '', { wide: true, onClose: () => rerender() }); toast('આચાર્યને મોકલી', 'ok');
};
ACT.enqAdmit = el => {
  const e = S.enquiries.find(x => x.id === el.dataset.id); const fee = ($('input[name=admfee]:checked') || {}).value || 'later';
  let gr, p = null;
  if (!localWrite(() => {
  if (!moveEnq(e, 'admitted', '', 'clerk')) return false;
  gr = ++S.meta.counters.gr; e.gr = gr; e.rte = fee === 'rte';
  const parts = e.childName.trim().split(/\s+/);
  const s = { id: 'N' + gr, gr, name: parts[0], fatherName: parts.length > 2 ? parts[1] : '', surname: parts.length > 1 ? parts[parts.length - 1] : '', motherName: '', gender: e.gender, dob: e.dob, sectionId: 'NEW', std: e.stdSought, year: S.meta.nextAdmissionYear, admittedOn: today(), admittedStd: e.stdSought, rte: e.rte, category: '', birthPlace: '', prevSchool: e.prevSchool, parentPhone: e.mobile, leftOn: null, enquiryId: e.id };
  S.newStudents.push(s);
  S.feeLedger[s.id] = { year: S.meta.nextAdmissionYear, std: e.stdSought, van: null, rte: e.rte, heads: { admission: 500 }, concession: null, installments: [{ no: 0, due: today(), breakup: e.rte ? {} : { admission: 500 }, amount: e.rte ? 0 : 500, paid: 0, free: e.rte }] };
  if (fee === 'cash' || fee === 'upi') { const it = S.feeLedger[s.id].installments[0]; it.paid = 500; p = { receiptNo: nextReceiptNo(S.meta.nextAdmissionYear), studentId: s.id, year: S.meta.nextAdmissionYear, items: [{ no: 0, amount: 500, head: 'admission' }], amount: 500, mode: fee, ref: '', channel: 'counter', by: 'C01', at: nowISO(), printCount: 0 }; p.check = payCheck(p); S.payments.push(p); }
  sendSms(e.mobile, `આનંદવન શાળા: ${e.childName}નો પ્રવેશ નિશ્ચિત. GR નં. ${gu(gr)}. સ્વાગત છે!`, 'admission');
  notify('principal', 'admission', e.id, `પ્રવેશ નિશ્ચિત: ${e.childName} — GR ${gu(gr)}`, '#/principal/admissions');
  notify('trustee', 'admission', e.id, `નવો પ્રવેશ ${gu(S.meta.nextAdmissionYear)}: ધો. ${gu(e.stdSought)}`, '#/trustee/enrolment');
  log('admission.admitted', `${e.childName} — GR ${gr}`, e.id);
  })) return;
  toast(`પ્રવેશ નિશ્ચિત · GR નં. ${gu(gr)}`, 'ok');
  if (p) openDlg('પ્રવેશ નિશ્ચિત · GR ' + gu(gr), `<div class="preview">${receiptDoc(p)}</div>`, `<button class="btn ghost" data-act="closeDlg">બંધ કરો</button><button class="btn pri" data-act="printReceipt" data-no="${p.receiptNo}">${icon('print')} પાવતી છાપો</button>`, { wide: true, onClose: () => rerender() });
  else { closeDlg(); rerender(); }
};

/* fee counter (CLK-03) */
function searchStudents(q) {
  q = toAscii(q || '').trim().toLowerCase(); if (!q) return [];
  return S.students.filter(s => !s.leftOn).concat(S.newStudents).filter(s => (fullName(s) + ' ' + s.gr + ' ' + (s.roll || '') + ' ' + s.surname).toLowerCase().includes(q) || String(s.gr) === q || String(s.roll) === q || (/^\d{4}$/.test(q) && String(s.parentPhone || '').replace(/\D/g, '').endsWith(q))).slice(0, 8);
}
VIEWS['clerk/fees'] = {
  title: 'ફી કાઉન્ટર', en: 'Fee counter',
  render() {
    const s = UI.counterSid ? stu(UI.counterSid) : null; const res = searchStudents(UI.counterQ);
    const df = defaulters();
    let panel = `<div class="empty">${kolamEmpty()}<p>${L('નામ, GR કે રોલ નંબરથી વિદ્યાર્થી શોધો.', 'Find student by name, GR or roll number.')}</p></div>`;
    if (s) {
      const l = ledger(s.id); const free = l && l.installments.every(i => i.free);
      const open = l ? l.installments.filter(it => it.amount - it.paid > 0) : []; const pre = open.filter(it => it.due <= today() || open[0] === it);
      panel = `<div class="card-h"><h2>${esc(fullName(s))}</h2><button class="btn sm ghost" data-act="counterClear">બદલો</button></div><p class="small muted">GR ${gu(s.gr)} · ધો. ${s.sectionId === 'NEW' ? gu(s.std) + ' (નવો)' : secLabel(s.sectionId)} ${s.rte ? '<span class="chip info">RTE — ફી ₹૦</span>' : ''} ${l && l.van ? '· વાન ઝોન ' + l.van : ''}</p>
      ${!l ? '<p>આ વિદ્યાર્થીનું ફી ખાતું નથી.</p>' : free ? `<div class="note info">RTE ૧૨(૧)(ગ) — કોઈ ફી બાકી નથી.${s.van ? ' વાન પસંદ કરી છે — ચકાસો.' : ''}</div>` : `<form data-form="counter" novalidate><input type="hidden" name="sid" value="${s.id}">
        <div class="tw"><table class="reg"><thead><tr><th>હપ્તો</th><th>મુદત</th><th class="num">બાકી</th><th>સ્થિતિ</th></tr></thead><tbody>${l.installments.map(it => { const left = it.amount - it.paid; return `<tr><td><label class="check" style="min-height:32px"><input type="checkbox" name="inst" value="${it.no}" data-chg="ctrAmt" ${pre.includes(it) && left > 0 ? 'checked' : ''} ${left <= 0 ? 'disabled' : ''}> ${it.no ? 'હપ્તો ' + gu(it.no) : 'પ્રવેશ'}</label></td><td>${fmtDate(it.due)}</td><td class="num">${money(left)}</td><td>${instChip(it)}</td></tr>`; }).join('')}</tbody></table></div>
        <div class="fgrid two mt"><div class="f"><label for="ct-amt">રકમ (₹)</label><input id="ct-amt" name="amount" type="text" inputmode="numeric" value="${gu(sum(pre.map(it => it.amount - it.paid)))}"><div class="hint">${L('આંશિક રકમ પણ ચાલશે.', 'A partial amount is also fine.')}</div></div>
        <fieldset class="f" style="border:0;padding:0;margin:0"><legend class="flabel">રીત</legend><div class="row">${['cash', 'upi', 'cheque'].map((m, i) => `<label class="check" style="border:1px solid var(--rule-strong);border-radius:10px;padding:0 10px"><input type="radio" name="mode" value="${m}" ${i === 0 ? 'checked' : ''}> ${MODE_GU[m]}</label>`).join('')}</div></fieldset>
        <div class="f span2"><label for="ct-ref">${L('સંદર્ભ નંબર (UPI નંબર / ચેક નં. અને બેંક)', 'Reference number (UPI number / cheque no. and bank)')}</label><input id="ct-ref" name="ref" type="text" maxlength="60"></div></div>
        <div class="act-bar"><span><span class="small muted">કુલ</span> <b id="ct-tot" aria-live="polite">${money(sum(pre.map(it => it.amount - it.paid)))}</b></span><button class="btn pri" type="submit" aria-keyshortcuts="Control+Enter">${icon('print')} પાવતી બનાવો</button></div><p class="xs muted mb0">${L('Ctrl+Enter = પાવતી બનાવો અને છાપો.', 'Ctrl+Enter = create receipt and print.')}</p></form>`}`;
    }
    return pageHead('કાઉન્ટર', 'ફી કાઉન્ટર', L('શોધો → પસંદ કરો → પાવતી. ગુજરાતી કે અંગ્રેજી અંક ચાલશે.', 'Search → select → receipt. Gujarati or English digits are fine.')) + `<div class="g2" style="align-items:start"><section class="card"><div class="f"><label for="ctq">વિદ્યાર્થી શોધો</label><div class="searchf">${icon('search')}<input id="ctq" type="search" value="${esc(UI.counterQ || '')}" data-inp="ctrQ" placeholder="નામ, GR કે મોબાઇલના છેલ્લા ૪" autocomplete="off" enterkeyhint="go"></div><div class="hint">${L('Enter = પહેલું પરિણામ પસંદ કરો', 'Enter = select first result')}</div></div>
      <ul class="list" id="ctres">${res.map(x => `<li><button class="btn ghost block" style="justify-content:flex-start" data-act="counterPick" data-id="${x.id}">${esc(fullName(x))} <span class="xs muted">GR ${gu(x.gr)} · ${x.sectionId === 'NEW' ? 'નવો' : secLabel(x.sectionId)}</span></button></li>`).join('')}${UI.counterQ && !res.length ? `<li class="empty" style="display:block">કોઈ વિદ્યાર્થી મળ્યો નથી.</li>` : ''}</ul></section><section class="card">${panel}</section></div>
      <section class="card mt"><div class="card-h"><h2>બાકીદાર યાદી — ૫-અ</h2><span class="xs muted">અન્ય વર્ગો: સારાંશ (${gu(sum(Object.values(df.by).map(x => x.count)) - df.names.length)} વિદ્યાર્થી)</span></div>${df.names.length ? `<ul class="list">${df.names.map(x => `<li><div class="grow"><b>${esc(fullName(x.s))}</b> <span class="small muted">GR ${gu(x.s.gr)}</span><div class="small">મુદત વીતી: <b>${money(x.overdue)}</b></div><div class="row mt">${waPair(`આનંદવન શાળા: ${x.s.name}ની ફીનો હપ્તો ${money(x.overdue)} બાકી છે. અનુકૂળતાએ કચેરીમાં (સોમ–શનિ ૧૧–૧) અથવા પોર્ટલ પરથી ભરશો. આભાર.`, true)}<button class="btn sm" data-act="counterPick" data-id="${x.s.id}">${L('કાઉન્ટર પર ખોલો', 'Open at counter')}</button></div></div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>૫-અમાં કોઈ બાકીદાર નથી.</p></div>`}<p class="xs muted mb0">${L('યાદ-સંદેશમાં ફોન નંબર ભરાતો નથી — વાલી પસંદ કરીને મોકલો.', 'The phone number is not filled in the reminder message — select the parents and send.')}</p></section>`;
  }
};
INP.ctrQ = el => { UI.counterQ = el.value; const res = searchStudents(el.value); $('#ctres').innerHTML = res.map(x => `<li><button class="btn ghost block" style="justify-content:flex-start" data-act="counterPick" data-id="${x.id}">${esc(fullName(x))} <span class="xs muted">GR ${gu(x.gr)} · ${x.sectionId === 'NEW' ? 'નવો' : secLabel(x.sectionId)}</span></button></li>`).join('') + (el.value && !res.length ? '<li class="empty" style="display:block">કોઈ વિદ્યાર્થી મળ્યો નથી.</li>' : ''); };
ACT.counterPick = el => { UI.counterSid = el.dataset.id; UI.ctrFocusAmt = true; if (ledger(el.dataset.id)) auditView('feeLedger', el.dataset.id, ['fees']); if (location.hash !== '#/clerk/fees') go('clerk/fees'); else rerender(); };
VIEWS['clerk/fees'].after = () => {
  const q = $('#ctq'); const amt = $('#ct-amt');
  if (UI.ctrFocusAmt && amt) { UI.ctrFocusAmt = false; amt.focus(); amt.select(); } else if (q && !UI.counterSid) q.focus({ preventScroll: true });
  if (q) q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('#ctres [data-act=counterPick]'); if (b) ACT.counterPick(b); } });
  const f = $('form[data-form=counter]'); if (f) { f.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); UI.ctrPrint = true; f.requestSubmit(); } }); f.addEventListener('input', e => { if (e.target.name === 'amount') { const v = toAscii(e.target.value).replace(/[\s,₹]/g, ''); $('#ct-tot').textContent = /^\d+$/.test(v) ? money(+v) : '—'; } }); }
};
ACT.counterClear = () => { UI.counterSid = null; rerender(); };
CHG.ctrAmt = el => { const f = el.form; const l = ledger(f.sid.value); const nos = $$('input[name=inst]:checked', f).map(x => +x.value); const t = sum(l.installments.filter(it => nos.includes(it.no)).map(it => it.amount - it.paid)); $('#ct-amt').value = gu(t); $('#ct-tot').textContent = money(t); };
FORMS.counter = (form, d) => {
  const sid = d.sid; const nos = [].concat(d.inst || []).map(Number).sort(); const rawAmt = toAscii(d.amount || '').replace(/[\s,₹]/g, ''); const amt = /^\d+$/.test(rawAmt) ? +rawAmt : NaN; const l = ledger(sid); const max = sum(l.installments.filter(it => nos.includes(it.no)).map(it => it.amount - it.paid));
  const wantPrint = UI.ctrPrint; UI.ctrPrint = false;
  if (!nos.length) return toast('હપ્તો પસંદ કરો', 'bad'); if (!Number.isFinite(amt) || amt <= 0 || amt > max) { fieldErr(form, 'amount', `₹૧ થી ${money(max)} વચ્ચેની રકમ ફક્ત અંકમાં લખો.`); return; }
  if (d.mode !== 'cash' && !String(d.ref || '').trim()) { fieldErr(form, 'ref', 'UPI / ચેક માટે સંદર્ભ જરૂરી.'); return; }
  let p; if (!localWrite(() => { p = recordPayment(sid, nos, amt, d.mode, String(d.ref || '').trim().slice(0, 60), 'counter'); })) return;
  openDlg('પાવતી ' + gu(p.receiptNo), `<div class="preview">${receiptDoc(p)}</div>`, `<button class="btn ghost" data-act="closeDlg">બંધ કરો</button><button class="btn pri" data-act="printReceipt" data-no="${p.receiptNo}">${icon('print')} છાપો</button>`, { wide: true, onClose: () => rerender() });
  if (wantPrint) { printDoc(receiptDoc(p)); p.printCount++; audit('print', 'receipt', p.studentId, { note: p.receiptNo }); save(); }
  toast(`${money(p.amount)} જમા · પાવતી ${gu(p.receiptNo)}`, 'ok');
};
VIEWS['clerk/receipts'] = {
  title: 'રોજમેળ', en: 'Day book',
  render() {
    const T = today(); const td = S.payments.filter(p => p.at.slice(0, 10) === T); const all = S.payments.slice().reverse().slice(0, 40);
    const by = m => sum(td.filter(p => p.mode === m).map(p => p.amount));
    return pageHead(fmtLong(T), 'રોજમેળ', '', `<button class="btn" data-act="smsOutbox">${icon('sms')} ડેમો SMS આઉટબોક્સ</button>`) + `<div class="kpis"><div class="kpi ok"><div class="k">${L('આજે કુલ', 'Total today')}</div><div class="v" data-track="cl.daybook">${money(sum(td.map(p => p.amount)))}</div><div class="s">${gu(td.length)} પાવતી</div></div><div class="kpi"><div class="k">રોકડ</div><div class="v">${money(by('cash'))}</div></div><div class="kpi"><div class="k">UPI</div><div class="v">${money(by('upi'))}</div></div><div class="kpi"><div class="k">ચેક</div><div class="v">${money(by('cheque'))}</div></div></div>
    <section class="card mt"><h2>${L('પાવતીઓ (વ્યક્તિગત)', 'Receipts (personal)')}</h2>${all.length ? `<div class="tw"><table class="reg"><thead><tr><th>પાવતી નં.</th><th>તારીખ</th><th>વિદ્યાર્થી</th><th class="num">રકમ</th><th>રીત</th><th></th></tr></thead><tbody>${all.map(p => `<tr><td>${gu(esc(p.receiptNo))}<div class="xs muted" lang="en">${esc(p.check || '')}</div></td><td>${fmtDT(p.at)}</td><td>${esc(shortName(stu(p.studentId)))}</td><td class="num">${money(p.amount)}</td><td>${MODE_GU[p.mode]} · ${p.channel === 'online' ? 'ઓનલાઈન' : 'કાઉન્ટર'}</td><td><button class="btn sm ghost" data-act="receipt" data-no="${esc(p.receiptNo)}">જુઓ</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${kolamEmpty()}<p>કોઈ પાવતી નથી.</p></div>`}<p class="xs muted mt mb0">અગાઉની ${gu(S.feeAgg.receiptsCount)} પાવતીઓ સારાંશરૂપે (ડેમો).</p></section>`;
  }
};

/* register (CLK-06 / #14) */
VIEWS['clerk/register'] = {
  title: 'રજિસ્ટર', en: 'Register',
  render() {
    const q = toAscii(UI.regQ || '').toLowerCase(); const list = S.students.concat(S.newStudents).filter(s => !q || (fullName(s) + ' ' + s.gr).toLowerCase().includes(q)).sort((a, b) => a.gr - b.gr);
    return pageHead(L('જનરલ રજિસ્ટર', 'General register'), 'વિદ્યાર્થી રજિસ્ટર', 'વિગતવાર: ૫-અ અને નવા પ્રવેશ. બાકી વિદ્યાર્થીઓ ડેમોમાં સારાંશરૂપે.', `<div class="row"><button class="btn" data-act="addStudent">${icon('plus')} વિદ્યાર્થી ઉમેરો</button><button class="btn ghost" data-act="regCsv">${icon('download')} CSV</button></div>`) +
      `<div class="f" style="max-width:360px"><label for="rgq">શોધો</label><input id="rgq" type="search" value="${esc(UI.regQ || '')}" data-inp="regQ"></div>
      <div class="tw mt"><table class="reg"><thead><tr><th>GR · નામ</th><th>ધોરણ</th><th>લિંગ</th><th>જન્મ તારીખ</th><th>પ્રવેશ</th><th>સામાજિક વર્ગ</th><th>RTE</th><th>મોબાઇલ</th><th>શાળા છોડ્યાની તારીખ</th></tr></thead><tbody id="rgbody">${regRows(list)}</tbody></table></div>
      <section class="card mt"><h2>${L('વર્ગવાર સંખ્યા', 'Class-wise count')}</h2><div class="tw"><table class="reg"><thead><tr><th>વર્ગ</th><th class="num">છોકરા</th><th class="num">છોકરી</th><th class="num">કુલ</th><th>વર્ગશિક્ષક</th></tr></thead><tbody>${S.sections.map(s => { const det = s.detailed ? roster(s.id) : []; const b = s.detailed ? det.filter(x => x.gender === 'M').length : s.strength.boys, g = s.detailed ? det.filter(x => x.gender === 'F').length : s.strength.girls; return `<tr><td>${secLabel(s.id)}</td><td class="num">${gu(b)}</td><td class="num">${gu(g)}</td><td class="num">${gu(secCount(s))}</td><td>${esc((staffBy(s.classTeacherId) || {}).name || '')}</td></tr>`; }).join('')}</tbody><tfoot><tr><td>કુલ</td><td></td><td></td><td class="num">${gu(totalStudents())}</td><td></td></tr></tfoot></table></div></section>`;
  }
};
function regRows(list) { return list.length ? list.map(s => `<tr><td>${gu(s.gr)} · ${esc(fullName(s))}</td><td>${s.sectionId === 'NEW' ? gu(s.std) + ' (' + gu(s.year) + ')' : secLabel(s.sectionId)}</td><td>${s.gender === 'F' ? 'છોકરી' : 'છોકરો'}</td><td>${fmtDate(s.dob)}</td><td>${fmtDate(s.admittedOn)}</td><td>${canMe('category', s) ? esc(CAT_GU[s.category] || '—') : ''}</td><td>${canMe('rte', s) && s.rte ? 'હા' : '—'}</td><td>${phoneHtml(s.parentPhone, 'student', s.id)}</td><td>${s.leftOn ? fmtDate(s.leftOn) : '—'}</td></tr>`).join('') : `<tr><td colspan="9" class="empty">કોઈ વિદ્યાર્થી મળ્યો નથી.</td></tr>`; }
INP.regQ = el => { UI.regQ = el.value; const q = toAscii(el.value).toLowerCase(); $('#rgbody').innerHTML = regRows(S.students.concat(S.newStudents).filter(s => !q || (fullName(s) + ' ' + s.gr).toLowerCase().includes(q)).sort((a, b) => a.gr - b.gr)); };
ACT.regCsv = () => {
  const pr = SES.role === 'principal';
  const extra = `<fieldset class="f csvcols"><legend class="flabel">કૉલમ</legend><p class="small mb0">${L('હંમેશાં: GR, નામ, ધોરણ, જાતિ, જન્મ તારીખ', 'Always: GR, name, standard, caste, date of birth')}</p>${CSV_OPT.filter(o => pr || !o[2]).map(([k, t, p]) => `<label class="check"><input type="checkbox" name="csvc" value="${k}"> ${t}${p ? ` <span class="chip warn xs">${L('ફક્ત આચાર્ય — સંવેદનશીલ', 'Principal only — sensitive')}</span>` : ''}</label>`).join('')}${pr ? `<p class="xs muted mb0">${L('સંવેદનશીલ કૉલમ જરૂર હોય ત્યારે જ — દરેક ઓડિટ લોગમાં નોંધાય છે.', 'Sensitive columns only when needed — each is recorded in the audit log.')}</p>` : ''}</fieldset>`;
  guardedExport('રજિસ્ટર CSV', regCsvRun, { action: 'export', entity: 'register', recordId: 'CSV', extra, collect: () => { const c = $$('#dlg input[name=csvc]:checked').map(i => i.value).filter(k => pr || !(CSV_OPT.find(o => o[0] === k) || [])[2]); return { cols: c, fields: ['gr', 'name', 'class', 'gender', 'dob'].concat(c) }; } });
};
function regCsvRun(o) {
  const c = (o && o.cols) || []; const has = k => c.includes(k);
  const head = ['GR', 'નામ', 'ધોરણ', 'જાતિ', 'જન્મ તારીખ'].concat(has('mob') || has('full') ? ['વાલીનો મોબાઇલ'] : [], has('rte') ? ['RTE'] : [], has('cat') ? ['સામાજિક વર્ગ'] : [], has('rel') ? ['ધર્મ'] : [], has('health') ? ['આરોગ્ય'] : [], has('aadhaar') ? ['આધાર'] : [], has('fees') ? ['ફી બાકી'] : []);
  const rows = [head].concat(S.students.concat(S.newStudents).map(s => { const ph = toAscii(s.parentPhone || '').replace(/\D/g, ''); const h = healthOf(s.id);
    return [s.gr, fullName(s), s.sectionId === 'NEW' ? 'ધો. ' + s.std + ' (નવો)' : secLabel(s.sectionId), s.gender === 'F' ? 'છોકરી' : 'છોકરો', s.dob].concat(has('mob') || has('full') ? [has('full') ? ph : '×××××-×' + ph.slice(-4)] : [], has('rte') ? [s.rte ? 'હા' : ''] : [], has('cat') ? [CAT_GU[s.category] || ''] : [], has('rel') ? [s.religion || ''] : [], has('health') ? [h && h.allergy ? h.allergy : ''] : [], has('aadhaar') ? [s.aadhaar ? '××××' + toAscii(s.aadhaar).slice(-4) : ''] : [], has('fees') ? [ledger(s.id) ? dueSummary(s.id).remaining : ''] : []); }));
  download(`${fileSlug()}-register-${today()}-DEMO.csv`, rows.map(r => r.map(csvCell).join(',')).join('\r\n'));
}
ACT.addStudent = () => openDlg(L('નવો વિદ્યાર્થી ઉમેરો', 'Add new student'), `<form data-form="addStudent" novalidate><div class="fgrid two">
  <div class="f"><label for="as-n">નામ *</label><input id="as-n" name="name" type="text" maxlength="30" required></div><div class="f"><label for="as-f">${L('પિતાનું નામ *', 'Father\'s name *')}</label><input id="as-f" name="fatherName" type="text" maxlength="30" required></div>
  <div class="f"><label for="as-s">${L('અટક *', 'Surname *')}</label><input id="as-s" name="surname" type="text" maxlength="30" required></div><div class="f"><label for="as-m">માતાનું નામ</label><input id="as-m" name="motherName" type="text" maxlength="30"></div>
  <div class="f"><label for="as-g">લિંગ *</label><select id="as-g" name="gender"><option value="F">છોકરી</option><option value="M">છોકરો</option></select></div><div class="f"><label for="as-d">જન્મ તારીખ *</label><input id="as-d" name="dob" type="date" required max="${today()}"></div>
  <div class="f"><label for="as-sec">વર્ગ *</label><select id="as-sec" name="sectionId">${S.sections.map(s => `<option value="${s.id}" ${s.id === '5A' ? 'selected' : ''}>${secLabel(s.id)}</option>`).join('')}</select></div><div class="f"><label for="as-c">સામાજિક વર્ગ</label><select id="as-c" name="category"><option value="">—</option>${CATS.map(c => `<option value="${c}">${CAT_GU[c]}</option>`).join('')}</select></div>
  <div class="f"><label for="as-ph">વાલીનો મોબાઇલ *</label><input id="as-ph" name="parentPhone" type="tel" inputmode="numeric" maxlength="14" required></div><div class="f"><label for="as-a">${L('આધાર (જો હોય તો)', 'Aadhaar (if any)')}</label><input id="as-a" name="aadhaar" type="text" inputmode="numeric" maxlength="14" autocomplete="off"><div class="hint">ફક્ત છેલ્લા ૪ અંક સચવાય છે.</div></div>
  <div class="f"><label for="as-bp">જન્મ સ્થળ</label><input id="as-bp" name="birthPlace" type="text" maxlength="30"></div><div class="f"><label for="as-pv">અગાઉની શાળા</label><input id="as-pv" name="prevSchool" type="text" maxlength="60"></div></div>
  <button class="btn pri block mt" type="submit">${icon('plus')} ઉમેરો અને GR આપો (આગામી: ${gu(S.meta.counters.gr + 1)})</button></form>`);
FORMS.addStudent = (form, d) => {
  clearErrs(form); let bad = null; const err = (n, m) => { fieldErr(form, n, m); bad = bad || n; };
  ['name', 'fatherName', 'surname'].forEach(k => { if (!String(d[k] || '').trim()) err(k, L('જરૂરી.', 'Required.')); }); if (!d.dob) err('dob', L('જરૂરી.', 'Required.')); else if (!childDobOK(d.dob)) err('dob', L('જન્મ તારીખ તપાસો (ઉંમર ૩ થી ૨૦ વર્ષ).', 'Check the date of birth (age 3 to 20).')); if (!validMobile(d.parentPhone || '')) err('parentPhone', L('સાચો ૧૦ અંકનો નંબર.', 'Enter a valid 10-digit number.'));
  const ad = toAscii(d.aadhaar || '').replace(/\D/g, ''); if (ad && ad.length !== 12) err('aadhaar', '૧૨ અંક લખો (અથવા ખાલી રાખો).');
  if (bad) { form.querySelector(`[name="${bad}"]`).focus(); return; }
  const sec = S.sections.find(s => s.id === d.sectionId); const gr = S.meta.counters.gr + 1; const roll = Math.max(0, ...allRoster(sec.id).map(s => s.roll)) + 1;
  const s = { id: 'S' + gr, gr, roll, name: d.name.trim(), fatherName: d.fatherName.trim(), surname: d.surname.trim(), motherName: String(d.motherName || '').trim(), gender: d.gender, dob: d.dob, sectionId: sec.id, admittedOn: today(), admittedStd: sec.std, rte: false, category: d.category, religion: '', birthPlace: String(d.birthPlace || '').trim(), prevSchool: String(d.prevSchool || '').trim(), parentPhone: normMobile(d.parentPhone), area: '', van: null, pen: '', apaar: '', aadhaarLast4: ad ? ad.slice(-4) : '', leftOn: null };
  if (!commit(() => { S.meta.counters.gr = gr; S.students.push(s); if (sec.detailed) S.feeLedger[s.id] = { year: AYS(), std: sec.std, van: null, rte: false, heads: feeFor(sec.std), concession: null, installments: buildInstallments(sec.std, null, false, 0, S.meta.ay) }; log('register.add', `નવો વિદ્યાર્થી ${fullName(s)} — GR ${gr}`, s.id); })) return;
  form.aadhaar.value = ''; closeDlg(); toast(`ઉમેર્યા · GR નં. ${gu(gr)}`, 'ok');
};

/* certificates */
VIEWS['clerk/certs'] = {
  title: 'પ્રમાણપત્ર', en: 'Certificates',
  render() {
    const opts = S.students.filter(s => !s.leftOn).sort((a, b) => a.roll - b.roll);
    return pageHead(L('GR પરથી આપમેળે', 'Auto from GR'), L('બોનાફાઇડ અને શાળા છોડ્યાનું પ્રમાણપત્ર', 'Bonafide and School Leaving Certificate'), L('રજિસ્ટરમાંથી માહિતી ભરાય છે; જન્મ તારીખ શબ્દોમાં આપમેળે.', 'Details are filled from the register; date of birth in words automatically.')) + `<div class="g2" style="align-items:start"><form class="card" data-form="cert" novalidate><div class="fgrid">
      <div class="f"><label for="cf-s">વિદ્યાર્થી *</label><select id="cf-s" name="sid">${opts.map(s => `<option value="${s.id}" ${UI.certSid === s.id ? 'selected' : ''}>${gu(s.gr)} · ${esc(fullName(s))} (${secLabel(s.sectionId)})</option>`).join('')}</select></div>
      <fieldset class="f" style="border:0;padding:0;margin:0"><legend class="flabel">પ્રકાર</legend><div class="row"><label class="check"><input type="radio" name="type" value="bonafide" checked data-chg="certType"> બોનાફાઇડ</label><label class="check"><input type="radio" name="type" value="lc" data-chg="certType"> ${L('શાળા છોડ્યાનું (LC)', 'Leaving certificate (LC)')}</label></div></fieldset>
      <div class="f" id="cf-bona"><label for="cf-p">હેતુ</label><select id="cf-p" name="purpose"><option>બેંક ખાતા માટે</option><option>${L('શિષ્યવૃત્તિ માટે', 'For scholarship')}</option><option>${L('આધાર માટે', 'For Aadhaar')}</option><option>અન્ય</option></select></div>
      <div id="cf-lc" hidden class="fgrid"><div class="f"><label for="cf-r">${L('છોડવાનું કારણ *', 'Reason for leaving *')}</label><select id="cf-r" name="reason"><option>${L('વાલીની બદલી / સ્થળાંતર', 'Parent\'s transfer / relocation')}</option><option>${L('અન્ય શાળામાં પ્રવેશ', 'Admission to another school')}</option><option>${L('અભ્યાસ પૂર્ણ', 'Studies completed')}</option><option>અન્ય</option></select></div><div class="f"><label for="cf-pr">અભ્યાસમાં પ્રગતિ</label><select id="cf-pr" name="progress"><option>સારી</option><option>ખૂબ સારી</option><option>સંતોષકારક</option></select></div><div class="f"><label for="cf-c">વર્તન</label><select id="cf-c" name="conduct"><option>સારી</option><option>ખૂબ સારી</option></select></div><div class="f"><label for="cf-d">છોડ્યાની તારીખ</label><input id="cf-d" name="leftOn" type="date" value="${today()}"></div><div class="f"><label for="cf-rm">શેરો</label><input id="cf-rm" name="remarks" type="text" maxlength="80"></div></div>
      </div><button class="btn pri block mt" type="submit">${icon('file')} પૂર્વાવલોકન</button><p class="xs muted mt mb0">${L('ધર્મ અને જાતિ ખાનું મૂળભૂત રીતે ખાલી રહે છે.', 'Religion and caste fields stay empty by default.')}</p></form>
      <section class="card"><h2>${L('આપેલાં પ્રમાણપત્ર', 'Certificates issued')}</h2>${S.certificates.length ? `<ul class="list">${S.certificates.slice().reverse().map(c => `<li><div class="grow"><b>${c.type === 'lc' ? 'LC' : 'બોનાફાઇડ'} ${gu(c.no)}</b> — ${esc(shortName(stu(c.studentId)))}<div class="meta">${fmtDT(c.createdAt)} · છાપ ${gu(c.printCount)}</div></div><button class="btn sm ghost" data-act="certView" data-id="${c.id}">જુઓ</button></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${L('હજી કોઈ પ્રમાણપત્ર નથી.', 'No certificates yet.')}</p></div>`}</section></div>`;
  }
};
CHG.certType = el => { const lc = el.value === 'lc' && el.checked; $('#cf-lc').hidden = !lc; $('#cf-bona').hidden = lc; };
function certDoc(c) {
  const s = stu(c.studentId); const f = c.fields; const dup = c.printCount > 0;
  const head = `${wm()}${dup ? '<div class="dup">નકલ</div>' : ''}<div class="dh"><b>${esc(brandName())}</b><div class="small">${esc(S.school.trust)} · ${esc(S.school.address)} · UDISE ${gu(S.school.udise)} (કાલ્પનિક)</div></div>`;
  if (c.type === 'bonafide') return `<div class="doc cert sealed">${head}<h2>બોનાફાઇડ પ્રમાણપત્ર</h2><p style="text-align:right">નં. ${gu(c.no)} · તા. ${fmtDate(c.createdAt)}</p><p style="line-height:2">આથી પ્રમાણિત કરવામાં આવે છે કે <b>${esc(fullName(s))}</b> આ શાળામાં ધોરણ <b>${secLabel(s.sectionId)}</b>માં શૈક્ષણિક વર્ષ ${gu(AYS())} દરમિયાન અભ્યાસ કરે છે. GR નં. <b>${gu(s.gr)}</b>. જન્મ તારીખ <b>${fmtDate(s.dob)}</b> (શબ્દોમાં: ${esc(dateWords(s.dob))}), શાળાના રેકોર્ડ મુજબ.</p><p>આ પ્રમાણપત્ર <b>${esc(f.purpose)}</b> આપવામાં આવે છે.</p><div class="sig"><div>કારકુન</div><div>આચાર્ય</div></div><p class="fine">નમૂનો (ડેમો) — માન્ય નથી.</p>${c.no ? sealSvg({ stampKey: c.id, dup }) : ''}</div>`;
  const R = (a, b) => `<tr><td style="width:42%">${a}</td><td>${b}</td></tr>`;
  return `<div class="doc cert sealed">${head}<h2>શાળા છોડ્યાનું પ્રમાણપત્ર</h2><p style="text-align:right">LC નં. ${gu(c.no)}</p><table><tbody>${R('GR નં.', gu(s.gr))}${R('વિદ્યાર્થીનું પૂરું નામ', '<b>' + esc(fullName(s)) + '</b>')}${R('માતાનું નામ', esc(s.motherName))}${R('રાષ્ટ્રીયતા', 'ભારતીય')}${R('ધર્મ / જાતિ', '')}${R('જન્મ તારીખ (અંકમાં)', fmtDate(s.dob))}${R('જન્મ તારીખ (શબ્દોમાં)', esc(dateWords(s.dob)))}${R('જન્મ સ્થળ', esc(s.birthPlace))}${R('અગાઉની શાળા', esc(s.prevSchool || '—'))}${R('પ્રવેશ તારીખ અને ધોરણ', fmtDate(s.admittedOn) + ' · ધોરણ ' + gu(s.admittedStd))}${R('અભ્યાસમાં પ્રગતિ', esc(f.progress))}${R('વર્તન', esc(f.conduct))}${R('શાળા છોડ્યાની તારીખ', fmtDate(f.leftOn))}${R('કયા ધોરણમાં અભ્યાસ કરતા હતા', 'ધોરણ ' + secLabel(s.sectionId) + ' (' + gu(AYS()) + ')')}${R('છોડવાનું કારણ', esc(f.reason))}${R('શેરો', esc(f.remarks || '—'))}${R('UDISE કોડ / PEN', gu(S.school.udise) + ' / ' + (s.pen ? maskId(s.pen) : '—'))}${R('પ્રમાણપત્ર આપ્યાની તારીખ', fmtDate(c.createdAt))}</tbody></table><div class="sig"><div>કારકુન</div><div>આચાર્ય</div></div><p class="fine">નમૂનો (ડેમો) — ફોર્મેટ જિલ્લા પ્રમાણે બદલાય છે. માન્ય નથી.</p>${c.no ? sealSvg({ stampKey: c.id, dup }) : ''}</div>`;
}
FORMS.cert = (form, d) => {
  const s = stu(d.sid); if (!s) return; UI.certSid = d.sid; clearErrs(form);
  if (d.type === 'lc' && d.leftOn && (d.leftOn > today() || d.leftOn < s.admittedOn)) { fieldErr(form, 'leftOn', L('છોડ્યાની તારીખ પ્રવેશ અને આજની વચ્ચે હોવી જોઈએ.', 'The leaving date must be between admission and today.')); return; }
  const dl = d.type === 'lc' && ledger(s.id); const due = dl ? sum(dl.installments.map(i => i.free ? 0 : i.amount - i.paid)) : 0;
  const c = { id: 'CT-' + pad(++S.meta.counters.cert, 4), type: d.type, studentId: s.id, fields: d.type === 'lc' ? { reason: d.reason, progress: d.progress, conduct: d.conduct, leftOn: d.leftOn || today(), remarks: String(d.remarks || '').slice(0, 80) } : { purpose: d.purpose }, status: 'draft', no: '', createdAt: nowISO(), printCount: 0 };
  UI.certDraft = c; openDlg(d.type === 'lc' ? 'LC — પૂર્વાવલોકન' : 'બોનાફાઇડ — પૂર્વાવલોકન', `<div class="preview">${certDoc(c)}</div>${d.type === 'lc' ? `${due > 0 ? `<div class="note bad mt">${L('ફી બાકી છે: ', 'Fees due: ')}<b>${money(due)}</b></div>` : ''}<div class="note bad mt">LC આપતાં વિદ્યાર્થી "છોડ્યા" તરીકે નોંધાશે અને સક્રિય સંખ્યામાંથી નીકળશે.</div>` : ''}`, `<button class="btn ghost" data-act="closeDlg">રદ કરો</button><button class="btn pri" data-act="certIssue">${icon('print')} નંબર આપો અને છાપો</button>`, { wide: true });
};
ACT.certIssue = () => {
  const c = UI.certDraft; if (!c) return; UI.certDraft = null; const s = stu(c.studentId);
  if (!localWrite(() => {
  c.no = c.type === 'lc' ? 'LC/' + AYS() + '/' + pad(++S.meta.counters.lc, 3) : 'BF/' + AYS() + '/' + pad(++S.meta.counters.bonafide, 3); c.status = 'signed';
  S.certificates.push(c); if (c.type === 'lc') { s.leftOn = c.fields.leftOn; UI.att = null; }
  log('cert.' + c.type, `${c.type === 'lc' ? 'LC' : 'બોનાફાઇડ'} ${c.no} — ${fullName(s)}`, c.id);
  })) { UI.certDraft = c; return; }
  closeDlg();
  guardedExport(c.type === 'lc' ? 'LC' : 'બોનાફાઇડ', () => { printDoc(certDoc(c)); c.printCount++; save(); rerender(); }, { action: 'print', entity: c.type, recordId: c.studentId });
};
ACT.certView = el => { const c = S.certificates.find(x => x.id === el.dataset.id); openDlg(gu(c.no), `<div class="preview">${certDoc(c)}</div>`, `<button class="btn ghost" data-act="closeDlg">બંધ કરો</button><button class="btn pri" data-act="certPrint" data-id="${c.id}">${icon('print')} ફરી છાપો (નકલ)</button>`, { wide: true }); };
ACT.certPrint = el => { const c = S.certificates.find(x => x.id === el.dataset.id); closeDlg(); guardedExport('પ્રમાણપત્ર નકલ', () => { printDoc(certDoc(c)); c.printCount++; save(); rerender(); }, { action: 'print', entity: c.type, recordId: c.studentId }); };

/* UDISE+ (aggregate) */
function udiseRows() {
  return [1, 2, 3, 4, 5, 6, 7, 8].map(std => {
    const r = { std, M: {}, F: {}, rte: 0 }; CATS.forEach(c => { r.M[c] = 0; r.F[c] = 0; });
    S.sections.filter(s => s.std === std).forEach(s => {
      if (s.detailed) roster(s.id).forEach(x => { r[x.gender][x.category || 'GEN']++; if (x.rte) r.rte++; });
      else { CATS.forEach(c => { r.M[c] += s.cat.M[c]; r.F[c] += s.cat.F[c]; }); r.rte += s.strength.rte; S.students.filter(x => x.sectionId === s.id && !x.leftOn).forEach(x => { r[x.gender][x.category || 'GEN']++; }); }
    });
    r.tm = sum(Object.values(r.M)); r.tf = sum(Object.values(r.F)); r.t = r.tm + r.tf; return r;
  });
}
VIEWS['clerk/udise'] = {
  title: 'UDISE+', en: 'UDISE+',
  render() {
    const rows = udiseRows(); const T = k => sum(rows.map(r => typeof k === 'function' ? k(r) : r[k]));
    return pageHead('ડેમો', L('UDISE+ નોંધણી સારાંશ', 'UDISE+ enrolment summary'), L('સત્તાવાર UDISE+ પોર્ટલમાં જાતે દાખલ કરવું. આ પાનું પોર્ટલ સાથે જોડાયેલું નથી.', 'Enter manually in the official UDISE+ portal. This page is not connected to the portal.'), `<div class="row"><button class="btn" data-act="udiseCopy">${icon('copy')} કૉપી કરો</button><button class="btn ghost" data-act="udiseCsv">${icon('download')} CSV</button></div>`) +
      `<p class="small">UDISE કોડ ${gu(S.school.udise)} (કાલ્પનિક) ${demo()}</p><div class="tw"><table class="reg"><thead><tr><th>ધોરણ</th>${CATS.map(c => `<th class="num">કુમાર ${CAT_GU[c]}</th>`).join('')}${CATS.map(c => `<th class="num">કન્યા ${CAT_GU[c]}</th>`).join('')}<th class="num">છોકરા</th><th class="num">છોકરી</th><th class="num">કુલ</th><th class="num">RTE</th></tr></thead><tbody>${rows.map(r => `<tr><td>${stdName(r.std)}</td>${CATS.map(c => `<td class="num">${gu(r.M[c])}</td>`).join('')}${CATS.map(c => `<td class="num">${gu(r.F[c])}</td>`).join('')}<td class="num">${gu(r.tm)}</td><td class="num">${gu(r.tf)}</td><td class="num"><b>${gu(r.t)}</b></td><td class="num">${gu(r.rte)}</td></tr>`).join('')}</tbody><tfoot><tr><td>કુલ</td>${CATS.map(c => `<td class="num">${gu(T(r => r.M[c]))}</td>`).join('')}${CATS.map(c => `<td class="num">${gu(T(r => r.F[c]))}</td>`).join('')}<td class="num">${gu(T('tm'))}</td><td class="num">${gu(T('tf'))}</td><td class="num">${gu(T('t'))}</td><td class="num">${gu(T('rte'))}</td></tr></tfoot></table></div><p class="small mt">કુલ ${gu(T('t'))} = શાળાની સક્રિય સંખ્યા ${gu(totalStudents())} ${T('t') === totalStudents() ? icon('check') + ' મેળ ખાય છે' : icon('alert') + ' ફરક છે — ચકાસો'}</p>`;
  }
};
function udiseTable() { const rows = udiseRows(); const h = ['Std'].concat(CATS.map(c => 'Boys ' + c), CATS.map(c => 'Girls ' + c), ['Boys', 'Girls', 'Total', 'RTE']); return [h].concat(rows.map(r => [r.std].concat(CATS.map(c => r.M[c]), CATS.map(c => r.F[c]), [r.tm, r.tf, r.t, r.rte]))); }
ACT.udiseCopy = () => { copyText(udiseTable().map(r => r.join('\t')).join('\n')); audit('export', 'udise', 'copy'); save(); };
ACT.udiseCsv = () => { download(`${fileSlug()}-udise-summary-${today()}-DEMO.csv`, udiseTable().map(r => r.map(csvCell).join(',')).join('\r\n')); audit('export', 'udise', 'csv'); save(); };

/* RTE register (clerk sees RTE — principal/clerk only) */
VIEWS['clerk/rte'] = {
  title: 'RTE', en: 'RTE register',
  render() {
    const det = S.students.filter(s => s.rte && canMe('rte', s));
    return pageHead(L('ગોપનીય — માત્ર કચેરી', 'Confidential — office only'), 'RTE ૧૨(૧)(ગ) રજિસ્ટર', L('આ માહિતી શિક્ષકો, વિદ્યાર્થીઓ કે અન્ય વાલીઓને ક્યારેય દેખાતી નથી.', 'This information is never shown to teachers, students or other parents.')) + `<div class="g2" style="align-items:start"><section class="card"><h2>૫-અ (વિગતવાર)</h2>${det.length ? `<ul class="list">${det.map(s => `<li><div class="grow"><b>${esc(fullName(s))}</b> <span class="small muted">GR ${gu(s.gr)}</span><div class="meta">ફી ₹૦ — દરેક ફી પ્રકાર માફ</div></div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>કોઈ નથી.</p></div>`}</section>
      <section class="card"><h2>${L('વર્ગવાર સંખ્યા', 'Class-wise count')}</h2><div class="tw"><table class="reg"><thead><tr><th>વર્ગ</th><th class="num">RTE</th></tr></thead><tbody>${S.sections.map(s => `<tr><td>${secLabel(s.id)}</td><td class="num">${gu(s.detailed ? roster(s.id).filter(x => x.rte).length : s.strength.rte)}</td></tr>`).join('')}</tbody></table></div></section></div>
      <section class="card mt"><h2>વળતર દાવો ${demo()}</h2>${rteYears(true)}</section>`;
  }
};
ACT.rteClaim = el => { const r = S.rteReimbursement[+el.dataset.i]; if (commit(() => { r.status = 'claimed'; r.claimedAmount = r.students * r.ratePerStudent; r.claimedOn = today(); log('rte.claim', `RTE દાવો ${r.year}: ${money(r.claimedAmount)}`, r.year); notify('trustee', 'rte', r.year, `RTE વળતર દાવો મોકલ્યો: ${money(r.claimedAmount)}`, '#/trustee/rte'); })) toast(L('દાવો નોંધાયો (ડેમો)', 'Claim recorded (demo)'), 'ok'); };
ACT.rteRecv = el => { const r = S.rteReimbursement[+el.dataset.i]; if (commit(() => { r.status = 'received'; r.receivedAmount = r.claimedAmount; r.receivedOn = today(); log('rte.received', `RTE વળતર મળ્યું ${r.year}: ${money(r.receivedAmount)}`, r.year); notify('trustee', 'rte', r.year, `RTE વળતર મળ્યું: ${money(r.receivedAmount)}`, '#/trustee/rte'); })) toast('રકમ મળ્યાની નોંધ (ડેમો)', 'ok'); };

/* concessions (CLK-10) */
VIEWS['clerk/concessions'] = {
  title: 'ફી રાહત', en: 'Fee concessions',
  render() {
    const elig = roster('5A').filter(s => !s.rte && !(ledger(s.id).concession) && !S.concessions.some(c => c.studentId === s.id && c.status === 'pending'));
    return pageHead('ફી રાહત', 'ફી રાહત અરજી', L('કારકુન દાખલ કરે, આચાર્ય મંજૂર કરે. માત્ર શિક્ષણ ફીમાં.', 'Clerk enters, Principal approves. Tuition fee only.')) + `<div class="g2" style="align-items:start"><form class="card" data-form="conc" novalidate><div class="fgrid">
      <div class="f"><label for="cc-s">વિદ્યાર્થી (૫-અ)</label><select id="cc-s" name="sid">${elig.map(s => `<option value="${s.id}">${gu(s.roll)} · ${esc(fullName(s))}</option>`).join('')}</select></div>
      <div class="f"><label for="cc-t">પ્રકાર</label><select id="cc-t" name="type" data-chg="concType">${S.settings.concessionTypes.map(t => `<option value="${t.key}">${esc(t.label)}</option>`).join('')}</select></div>
      <div class="f"><label for="cc-a">રકમ (₹)</label><input id="cc-a" name="amount" type="text" inputmode="numeric" value="${gu(660)}"></div>
      <div class="f"><label for="cc-r">કારણ *</label><textarea id="cc-r" name="reason" maxlength="200" required></textarea></div></div>
      <button class="btn pri block mt" type="submit" ${elig.length ? '' : 'disabled'}>${icon('send')} ${L('આચાર્યની મંજૂરી માટે મોકલો', 'Send for Principal\'s approval')}</button></form>
      <section class="card"><h2>અરજીઓ</h2>${S.concessions.length ? `<ul class="list">${S.concessions.slice().reverse().map(c => `<li><div class="grow"><b>${esc(shortName(stu(c.studentId)))}</b> — ${money(c.amount)} <span class="chip ${c.status === 'approved' ? 'ok' : c.status === 'rejected' ? 'bad' : 'warn'}">${c.status === 'approved' ? 'મંજૂર' : c.status === 'rejected' ? 'નામંજૂર' : 'આચાર્ય પાસે'}</span><div class="small muted">${esc(c.reason)}</div></div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>હજી કોઈ અરજી નથી.</p></div>`}</section></div>`;
  }
};
CHG.concType = el => { const t = S.settings.concessionTypes.find(x => x.key === el.value); const f = feeFor(5); $('#cc-a').value = gu(t.kind === 'pct' ? Math.round(f.tuition * t.value / 100) : 1000); };
FORMS.conc = (form, d) => {
  clearErrs(form); const rawAmt = toAscii(d.amount || '').replace(/[\s,₹]/g, ''); const amt = /^\d+$/.test(rawAmt) ? +rawAmt : 0; if (!amt || amt > feeFor(5).tuition) { fieldErr(form, 'amount', 'યોગ્ય રકમ (શિક્ષણ ફી સુધી).'); return; } if (!String(d.reason || '').trim()) { fieldErr(form, 'reason', L('કારણ લખો.', 'Enter a reason.')); form.reason.focus(); return; }
  const id = 'CN-' + pad(S.meta.counters.conc + 1, 4); const s = stu(d.sid);
  if (commit(() => { S.meta.counters.conc++; S.concessions.push({ id, studentId: d.sid, type: d.type, amount: amt, reason: d.reason.trim().slice(0, 200), status: 'pending', by: 'C01', at: nowISO(), decidedAt: null, note: '' }); notify('principal', 'concession', id, `ફી રાહત મંજૂરી માટે: ${shortName(s)} ${money(amt)}`, '#/principal/approvals'); log('concession.apply', `ફી રાહત અરજી — ${shortName(s)} ${money(amt)}`, id); })) toast('આચાર્યને મંજૂરી માટે મોકલી', 'ok');
};

/* recruitment document check (clerk) */
VIEWS['clerk/hiring'] = {
  title: 'ભરતી ચકાસણી', en: 'Hiring documents',
  render() {
    const mine = S.applications.filter(a => ['new', 'verify'].includes(a.status));
    return pageHead('ભરતી', L('ઉમેદવારોના દસ્તાવેજોની ચકાસણી', 'Verification of candidates\' documents'), L('પ્રમાણપત્ર જોઈને ટિક કરો — કોઈ પ્રમાણપત્ર નંબર કે આધાર નોંધવો નહીં.', 'Tick after seeing the certificate — do not note any certificate number or Aadhaar.')) + `<div class="g2">${mine.map(a => `<section class="card"><div class="card-h"><h2>${esc(a.name)}</h2><span class="chip ${a.status === 'new' ? 'info' : 'warn'}">${JOB_LABEL[a.status]}</span></div><p class="small muted">${esc((vacBy(a.vacancyId) || {}).title || '')} · ${esc(a.qualification)} · ${esc(a.tet)}</p><p class="small">દસ્તાવેજ: ${gu(Object.values(a.docs).filter(x => x === 'received').length)}/૪</p><button class="btn pri" data-act="jobOpen" data-id="${a.id}">${L('ખોલો અને ચકાસો', 'Open and verify')}</button></section>`).join('') || `<div class="card empty">${kolamEmpty()}<p>ચકાસણી માટે કોઈ અરજી બાકી નથી.</p></div>`}</div>
    <section class="card mt"><h2>${L('બધી અરજીઓ', 'All applications')}</h2>${jobKanban('clerk')}</section>`;
  }
};
if (!VIEWS['clerk/rte'].after) VIEWS['clerk/rte'].after = () => auditView('rteRegister', '', ['rte']);
