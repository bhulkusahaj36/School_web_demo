
/* =========================================================
   DOMAIN
   ========================================================= */
const stu = id => S.students.find(s => s.id === id) || S.newStudents.find(s => s.id === id) || (S.peers || []).find(s => s.id === id);
const fullName = s => s ? [s.name, s.fatherName, s.surname].filter(Boolean).join(' ') : '';
const shortName = s => s ? s.name + ' ' + s.surname : '';
/* S.peers: class lists used only for teaching (5-બ); the office and fee totals still use section totals */
const allRoster = sec => S.students.concat(S.peers || []).filter(s => s.sectionId === sec).sort((a, b) => a.roll - b.roll);
const roster = sec => allRoster(sec).filter(s => !s.leftOn);
const nowAs = w => L(`હવે આપ ${w} તરીકે છો`, 'Now viewing as ' + w);
const hasRoster = sec => !!S.attendance?.[sec];
/* Who teaches whom: the section's class teacher takes all five subjects, others only what the published timetable gives them. */
const ctOf = sec => S.sections.find(s => s.id === sec)?.classTeacherId;
function tSubs(tid, sec) {
  if (!hasRoster(sec)) return []; if (ctOf(sec) === tid) return SUBJ5;
  const days = Object.values(S.timetable?.grid?.[sec] || {});
  return SUBJ5.filter(x => days.some(d => (d || []).some(c => c && c.teacherId === tid && c.subject === x)));
}
const teachOpts = () => Object.keys(S.attendance).flatMap(sec => teachers().filter(t => tSubs(t.id, sec).length).map(t => ({ t, sec, ct: ctOf(sec) === t.id })).sort((a, b) => b.ct - a.ct));
const mySec = () => [SES.tsec, MY_SECTION.teacher].concat(Object.keys(S.attendance)).find(x => x && tSubs(ME.teacher, x).length);
function teacherWho() { const t = S && staffBy(ME.teacher), sec = t && mySec(); return t ? t.name + (sec ? ' · ' + secLabel(sec) : '') : ''; }
const nfMine = (n, role) => n.role === role && (role !== 'teacher' || !n.to || n.to === ME.teacher);
const staffBy = id => S.staff.find(s => s.id === id);
const teachers = () => S.staff.filter(s => s.role === 'teacher');
function secCount(sec) { if (sec.detailed) return roster(sec.id).length; return sec.strength.boys + sec.strength.girls + S.students.filter(s => s.sectionId === sec.id && !s.leftOn).length; }
const totalStudents = () => sum(S.sections.map(secCount));
const hetvi = () => stu('S507');
const AYS = () => S.meta.academicYear;

/* attendance */
// v1 IDs label marks; null = ambiguous legacy.
const attMarks = r => typeof r?.marks === 'string' && /^[PAL-]*$/.test(r.marks);
function attIds(r) {
  const ids = r?.ids;
  return r?.attV === 1 && attMarks(r) && Array.isArray(ids) && ids.length === r.marks.length && ids.every(id => typeof id === 'string' && /^S[0-9]+$/.test(id)) && new Set(ids).size === ids.length ? ids : null;
}
function migrateAttendance(d) {
  for (const [sec, days] of Object.entries(d.attendance || {})) {
    const rs = d.students.filter(s => s.sectionId === sec).sort((a,b) => a.roll-b.roll);
    // Legacy seed fixed rolls; admissions append, LC retains.
    const known = sec === '5A' && rs.length >= 24 && new Set(rs.map(s => s.id)).size === rs.length && rs.every((s,i) => s.roll === i+1 && (i < 24 ? s.id === 'S5'+String(i+1).padStart(2,'0') && s.gr === 4506+i : s.gr >= 4871 && s.id === 'S'+s.gr && s.gr > rs[i-1].gr && /^\d{4}-\d{2}-\d{2}$/.test(s.admittedOn)));
    for (const [day,r] of Object.entries(days || {})) {
      if (!r || typeof r !== 'object' || r.attV !== undefined || r.ids !== undefined) continue;
      const n = attMarks(r) ? r.marks.length : 0;
      r.attV = 1;
      r.ids = known && n >= 24 && n <= rs.length && rs.slice(24).every((s,i) => i+24 < n ? s.admittedOn <= day : s.admittedOn >= day) ? rs.slice(0,n).map(s => s.id) : null;
    }
  }
}
function recordMark(r,sid) { return r?.marks?.[attIds(r)?.indexOf(sid)] || null; }
function markOf(sid, day) { return recordMark(S.attendance[stu(sid)?.sectionId||'5A']?.[day],sid); }
function approvedLeave(sid, day) { return S.leaves.find(l => l.studentId === sid && l.status === 'approved' && day >= l.from && day <= l.to) || null; }
function attStats(sid, from, to) {
  const recs = S.attendance[stu(sid)?.sectionId||'5A'] || {};
  let P = 0, A = 0, Lv = 0; Object.keys(recs).forEach(d => { if ((from && d < from) || (to && d > to)) return; const c = recordMark(recs[d],sid); if (c === 'P') P++; else if (c === 'A') A++; else if (c === 'L') Lv++; });
  const n = P + A + Lv; return { P, A, L: Lv, n, pct: n ? Math.round(P * 1000 / n) / 10 : 0 };
}
const aggregateToday = id => S.attendanceEntered?.[id]?.[today()];
function sectionToday(secId) {
  const sec=S.sections.find(s=>s.id===secId); if(!sec || !isSchoolDay(today())) return null;
  const r0=S.attendance[secId]?.[today()];
  if(sec.detailed || attIds(r0)) {
    const r=r0; if(!attIds(r)) return null;
    const P=(r.marks.match(/P/g)||[]).length,A=(r.marks.match(/A/g)||[]).length,L=(r.marks.match(/L/g)||[]).length,n=P+A+L;
    return {P,A,L,n,pct:n?P/n:null};
  }
  const r=aggregateToday(secId);
  if(!r || r.v!==1 || r.by!=='T00' || r.day!==today() || r.sec!==secId || ![r.P,r.A,r.L,r.n].every(x=>Number.isSafeInteger(x)&&x>=0) || r.P+r.A+r.L!==r.n) return null;
  return {...r,pct:r.n?r.P/r.n:null};
}
function schoolToday() { let P=0,n=0,marked=0; S.sections.forEach(s=>{const t=sectionToday(s.id);if(t){P+=t.P;n+=t.n;marked++;}});return {P,n,pct:n?P/n:null,marked,total:S.sections.length}; }


