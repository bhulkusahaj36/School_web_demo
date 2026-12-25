
/* =========================================================
   SHARED: timetable, homework, receipts, report card
   ========================================================= */
const TIMERS = [];
function clearTimers() { while (TIMERS.length) { const t = TIMERS.pop(); clearInterval(t); cancelAnimationFrame(t); } }
const TT5 = {
  1: ['ગુજરાતી', 'ગણિત', 'અંગ્રેજી', 'પર્યાવરણ', 'હિન્દી', 'ચિત્રકામ'], 2: ['ગણિત', 'ગુજરાતી', 'પર્યાવરણ', 'અંગ્રેજી', 'કમ્પ્યુટર', 'શારીરિક શિક્ષણ'],
  3: ['ગુજરાતી', 'અંગ્રેજી', 'ગણિત', 'હિન્દી', 'પર્યાવરણ', 'સંગીત'], 4: ['ગણિત', 'પર્યાવરણ', 'ગુજરાતી', 'અંગ્રેજી', 'કમ્પ્યુટર', 'યોગ'],
  5: ['અંગ્રેજી', 'ગણિત', 'ગુજરાતી', 'પર્યાવરણ', 'હિન્દી', 'પુસ્તકાલય'], 6: ['ગુજરાતી', 'ગણિત', 'અંગ્રેજી', 'ચિત્રકામ'],
};
/* Reads the published grid (S.timetable.grid[sec][day][period] = {subject, teacherId}) + S.periods; TT5 is only the fallback when nothing is published. */
function timetable(d, sec = '5A') {
  const k = dayKind(d).k; if (k === 'sun' || k === 'hol') return null;
  const wd = pd(d).getDay() || 1; /* demo open day on a Sunday uses Monday's timetable */
  const T = S.timetable; let g = T && T.grid;
  if (T && T.previous && T.effectiveFrom && d < T.effectiveFrom) g = T.previous.grid || g;
  const dk = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][wd], row = g && g[sec] && g[sec][dk], per = S.periods && (wd === 6 ? S.periods.sat : S.periods.wk);
  if (row && per && row.length && row.every(c => c && c.subject)) {
    const out = []; const brk = (S.periods.breaks || [])[0];
    out.push(wd === 6 ? ['07:30', '07:45', 'પ્રાર્થના અને યોગ', 1] : ['10:30', '10:45', 'પ્રાર્થના સભા', 1]);
    per.forEach((p, i) => {
      const prev = per[i - 1];
      if (prev && prev.end < p.start) { const isRec = brk && brk.start === prev.end && brk.end === p.start && wd !== 6; out.push([prev.end, p.start, isRec ? 'રિસેસ — ટિફિન' : 'નાનો વિરામ', 1]); }
      out.push([p.start, p.end, row[i] ? row[i].subject : '—']);
    });
    const last = per[per.length - 1].end; out.push(wd === 6 ? [last, addMin(last, 20), 'સફાઈ અને વિદાય', 1] : [last, addMin(last, 30), 'રમતગમત / ક્લબ', 1]);
    return out;
  }
  const sub = TT5[wd];
  if (wd === 6) return [['07:30', '07:45', 'પ્રાર્થના અને યોગ', 1], ['07:45', '08:30', sub[0]], ['08:30', '09:15', sub[1]], ['09:15', '09:40', 'રિસેસ — ટિફિન', 1], ['09:40', '10:25', sub[2]], ['10:25', '11:10', sub[3]], ['11:10', '11:30', 'સફાઈ અને વિદાય', 1]];
  return [['10:30', '10:45', 'પ્રાર્થના સભા', 1], ['10:45', '11:30', sub[0]], ['11:30', '12:15', sub[1]], ['12:15', '13:00', sub[2]], ['13:00', '13:40', 'રિસેસ — ટિફિન', 1], ['13:40', '14:25', sub[3]], ['14:25', '15:10', sub[4]], ['15:10', '15:20', 'નાનો વિરામ', 1], ['15:20', '16:05', sub[5]], ['16:05', '17:00', 'રમતગમત / પ્રવૃત્તિ', 1]];
}
const TT_BRK_EN = { 'પ્રાર્થના સભા': 'Assembly', 'પ્રાર્થના અને યોગ': 'Prayer & yoga', 'રિસેસ — ટિફિન': 'Recess — tiffin', 'નાનો વિરામ': 'Short break', 'સફાઈ અને વિદાય': 'Clean-up & dismissal', 'રમતગમત / ક્લબ': 'Games / clubs' };
const ttLbl = (t, brk) => brk ? L(t, TT_BRK_EN[t] || t) : subL(t);
const addMin = (t, m) => { const x = (+t.slice(0, 2)) * 60 + (+t.slice(3)) + m; return pad(Math.floor(x / 60)) + ':' + pad(x % 60); };
function ttHtml(d) {
  const tt = timetable(d); if (!tt) return `<div class="empty">${kolamEmpty()}<p>આજે રજા છે — આરામ કરો, વાંચો, રમો!</p></div>`;
  const now = new Date(); const hm = pad(now.getHours()) + ':' + pad(now.getMinutes()); const isToday = d === today();
  return `<ol class="tt">${tt.map(([a, b, t, brk]) => { const cur = isToday && hm >= a && hm < b; const past = isToday && hm >= b; return `<li class="${brk ? 'brk' : ''} ${cur ? 'now' : ''} ${past ? 'past' : ''}" ${cur ? 'aria-current="time"' : ''}><time>${fmtRange12(a, b)}</time><span class="row between"><span>${esc(ttLbl(t, brk))}</span>${cur ? '<span class="chip acc" style="background:var(--accent);color:var(--accent-ink)">● ' + L('હમણાં', 'Now') + '</span>' : ''}</span></li>`; }).join('')}</ol>`;
}
const hwFor = sec => S.homework.filter(h => h.sectionId === sec).sort((a, b) => a.due < b.due ? -1 : 1);
const hwLate = (h, sid) => hwOpen(h, sid) && h.due < today();
function ring(p, size = 120, label = '') {
  const r = 48, c = 2 * Math.PI * r; const off = c * (1 - clamp(p, 0, 100) / 100);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="${esc(label)} ${gu(Math.round(p))}%"><circle class="tr" cx="60" cy="60" r="${r}"/><circle class="fg" cx="60" cy="60" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" font-family="Noto Serif Gujarati" font-weight="700" font-size="24" fill="var(--ink)">${gu(Math.round(p))}%</text><text x="60" y="80" text-anchor="middle" font-size="11" fill="var(--ink-2)">${esc(label)}</text></svg>`;
}
function bdots(p, cls = '') { return `<div class="bd ${cls}" role="img" aria-label="${gu(Math.round(p))}%"><i style="width:${clamp(p, 0, 100)}%"></i></div>`; }
function monthRange(off = 0) { const d = pd(today()); d.setDate(1); d.setMonth(d.getMonth() + off); const a = iso(d); const e = new Date(d.getFullYear(), d.getMonth() + 1, 0); return [a, iso(e), d]; }
function starsOf(sid) {
  /* round 3: stars only for homework attempted (any time); attendance never earns or costs stars */
  return S.homework.filter(h => h.done[sid]).length;
}

function receiptDoc(p) {
  const s = stu(p.studentId); const lines = receiptLines(p); const dup = p.printCount > 0;
  const sec = s.sectionId === 'NEW' ? 'ધો. ' + gu(s.std) + ' (નવો પ્રવેશ)' : 'ધો. ' + secLabel(s.sectionId);
  return `<div class="doc sealed">${wm()}${dup ? '<div class="dup">નકલ</div>' : ''}<div class="dh"><b>${esc(brandName())}</b><div class="small">${esc(S.school.trust)} · ${esc(S.school.address)}</div><h3 style="margin-top:6px">ફી પાવતી</h3></div>
  <table><tbody><tr><td>પાવતી નં.</td><td><b>${gu(esc(p.receiptNo)).replace(/\//g, '/<wbr>')}</b>${p.check ? `<div class="vcode" data-tour="check-code">ચકાસણી કોડ: <b lang="en">${esc(p.check)}</b></div>` : ''}</td><td>તારીખ</td><td>${fmtDate(p.at)}</td></tr><tr><td>વિદ્યાર્થી</td><td colspan="3"><b>${esc(fullName(s))}</b></td></tr><tr><td>GR નં.</td><td>${gu(s.gr)}</td><td>ધોરણ</td><td>${sec}</td></tr><tr><td>શૈક્ષણિક વર્ષ</td><td>${gu(p.year)}</td><td>હપ્તો</td><td>${p.items.map(i => i.no ? gu(i.no) : 'પ્રવેશ').join(', ')}</td></tr></tbody></table>
  <table style="margin-top:8px"><thead><tr><th>વિગત</th><th class="num">રકમ</th></tr></thead><tbody>${lines.map(([t, v]) => `<tr><td>${esc(t)}</td><td class="num">${v < 0 ? '− ' + money(-v) : money(v)}</td></tr>`).join('')}<tr><th>કુલ</th><th class="num">${money(p.amount)}</th></tr></tbody></table>
  <p style="margin:8px 0 0"><b>${L('અંકે:', 'In words:')}</b> ${esc(rupeeWords(p.amount))}</p><p class="small" style="margin:4px 0 0">ચુકવણી: ${MODE_GU[p.mode]}${p.ref ? ' · ' + esc(gu(p.ref)) : ''} · ${p.channel === 'online' ? 'ઓનલાઈન (ડેમો UPI)' : 'કાઉન્ટર'}</p>
  <div class="sig"><span class="small">${FRC_NOTE}</span><div>${L('મેળવનાર: કારકુન (ડેમો)', 'Received by: Clerk (demo)')}</div></div>
  <p class="fine">${L('આ કમ્પ્યુટર જનરેટેડ ડેમો પાવતી છે – કાલ્પનિક. માન્ય નથી.', 'This is a computer-generated demo receipt – fictional. Not valid.')}</p>${sealSvg({ stampKey: p.receiptNo, dup })}</div>`;
}
function showReceipt(no) {
  const p = S.payments.find(x => x.receiptNo === no); if (!p) return;
  const s = stu(p.studentId); if (!canMe('fees', s)) return;
  openDlg('પાવતી ' + gu(esc(no)), `<div class="preview">${receiptDoc(p)}</div>`, `<button class="btn ghost" data-act="closeDlg">બંધ કરો</button>${p.check ? `<button class="btn" data-act="verifyReceipt" data-no="${esc(no)}" data-tour="verify-btn">${icon('verify')} ચકાસો</button>` : ''}<button class="btn pri" data-act="printReceipt" data-no="${esc(no)}">${icon('print')} છાપો</button>`, { wide: true });
}
ACT.receipt = el => showReceipt(el.dataset.no);
ACT.printReceipt = el => { const p = S.payments.find(x => x.receiptNo === el.dataset.no); if (!p) return; printDoc(receiptDoc(p)); p.printCount++; audit('print', 'receipt', p.studentId, { note: p.receiptNo }); save(); };
function reportDoc(sid) {
  const s = stu(sid); const a = attStats(sid);
  const rows = SUBJ5.map((sub, i) => { const r1 = resultOf(sid, 'UT1').subs[i], r2 = resultOf(sid, 'SEM1').subs[i]; return `<tr><td>${esc(sub)}</td><td class="num">${asMark(r1.status,r1.max)}</td><td>${r1.g}</td><td class="num">${asMark(r2.status,r2.max)}</td><td>${r2.g}</td></tr>`; }).join('');
  const t1 = resultOf(sid, 'UT1'), t2 = resultOf(sid, 'SEM1');
  return `<div class="doc">${wm()}<div class="dh"><b>${esc(brandName())}</b><div class="small">${esc(S.school.address)}</div><h3 style="margin-top:6px">પ્રગતિ પત્રક — ${gu(AYS())}</h3></div>
  <table><tbody><tr><td>નામ</td><td><b>${esc(fullName(s))}</b></td><td>ધોરણ</td><td>${secLabel(s.sectionId)}</td></tr><tr><td>GR નં.</td><td>${gu(s.gr)}</td><td>રોલ</td><td>${gu(s.roll)}</td></tr><tr><td>હાજરી</td><td colspan="3">${gu(a.P)} / ${gu(a.n)} દિવસ (${gu(a.pct)}%)</td></tr></tbody></table>
  <table style="margin-top:8px"><thead><tr><th>વિષય</th><th class="num">એકમ કસોટી–૧</th><th>ગ્રેડ</th><th class="num">પ્રથમ સત્રાંત</th><th>ગ્રેડ</th></tr></thead><tbody>${rows}<tr><th>કુલ</th><th class="num">${asTotal(t1)}</th><th>${t1.g}</th><th class="num">${asTotal(t2)}</th><th>${t2.g}</th></tr></tbody></table>
  <p style="margin:8px 0 0"><b>${L('શિક્ષકની નોંધ:', 'Teacher\'s note:')}</b> ${esc(S.remarks[sid] || L('નિયમિત અભ્યાસ ચાલુ રાખે.', 'Keep studying regularly.'))}</p>
  <p class="small">${esc(asSource(t1))} · ${esc(asCoverage(t1))} | ${esc(asSource(t2))} · ${esc(asCoverage(t2))}</p>
  <div class="sig"><div>વર્ગશિક્ષક</div><div>વાલીની સહી</div><div>આચાર્ય</div></div><p class="fine">ડેમો પ્રગતિ પત્રક — કાલ્પનિક</p></div>`;
}
const reportAccess=sid=>!(LOCK.locked&&isStaff())&&!RESUME&&({parent:'parent/results',student:'student/results',teacher:'teacher/marks',principal:'principal/grades'}[SES.role]===route().path)&&hasRoster(stu(sid)?.sectionId)&&(SES.role!=='teacher'||stu(sid).sectionId===MY_SECTION.teacher)&&canMe('marks',stu(sid));
ACT.report = el => { const sid=el.dataset.id;if(!reportAccess(sid))return;openDlg('પ્રગતિ પત્રક', `<div class="preview">${reportDoc(sid)}</div>`,`<button class="btn ghost" data-act="closeDlg">બંધ કરો</button><button class="btn pri" data-act="printReport" data-id="${esc(sid)}">${icon('print')} છાપો</button>`,{wide:true}); };
ACT.printReport = el => { const sid=el.dataset.id,role=SES.role,path=route().path;if(!reportAccess(sid))return;const run=()=>{if(role===SES.role&&path===route().path&&reportAccess(sid))printDoc(reportDoc(sid));};if(role==='parent'||role==='student')run();else{closeDlg();guardedExport('પ્રગતિ પત્રક',run,{action:'print',entity:'reportCard',recordId:sid});} };