/* fees */
const ledger = sid => S.feeLedger[sid];
function instStatus(it) { if (it.free) return 'free'; if (it.paid >= it.amount) return 'paid'; if (it.due < today()) return 'overdue'; return it.paid > 0 ? 'partial' : 'due'; }
const ST_LABEL = { free: 'RTE – માફ', paid: 'ભરાઈ ગયો', overdue: 'મુદત વીતી', partial: 'આંશિક', due: 'બાકી' };
const ST_CHIP = { free: 'info', paid: 'ok', overdue: 'bad', partial: 'warn', due: 'warn' };
const instChip = it => { const s = instStatus(it); return `<span class="chip ${ST_CHIP[s]}">${s === 'paid' ? icon('check') : s === 'overdue' ? icon('alert') : ''}${ST_LABEL[s]}</span>`; };
function dueSummary(sid) { const l = ledger(sid); if (!l) return { remaining: 0, overdue: 0, next: null }; let remaining = 0, overdue = 0, next = null; l.installments.forEach(it => { const r = Math.max(0, it.amount - it.paid); remaining += r; if (instStatus(it) === 'overdue') overdue += r; if (r > 0 && !next) next = it; }); return { remaining, overdue, next }; }
function receiptLines(p) {
  const lines = {}; const l = ledger(p.studentId);
  p.items.forEach(item => {
    const it = l && l.installments.find(x => x.no === item.no);
    if (item.full && it) Object.entries(it.breakup).forEach(([h, v]) => lines[h] = (lines[h] || 0) + v);
    else if (item.head) lines[item.head] = (lines[item.head] || 0) + item.amount;
    else lines['inst' + item.no] = (lines['inst' + item.no] || 0) + item.amount;
  });
  const order = ['admission', 'tuition', 'activity', 'exam', 'van', 'concession'];
  return Object.entries(lines).sort((a, b) => (order.indexOf(a[0]) + 99) % 99 - (order.indexOf(b[0]) + 99) % 99).map(([h, v]) => [HEAD_GU[h] || ('હપ્તો ' + gu(h.slice(4)) + ' (આંશિક)'), v]);
}
function nextReceiptNo(year) { const k = year === AYS() ? 'receipt' : 'receipt_' + year; S.meta.counters[k] = (S.meta.counters[k] || 0) + 1; return 'AVR/' + year + '/' + pad(S.meta.counters[k], 4); }
function recordPayment(sid, nos, amount, mode, ref, channel) {
  const l = ledger(sid); let left = amount; const items = [];
  nos.forEach(no => { const it = l.installments.find(x => x.no === no); const need = it.amount - it.paid; if (left <= 0 || need <= 0) return; const take = Math.min(left, need); items.push({ no, amount: take, full: take === need && it.paid === 0 }); it.paid += take; left -= take; });
  const receiptNo = nextReceiptNo(AYS());
  const p = { receiptNo, studentId: sid, year: AYS(), items, amount: amount - left, mode, ref: ref || '', channel, by: channel === 'online' ? 'P507' : 'C01', at: nowISO(), printCount: 0 };
  p.check = payCheck(p);
  S.payments.push(p);
  const s = stu(sid);
  sendSms(s.parentPhone, `આનંદવન શાળા: ${money(p.amount)} મળ્યા. પાવતી નં. ${gu(receiptNo)}. આભાર.`, 'fee');
  notify('trustee', 'fee', receiptNo, `ફી જમા: ધો. ${secLabel(s.sectionId)} — ${money(p.amount)} (${MODE_GU[mode]})`, '#/trustee');
  if (channel === 'online') notify('clerk', 'fee', receiptNo, `ઓનલાઈન ફી: ${shortName(s)} — ${money(p.amount)}`, '#/clerk/receipts');
  else if (sid === 'S507') notify('parent', 'fee', receiptNo, `ફી પાવતી ${gu(receiptNo)} — ${money(p.amount)}`, '#/parent/fees');
  log('fee.pay', `ફી ${money(p.amount)} — ${shortName(s)} (${MODE_GU[mode]}, ${channel === 'online' ? 'ઓનલાઈન' : 'કાઉન્ટર'})`, receiptNo);
  return p;
}
function feeTotals() {
  const AY = AYS(); const ag = S.feeAgg; const T = today();
  let expected = 0, due = 0, collected = 0; const mode = { cash: 0, upi: 0, cheque: 0 }; const heads = { tuition: 0, activity: 0, exam: 0, van: 0 }; let concT = 0, concN = 0;
  Object.values(ag.sections).forEach(a => { expected += a.expected; due += a.dueToDate; collected += a.collected; Object.keys(heads).forEach(h => heads[h] += a.heads[h] || 0); concT += a.concessionTotal; concN += a.concessionCount; heads.tuition -= a.concessionTotal; });
  Object.values(ag.monthly).forEach(m => { mode.cash += m.cash; mode.upi += m.upi; mode.cheque += m.cheque; });
  const monthly = JSON.parse(JSON.stringify(ag.monthly));
  Object.entries(S.feeLedger).forEach(([sid, l]) => { if (l.year !== AY) return; l.installments.forEach(it => { expected += it.amount; if (it.due <= T) due += it.amount; }); if (l.concession && l.concession.status === 'approved') { concT += l.concession.amount; concN++; } });
  const pays = S.payments.filter(p => p.year === AY && !p.cancelled);
  pays.forEach(p => { collected += p.amount; mode[p.mode] += p.amount; const m = p.at.slice(0, 7); monthly[m] = monthly[m] || { cash: 0, upi: 0, cheque: 0 }; monthly[m][p.mode] += p.amount; receiptLines(p).forEach(([lab, v]) => { const h = Object.keys(HEAD_GU).find(k => HEAD_GU[k] === lab); if (h && heads[h] != null) heads[h] += v; else if (h === 'concession') heads.tuition += v; else heads.tuition += v; }); });
  const nextYear = S.payments.filter(p => p.year !== AY && !p.cancelled);
  return { expected, due, collected, outstanding: Math.max(0, due - collected), mode, heads, monthly, concT, concN, receipts: ag.receiptsCount + pays.length, nextYear: sum(nextYear.map(p => p.amount)), nextYearN: nextYear.length };
}
function defaulters() {
  const by = {}; S.sections.forEach(s => { by[s.std] = by[s.std] || { count: 0, amount: 0 }; if (!s.detailed) { by[s.std].count += S.feeAgg.sections[s.id].overdueCount; by[s.std].amount += Math.max(0, S.feeAgg.sections[s.id].dueToDate - S.feeAgg.sections[s.id].collected); } });
  const names = roster('5A').filter(s => dueSummary(s.id).overdue > 0).map(s => ({ s, ...dueSummary(s.id) }));
  names.forEach(x => { by[5].count++; by[5].amount += x.overdue; });
  return { by, names };
}

/* grades */
function grade(p) { const b = S.settings.gradeBands.find(b => p >= b.min && p <= b.max + .999); return b ? b.grade : 'E'; }
function resultOf(sid, exId) { return assessmentResult(sid,asKey(stu(sid)?.sectionId,exId)); }

/* notices */
function canSee(n, role) {
  if (role === 'principal') return true;
  if (!n.audience.includes(role)) return false;
  if (role === 'parent' || role === 'student') { const s = hetvi(); const sec = S.sections.find(x => x.id === s.sectionId); if (n.sections.length && !n.sections.includes(s.sectionId)) return false; if (n.stds.length && !n.stds.includes(sec.std)) return false; }
  if (role === 'teacher' && n.sections.length && n.audience.length === 1 && !n.sections.some(x => tSubs(ME.teacher, x).length)) return false;
  return true;
}
const sortNotices = a => a.slice().sort((x, y) => (y.pinned - x.pinned) || (y.publishedAt > x.publishedAt ? 1 : -1));
function scopeStudents(n) { return S.sections.filter(s => (!n.sections.length || n.sections.includes(s.id)) && (!n.stds.length || n.stds.includes(s.std))); }
function ackStats(n) {
  const out = {};
  n.audience.filter(r => r !== 'public').forEach(role => {
    const pctR = n.seededAckPct[role] || 0; let total, read, unread = null;
    if (role === 'parent' || role === 'student') {
      const secs = scopeStudents(n); total = sum(secs.map(secCount));
      const has5A = secs.some(s => s.id === '5A'); const det = has5A ? roster('5A') : [];
      const readIds = new Set(n.acks.filter(a => a.role === role).map(a => a.userId));
      const detRead = det.filter(s => readIds.has((role === 'parent' ? 'P' : 'S') + s.id.slice(1)));
      unread = det.filter(s => !readIds.has((role === 'parent' ? 'P' : 'S') + s.id.slice(1)));
      read = detRead.length + Math.round(pctR * (total - det.length));
    } else {
      total = role === 'teacher' ? teachers().length : role === 'trustee' ? 7 : 1;
      const mine = n.acks.filter(a => a.role === role).length; read = Math.min(total, mine + Math.round(pctR * (total - 1)));
    }
    out[role] = { read, total, unread };
  });
  return out;
}
const myAck = (n, role) => n.acks.find(a => a.role === role && a.userId === ME[role]);

/* enquiries (WF-1) */
const ENQ_NEXT = { submitted: ['doc_check'], doc_check: ['principal_review'], principal_review: ['approved', 'waitlisted', 'rejected'], waitlisted: ['approved', 'rejected'], approved: ['admitted'] };
function moveEnq(e, to, note, by) {
  if (!(ENQ_NEXT[e.status] || []).includes(to)) { toast('આ ફેરફાર માન્ય નથી', 'bad'); return false; }
  e.status = to; e.history.push({ status: to, at: nowISO(), by: by || SES.role, note: note || '' }); return true;
}
/* recruitment (WF-8) */
const JOB_NEXT = { new: ['verify', 'rejected'], verify: ['shortlist', 'rejected'], shortlist: ['interview', 'rejected'], interview: ['trustee', 'rejected'], trustee: ['offer', 'interview', 'rejected'], offer: ['joined'] };
function moveJob(a, to, note, by) {
  if (!(JOB_NEXT[a.status] || []).includes(to)) { toast('આ ફેરફાર માન્ય નથી', 'bad'); return false; }
  a.status = to; a.history.push({ status: to, at: nowISO(), by: by || SES.role, note: note || '' }); return true;
}
const vacBy = id => S.vacancies.find(v => v.id === id);

/* =========================================================
   SHELL: router, layout, dialogs, toasts, palette
   ========================================================= */
const UI = { calOffset: 0, counterSid: null, counterQ: '', enqFilter: 'all', notFilter: 'all', evWhen: 'up', marksEx: 'SEM1', tFilter: { sub: '', cls: '' }, certSid: '', regQ: '', game: null, kakko: null, vanFast: 0 };

const NAV = {
  visitor: [['', 'મુખ્ય પૃષ્ઠ', 'Home', 'home'], ['notices', 'સૂચનાઓ', 'Notices', 'bell'], ['enquiry', 'પ્રવેશ પૂછપરછ', 'Admission enquiry', 'form'], ['teachers', 'અમારા શિક્ષકો', 'Our teachers', 'users'], ['track', 'અરજી સ્થિતિ', 'Track application', 'search'], ['about', 'અમારા વિશે', 'About', 'info'], ['calendar', 'કાર્યક્રમો / કેલેન્ડર', 'Events / calendar', 'cal'], ['gallery', 'ઝલક', 'Gallery', 'image'], ['careers', 'કારકિર્દી / ભરતી', 'Careers', 'brief'], ['contact', 'સંપર્ક', 'Contact', 'phone'], ['privacy', 'ગોપનીયતા', 'Privacy', 'shield']],
  student: [['student', 'મારો દિવસ', 'My day', 'sun', 'today'], ['student/games', 'રમતો', 'Games', 'game', 'today'], ['student/notices', 'સૂચનાઓ', 'Notices', 'bell', 'today'], ['student/homework', 'ગૃહકાર્ય', 'Homework', 'book', 'acad'], ['student/results', 'પરિણામ', 'Results', 'star', 'acad'], ['student/calendar', 'કેલેન્ડર', 'Calendar', 'cal', 'acad']],
  parent: [['parent', 'આજે', 'Today', 'sun', 'today'], ['parent/notices', 'સૂચનાઓ', 'Notices', 'bell', 'today'], ['parent/calendar', 'કેલેન્ડર', 'Calendar', 'cal', 'today'], ['parent/attendance', 'હાજરી', 'Attendance', 'cal', 'acad'], ['parent/homework', 'ગૃહકાર્ય', 'Homework', 'book', 'acad'], ['parent/results', 'પરિણામ', 'Results', 'star', 'acad'], ['parent/fees', 'ફી', 'Fees', 'rupee', 'office'], ['parent/leave', 'રજા અરજી', 'Leave request', 'door', 'office'], ['parent/van', 'સ્કૂલ વાન', 'School van', 'bus', 'office'], ['parent/consent', 'મારી મંજૂરીઓ', 'My consents', 'shield', 'set'], ['parent/mydata', 'મારી માહિતી', 'My data', 'file', 'set']],
  teacher: [['teacher/today', 'આજે', 'Today', 'sun', 'today'], ['teacher', 'હાજરી', 'Attendance', 'check', 'today'], ['teacher/notices', 'સૂચનાઓ', 'Notices', 'bell', 'today'], ['teacher/calendar', 'કેલેન્ડર', 'Calendar', 'cal', 'today'], ['teacher/leaves', 'રજા અરજીઓ', 'Leave requests', 'door', 'acad'], ['teacher/homework', 'ગૃહકાર્ય', 'Homework', 'book', 'acad'], ['teacher/diary', 'શિક્ષણ ડાયરી', 'Teaching diary', 'pen', 'acad'], ['teacher/marks', 'ગુણ અને પરિણામ', 'Marks & results', 'grade', 'acad'], ['teacher/register', 'વર્ગ રજિસ્ટર', 'Class register', 'list', 'acad'], ['teacher/timetable', 'સમયપત્રક', 'Timetable', 'cal', 'acad'], ['teacher/myatt', 'મારી હાજરી', 'My attendance', 'clock', 'staff'], ['teacher/staffleave', 'રજા અને અવેજી', 'Leave & substitution', 'door', 'staff']],
  principal: [['principal', 'આજની ઝલક', 'Today at a glance', 'chart', 'today'], ['principal/approvals', 'મંજૂરીઓ', 'Approvals', 'check', 'today'], ['principal/notices', 'સૂચનાઓ', 'Notices', 'bell', 'today'], ['principal/calendar', 'કેલેન્ડર', 'Calendar', 'cal', 'today'], ['principal/grades', 'ગુણપત્રક સમીક્ષા', 'Assessment review', 'grade', 'acad'], ['principal/diary', 'શિક્ષણ ડાયરી', 'Teaching diary', 'pen', 'acad'], ['principal/timetable', 'સમયપત્રક', 'Timetable', 'cal', 'acad'], ['principal/admissions', 'પ્રવેશ મંજૂરી', 'Admissions', 'form', 'office'], ['principal/inspection', 'તપાસની તૈયારી', 'Inspection readiness', 'list', 'office'], ['principal/forecast', 'આવક અંદાજ', 'Forecast', 'chart', 'office'], ['principal/sms', 'SMS અને લોગ', 'SMS & log', 'sms', 'office'], ['principal/staff', 'સ્ટાફ', 'Staff', 'users', 'staff'], ['principal/staffatt', 'કર્મચારી હાજરી', 'Staff attendance', 'clock', 'staff'], ['principal/leaveq', 'રજા અને અવેજી', 'Leave & substitution', 'door', 'staff'], ['principal/audit', 'ઓડિટ લોગ', 'Audit log', 'eyeOff', 'set']],
  trustee: [['trustee', 'નાણાકીય ઝલક', 'Finance overview', 'chart', 'today'], ['trustee/notices', 'સૂચનાઓ', 'Notices', 'bell', 'today'], ['trustee/calendar', 'કેલેન્ડર', 'Calendar', 'cal', 'today'], ['trustee/forecast', 'આવક અંદાજ (ડેમો)', 'Forecast (demo)', 'chart', 'office'], ['trustee/defaulters', 'બાકીદારો', 'Fees overdue', 'list', 'office'], ['trustee/rte', 'RTE વળતર', 'RTE', 'file', 'office'], ['trustee/enrolment', 'સંખ્યા અને દાન', 'Enrolment & donations', 'users', 'office'], ['trustee/hiring', 'ભરતી મંજૂરી', 'Hiring approval', 'brief', 'staff']],
  clerk: [['clerk', 'પ્રવેશ', 'Admissions', 'form', 'today'], ['clerk/calendar', 'કેલેન્ડર', 'Calendar', 'cal', 'today'], ['clerk/fees', 'ફી કાઉન્ટર', 'Fee counter', 'rupee', 'office'], ['clerk/receipts', 'રોજમેળ', 'Day book', 'ledger', 'office'], ['clerk/register', 'રજિસ્ટર', 'Register', 'list', 'office'], ['clerk/certs', 'પ્રમાણપત્ર', 'Certificates', 'file', 'office'], ['clerk/udise', 'UDISE+', 'UDISE+', 'download', 'office'], ['clerk/rte', 'RTE', 'RTE', 'card', 'office'], ['clerk/concessions', 'ફી રાહત', 'Concessions', 'pen', 'office'], ['clerk/hiring', 'ભરતી ચકાસણી', 'Hiring documents', 'brief', 'staff'], ['clerk/staffatt', 'કર્મચારી હાજરી', 'Staff attendance', 'clock', 'staff'], ['clerk/privacy', 'ગોપનીયતા વિનંતીઓ', 'Privacy requests', 'shield', 'set']],
};
/* nav groups (portal sidebar headings and the mobile "વધુ" sheet) and the 4 primary items kept in the mobile bottom bar */
const NAV_GROUPS = { today: ['આજ', 'Today'], acad: ['શૈક્ષણિક', 'Academic'], office: ['ઓફિસ', 'Office'], staff: ['સ્ટાફ', 'Staff'], set: ['સેટિંગ', 'Settings'] };
const NAV_PRIMARY = { student: ['student', 'student/homework', 'student/games', 'student/results'], parent: ['parent', 'parent/attendance', 'parent/fees', 'parent/homework'], teacher: ['teacher/today', 'teacher', 'teacher/homework', 'teacher/marks'], principal: ['principal', 'principal/approvals', 'principal/notices', 'principal/timetable'], trustee: ['trustee', 'trustee/forecast', 'trustee/defaulters', 'trustee/notices'], clerk: ['clerk', 'clerk/fees', 'clerk/receipts', 'clerk/register'] };
function navGrouped(items, row) { let h = '', last = ''; items.forEach(it => { const g = it[4]; if (g && g !== last) { last = g; h += `<h5 class="navgrp">${esc(L(NAV_GROUPS[g][0], NAV_GROUPS[g][1]))}</h5>`; } h += row(it); }); return h; }
const VIEWS = {}; // filled by view files: VIEWS[path] = {title, render, after}