function resultsHtml(sid, withRemark) {
  const ex = S.exams.map(e => ({ e, r: resultOf(sid, e.id) }));
  const W = 320, H = 150, bw = 22;
  const bars = SUBJ5.map((sub, i) => ex.map((x, j) => { const v = x.r.subs[i].v; if(v==null)return '';const p = v * 100 / x.r.subs[i].max; const h = p * 1.1; const xx = 20 + i * 60 + j * (bw + 2); return `<rect x="${xx}" y="${130 - h}" width="${bw}" height="${h}" rx="3" fill="${j ? 'var(--accent)' : 'var(--rule-strong)'}"><title>${esc(sub)} ${x.e.label}: ${gu(Math.round(p))}%</title></rect><text x="${xx + bw / 2}" y="${126 - h}" text-anchor="middle" font-size="9">${gu(Math.round(p))}</text>`; }).join('') + `<text x="${20 + i * 60 + bw}" y="145" text-anchor="middle">${esc(sub)}</text>`).join('');
  return `<div class="g2">${ex.map(({ e, r }) => `<section class="card"><div class="card-h"><h2>${esc(e.label)}</h2><span class="chip acc">ગ્રેડ ${r.g}</span></div><div class="tw"><table class="reg"><thead><tr><th>વિષય</th><th class="num">ગુણ</th><th>ગ્રેડ</th></tr></thead><tbody>${r.subs.map(x => `<tr><td>${esc(x.sub)}</td><td class="num">${asMark(x.status,x.max)}</td><td>${x.g} <span class="xs muted">${esc(GRADE_MEAN[x.g] || '')}</span></td></tr>`).join('')}</tbody><tfoot><tr><td>કુલ</td><td class="num">${asTotal(r)}</td><td>${r.pct===null?'—':gu(Math.round(r.pct))+'%'}</td></tr></tfoot></table></div><p class="small muted">${esc(asSource(r))} · ${esc(asCoverage(r))}</p></section>`).join('')}
  <section class="card span2"><div class="card-h"><h2>વિષય પ્રમાણે ટકા</h2><span class="legend"><span><i style="background:var(--rule-strong)"></i>એકમ કસોટી–૧</span><span><i style="background:var(--accent)"></i>પ્રથમ સત્રાંત</span></span></div><div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('વિષય પ્રમાણે ટકાનો આલેખ', 'Percentage by subject chart')}"><line x1="10" y1="130" x2="${W - 4}" y2="130" stroke="var(--rule-strong)"/>${bars}</svg></div>
  ${withRemark ? `<div class="note mt"><b>${L('શિક્ષકની નોંધ:', 'Teacher\'s note:')}</b> ${esc(S.remarks[sid] || L('નિયમિત અભ્યાસ ચાલુ રાખે.', 'Keep studying regularly.'))}</div>` : ''}<p class="xs muted mt mb0">${L('ગ્રેડ પદ્ધતિ શાળા દ્વારા નક્કી કરેલ છે (ડેમો સેટિંગ) — સત્તાવાર નથી.', 'The grading system is set by the school (demo setting) — not official.')}</p></section></div>`;
}
function noticesFor(role) { return sortNotices(S.notices.filter(n => canSee(n, role))); }
function noticesView(role) {
  const list = noticesFor(role);
  return `<section class="card">${list.length ? `<ul class="list">${list.map(n => noticeItem(n, { role })).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>હાલ કોઈ સૂચના નથી.</p></div>`}</section>`;
}
ACT.ack = el => {
  const n = S.notices.find(x => x.id === el.dataset.id); if (!n || myAck(n, SES.role)) return;
  commit(() => { n.acks.push({ role: SES.role, userId: ME[SES.role], at: nowISO() }); log('notice.ack', `${ROLES[SES.role].gu}: "${n.title}" વાંચ્યું`, n.id); });
  toast(L('આભાર — વાંચ્યાની નોંધ થઈ', 'Thank you — read receipt noted'), 'ok');
};
ACT.hwDone = el => { const h = S.homework.find(x => x.id === el.dataset.id); if (!h) return; const st = hwSt(h, 'S507'), r = h.rev && h.rev.S507;
  if (st === 'ok') return toast(L('શિક્ષકે તપાસી લીધું છે', 'Your teacher has checked this'));
  if (commit(() => { if (st === 'done') { if (r) r.s = 'redo'; else delete h.done.S507; } else { if (r) r.s = 'again'; h.done.S507 = nowISO(); notify('parent', 'homework', h.id, `હેતવીએ "${h.title}" પૂર્ણ કર્યું`, '#/parent/homework'); log('homework.done', `હેતવીએ ${h.title} પૂર્ણ કર્યું`, h.id); } })) toast(st === 'left' ? L('શાબાશ! એક સ્ટાર મળ્યો', 'Well done! You earned a star') : st === 'redo' ? L('ફરી કર્યું. શિક્ષક તપાસશે.', 'Done again. Your teacher will check it.') : 'પૂર્ણ નિશાની હટાવી', st === 'done' ? '' : 'ok'); };
ACT.hwSeen = el => { const h = S.homework.find(x => x.id === el.dataset.id); if (!h || h.parentSeen.S507) return; if (commit(() => { h.parentSeen.S507 = nowISO(); log('homework.seen', `વાલીએ ${h.title} જોયું`, h.id); })) toast(L('વાલીની સહી નોંધાઈ', 'Parent\'s signature recorded'), 'ok'); };
function hwCard(h, mode) {
  const sid = 'S507', st = hwSt(h, sid); const done = !hwOpen(h, sid); const late = hwLate(h, sid); const seen = !!h.parentSeen[sid];
  return `<li class="rv" style="flex-wrap:wrap"><div class="datebox ${late && mode !== 'student' ? 'hol' : ''}"><b>${gu(pd(h.due).getDate())}</b><span>${MON_S[pd(h.due).getMonth()]}</span></div><div class="grow" style="flex-basis:8em"><div class="row" style="gap:6px"><span class="chip">${esc(h.subject)}</span>${done ? '<span class="chip ok">' + icon('check') + ' પૂર્ણ</span>' + (st === 'ok' ? `<span class="chip info">${L('શિક્ષકે તપાસ્યું', 'Checked by teacher')}</span>` : '') : st === 'redo' ? `<span class="chip warn">${L('ફરી કરો', 'Do again')}</span>` : late ? (mode === 'student' ? `<span class="chip soft">${L('હજી બાકી', 'Still pending')}</span>` : '<span class="chip bad">' + icon('alert') + ' મોડું</span>') : h.due === today() ? '<span class="chip warn">આજે</span>' : ''}${mode === 'parent' && seen ? '<span class="chip info">વાલીએ જોયું</span>' : ''}</div>
  <div class="ttl" style="margin-top:4px">${esc(h.title)}</div><p class="small muted mb0">${esc(h.details)}</p><div class="meta">આપ્યું ${fmtDate(h.assignedOn)} · જમા ${fmtDate(h.due)}</div>${hwNote(h, sid)}
  ${mode === 'student' && st !== 'ok' ? `<button class="btn sm ${done ? 'ghost' : 'pri'} mt" data-act="hwDone" data-id="${h.id}" aria-pressed="${done}">${done ? L('પૂર્ણ નિશાની હટાવો', 'Remove done mark') : icon('check') + ' પૂર્ણ કર્યું'}</button>` : ''}
  ${mode === 'parent' ? `<p class="small mt mb0">${done ? `${icon('check')} હેતવીએ પૂર્ણ કર્યું (${fmtDate(h.done[sid])})` : L('હજી પૂર્ણ નથી', 'Not yet complete')}</p>${seen ? `<p class="xs muted mb0">આપે ${fmtDate(h.parentSeen[sid])}એ જોયું</p>` : `<button class="btn sm ok mt" data-act="hwSeen" data-id="${h.id}">${icon('pen')} વાલીએ જોયું</button>`}` : ''}</div></li>`;
}

/* =========================================================
   STUDENT
   ========================================================= */
VIEWS.student = {
  title: 'મારો દિવસ', en: 'My day',
  render() {
    const s = hetvi(); const T = today(); const [a] = monthRange(0); const st = attStats(s.id, a); const stars = starsOf(s.id);
    const hw = hwFor('5A').filter(h => hwOpen(h, s.id) && h.due <= nextSchoolDay(T, 1));
    const cn = noticesFor('student')[0];
    return `<div class="ph"><div><div class="kick play">${icon('sun')} ${fmtLong(T)}</div><h1 class="play" style="font-family:var(--font-play)">નમસ્તે, ${esc(s.name)}! <span data-emoji-ok aria-hidden="true">👋</span></h1><p>ધોરણ ${secLabel(s.sectionId)} · રોલ નં. ${gu(s.roll)} · <span class="chip" style="gap:4px">${houseCrest(houseOf(s), 18)} ${HOUSES[houseOf(s)].gu} ગૃહ</span></p></div><div class="stars play" title="${L('ગૃહકાર્ય કરવાના પ્રયત્ન માટે સ્ટાર', 'Star for trying the homework')}" aria-label="ગૃહકાર્ય પ્રયત્ન માટે ${gu(stars)} સ્ટાર" style="font-size:1.4rem">${icon('star')} <b>${gu(stars)}</b> <span class="small muted">સ્ટાર</span></div></div>
    <div class="g3">
      <section class="card" style="grid-row:span 2"><div class="card-h"><h2 class="play" style="font-family:var(--font-play)">આજનું સમયપત્રક</h2></div>${ttHtml(T)}</section>
      <section class="card"><div class="card-h"><h2 class="play" style="font-family:var(--font-play)">${L('આજે–કાલે જમા', 'Due today–tomorrow')}</h2><a href="#/student/homework" class="small">${L('બધું →', 'All →')}</a></div>${hw.length ? `<ul class="list">${hw.map(h => hwCard(h, 'student')).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${icon('star')} બધું ગૃહકાર્ય પૂર્ણ! શાબાશ</p></div>`}</section>
      <section class="card" style="text-align:center"><h2 class="play" style="font-family:var(--font-play)">${L('આ મહિને મારી હાજરી', 'My attendance this month')}</h2>${ring(st.pct, 130, 'હાજરી')}<p class="small muted mb0">${gu(st.P)} દિવસ હાજર · ${gu(st.n)} શાળા દિવસ</p></section>
      ${cn ? `<section class="card"><h2 class="play" style="font-family:var(--font-play)">${L('વર્ગની તાજી સૂચના', 'Latest class notice')}</h2><p class="ttl mb0">${esc(cn.title)}</p><p class="small muted">${esc(cn.body)}</p><a class="small" href="#/student/notices">સૂચનાઓ →</a></section>` : `<section class="card empty">${kolamEmpty()}<p>નવી સૂચના નથી.</p></section>`}
      <section class="card" style="background:var(--neem-wash);border-color:#BCD8B8"><h2 class="play" style="font-family:var(--font-play)">${icon('heart')} મદદ</h2><p class="mb0">${L('તને કોઈ વાતે ડર લાગે, કોઈ ખોટી રીતે અડકે કે હેરાન કરે તો — વિશ્વાસુ શિક્ષક, આચાર્ય કે ઘરે કહે. તું એકલી/એકલો નથી.', 'If anything makes you afraid, someone touches you wrongly or troubles you — tell a trusted teacher, the Principal or someone at home. You are not alone.')}</p><p class="mt mb0"><b>ચાઇલ્ડલાઇન <a href="tel:1098">૧૦૯૮</a></b> (૨૪ કલાક, મફત) · <b>કટોકટી <a href="tel:112">૧૧૨</a></b></p></section>
      <section class="card"><h2 class="play" style="font-family:var(--font-play)">${icon('shield')} મારી માહિતી</h2><p class="mb0">${L('તારા ફોટા અને માહિતી વિશે તારાં મમ્મી-પપ્પાએ પસંદગી કરી છે. કંઈ ન ગમે તો શિક્ષક કે ઘરે કહેજે.', 'Your mum and dad have made choices about your photos and information. If you don\'t like anything, tell your teacher or someone at home.')}</p></section>
    </div>`;
  }
};
VIEWS['student/homework'] = {
  title: 'ગૃહકાર્ય', en: 'Homework',
  render() {
    const all = hwFor('5A'); const pend = all.filter(h => hwOpen(h, 'S507')), done = all.filter(h => !pend.includes(h));
    return pageHead('ધો. ૫-અ', L('મારું ગૃહકાર્ય', 'My homework'), L('પૂર્ણ કરો એટલે ટિક કરો — શિક્ષક અને મમ્મીને ખબર પડશે.', 'Tick when done — the teacher and mum will know.')) + `<div class="g2"><section class="card"><div class="card-h"><h2>બાકી (${gu(pend.length)})</h2></div>${pend.length ? `<ul class="list">${pend.map(h => hwCard(h, 'student')).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>કંઈ બાકી નથી!</p></div>`}</section>
    <section class="card"><div class="card-h"><h2>પૂર્ણ (${gu(done.length)})</h2></div>${done.length ? `<ul class="list">${done.map(h => hwCard(h, 'student')).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${L('હજી કંઈ પૂર્ણ નથી.', 'Nothing done yet.')}</p></div>`}</section></div>`;
  }
};
VIEWS['student/results'] = { title: 'પરિણામ', en: 'Results', render() { return pageHead(L('મારું પરિણામ', 'My result'), 'પરિણામ', '') + resultsHtml('S507', false); } };
VIEWS['student/notices'] = { title: 'સૂચનાઓ', en: 'Notices', render() { return pageHead('વિદ્યાર્થી', 'સૂચનાઓ', '') + noticesView('student'); } };

/* games */
const KAKKO = [['ક', 'કમળ'], ['ખ', 'ખિસકોલી'], ['ગ', 'ગાય'], ['ઘ', 'ઘર'], ['ચ', 'ચકલી'], ['છ', 'છત્રી'], ['જ', 'જમરૂખ'], ['ઝ', 'ઝાડ'], ['ટ', 'ટામેટું'], ['ઠ', 'ઠળિયો'], ['ડ', 'ડમરુ'], ['ઢ', 'ઢોલ'], ['ણ', 'બાણ — શબ્દની શરૂઆતમાં ન આવે'], ['ત', 'તડબૂચ'], ['થ', 'થાળી'], ['દ', 'દફતર'], ['ધ', 'ધજા'], ['ન', 'નગારું'], ['પ', 'પતંગ'], ['ફ', 'ફૂલ'], ['બ', 'બતક'], ['ભ', 'ભમરડો'], ['મ', 'મોર'], ['ય', 'યંત્ર'], ['ર', 'રથ'], ['લ', 'લસણ'], ['વ', 'વાદળ'], ['શ', 'શરણાઈ'], ['ષ', 'ષટ્કોણ'], ['સ', 'સસલું'], ['હ', 'હરણ'], ['ળ', 'નળ — શબ્દની શરૂઆતમાં ન આવે'], ['ક્ષ', 'ક્ષમા'], ['જ્ઞ', 'જ્ઞાન']];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function newGhadiya(t) { const qs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(b => { const ans = t * b; const o = new Set([ans]); while (o.size < 4) { const d = ans + (Math.floor(Math.random() * 7) - 3) * (Math.random() < .5 ? 1 : t); if (d > 0 && d !== ans) o.add(d); } return { a: t, b, ans, opts: shuffle([...o]) }; }); return { t, qs, i: 0, res: [], lock: false }; }
VIEWS['student/games'] = {
  title: 'રમતો', en: 'Games',
  render() {
    const g = UI.game;
    let gh;
    if (!g) gh = `<p class="play">${L('કયો ઘડિયો રમવો છે?', 'Which table to play?')}</p><div class="row" style="justify-content:center">${Array.from({ length: 19 }, (_, i) => i + 2).map(t => `<button class="btn sm ghost play" style="min-width:52px;font-size:1.1rem" data-act="ghStart" data-t="${t}">${gu(t)}</button>`).join('')}</div>`;
    else if (g.i >= g.qs.length) { const sc = g.res.filter(Boolean).length; gh = `<p class="qbig">${gu(sc)} / ${gu(10)}</p><p class="play" style="font-size:1.3rem">${sc >= 9 ? icon('star') + ' વાહ! ઉત્તમ!' : sc >= 6 ? icon('sparkle') + ' સરસ! થોડો વધુ અભ્યાસ' : icon('sparkle') + ' ચાલો, ફરી પ્રયત્ન કરીએ'}</p><div class="rangoli">${g.res.map(r => `<i class="${r ? 'on' : 'miss'}"></i>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn pri" data-act="ghStart" data-t="${g.t}">ફરી રમો</button><button class="btn ghost" data-act="ghReset">બીજો ઘડિયો</button></div><p class="xs muted">ગુણ ક્યાંય સચવાતા નથી.</p>`; }
    else { const q = g.qs[g.i]; gh = `<p class="small muted">${gu(g.t)}નો ઘડિયો · પ્રશ્ન ${gu(g.i + 1)} / ${gu(10)}</p><div class="rangoli" aria-hidden="true">${g.qs.map((_, i) => `<i class="${g.res[i] === true ? 'on' : g.res[i] === false ? 'miss' : ''}"></i>`).join('')}</div><p class="qbig" aria-live="polite">${gu(q.a)} × ${gu(q.b)} = ?</p><div class="opts">${q.opts.map(o => `<button data-act="ghAns" data-v="${o}">${gu(o)}</button>`).join('')}</div>`; }
    const k = UI.kakko || KAKKO[0];
    return pageHead(L('રમતાં રમતાં શીખીએ', 'Let us learn through play'), 'રમતો', '') + `<div class="g2"><section class="card gamebox"><h2 class="play" style="font-family:var(--font-play)">${L('ઘડિયાની રમત', 'Times-tables game')}</h2>${gh}</section>
    <section class="card gamebox"><h2 class="play" style="font-family:var(--font-play)">કક્કો</h2><p class="small muted">${L('અક્ષર પર ટૅપ કરો, પછી નીચે આંગળીથી ઘૂંટો.', 'Tap a letter, then trace it below with your finger.')}</p><div class="kakko">${KAKKO.map(([l]) => `<button data-act="kakko" data-l="${l}" aria-pressed="${k[0] === l}" aria-label="${l}">${l}</button>`).join('')}</div>
    <p class="qbig mt" aria-live="polite">${k[0]} <span style="font-size:1.4rem" class="muted">— ${esc(k[1])}</span></p><canvas class="trace" id="trace" width="300" height="300" aria-label="${k[0]} ઘૂંટવાની પાટી"></canvas><button class="btn sm ghost mt" data-act="traceClear">${L('પાટી સાફ કરો', 'Clear slate')}</button></section></div>`;
  },
  after() { setupTrace(); }
};
ACT.ghStart = el => { UI.game = newGhadiya(+el.dataset.t); rerender(); };
ACT.ghReset = () => { UI.game = null; rerender(); };
ACT.ghAns = el => {
  const g = UI.game; if (!g || g.lock) return; const q = g.qs[g.i]; const ok = +el.dataset.v === q.ans; g.lock = true; g.res[g.i] = ok;
  el.classList.add(ok ? 'right' : 'wrong'); if (!ok) $$('.opts button').forEach(b => { if (+b.dataset.v === q.ans) b.classList.add('right'); });
  setTimeout(() => { g.i++; g.lock = false; rerender(); }, ok ? 600 : 1100);
};
ACT.kakko = el => { UI.kakko = KAKKO.find(x => x[0] === el.dataset.l); rerender(); };
ACT.traceClear = () => setupTrace();
function setupTrace() {
  const c = $('#trace'); if (!c) return; const ctx = c.getContext('2d'); const k = UI.kakko || KAKKO[0];
  ctx.clearRect(0, 0, 300, 300); ctx.font = '600 190px "Baloo Bhai 2", "Anek Gujarati", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.setLineDash([3, 7]); ctx.lineWidth = 2; ctx.strokeStyle = '#C9B796'; ctx.strokeText(k[0], 150, 160); ctx.setLineDash([]);
  let down = false; const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 300 / r.height]; };
  c.onpointerdown = e => { down = true; c.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); };
  c.onpointermove = e => { if (!down) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.strokeStyle = '#A9532B'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
  c.onpointerup = c.onpointercancel = () => { down = false; };
}

/* =========================================================
   PARENT
   ========================================================= */
function todayStatus(sid) {
  const T = today(); const k = dayKind(T).k; if (k === 'sun' || k === 'hol') return ['રજા', 'info'];
  const lv = approvedLeave(sid, T); const m = markOf(sid, T);
  if (m === 'P') return ['હાજર', 'ok']; if (m === 'A') return ['ગેરહાજર', 'bad']; if (m === 'L' || lv) return ['રજા (મંજૂર)', 'warn'];
  return ['હાજરી હજી ભરાઈ નથી', ''];
}
VIEWS.parent = {
  title: 'મારું બાળક આજે', en: 'My child today',
  render() {
    const s = hetvi(); const T = today(); const [a] = monthRange(0); const st = attStats(s.id, a); const [ts, tc] = todayStatus(s.id);
    const ds = dueSummary(s.id); const l = ledger(s.id); const lastP = S.payments.filter(p => p.studentId === s.id).slice(-1)[0];
    const hwToday = hwFor('5A').filter(h => h.assignedOn === T); const hwDue = hwFor('5A').filter(h => hwOpen(h, s.id) && h.due >= T);
    const unread = noticesFor('parent').filter(n => n.ackRequired && !myAck(n, 'parent'));
    const pendLeave = S.leaves.filter(x => x.studentId === s.id && x.status === 'pending');
    const tt = timetable(T); const k = dayKind(T);
    const items = [];
    if (tt) {
      items.push([tt[0][0], L('શાળા શરૂ — ', 'School starts — ') + ttLbl(tt[0][2], 1), 'ok']);
      items.push(['', 'હાજરી: ' + ts, tc === 'bad' ? 'bad' : tc === 'ok' ? 'ok' : 'wait']);
      hwToday.forEach(h => items.push(['', `નવું ગૃહકાર્ય: ${h.subject} — ${h.title}`, '']));
      if (s.van) items.push([tt[tt.length - 1][1], 'શાળા છૂટે — વાન રૂટ શરૂ (ડેમો સમય)', 'wait']);
    } else items.push(['', k.t, '']);
    if (pendLeave.length) items.push(['', `રજા અરજી શિક્ષક પાસે મંજૂરી માટે (${fmtDate(pendLeave[0].from)})`, 'wait']);
    return `<div class="ph"><div><div class="kick">${icon('heart')} ${fmtLong(T)}</div><h1>મારું બાળક આજે</h1></div></div>${consentPrompt()}${digestCard(s.id)}
    <section class="card mt" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="av" style="width:64px;height:64px;background:var(--accent-wash);color:var(--accent);font-size:28px;font-family:var(--font-display)" aria-hidden="true">${esc(Array.from(s.name)[0])}</span><div class="grow"><div class="display" style="font-size:1.35rem">${esc(fullName(s))}</div><div class="small muted">ધોરણ ${secLabel(s.sectionId)} · રોલ ${gu(s.roll)} · GR ${gu(s.gr)} · વર્ગશિક્ષક: ${esc(staffBy('T05').name)}</div></div><span class="chip ${tc}" style="font-size:.95rem">આજે: ${esc(ts)}</span></section>
    ${quickRow(s, ds, l)}
    <div class="kpis mt">
      <a class="kpi ok" href="#/parent/attendance"><div class="k">આ મહિને હાજરી</div><div class="v">${gu(Math.round(st.pct))}%</div>${bdots(st.pct, 'ok')}<div class="s">${gu(st.P)}/${gu(st.n)} દિવસ</div></a>
      <a class="kpi warn" href="#/parent/homework"><div class="k">બાકી ગૃહકાર્ય</div><div class="v">${gu(hwDue.length)}</div><div class="s">${hwFor('5A').some(h => hwLate(h, s.id)) ? L('! એક મોડું છે', '! One is late') : L('સમયસર', 'On time')}</div></a>
      <a class="kpi ${ds.overdue ? 'bad' : ''}" href="#/parent/fees"><div class="k">ફી</div><div class="v" data-track="pa.due">${l.installments.every(i => i.free) ? 'માફ' : money(ds.remaining)}</div><div class="s">${ds.overdue ? 'મુદત વીતી: ' + money(ds.overdue) : l.installments.every(i => i.free) ? 'સરકારી યોજના હેઠળ' : ds.next ? 'આગામી: ' + fmtDate(ds.next.due) : icon('check') + ' બધું ભરેલ'}</div></a>
      <a class="kpi" href="#/parent/notices"><div class="k">${L('વાંચવાની બાકી સૂચના', 'Unread notices')}</div><div class="v">${gu(unread.length)}</div><div class="s">${unread[0] ? esc(unread[0].title.slice(0, 28)) + '…' : icon('check') + ' બધી વાંચી'}</div></a>
    </div>
    <div class="g2 mt"><section class="card"><h2>${L('આજની સમયરેખા', 'Today\'s timeline')}</h2><ol class="tl">${items.map(([t, x, c]) => `<li class="${c}">${t ? `<time>${fmtTime12(t)}</time>` : ''}${esc(x)}</li>`).join('')}</ol><p class="xs muted mb0">${L('સમય શાળાના સમયપત્રક મુજબ છે; બાળકનું સ્થાન કે આગમન સમય નોંધાતો નથી.', 'Times follow the school timetable; the child\'s location or arrival time is not recorded.')}</p></section>
    <section class="card"><h2>છેલ્લી પાવતી</h2>${lastP ? `<p class="mb0"><b>${money(lastP.amount)}</b> · ${fmtDate(lastP.at)} · ${MODE_GU[lastP.mode]}</p><p class="small muted">પાવતી નં. ${gu(esc(lastP.receiptNo))}</p><button class="btn sm" data-act="receipt" data-no="${esc(lastP.receiptNo)}">${icon('file')} ${L('પાવતી જુઓ', 'View receipt')}</button>` : `<div class="empty">${kolamEmpty()}<p>હજી કોઈ પાવતી નથી.</p></div>`}
      <div class="rule-d"></div><div class="row"><a class="btn ghost" href="#/parent/leave">${icon('door')} રજા અરજી (તારીખ પસંદ કરો)</a></div></section></div>`;
  }
};
VIEWS['parent/attendance'] = {
  title: 'હાજરી', en: 'Attendance',
  render() {
    const s = hetvi(); const off = UI.calOffset; const [a, b, d0] = monthRange(off); const st = attStats(s.id, a, b); const yr = attStats(s.id);
    const first = (d0.getDay() + 6) % 7; const days = pd(b).getDate(); const cells = [];
    for (let i = 0; i < first; i++) cells.push('<div class="c x" aria-hidden="true"></div>');
    for (let dd = 1; dd <= days; dd++) {
      const day = iso(new Date(d0.getFullYear(), d0.getMonth(), dd)); const k = dayKind(day).k; let cls = '', lab = '';
      const m = markOf(s.id, day); const lv = approvedLeave(s.id, day);
      if (k === 'sun' || k === 'hol') { cls = 'H'; lab = k === 'sun' ? L('રવિ', 'Sun') : L('જા.ર.', 'PH'); } else if (m === 'P') { cls = 'P'; lab = L('હા', 'P'); } else if (m === 'A') { cls = 'A'; lab = L('ગે', 'A'); } else if (m === 'L' || lv) { cls = 'L'; lab = L('ર', 'L'); }
      cells.push(`<div class="c ${cls} ${day === today() ? 'T' : ''}" title="${fmtDate(day)}"><b>${gu(dd)}</b><span>${lab}</span></div>`);
    }
    return pageHead(esc(fullName(s)), 'હાજરી', '') + `<div class="g2" style="align-items:start"><section class="card"><div class="card-h"><button class="btn sm ghost" data-act="cal" data-d="-1" aria-label="પાછલો મહિનો" ${off <= -6 ? 'disabled' : ''}>←</button><h2 style="margin:0">${MONTHS[d0.getMonth()]} ${gu(d0.getFullYear())}</h2><button class="btn sm ghost" data-act="cal" data-d="1" aria-label="${L('આગલો મહિનો', 'Next month')}" ${off >= 0 ? 'disabled' : ''}>→</button></div>
    <div class="cal" role="group" aria-label="${L('હાજરી કેલેન્ડર', 'Attendance calendar')}">${DAY_S.slice(1).concat(DAY_S[0]).map(x => `<div class="h">${x}</div>`).join('')}${cells.join('')}</div>
    <div class="legend mt"><span><i style="background:var(--neem-wash)"></i>${L('હા = હાજર', 'P = Present')}</span><span><i style="background:var(--kumkum-wash)"></i>${L('ગે = ગેરહાજર', 'A = Absent')}</span><span><i style="background:var(--haldi-wash)"></i>${L('ર = રજા (અરજી મંજૂર)', 'L = Leave (application approved)')}</span><span><i style="background:var(--paper-3)"></i>${L('રવિ = રવિવાર · જા.ર. = જાહેર રજા', 'Sun = Sunday · PH = Public holiday')}</span></div></section>
    <section class="card"><h2>સારાંશ</h2><div class="row" style="justify-content:space-around">${ring(st.pct, 120, 'આ મહિનો')}${ring(yr.pct, 120, 'વર્ષ')}</div><table class="reg mt"><tbody><tr><td>હાજર</td><td class="num">${gu(st.P)}</td></tr><tr><td>ગેરહાજર</td><td class="num">${gu(st.A)}</td></tr><tr><td>રજા (મંજૂર)</td><td class="num">${gu(st.L)}</td></tr></tbody></table><p class="xs muted mt mb0">${L('રજાના દિવસો હાજરી ટકામાં "હાજર" ગણાતા નથી, પણ અલગ બતાવ્યા છે.', 'Holidays are not counted as "Present" in attendance percentage, but are shown separately.')}</p></section></div>`;
  }
};
ACT.cal = el => { UI.calOffset = clamp(UI.calOffset + +el.dataset.d, -6, 0); rerender(); };
VIEWS['parent/leave'] = {
  title: 'રજા અરજી', en: 'Leave request',
  render() {
    const s = hetvi(); const T = today(); const list = S.leaves.filter(l => l.studentId === s.id).sort((a, b) => a.createdAt < b.createdAt ? 1 : -1);
    return pageHead(esc(fullName(s)), 'રજા અરજી', L('હાથે લખેલી ચિઠ્ઠીની જરૂર નથી — વર્ગશિક્ષકને સીધી પહોંચશે.', 'No handwritten note needed — it reaches the class teacher directly.')) + `<div class="g2" style="align-items:start"><form class="card" data-form="leave" novalidate><div class="fgrid two">
      <div class="f"><label for="lv-f">${L('ક્યારથી *', 'From when *')}</label><input id="lv-f" name="from" type="date" min="${T}" value="${T}" required></div>
      <div class="f"><label for="lv-t">${L('ક્યાં સુધી *', 'Until when *')}</label><input id="lv-t" name="to" type="date" min="${T}" value="${nextSchoolDay(T, 1)}" required></div>
      <div class="f span2"><span class="flabel" id="lvtype">કારણ *</span><div class="row" role="radiogroup" aria-labelledby="lvtype">${LEAVE_TYPES.map((t, i) => `<label class="check" style="border:1px solid var(--rule-strong);border-radius:10px;padding:0 12px"><input type="radio" name="type" value="${t}" ${i === 0 ? 'checked' : ''}> ${t}</label>`).join('')}</div></div>
      <div class="f span2"><label for="lv-n">${L('નોંધ (વૈકલ્પિક)', 'Note (optional)')}</label><textarea id="lv-n" name="note" maxlength="200" placeholder="દા.ત. તાવ આવ્યો છે"></textarea></div></div>
      <button class="btn pri block mt" type="submit">${icon('send')} અરજી મોકલો</button><p class="xs muted mt mb0">વધુમાં વધુ ૧૫ દિવસ. ભૂતકાળની તારીખ માટે અરજી થતી નથી.</p></form>
      <section class="card"><h2>${L('અગાઉની અરજીઓ', 'Previous applications')}</h2>${list.length ? `<ul class="list">${list.map(l => `<li><div class="grow"><div class="row between"><b>${fmtDate(l.from)}${l.to !== l.from ? ' – ' + fmtDate(l.to) : ''}</b><span class="chip ${l.status === 'approved' ? 'ok' : l.status === 'rejected' ? 'bad' : 'warn'}">${l.status === 'approved' ? icon('check') + ' મંજૂર' : l.status === 'rejected' ? icon('x') + ' નામંજૂર' : icon('clock') + ' બાકી'}</span></div><div class="small">${esc(l.type)}${l.note ? ' — ' + esc(l.note) : ''}</div>${l.comment ? `<div class="small muted">શિક્ષક: "${esc(l.comment)}"</div>` : ''}<div class="meta">મોકલી ${fmtDT(l.createdAt)}</div></div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>હજી કોઈ અરજી નથી.</p></div>`}</section></div>`;
  }
};
FORMS.leave = (form, d) => {
  clearErrs(form); const T = today(); let bad = null; const err = (n, m) => { fieldErr(form, n, m); bad = bad || n; };
  if (!d.from || d.from < T) err('from', 'આજની કે પછીની તારીખ પસંદ કરો.');
  if (!d.to || d.to < d.from) err('to', '"ક્યાં સુધી" તારીખ "ક્યારથી" પછીની હોવી જોઈએ.');
  else if (daysBetween(d.from, d.to) > 14) err('to', 'વધુમાં વધુ ૧૫ દિવસની રજા માગી શકાય.');
  if (bad) { form.querySelector(`[name="${bad}"]`).focus(); return; }
  if (leaveRequest(d.from, d.to, d.type, d.note)) toast(L('અરજી વર્ગશિક્ષકને મોકલાઈ', 'Request sent to the class teacher'), 'ok');
};
function leaveRequest(from, to, type, note) {
  const why = stu('S507').leftOn ? L('વિદ્યાર્થીએ શાળા છોડી છે, તેથી રજા અરજી થઈ શકશે નહીં.', 'The student has left the school, so leave cannot be requested.')
    : !schoolDayList(from, to).length ? L('આ તારીખોમાં શાળા બંધ છે.', 'School is closed on these dates.')
    : S.leaves.some(l => l.studentId === 'S507' && ['pending', 'approved'].includes(l.status) && l.from <= to && l.to >= from) ? L('આ તારીખો માટે રજા અરજી પહેલેથી છે.', 'There is already a leave request for these dates.') : '';
  if (why) { toast(why, 'bad'); return false; }
  const d = { from, to, type, note };
  const id = 'LV-' + pad(S.meta.counters.leave + 1, 4);
  return commit(() => {
    S.meta.counters.leave++;
    S.leaves.push({ id, studentId: 'S507', from: d.from, to: d.to, type: d.type || 'અન્ય', note: String(d.note || '').trim().slice(0, 200), status: 'pending', decidedBy: null, decidedAt: null, comment: '', createdAt: nowISO() });
    notify('teacher', 'leave', id, `હેતવી પટેલ (૫-અ)ની રજા અરજી: ${fmtDate(d.from)} – ${fmtDate(d.to)}`, '#/teacher/leaves', undefined, ctOf('5A'));
    log('leave.request', `રજા અરજી ${id} — હેતવી`, id);
  }) && id;
}
/* V11-03 parent home quick row: leave in 3 taps, pay now, van */
const QL_TYPES = [['તાવ', 'બીમારી'], ['લગ્ન', 'પ્રસંગ'], ['બહારગામ', 'બહારગામ']];
function qlDates() { const T = today(); const f = isSchoolDay(T) ? T : nextSchoolDay(T); return [f, nextSchoolDay(f)]; }
function quickRow(s, ds, l) {
  const free = l.installments.every(i => i.free); const q = UI.qLeave; const [f, t] = qlDates();
  let panel = '';
  if (q === 'pick') panel = `<div class="qpanel" role="group" aria-label="${L('રજાનું કારણ', 'Reason for leave')}"><span class="small">${L('કારણ પસંદ કરો:', 'Select a reason:')}</span>${QL_TYPES.map(([g]) => `<button class="btn sm" data-act="qLeaveType" data-t="${g}">${g}</button>`).join('')}<button class="btn sm ghost" data-act="qLeave" data-v="">રદ</button></div>`;
  else if (q) panel = `<div class="qpanel" role="group" aria-label="રજા અરજીની ખાતરી"><span class="grow small"><b>${esc(q)}</b> · ${fmtDate(f)} – ${fmtDate(t)} · ${L('વર્ગશિક્ષકને જશે', 'goes to the class teacher')}</span><button class="btn sm pri" data-act="qLeaveSend">${icon('send')} ${L('મોકલો', 'Send')}</button><button class="btn sm ghost" data-act="qLeave" data-v="pick">બદલો</button></div>`;
  return `<div class="quick mt" data-tour="quick-leave"><button class="qbtn" data-act="qLeave" data-v="${q ? '' : 'pick'}" aria-expanded="${!!q}">${icon('door')}<span>${L('આજે રજા જોઈએ?', 'Need leave today?')}</span></button>${free ? '' : `<a class="qbtn${ds.remaining ? ' due' : ''}" href="#/parent/fees">${icon('rupee')}<span>${ds.remaining ? money(ds.remaining) + ' હમણાં ભરો' : 'ફી ભરેલ છે'}</span></a>`}${s.van ? `<a class="qbtn" href="#/parent/van">${icon('bus')}<span>વાન</span></a>` : ''}</div>${panel}`;
}
ACT.qLeave = el => { UI.qLeave = el.dataset.v || null; rerender(); const b = $(UI.qLeave ? '.qpanel button' : '.quick .qbtn'); if (b) b.focus(); };
ACT.qLeaveType = el => { UI.qLeave = el.dataset.t; rerender(); const b = $('[data-act=qLeaveSend]'); if (b) b.focus(); };
ACT.qLeaveSend = () => { const g = UI.qLeave; const ty = (QL_TYPES.find(x => x[0] === g) || [g, 'અન્ય'])[1]; const [f, t] = qlDates(); UI.qLeave = null; if (leaveRequest(f, t, ty, g)) toast(L('અરજી વર્ગશિક્ષકને મોકલાઈ', 'Request sent to the class teacher'), 'ok'); else UI.qLeave = g; };
VIEWS['parent/fees'] = {
  title: 'ફી', en: 'Fees',
  render() {
    const s = hetvi(); const l = ledger(s.id); const free = l.installments.every(i => i.free); const pays = S.payments.filter(p => p.studentId === s.id).slice().reverse();
    const heads = Object.entries(l.heads).concat(l.van ? [['van', l.van === 'A' ? 3000 : 4500]] : []);
    return pageHead(esc(fullName(s)) + ' · ' + gu(AYS()), 'ફી', '') + (free ? `<section class="card"><h2>ફી: માફ</h2><p class="mb0">સરકારી યોજના હેઠળ આ વર્ષે શાળાની કોઈ ફી ભરવાની નથી.</p></section>` : `
    <div class="g2" style="align-items:start"><section class="card"><h2>હપ્તા</h2><ul class="list">${l.installments.map(it => { const st = instStatus(it); const left = it.amount - it.paid; return `<li><div class="grow"><div class="row between"><b>હપ્તો ${gu(it.no)}</b>${instChip(it)}</div><div class="small muted">મુદત ${fmtDate(it.due)} · ${money(it.amount)}${it.paid && left > 0 ? ' · ભરેલ ' + money(it.paid) : ''}</div><div class="xs muted">${Object.entries(it.breakup).map(([h, v]) => `${HEAD_GU[h]} ${v < 0 ? '−' + money(-v) : money(v)}`).join(' · ')}</div>
      ${left > 0 ? `<button class="btn sm pri mt" data-act="upi" data-no="${it.no}" data-tour="pay-now">${icon('rupee')} હમણાં ફી ભરો ${money(left)} <span class="xs">(ડેમો UPI)</span></button>` : ''}</div></li>`; }).join('')}</ul></section>
    <section class="card"><h2>${L('ફીની વિગત (વાર્ષિક)', 'Fee details (annual)')}</h2><div style="overflow-x:auto"><table class="reg"><tbody>${heads.map(([h, v]) => `<tr><td>${HEAD_GU[h]}${h === 'van' ? ' (ઝોન ' + l.van + ')' : ''}</td><td class="num">${money(v)}</td></tr>`).join('')}${l.concession && l.concession.status === 'approved' ? `<tr><td>ફી રાહત</td><td class="num">− ${money(l.concession.amount)}</td></tr>` : ''}</tbody><tfoot><tr><td>કુલ</td><td class="num">${money(sum(l.installments.map(i => i.amount)))}</td></tr></tfoot></table></div><p class="xs muted mt mb0">${demo('FRC ડેમો')} ${esc(FRC_NOTE)}</p></section></div>`) +
      `<section class="card mt"><div class="card-h"><h2>પાવતીઓ</h2><a class="small" href="#/verify">${icon('verify')} પાવતી ચકાસો</a></div>${pays.length ? `<div class="tw"><table class="reg"><thead><tr><th>પાવતી નં.</th><th>તારીખ</th><th class="num">રકમ</th><th>રીત</th><th></th></tr></thead><tbody>${pays.map(p => `<tr><td>${gu(esc(p.receiptNo))}</td><td>${fmtDate(p.at)}</td><td class="num">${money(p.amount)}</td><td>${MODE_GU[p.mode]} · ${p.channel === 'online' ? 'ઓનલાઈન' : 'કાઉન્ટર'}</td><td><button class="btn sm ghost" data-act="receipt" data-no="${esc(p.receiptNo)}">જુઓ / છાપો</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${kolamEmpty()}<p>હજી કોઈ પાવતી નથી.</p></div>`}</section>`;
  }
};
function qrSvg() { const R = rng(42); let cells = ''; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const fin = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); if (fin) { const lx = x % 14 > 6 ? x - 14 : x, ly = y > 13 ? y - 14 : y; const ring = lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4); if (ring) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } else if (R() < .45) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } return `<svg viewBox="-1 -1 23 23" width="170" height="170" role="img" aria-label="${L('ડેમો QR — સ્કેન ન કરો', 'Demo QR — do not scan')}" style="background:#fff;border:1px solid var(--rule)"><g fill="#2A2019">${cells}</g><rect x="6" y="9" width="9" height="3" fill="#fff"/><text x="10.5" y="11.3" text-anchor="middle" font-size="2" font-weight="700" fill="#B42A30">ડેમો</text></svg>`; }
ACT.upi = el => {
  const no = +el.dataset.no; const it = ledger('S507').installments.find(x => x.no === no); const amt = it.amount - it.paid;
  openDlg(L('ડેમો UPI ચુકવણી', 'Demo UPI payment'), `<div style="text-align:center"><p class="small muted mb0">${L('ચૂકવવાની રકમ', 'Amount payable')}</p><p class="display" style="font-size:2.2rem;margin:0">${money(amt)}</p><p class="small">હપ્તો ${gu(no)} · હેતવી પટેલ (૫-અ)</p>${qrSvg()}<p class="small"><b>${L('ડેમો – સ્કેન ન કરો', 'Demo – do not scan')}</b><br>UPI ID: anandvan@demo</p></div><div class="note">${L('આ ખરેખર ચુકવણી નથી. કોઈ પૈસા કપાતા નથી.', 'This is not a real payment. No money is deducted.')} ${demo()}</div>`,
    `<button class="btn ghost" data-act="closeDlg">રદ કરો</button><button class="btn pri" data-act="upiPaid" data-no="${no}">${icon('check')} ${L('ચુકવણી થઈ ગઈ (ડેમો)', 'Payment done (demo)')}</button>`);
};
ACT.upiPaid = el => {
  const no = +el.dataset.no; const it = ledger('S507').installments.find(x => x.no === no); const amt = it.amount - it.paid; if (amt <= 0) return closeDlg();
  el.disabled = true; el.textContent = 'પ્રક્રિયા ચાલુ…';
  setTimeout(() => {
    let p; if (!localWrite(() => { p = recordPayment('S507', [no], amt, 'upi', 'UPI-DEMO-' + String(Date.now()).slice(-8), 'online'); })) return closeDlg();
    openDlg(icon('check') + ' ચુકવણી સફળ', `<div class="note ok">${money(p.amount)} મળ્યા. પાવતી નં. ${gu(esc(p.receiptNo))}. ડેમો SMS મોકલાયો.</div><div class="preview mt">${receiptDoc(p)}</div>`, `<button class="btn ghost" data-act="closeDlg">બંધ કરો</button><button class="btn" data-act="verifyReceipt" data-no="${esc(p.receiptNo)}" data-tour="verify-btn">${icon('verify')} ચકાસો</button><button class="btn pri" data-act="printReceipt" data-no="${esc(p.receiptNo)}">${icon('print')} છાપો</button>`, { wide: true, onClose: () => rerender() });
  }, 900);
};
VIEWS['parent/homework'] = {
  title: 'ગૃહકાર્ય', en: 'Homework',
  render() { const list = hwFor('5A').slice().reverse(); return pageHead('ધો. ૫-અ · હેતવી', 'ગૃહકાર્ય', L('"વાલીએ જોયું" — ડાયરીમાં સહી જેવું જ, શિક્ષકને દેખાશે.', '"Seen by parent" — like a signature in the diary, visible to the teacher.')) + `<section class="card">${list.length ? `<ul class="list">${list.map(h => hwCard(h, 'parent')).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>હાલ કોઈ ગૃહકાર્ય નથી.</p></div>`}</section>`; }
};
VIEWS['parent/notices'] = {
  title: 'સૂચનાઓ', en: 'Notices',
  render() {
    const mine = S.sms.filter(m => can('parent', 'sms', m)).slice(0, 10);
    return pageHead('વાલી', L('સૂચનાઓ અને પરિપત્ર', 'Notices & circulars'), '') + noticesView('parent') + `<section class="card mt"><h2>${L('મને મળેલા ડેમો SMS', 'Demo SMS I received')} ${demo()}</h2>${mine.length ? `<ul class="list">${mine.map(m => `<li><div class="grow"><p class="small mb0">${esc(m.text)}</p><div class="meta">${fmtDT(m.at)}</div></div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>કોઈ SMS નથી.</p></div>`}<p class="xs muted mb0">કોઈ સાચો SMS મોકલાતો નથી.</p></section>`;
  }
};
VIEWS['parent/results'] = { title: 'પરિણામ', en: 'Results', render() { return pageHead('હેતવી · ૫-અ', 'પરિણામ', '', `<button class="btn" data-act="report" data-id="S507">${icon('print')} પ્રગતિ પત્રક</button>`) + resultsHtml('S507', true); } };

/* van (simulated; the van, never the child) */
const VAN_STOPS = [['ગંજ બજાર', 0], ['કાંસા ચાર રસ્તા', .38], ['સ્ટેશન રોડ', .7], ['શાળા', 1]];
function vanFrac(now) {
  const m = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const A = [9 * 60 + 40, 10 * 60 + 25], B = [17 * 60 + 5, 17 * 60 + 50];
  if (m >= A[0] && m <= A[1]) return { f: (m - A[0]) / (A[1] - A[0]), dir: 'શાળા તરફ', live: true };
  if (m >= B[0] && m <= B[1]) return { f: 1 - (m - B[0]) / (B[1] - B[0]), dir: 'ઘર તરફ', live: true };
  return { f: m > A[1] && m < B[0] ? 1 : 0, dir: '', live: false };
}
VIEWS['parent/van'] = {
  title: 'સ્કૂલ વાન', en: 'School van',
  render() {
    const s = hetvi();
    if (s.van && canMe('van', s) && !consentOn(s.id, 'vanLocation')) return pageHead('ઝોન ' + esc(s.van) + ' રૂટ', 'સ્કૂલ વાન', '') + `<div class="card empty" data-van-hidden>${icon('eyeOff')}<p><b>${L('વાનનું સ્થાન બતાવવાની મંજૂરી બંધ છે.', 'Permission to show van location is off.')}</b></p><p class="small muted">ચાલુ કરશો તો રૂટના સમયે (સવારે ૯:૪૦–૧૦:૨૫, સાંજે ૫:૦૫–૫:૫૦) ફક્ત <b>વાનનું</b> ${L('અંદાજિત સ્થાન દેખાશે — બાળકનું નહીં. કોઈ ઇતિહાસ સચવાતો નથી.', 'Approximate location will be shown — not the child\'s. No history is kept.')}</p><a class="btn pri" href="#/parent/consent">${icon('shield')} મારી મંજૂરીઓ</a></div>`;
    if (!s.van || !canMe('van', s)) return pageHead('', 'સ્કૂલ વાન', '') + `<div class="card empty">${kolamEmpty()}<p>આપનું બાળક શાળાની વાનમાં આવતું નથી.</p></div>`;
    return pageHead('ઝોન ' + esc(s.van) + ' રૂટ', 'સ્કૂલ વાન ક્યાં છે? (ડેમો)', '') + `<div class="note calm"><b>વાન, બાળક નહીં — ડેમો.</b> આ ડેમો વાનનું અંદાજિત સ્થાન બતાવે છે, બાળકનું નહીં. કોઈ સાચું GPS કે આપના ફોનનું સ્થાન વપરાતું નથી, અને કોઈ ઇતિહાસ સચવાતો નથી.</div>
    <div class="g2 mt" style="align-items:start"><section class="card"><div class="chart"><svg viewBox="0 0 340 200" id="vanmap" role="img" aria-label="વાન રૂટનું રેખાચિત્ર"><rect width="340" height="200" rx="14" fill="var(--paper-2)"/><path id="vanpath" d="M30 160C80 160 90 110 130 105S190 120 220 80S290 40 310 40" fill="none" stroke="var(--surface)" stroke-width="12" stroke-linecap="round"/><path d="M30 160C80 160 90 110 130 105S190 120 220 80S290 40 310 40" fill="none" stroke="var(--rule-strong)" stroke-dasharray="2 6" stroke-width="2" stroke-linecap="round"/><g id="stops"></g><g id="van"><circle r="11" fill="var(--accent)"/><path d="M-6 -3h12v6h-12z M-4 3v2M4 3v2" stroke="#fff" stroke-width="1.4" fill="none"/></g></svg></div>
      <p class="small mt mb0" id="vanstat" aria-live="polite"></p><button class="btn sm ghost mt" data-act="vanFast">${icon('refresh')} ઝડપી ડેમો (૨૦ સેકન્ડમાં આખો રૂટ)</button></section>
    <section class="card"><h2>આપનો સ્ટોપ</h2><p class="display" style="font-size:1.3rem">${esc(s.area)}</p><p class="small muted">સવારે આશરે ${gu('9:57')} · સાંજે આશરે ${gu('5:33')} (ડેમો સમય)</p><div class="rule-d"></div><p class="small mb0">વાનમાં મહિલા સહાયક, વાહન ફિટનેસ અને ડ્રાઇવર ચકાસણી — ડેમો માહિતી. ${demo()}</p></section></div>`;
  },
  after() {
    const path = $('#vanpath'); if (!path) return; const len = path.getTotalLength();
    $('#stops').innerHTML = VAN_STOPS.map(([n, f], i) => { const pt = path.getPointAtLength(len * f); const mine = n === hetvi().area; return `<circle cx="${pt.x}" cy="${pt.y}" r="${mine ? 7 : 5}" fill="${mine ? 'var(--haldi)' : 'var(--surface)'}" stroke="var(--ink-2)" stroke-width="1.5"/><text x="${pt.x}" y="${pt.y + (i % 2 ? -14 : 22)}" text-anchor="middle" font-size="11">${esc(n)}${mine ? ' (આપનો)' : ''}</text>`; }).join('');
    const place = () => {
      let st; if (UI.vanFast) { const e = (Date.now() - UI.vanFast) / 20000; if (e >= 1) UI.vanFast = 0; st = { f: Math.min(1, e), dir: 'શાળા તરફ (ઝડપી ડેમો)', live: true }; } else st = vanFrac(new Date());
      const pt = path.getPointAtLength(len * st.f); $('#van').setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      const my = VAN_STOPS.find(x => x[0] === hetvi().area); const el = $('#vanstat'); if (!el) return;
      if (!st.live) el.textContent = 'વાન હાલ રૂટ પર નથી (સવારે ૯:૪૦–૧૦:૨૫, સાંજે ૫:૦૫–૫:૫૦).';
      else { const rem = my ? (st.dir.startsWith('ઘર') ? st.f - my[1] : my[1] - st.f) : 0; el.textContent = `વાન ${st.dir} જઈ રહી છે. ` + (rem > 0 ? `આપના સ્ટોપ સુધી આશરે ${gu(Math.max(1, Math.round(rem * 45)))} મિનિટ.` : 'આપનો સ્ટોપ પસાર થઈ ગયો.'); }
    };
    place();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    TIMERS.push(setInterval(() => { if (document.visibilityState === 'visible') place(); }, reduce ? 5000 : (UI.vanFast ? 100 : 1000)));
  }
};
ACT.vanFast = () => { UI.vanFast = Date.now(); rerender(); };