function route() { const raw = (location.hash || '#/').replace(/^#\/?/, ''); let h; try { h = decodeURIComponent(raw); } catch (e) { h = raw.replace(/%/g, ''); } const [p0, q] = h.split('?'); const [path, anchor] = p0.split('#'); return { path: path.replace(/\/$/, ''), q: new URLSearchParams(q || ''), anchor: anchor || '' }; }
function go(path) { if (location.hash === '#/' + path) render(); else location.hash = '#/' + path; }
function roleOfPath(p) { const r = p.split('/')[0]; return NAV[r] && r !== 'visitor' ? r : null; }

let lastPath = null;
(e => { e.style.cssText = 'display:flex;flex-direction:column;row-gap:9px'; e.innerHTML = '<i></i><i></i>'; document.body.append(e); document.documentElement.classList.toggle('nogap', e.scrollHeight < 9); e.remove(); })(document.createElement('div'));
function render() {
  if (typeof clearTimers === 'function') clearTimers();
  const { path, q, anchor } = route();
  if (UI.att && (path !== 'teacher' || SES.role !== 'teacher')) UI.att = null;
  if (printCtx && printCtx !== SES.role + '|' + path) clearPrint();
  document.body.dataset.role = SES.role;
  document.documentElement.dataset.scale = SES.textScale;
  const v = VIEWS[path];
  const prole = roleOfPath(path);
  renderHeader(); renderNav(path, prole);
  let html;
  try {
    if (!v) html = view404();
    else if (prole && prole !== SES.role) html = viewGate(prole);
    else html = route().path === 'brand' ? v.render(q) : localName(v.render(q), true);
  } catch (err) { console.warn(err); html = `<div class="card"><h1>ક્ષમા કરશો</h1><p>આ પાનું બતાવવામાં તકલીફ આવી.</p><a class="btn" href="#/">હોમ</a></div>`; }
  const main = $('#main'); main.innerHTML = html + footerHtml();
  document.title = (v ? L(v.title, v.en) + ' · ' : '') + L(brandName() + ' (ડેમો)', brandNameEn() + ' (demo)');
  if (path !== lastPath) { window.scrollTo(0, 0); if (lastPath !== null) main.focus({ preventScroll: true }); lastPath = path; }
  if (anchor) { const el = document.getElementById(anchor); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 0); }
  try {
    const ph = document.querySelector('.ph');
    if (ph && !document.documentElement.hasAttribute('data-android-portal') && prole && SES.role === prole && path === ROLES[prole].home && ph.dataset.cr == null) {
      ph.dataset.cr = prole; ph.classList.add('ph-campus');
      ph.innerHTML = campusArt('cp', prole) + '<div class="ph-copy">' + ph.innerHTML + '</div>' + campusArt('cs', prole);
    } else if (ph && !ph.querySelector('.rb')) ph.insertAdjacentHTML('afterbegin', roleBanner());
  } catch (e) { }
  if (v && v.after && !(prole && prole !== SES.role)) { try { v.after(q); } catch (err) { console.warn(err); } }
  reveal(); tabScroll();
}
/* WCAG 2.1.1: a table wrapper that scrolls sideways must be reachable by keyboard */
function tabScroll() { document.querySelectorAll('#main .tw').forEach(t => { if (t.scrollWidth > t.clientWidth + 1) { t.tabIndex = 0; t.setAttribute('role', 'region'); if (!t.hasAttribute('aria-label')) { const h = t.closest('section,.card'); const hh = h && h.querySelector('h2,h1'); t.setAttribute('aria-label', (hh ? hh.textContent.trim() + ' — ' : '') + 'કોષ્ટક (બાજુમાં સરકાવો)'); } } }); }
function rerender() { const y = window.scrollY; render(); window.scrollTo(0, y); }
/* Every write is a transaction: on a failed save the change is rolled back, the user is told, and
   false is returned so the caller must not report success. The page is left as is for a retry. */
function localWrite(fn) {
  /* storage blocked since the page opened: keep the demo usable for this tab, with the banner saying so */
  if (memOnly) { const r = fn(); save(); return r !== false; }
  return principalWrite(fn);
}
function commit(fn) { const ok = localWrite(() => { fn(); }); if (ok) rerender(); return ok; }

function emblem(size = 40) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5"/><circle cx="24" cy="24" r="19" fill="none" stroke="var(--haldi)" stroke-width="1" stroke-dasharray="1.5 2.5"/><g fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 36V22M24 27l-5-4M24 25l5-4M21 36c0-3 1-4 1-6M27 36c0-3-1-4-1-6"/><path d="M14 22c-3-6 3-12 10-11 7-1 13 5 10 11-2 3-6 3-10 2-4 1-8 1-10-2z" fill="var(--neem-wash)"/><path d="M12 36h24"/></g></svg>`;
}
function sizeSeg() { return `<span class="seg-mini" role="group" aria-label="${L('અક્ષર કદ', 'Text size')}">${[['s', 'A−'], ['m', 'A'], ['l', 'A+']].map(([k, t]) => `<button data-act="scale" data-v="${k}" aria-pressed="${SES.textScale === k}" aria-label="${L('અક્ષર કદ', 'Text size')} ${t}">${t}</button>`).join('')}</span>`; }
function langSeg() { return `<span class="seg-mini" role="group" aria-label="${L('ભાષા (EN: આખી એપ; નામ ગુજરાતીમાં રહે)', 'Language (EN: whole app; names stay in Gujarati)')}">${[['gu', 'ગુજ'], ['en', 'EN']].map(([k, t]) => `<button data-act="lang" data-v="${k}" aria-pressed="${SES.lang === k}"${k === 'gu' ? ' lang="gu"' : ''}>${t}</button>`).join('')}</span>`; }
function hdrControls() { return sizeSeg() + ' ' + langSeg(); }
const campusArt = (k, role) => `<span class="${k}" data-cr="${role}" aria-hidden="true"></span>`;
const mIc = ic => `<span class="mi">${icon(ic)}</span>`;
function renderHeader() {
  const r = ROLES[SES.role]; const unread = bellUnread(SES.role);
  $('#hdr').innerHTML = `<div class="toran" aria-hidden="true"></div>
  <div class="bar">
    <a class="brand" href="#/${r.home}" aria-label="${esc(L(brandName() + ' — મુખ્ય પૃષ્ઠ', brandNameEn() + ' — Home'))}">${emblem(40)}<span class="bname"><b>${esc(brandName())}</b><small>${esc(brandPlace())} · સ્થાપના ${gu(1978)}</small></span></a>${BRAND ? '<a class="chip pvchip" href="#/brand">પૂર્વદર્શન</a>' : ''}
    <div class="tools">
      <button class="ibtn" data-act="palette" aria-label="${L('શોધો (Ctrl+K)', 'Search (Ctrl+K)')}" title="Ctrl+K">${icon('search')}</button>
      ${SES.role !== 'visitor' ? `<button class="ibtn" data-act="bell" aria-label="${L('નવા સંદેશ', 'New alerts')}: ${gu(unread)}">${icon('bell')}${unread ? `<span class="badge">${gu(unread > 99 ? '99+' : unread)}</span>` : ''}</button>` : ''}
      ${STAFF_ROLES.includes(SES.role) ? `<button class="ibtn" data-act="lockNow" data-tour="lock-btn" aria-label="${L('સ્ક્રીન લૉક કરો', 'Lock screen')}" title="${L('લૉક', 'Lock')}">${icon('lock')}</button>` : ''}
      <button class="rolechip" data-act="rolePicker" aria-label="${L('ભૂમિકા બદલો — હાલ', 'Switch role — now')} ${esc(L(r.gu, r.en))}"><span class="rg">${icon(r.ic)}</span><span class="rl">${esc(L(r.gu, r.en))}</span></button>
      <button class="ibtn hmore" data-act="hdrMore" aria-label="${L('ડેમો, અક્ષર કદ અને ભાષા', 'Demo, text size and language')}">${icon('more')}</button>
    </div>
  </div>
  <div class="subbar"><span class="demo-chip">${L('ડેમો મોડ', 'Demo mode')}</span><span>${L('ભૂમિકા', 'Role')}: <b>${esc(L(r.gu, r.en))}</b> · ${esc(r.who)}</span><button class="linkbtn" data-act="rolePicker">${L('ભૂમિકા બદલો', 'Switch role')}</button>
    <span style="margin-left:auto" class="row">${hdrControls()}</span>
  </div>
  <nav class="pubnav" id="pubnav" aria-label="${L('જાહેર વેબસાઇટ', 'Public website')}"></nav>`;
}
const NAV_BADGE = { 'principal/approvals': () => typeof apprCount === 'function' ? apprCount() : 0 };
function navBadge(p) { const f = NAV_BADGE[p]; const n = f ? f() : 0; return n ? `<span class="nbadge" aria-label="${gu(n)} બાકી">${gu(n)}</span>` : ''; }
function renderNav(path, prole) {
  const shell = $('#shell'); const side = $('#side'); const bn = $('#bnav');
  const isPortal = !!prole;
  shell.classList.toggle('portal', isPortal);
  const items = isPortal ? NAV[prole] : NAV.visitor;
  const cur = p => p === path ? 'aria-current="page"' : '';
  if (isPortal) {
    side.innerHTML = `<h4>${esc(L(ROLES[prole].gu, ROLES[prole].en))} ${esc(L('પોર્ટલ', 'portal'))}</h4>` + navGrouped(items, ([p, g, e, ic]) => `<a class="navlink" href="#/${p}" ${cur(p)}>${mIc(ic)}<span>${esc(L(g, e))}</span>${navBadge(p)}</a>`) +
      `<div class="rule-d" aria-hidden="true"></div><a class="navlink" href="#/">${mIc('home')}<span>${esc(L('જાહેર વેબસાઇટ', 'Public site'))}</span></a><a class="navlink" href="#/teachers">${mIc('users')}<span>${esc(L('અમારા શિક્ષકો', 'Our teachers'))}</span></a>`;
    $('#pubnav').innerHTML = '';
  } else {
    side.innerHTML = '';
    $('#pubnav').innerHTML = items.map(([p, g, e]) => `<a href="#/${p}" ${cur(p)}>${esc(L(g, e))}</a>`).join('') + (SES.role !== 'visitor' ? `<a href="#/${ROLES[SES.role].home}" style="margin-left:auto;color:var(--accent-text);font-weight:600">${esc(L('મારું પોર્ટલ →', 'My portal →'))}</a>` : '');
  }
  let bitems = isPortal ? NAV_PRIMARY[prole].map(p => items.find(x => x[0] === p)).filter(Boolean) : [items[0], items[1], items[2], items[3]];
  if (!isPortal && SES.role !== 'visitor') bitems = [items[0], items[1], items[3], ['' + ROLES[SES.role].home, 'મારું પોર્ટલ', 'My portal', ROLES[SES.role].ic]];
  const shown = bitems;
  const more = true;
  bn.style.gridTemplateColumns = `repeat(${shown.length + (more ? 1 : 0)},1fr)`;
  bn.setAttribute('aria-label', 'મુખ્ય મેનુ');
  bn.innerHTML = shown.map(([p, g, e, ic]) => `<a href="#/${p}" ${cur(p)}><span class="ni">${icon(ic)}</span><span class="nl">${esc(L(g, e))}</span>${navBadge(p)}</a>`).join('') + (more ? `<button data-act="moreNav" data-portal="${isPortal ? prole : ''}" ${!shown.some(x => x[0] === path) && VIEWS[path] ? 'aria-current="page"' : ''}><span class="ni">${icon('more')}</span><span class="nl">${L('વધુ', 'More')}</span></button>` : '');
}
/* V11-09 data-saver footer control */
let PAGE_KB = 0;
function saverBar() {
  const m = SES.dataSaver || 'auto'; const on = document.documentElement.getAttribute('data-saver') === 'on';
  if (!PAGE_KB) { try { PAGE_KB = Math.round(new Blob([document.documentElement.outerHTML]).size / 1024); } catch (e) { PAGE_KB = 500; } }
  const kb = PAGE_KB + (on ? 0 : 180);
  return `<div class="saverbar"><span id="svl">${icon('wifiOff')} ડેટા બચત:</span><span class="seg-mini" role="group" aria-labelledby="svl">${[['auto', 'આપોઆપ'], ['on', 'ચાલુ'], ['off', 'બંધ']].map(([k, t]) => `<button data-act="saverSet" data-v="${k}" aria-pressed="${m === k}">${t}</button>`).join('')}</span><span class="small muted">આ પાનું ≈ ${gu(kb)} KB${on ? ' · ફોન્ટ અને સજાવટ બંધ' : ''}${SES.bytesSavedEst ? ' · બચ્યા ≈ ' + gu(Math.round(SES.bytesSavedEst / 1024)) + ' KB' : ''}</span>${navigator.onLine === false ? `<span class="chip ok">${icon('check')} ${L('ઑફલાઇન પણ ચાલે છે', 'Also works offline')}</span>` : ''}</div>`;
}
function saverBoot() {
  ACT.saverSet = el => { if (SES.dataSaver === el.dataset.v) return; SES.dataSaver = el.dataset.v; saveSession(); try { sessionStorage.setItem('av.saver', el.dataset.v); } catch (e) { } location.reload(); };
  const on = document.documentElement.getAttribute('data-saver') === 'on'; if (on) { SES.bytesSavedEst = (SES.bytesSavedEst || 0) + 180 * 1024; saveSession(); }
  let f = null; try { f = sessionStorage.getItem('av.saver'); sessionStorage.removeItem('av.saver'); } catch (e) { }
  if (f) setTimeout(() => toast(on ? L('ડેટા બચત ચાલુ — ફોન્ટ અને સજાવટ લોડ થતાં નથી', 'Data saver on — fonts and decoration are not loaded') : f === 'auto' ? L('ડેટા બચત: આપોઆપ (ધીમા નેટ પર ચાલુ થશે)', 'Data saver: Auto (turns on on slow networks)') : L('ડેટા બચત બંધ', 'Data saver off'), 'ok'), 300);
  window.addEventListener('online', rerender); window.addEventListener('offline', rerender);
}
function footerHtml() {
  return `<footer class="ft"><div class="in">
    <div class="row between"><div class="row">${emblem(28)}<b class="display">${esc(brandName())}</b>${BRAND ? ' <span class="chip">પૂર્વદર્શન</span> <span class="small">કાલ્પનિક શાળા — ડેમો</span>' : ''}</div><div class="row small"><button class="linkbtn" data-act="rolePicker">${L('ભૂમિકા બદલો', 'Switch role')}</button><button class="linkbtn" data-act="reset">${L('ડેમો ડેટા રીસેટ કરો', 'Reset demo data')}</button></div></div>
    <div class="small">${esc(S.school.address)} · ફોન <button class="linkbtn" data-act="callSheet">${gu('90000 00178')}</button> (ડેમો) · UDISE ${gu(S.school.udise)} (કાલ્પનિક)</div>
    ${saverBar()}
    <p class="small mb0"><a href="#/privacy" data-tour="footer-privacy">${L('ગોપનીયતા · ફરિયાદ','Privacy · Grievance')}</a> · <a href="#/verify">${L('પાવતી ચકાસો','Verify receipt')}</a> · <a href="#/brand" data-tour="brand-cta-ft">${L('તમારી શાળાનું નામ (પૂર્વદર્શન)','Your school name (preview)')}</a> · ${L('<b>આ એક કાલ્પનિક ડેમો વેબસાઇટ છે.</b> શાળા, ટ્રસ્ટ, તમામ વ્યક્તિઓ, ફોન નંબર અને દાતાઓ કાલ્પનિક છે.','<b>This is a fictional demo website.</b> The school, trust, all people, phone numbers and donors are invented.')}</p>
  </div></footer>`;
}
function view404() { return `<div class="card" style="text-align:center;padding:40px 16px"><p class="display" style="font-size:4rem;margin:0;color:var(--accent-text)">${gu(404)}</p><h1>આ પાનું મળ્યું નથી</h1><p class="muted">સરનામું ખોટું હોઈ શકે છે.</p><a class="btn pri" href="#/">હોમ</a></div>`; }
function viewGate(prole) { const r = ROLES[prole]; return `<div class="card" style="max-width:520px;margin:20px auto;text-align:center"><div style="width:56px;height:56px;margin:0 auto 8px;color:var(--accent-text)">${icon(r.ic)}</div><h1>આ પાનું ${esc(r.gu)} માટે છે</h1><p class="muted">ડેમોમાં પાસવર્ડ નથી — ભૂમિકા બદલીને આગળ વધો.</p><button class="btn pri" data-act="setRole" data-role="${prole}" data-stay="1">${esc(r.gu)} તરીકે જુઓ (${esc(r.who)})</button></div>`; }
function renderStorageWarn() { const el = $('#swarn'); if (el) el.innerHTML = storageOK ? '' : `<div class="storage-warn" role="status">${memOnly ? L('ડેટા સાચવી શકાતો નથી — આ ટૅબ બંધ થતાં ડેમો ફેરફારો જતા રહેશે.', 'Data cannot be saved — demo changes will be lost when this tab closes.') : L('ડેટા સાચવી શકાતો નથી — નવા ફેરફાર નોંધાશે નહીં.', 'Data cannot be saved — new changes will not be recorded.')}</div>`; }

/* toasts */
function toast(msg, kind = '') {
  const d = $('#dlg'); let box;
  if (d.open) { box = d.querySelector('.dlg-toasts'); if (!box) { box = document.createElement('div'); box.className = 'dlg-toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); d.appendChild(box); } }
  else box = $('#toasts');
  const t = document.createElement('div'); t.className = 'toast ' + kind; if (kind === 'bad') t.setAttribute('role', 'alert'); t.innerHTML = `<span>${esc(msg)}</span>`; box.appendChild(t);
  while (box.children.length > 3) box.removeChild(box.firstElementChild);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 320); }, kind === 'bad' ? 5200 : 3600);
}

/* dialog */
let dlgOnClose = null;
function openDlg(title, body, foot = '', opts = {}) {
  body = localName(body, true);
  const d = $('#dlg'); d.className = ((opts.wide ? 'wide ' : '') + (opts.cls || '')).trim();
  d.innerHTML = (title ? `<div class="dlg-h"><h2 id="dlgt">${title}</h2><button class="ibtn" data-act="closeDlg" aria-label="બંધ કરો">${icon('x')}</button></div>` : '') + `<div class="dlg-b">${body}</div>` + (foot ? `<div class="dlg-f">${foot}</div>` : '');
  if (title) d.setAttribute('aria-labelledby', 'dlgt'); else d.removeAttribute('aria-labelledby');
  dlgOnClose = opts.onClose || null;
  if (!d.open) d.showModal();
  const f = d.querySelector(opts.focus || 'input:not([type=hidden]),select,textarea,.dlg-f .btn.pri,.dlg-f .btn'); if (f) f.focus();
}
function closeDlg() { const d = $('#dlg'); if (d.open) d.close(); }
let confirmFn = null;
function confirmDlg(title, text, okLabel, fn, danger) { confirmFn = fn; openDlg(esc(title), `<p>${text}</p>`, `<button class="btn ghost" data-act="closeDlg">રદ કરો</button><button class="btn ${danger ? 'danger' : 'pri'}" data-act="confirmOk">${esc(okLabel)}</button>`); }

/* print */
/* V11-02 round seal. stampKey: animate only on the first render after issue */
const STAMPED = new Set();
function sealSvg(o) {
  o = o || {}; const name = o.name || brandName(); const place = o.place || brandPlace();
  let st = ''; if (o.stampKey && !o.dup && !STAMPED.has(o.stampKey)) { STAMPED.add(o.stampKey); st = ' stamp'; }
  const id = 'sl' + Math.random().toString(36).slice(2, 8);
  return `<svg class="seal${st}" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false"><defs><path id="${id}" d="M48 48m-33 0a33 33 0 1 1 66 0a33 33 0 1 1-66 0"/></defs><circle cx="48" cy="48" r="45" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="48" cy="48" r="40.5" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="48" cy="48" r="23" fill="none" stroke="currentColor" stroke-width="1"/><text font-size="8.6" font-weight="700" fill="currentColor" letter-spacing=".3"><textPath href="#${id}" startOffset="0">${esc(name)} · ${esc(place)} ·</textPath></text><g transform="translate(38 30) scale(.84)" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${IC.seal}"/></g><text x="48" y="62" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">૧૯૭૮</text></svg>`;
}
function wm() { return '<div class="wm" aria-hidden="true">નમૂનો / ડેમો — માન્ય નથી</div>'; }
let printCtx = null;
function clearPrint() { const p = $('#print'); if (p) p.innerHTML = ''; document.body.classList.remove('printing'); printCtx = null; }
function printDoc(html) { $('#print').innerHTML = localName(html, true); document.body.classList.add('printing'); printCtx = SES.role + '|' + route().path; try { window.print(); } catch (e) { /* ignore */ } }
window.addEventListener('afterprint', () => { if (document.body.classList.contains('printing')) clearPrint(); });

/* reveal + draw once */
let revealObs = null;
function reveal() {
  const els = $$('.rv:not(.in)'); if (!els.length) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.remove('rv-js'); els.forEach(e => e.classList.add('in')); return; }
  document.documentElement.classList.add('rv-js');
  clearTimeout(reveal.t); reveal.t = setTimeout(() => $$('.rv:not(.in)').forEach(e => e.classList.add('in')), 1800);
  if (!revealObs) revealObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); } }), { rootMargin: '0px 0px -40px 0px' });
  els.forEach(e => revealObs.observe(e));
}
function drawOnce(el) { let seen = false; try { seen = sessionStorage.getItem('anandvan.drawn') === '1'; sessionStorage.setItem('anandvan.drawn', '1'); } catch (e) { seen = false; } if (seen && el) el.classList.add('drawn'); }

/* role picker */
function rolePicker() {
  const body = `<p class="muted small">${L('ડેમોમાં પાસવર્ડ નથી. ભૂમિકા પસંદ કરો — બધી ભૂમિકાનો ડેટા એક જ જગ્યાએ સચવાય છે, એટલે એક ભૂમિકામાં કરેલો ફેરફાર બીજી ભૂમિકામાં તરત દેખાય છે.', 'No passwords in the demo. Pick a role — all roles share one data store, so a change made in one role shows up in the others at once.')}</p>
  <div class="rolecards">${Object.entries(ROLES).map(([k, r]) => `<button class="rcard" data-role="${k}" data-act="setRole" ${SES.role === k ? 'aria-current="true"' : ''}>${k === 'visitor' ? `<span class="rg">${icon(r.ic)}</span>` : campusArt('cp', k)}<span class="rt"><b>${esc(L(r.gu, r.en))}</b><span>${esc(r.who)}</span></span></button>`).join('')}</div>
  <div class="row between mt"><span class="small muted">${L('ભૂમિકા આ ઉપકરણ પર યાદ રહે છે.', 'The role is remembered on this device.')}</span>${SES.role !== 'visitor' ? `<button class="btn sm" data-act="logout">${icon('door')} ${L('બહાર નીકળો', 'Sign out')}</button>` : ''}<button class="btn ghost sm" data-act="reset">${icon('refresh')} ${L('ડેમો ડેટા રીસેટ કરો', 'Reset demo data')}</button></div>
  <div class="row mt"><button class="btn sm" data-act="busyDay">${icon('clock')} ${L('વ્યસ્ત દિવસ (ડેમો)', 'Busy day (demo)')}</button><button class="btn sm" data-act="presentToggle" aria-pressed="${!!SES.present}">${icon('play')} ${L('પ્રસ્તુતિ', 'Presentation')}</button><a class="btn sm ghost" href="#/tour" data-act="navClose">${icon('flag')} ${L('પાંચ મિનિટનો પ્રવાસ', '5-minute tour')}</a></div>`;
  openDlg(L('ડેમો — કોના તરીકે જોવું છે?', 'Demo — view as whom?'), body, '', { wide: true, cls: 'sheet' });
}

/* notification bell */
function openBell() {
  const list = S.notifications.filter(n => nfMine(n, SES.role)).slice(0, 40); const dg = digestReady(SES.role);
  const dgLi = dg ? `<li class="dgbell"><span style="width:10px;height:10px;border-radius:50%;margin-top:8px;flex:none;background:${notifPref(ME.parent).seen === today() ? 'var(--rule-strong)' : 'var(--kumkum)'}" aria-hidden="true"></span><div class="grow"><button class="linkbtn" style="text-align:left;padding:0;font-weight:700" data-act="openDigest">${icon('sparkle')} આજનો સારાંશ તૈયાર</button><div class="meta">${gu(notifPref(ME.parent).digestAt)} · ${gu(list.filter(n => n.batched && !n.read).length)} વાત એકસાથે</div></div></li>` : '';
  const body = list.length || dg ? `<ul class="list">${dgLi}${list.map(n => `<li><span style="width:10px;height:10px;border-radius:50%;margin-top:8px;flex:none;background:${(n.read || n.batched) ? 'var(--rule-strong)' : 'var(--kumkum)'}" aria-hidden="true"></span><div class="grow"><button class="linkbtn" style="text-align:left;padding:0;${(n.read || n.batched) ? 'color:var(--ink-2)' : 'font-weight:700'}" data-act="openNotif" data-id="${n.id}">${esc(n.text)}</button><div class="meta">${fmtDT(n.at)}${n.read ? '' : n.batched ? ' · સારાંશમાં' : ' · <b>નવું</b>'}</div></div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>કોઈ સૂચના નથી.</p></div>`;
  openDlg('નવા સંદેશ (' + esc(ROLES[SES.role].gu) + ')', body, list.some(n => !n.read) ? `<button class="btn ghost" data-act="readAll">બધી વાંચી</button>` : '');
}
function kolamEmpty() { return `<svg viewBox="0 0 120 60" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => [0, 1, 2].map(j => `<circle cx="${20 + i * 20}" cy="${10 + j * 20}" r="2" fill="var(--rule-strong)"/>`).join('')).join('')}<path d="M20 30 C20 10 40 10 40 30 S60 50 60 30 S80 10 80 30 S100 50 100 30" fill="none" stroke="var(--haldi)" stroke-width="1.6" stroke-linecap="round"/></svg>`; }

/* SMS outbox */
function smsOutbox() {
  if (level(SES.role, 'sms') !== 'F') { toast('SMS આઉટબોક્સ માત્ર આચાર્ય અને કારકુન માટે છે', 'bad'); return; }
  const list = S.sms.slice(0, 80);
  openDlg('ડેમો SMS આઉટબોક્સ ' + demo(), `<div class="note bad">${L('કોઈ સાચો SMS મોકલાતો નથી. અહીં માત્ર ડેમો નકલ સચવાય છે.', 'No real SMS is sent. Only a demo copy is saved here.')}</div><p class="small muted mt">કુલ ${gu(S.sms.length)} સંદેશ</p>${smsTable(list)}`, '', { wide: true });
}
const SMS_TRIGGER_GU = { enquiry: 'પ્રવેશ પૂછપરછ', homework: 'ગૃહકાર્ય', absence: 'ગેરહાજરી', leave: 'રજા', fee: 'ફી', notice: 'સૂચના', reminder: 'યાદ', job: 'ભરતી', admission: 'પ્રવેશ' };
function smsTable(list) { return list.length ? `<div class="tw"><table class="reg wrap"><thead><tr><th>સમય</th><th>કોને</th><th>સંદેશ</th><th>કારણ</th></tr></thead><tbody>${list.map(m => `<tr><td class="num" style="white-space:nowrap">${fmtDT(m.at)}</td><td style="white-space:nowrap">${m.to.startsWith('+') || /સારાંશ|વાલીઓ/.test(m.to) ? esc(gu(m.to)) : maskPhone(m.to)}</td><td style="min-width:240px">${esc(m.text)}</td><td>${esc(SMS_TRIGGER_GU[m.trigger] || m.trigger)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">હજી કોઈ SMS નથી.</p>'; }

/* command palette */
const TRANSLIT = { 'હાજરી': 'hajri attendance haajri', 'ફી': 'fee fees fi', 'સૂચના': 'suchna notice circular', 'ગૃહકાર્ય': 'homework grihkarya gruhkary', 'પ્રવેશ': 'pravesh admission enquiry', 'પરિણામ': 'parinam result marks', 'રજા': 'raja leave', 'પ્રમાણપત્ર': 'praman certificate lc bonafide', 'શિક્ષક': 'shikshak teacher staff', 'ભરતી': 'bharti recruitment job hiring career', 'વાન': 'van bus', 'રજિસ્ટર': 'register gr', 'ગ્રેડ': 'grade', 'સંપર્ક': 'sampark contact', 'રમત': 'game ghadiya kakko', 'સ્ટાફ': 'staff' };
function palItems() {
  const items = [];
  const addNav = (role, list) => list.forEach(([p, g, e, ic]) => items.push({ label: g, sub: role === 'visitor' ? 'જાહેર' : ROLES[role].gu, ic, href: '#/' + p, kw: e + ' ' + Object.entries(TRANSLIT).filter(([k]) => g.includes(k)).map(x => x[1]).join(' ') }));
  if (SES.role !== 'visitor') addNav(SES.role, NAV[SES.role]);
  addNav('visitor', NAV.visitor);
  if (can(SES.role, 'studentSearch', null)) roster(SES.role === 'teacher' ? mySec() : '5A').filter(s => can(SES.role, 'studentSearch', s)).forEach(s => items.push({ label: fullName(s), sub: 'GR ' + gu(s.gr) + ' · ' + secLabel(s.sectionId), ic: 'card', act: 'palStudent', id: s.id, kw: 'gr ' + s.gr + ' roll ' + s.roll + ' lc ' }));
  if (SES.role === 'student') items.push({ label: 'મદદ — વિશ્વાસુ વ્યક્તિ, ૧૦૯૮', sub: 'મદદ', ic: 'heart', href: '#/student', kw: 'help madad 1098' });
  items.push({ label: 'ભૂમિકા બદલો', sub: 'ડેમો', ic: 'users', act: 'rolePicker', kw: 'role login bhumika' });
  if (level(SES.role, 'sms') === 'F') items.push({ label: 'ડેમો SMS આઉટબોક્સ', sub: 'ડેમો', ic: 'sms', act: 'smsOutbox', kw: 'sms outbox' });
  items.push({ label: 'ડેમો ડેટા રીસેટ કરો', sub: 'ડેમો', ic: 'refresh', act: 'reset', kw: 'reset' });
  return items;
}
let palSel = 0, palList = [];
function openPalette() {
  openDlg('', `<div class="pal"><label class="sr" for="palq">શોધો</label><input id="palq" type="text" enterkeyhint="search" placeholder="${L('શોધો… (દા.ત. હાજરી, fee, LC પટેલ)', 'Search… (e.g. attendance, fee, LC Patel)')}" autocomplete="off" data-inp="palq" role="combobox" aria-expanded="true" aria-controls="pallist"><ul id="pallist" role="listbox"></ul><p class="xs muted" style="padding:4px 14px 10px"><kbd>↑</kbd> <kbd>↓</kbd> ${L('પસંદ ·', 'Selected ·')} <kbd>Enter</kbd> ${L('ખોલો ·', 'Open ·')} <kbd>Esc</kbd> બંધ</p></div>`, '', { cls: 'palette', focus: '#palq' });
  $('#dlg .dlg-b').style.padding = '0'; palFilter('');
}
function palFilter(q) {
  q = toAscii(q.trim().toLowerCase()); const words = q.split(/\s+/).filter(Boolean);
  palList = palItems().filter(it => { const hay = (it.label + ' ' + it.sub + ' ' + it.kw + ' ' + toAscii(it.label)).toLowerCase(); return words.every(w => hay.includes(w)); }).slice(0, 30);
  palSel = 0; drawPal();
}
function drawPal() { const ul = $('#pallist'); if (!ul) return; ul.innerHTML = palList.length ? palList.map((it, i) => `<li><button role="option" aria-selected="${i === palSel}" data-act="palGo" data-i="${i}">${icon(it.ic)}<span>${esc(it.label)}</span><span class="meta">${esc(it.sub)}</span></button></li>`).join('') : '<li class="empty">કંઈ મળ્યું નથી</li>'; const sel = ul.querySelector('[aria-selected="true"]'); if (sel) sel.scrollIntoView({ block: 'nearest' }); }
function palGo(i) { const it = palList[i]; if (!it) return; closeDlg(); if (it.href) location.hash = it.href; else if (it.act === 'palStudent') { UI.counterSid = it.id; UI.certSid = it.id; if (SES.role === 'clerk') go('clerk/fees'); else go(SES.role === 'teacher' ? 'teacher/marks' : SES.role); } else ACT[it.act] && ACT[it.act]({ dataset: {} }); }

/* =========================================================
   EVENT DELEGATION
   ========================================================= */
const ACT = {}, FORMS = {}, INP = {}, CHG = {};
ACT.closeDlg = () => closeDlg();
ACT.confirmOk = () => { const f = confirmFn; confirmFn = null; closeDlg(); if (f) f(); };
ACT.rolePicker = () => rolePicker();
ACT.setRole = el => {
  const r = el.dataset.role; principalInvalidate(); UI.att = null; SES.role = r; saveSession(); closeDlg(); clearPrint();
  const unread = bellUnread(r);
  toast(nowAs(`${ROLES[r].gu} (${ROLES[r].who})`) + (unread ? ` · ${gu(unread)} ${L('નવા સંદેશ', 'new alerts')}` : ''), 'ok');
  if (el.dataset.stay) rerender(); else go(ROLES[r].home);
};
ACT.reset = () => confirmDlg('ડેમો ડેટા રીસેટ કરો?', 'બધા ફેરફારો ભૂંસાઈ જશે અને મૂળ ડેમો ડેટા ફરી આવશે. આપની ભૂમિકા યથાવત્ રહેશે.', 'હા, રીસેટ કરો', () => { if (!resetData()) return toast(L('રીસેટ થયું નથી. ફરી પ્રયાસ કરો.', 'Not reset. Try again.'), 'bad'); try { fcCashNow(); kpiPrime(true); } catch (e) {} UI.counterSid = null; UI.game = null; toast('ડેમો ડેટા ફરી શરૂ થયો', 'ok'); rerender(); }, true);
ACT.scale = el => { SES.textScale = el.dataset.v; saveSession(); rerender(); };
ACT.lang = el => { SES.lang = el.dataset.v; saveSession(); document.documentElement.lang = SES.lang === 'en' ? 'en' : 'gu'; rerender(); I18N.sync(); };
ACT.palette = () => openPalette();
ACT.palGo = el => palGo(+el.dataset.i);
INP.palq = el => palFilter(el.value);
ACT.bell = () => openBell();
ACT.openNotif = el => { const n = S.notifications.find(x => x.id === el.dataset.id); if (!n) return; n.read = true; save(); closeDlg(); if (n.href) { if (location.hash === n.href) rerender(); else location.hash = n.href; } else rerender(); };
ACT.readAll = () => { S.notifications.forEach(n => { if (nfMine(n, SES.role)) n.read = true; }); save(); closeDlg(); rerender(); };
ACT.smsOutbox = () => smsOutbox();
ACT.hdrMore = () => {
  const r = ROLES[SES.role];
  openDlg(L('ડેમો સેટિંગ', 'Demo settings'), `<div class="hsheet"><div class="hrow"><span><span class="demo-chip">${L('ડેમો મોડ', 'Demo mode')}</span> ${L('ભૂમિકા', 'Role')}: <b>${esc(L(r.gu, r.en))}</b> · ${esc(r.who)}</span><button class="btn sm" data-act="rolePicker">${L('ભૂમિકા બદલો', 'Switch role')}</button></div>
    <div class="hrow"><span>${L('અક્ષર કદ', 'Text size')}</span>${sizeSeg()}</div>
    <div class="hrow"><span>${L('પ્રસ્તુતિ', 'Presentation')} <span class="xs muted">(${L('નામ છુપાં, અક્ષર મોટા', 'names hidden, larger text')})</span></span><button class="btn sm" data-act="presentToggle" aria-pressed="${!!SES.present}">${SES.present ? L('બંધ કરો', 'Turn off') : L('ચાલુ કરો', 'Turn on')}</button></div>
    <div class="hrow"><span>${L('ડેમો પ્રવાસ', 'Demo tour')}</span><a class="btn sm" href="#/tour" data-act="navClose">${icon('flag')} ${L('શરૂ કરો', 'Start')}</a></div>
    ${SES.role === 'parent' ? `<div class="hrow"><span>${L('સૂચના પસંદગી', 'Alert preference')} <span class="xs muted">(${notifPref(ME.parent).mode === 'digest' ? 'સારાંશ ' + gu(notifPref(ME.parent).digestAt) : 'તરત'})</span></span><button class="btn sm" data-act="notifPrefs">${L('બદલો', 'Change')}</button></div>` : ''}
    <div class="hrow"><span>${L('ભાષા', 'Language')} <span class="xs muted">(${L('EN: આખી એપ અંગ્રેજીમાં; નામ અને છાપેલા દસ્તાવેજ ગુજરાતીમાં', 'EN: whole app in English; names stay Gujarati; printed documents follow the screen')})</span></span>${langSeg()}</div>
    <p class="xs muted mt mb0">${L('આ કાલ્પનિક ડેમો છે — કોઈ સાચો ડેટા નથી.', 'This is a fictional demo — no real data.')} <span data-store-v>${L('ડેટા આવૃત્તિ', 'Data version')} v${gu(S.v)}${S.meta.migratedAt ? ' · ' + L('જૂના ડેટામાંથી સ્થળાંતર', 'migrated') + ' ' + fmtDT(S.meta.migratedAt) : ''}</span></p></div>`, '', { cls: 'sheet' });
};
ACT.moreNav = el => {
  const p = el.dataset.portal; const items = p ? NAV[p] : NAV.visitor; const { path } = route();
  const extra = p ? [['', 'જાહેર વેબસાઇટ', 'Public site', 'home'], ['teachers', 'અમારા શિક્ષકો', 'Our teachers', 'users']] : (SES.role !== 'visitor' ? [[ROLES[SES.role].home, 'મારું પોર્ટલ', 'My portal', ROLES[SES.role].ic]] : []);
  const rl = ROLES[SES.role];
  openDlg(L('મેનુ', 'Menu'), `<div class="menu-role">${SES.role === 'visitor' ? `<span class="mri">${icon(rl.ic)}</span>` : campusArt('cp', SES.role)}<div class="menu-role-copy"><b>${esc(L(rl.gu, rl.en))}</b><small>${esc(rl.who)}</small></div><button class="btn sm" data-act="rolePicker">${L('ભૂમિકા બદલો', 'Switch role')}</button></div><nav class="moresheet" aria-label="${L('બધાં પાનાં', 'All pages')}">${navGrouped(items.concat(extra), ([q, g, e, ic]) => `<a class="navlink" href="#/${q}" data-act="navClose" ${q === path ? 'aria-current="page"' : ''}>${mIc(ic)}<span>${esc(L(g, e))}</span>${navBadge(q)}</a>`)}</nav>`, '', { cls: 'sheet' });
};
ACT.navClose = el => { closeDlg(); location.hash = el.getAttribute('href'); };
ACT.print = () => window.print();
ACT.go = el => go(el.dataset.to);

function wireEvents() {
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el, e); } });
  document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); const fn = FORMS[f.dataset.form]; if (fn) fn(f, formData(f)); });
  document.addEventListener('input', e => { const el = e.target.closest('[data-inp]'); if (el && INP[el.dataset.inp]) INP[el.dataset.inp](el, e); });
  document.addEventListener('change', e => { const el = e.target.closest('[data-chg]'); if (el && CHG[el.dataset.chg]) CHG[el.dataset.chg](el, e); });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); openPalette(); return; }
    if (e.key === 'Escape' && document.activeElement === $('#palq')) { e.preventDefault(); closeDlg(); return; }
    const d = $('#dlg'); if (d.open && $('#palq') && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key) && document.activeElement === $('#palq')) {
      e.preventDefault(); if (e.key === 'ArrowDown') palSel = Math.min(palList.length - 1, palSel + 1); else if (e.key === 'ArrowUp') palSel = Math.max(0, palSel - 1); else return palGo(palSel); drawPal();
    }
  });
  $('#dlg').addEventListener('close', () => { const f = dlgOnClose; dlgOnClose = null; if (f) f(); });
  $('#dlg').addEventListener('click', e => { if (e.target === $('#dlg')) closeDlg(); });
  window.addEventListener('hashchange', () => { principalInvalidate(); closeDlg(); render(); });
  window.addEventListener('storage', e => { if (e.key === KEY) { try { const o = JSON.parse(e.newValue); if (!o || o.v !== STORE_V) return; migrateAttendance(o); principalInvalidate(); S = o; UI.att = null; UI.attDraftSaved=true; rerender(); toast('બીજી ટૅબમાં ફેરફાર થયો — પાનું તાજું કર્યું'); } catch (err) { /* ignore */ } } });
}
function formData(f) { const o = {}; new FormData(f).forEach((v, k) => { if (k in o) { o[k] = [].concat(o[k], v); } else o[k] = v; }); return o; }
function fieldErr(form, name, msg) {
  const el = form.querySelector(`[name="${name}"]`); if (!el) return; const id = (el.id || name) + '-err'; let er = form.querySelector('#' + CSS.escape(id));
  if (!er) { er = document.createElement('div'); er.className = 'err'; er.id = id; (el.closest('.f') || el.parentElement).appendChild(er); }
  er.textContent = msg || ''; if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id); } else { el.removeAttribute('aria-invalid'); }
}
function clearErrs(form) { $$('[aria-invalid]', form).forEach(e => e.removeAttribute('aria-invalid')); $$('.err', form).forEach(e => e.textContent = ''); }
function copyText(t) { const done = () => toast(L('કૉપી થયું', 'Copied'), 'ok'); try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(t).then(done, () => fallbackCopy(t, done)); } else fallbackCopy(t, done); } catch (e) { fallbackCopy(t, done); } }
function fallbackCopy(t, done) { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('કૉપી ન થયું — જાતે પસંદ કરો', 'bad'); } ta.remove(); }
function download(name, text, type = 'text/csv;charset=utf-8') { const blob = new Blob(['﻿' + text], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast(name + ' ડાઉનલોડ થઈ', 'ok'); }
const csvCell = v => { const txt = typeof v === 'string'; v = String(v == null ? '' : v); if (txt && /^[=+\-@\t\r]/.test(v)) v = "'" + v; /* never a live spreadsheet formula */ return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const waLink = text => 'https://wa.me/?text=' + encodeURIComponent(text);
/* every WhatsApp button has a copy fallback next to it; never a phone number in the link */
const waPair = (text, sm) => { text = localName(text); return `<span class="row" style="gap:6px"><a class="btn ${sm ? 'sm ' : ''}ghost" href="${waLink(text)}" target="_blank" rel="noopener noreferrer">${icon('send')} ${L('WhatsApp પર મોકલો', 'Send on WhatsApp')}</a><button class="btn ${sm ? 'sm ' : ''}ghost" data-act="copy" data-v="${esc(text)}">${icon('copy')} સંદેશ કૉપી કરો</button></span>`; };
ACT.callSheet = () => openDlg(L('શાળાને ફોન કરો', 'Call the school'), `<p class="display" style="font-size:2rem;text-align:center;margin:.2em 0">${gu('90000 00178')}</p><div class="note">${L('ડેમો નંબર — વાસ્તવિક શાળામાં અહીંથી સીધો ફોન થશે.', 'Demo number — in a real school this will call directly from here.')}</div><p class="small muted mt mb0">કચેરી સમય: સોમ–શનિ ૧૧:૦૦–૧:૦૦</p>`, `<button class="btn" data-act="copy" data-v="90000 00178">${icon('copy')} ${L('નંબર કૉપી કરો', 'Copy number')}</button><button class="btn pri" data-act="closeDlg">${L('બરાબર', 'OK')}</button>`);
