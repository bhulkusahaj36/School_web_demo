/* =========================================================
   Teacher and class choice (demo) + the 5-બ teaching class
   ========================================================= */
const subsText = (tid, sec) => tSubs(tid, sec).map(subL).join(', ');
const classRole = (tid, sec) => ctOf(sec) === tid ? L('વર્ગશિક્ષક', 'Class teacher') : L('વિષય શિક્ષક', 'Subject teacher') + ' · ' + subsText(tid, sec);
function teacherBar() {
  const sec = mySec(), t = staffBy(ME.teacher);
  return `<div class="row between small" id="tbar" style="margin:-8px 0 4px;flex-wrap:nowrap"><span class="grow"><b>${esc(t?.name || '')}</b>${sec ? ` · ${secLabel(sec)} · ${esc(classRole(ME.teacher, sec))}` : ''}</span><button class="btn sm" data-act="teacherPick" aria-label="${L('શિક્ષક બદલો', 'Change teacher')}">${icon('users')} ${L('બદલો', 'Change')}</button></div>`;
}
ACT.teacherPick = () => {
  if (SES.role !== 'teacher' || LOCK.locked || RESUME) return;
  const cur = mySec();
  openDlg(L('કયા શિક્ષક તરીકે જોવું છે?', 'View as which teacher?'), `<p class="small muted">${L('દરેક શિક્ષકને ફક્ત પોતાનો વર્ગ અને વિષય દેખાય છે. વિષય પ્રકાશિત સમયપત્રક પ્રમાણે છે.', 'Each teacher sees only their own class and subjects. Subjects follow the published timetable.')}</p><ul class="list">${teachOpts().map(({ t, sec }) => { const on = t.id === ME.teacher && sec === cur; return `<li><button class="btn ${on ? 'pri' : 'ghost'} block" style="justify-content:flex-start;text-align:start" data-act="teacherSet" data-t="${esc(t.id)}" data-sec="${esc(sec)}" ${on ? 'aria-current="true"' : ''}><span><b>${esc(t.name)}</b><br><span class="xs">${secLabel(sec)} · ${esc(classRole(t.id, sec))}</span></span></button></li>`; }).join('')}</ul>`);
};
ACT.teacherSet = el => {
  const { t, sec } = el.dataset;
  if (SES.role !== 'teacher' || LOCK.locked || RESUME || !teachOpts().some(o => o.t.id === t && o.sec === sec)) return;
  SES.tid = t; SES.tsec = sec; UI.att = null; UI.attDraftSaved = true; UI.hwDraft = null; UI.marksOne = ''; UI.sa && (UI.sa.edit = null);
  saveSession(); closeDlg(); clearPrint(); rerender();
  toast(L('હવે આપ ', 'Now viewing as ') + ROLES.teacher.who + L(' તરીકે છો', ''), 'ok');
};
function noClassPage(g, e) {
  const sec = mySec();
  return pageHead(L('શિક્ષક', 'Teacher'), L(g, e), '') + `<section class="card"><p>${L('હાજરી, રજા અને રજિસ્ટર ફક્ત વર્ગશિક્ષક માટે છે.', 'Attendance, leave and the register are for the class teacher only.')}</p>${sec ? `<div class="row"><a class="btn pri" href="#/teacher/homework">${L('ગૃહકાર્ય', 'Homework')}</a><a class="btn" href="#/teacher/marks">${L('ગુણ', 'Marks')}</a></div>` : ''}</section>`;
}
(() => {
  const prev = render;
  render = function () {
    /* a teacher removed from the timetable has nothing left to open, so fall back to the first class teacher */
    if (SES.role === 'teacher' && !mySec()) { SES.tid = 'T05'; SES.tsec = ''; UI.att = null; }
    prev();
    if (SES.role === 'teacher' && !LOCK.locked && !RESUME && /^teacher(\/|$)/.test(route().path)) $('#main').insertAdjacentHTML('afterbegin', teacherBar());
  };
})();

/* 5-બ: 26 fictional learners with attendance, marks, homework and a leave request. Adds keys once; 5-અ, fees and office totals are unchanged. */
function seedClass5B(d) {
  if (d.peers || !d.attendance || !d.marks) return;
  const sec = '5B', R = rng(20261225), T = today(), ay = d.meta.ay, pick = a => a[Math.floor(R() * a.length)];
  const uniq = k => [...new Set(d.students.slice(0, 24).map(s => s[k]))].filter(x => !/ઇમરાન|શબાના|મન્સૂરી|સૈયદ/.test(x));
  const F = uniq('fatherName'), M = uniq('motherName'), N = uniq('surname');
  const names = 'આરાધ્યા કાવ્યા ચાર્મી જીયા તન્વી દ્રષ્ટિ નિયતિ પ્રાચી ભૂમિ માનસી રિદ્ધિ શ્રેયા સ્વરા અર્જુન આદિત્ય ઈશાન કરણ તીર્થ દર્શન પ્રિન્સ મિત રાજવીર રોહન વેદાંત સ્મિત હર્ષ'.split(' ');
  d.peers = names.map((name, i) => {
    const roll = i + 1;
    return { id: 'S5' + (50 + roll), gr: 4530 + roll, roll, name, fatherName: F[(i * 3 + 1) % F.length], motherName: M[(i * 5 + 2) % M.length], surname: N[(i * 7 + 3) % N.length], gender: i < 13 ? 'F' : 'M', dob: iso(new Date(ay - 11, 6 + Math.floor(R() * 12), 1 + Math.floor(R() * 28))), sectionId: sec, admittedOn: (ay - 4) + '-06-12', admittedStd: 1, rte: false, parentPhone: '90000 00' + (550 + roll), area: ['સ્ટેશન રોડ', 'ગંજ બજાર', 'રામપુરા'][i % 3], leftOn: null };
  });
  d.students.filter(s => s.sectionId === sec).forEach((s, i) => { s.roll = 27 + i; });
  const ids = d.peers.map(s => s.id), days = {}, by = 'T09';
  /* the daily counts match the section totals already shown in the demo */
  Object.entries(d.attendanceAgg[sec] || {}).forEach(([day, v]) => {
    if (day >= T) return; const m = ids.map(() => 'P'); let k = 26 - Math.round(v * 26);
    /* step past taken places instead of drawing again, so this ends whatever R() returns */
    for (; k > 0; k--) { let i = Math.floor(R() * 26); while (m[i] !== 'P') i = (i + 1) % 26; m[i] = 'A'; }
    days[day] = { marks: m.join(''), attV: 1, ids, by, at: day + 'T11:05', edited: false, sms: [] };
  });
  d.attendance[sec] = days;
  d.marks[sec] = {};
  const skill = ids.map(() => .5 + R() * .42);
  d.exams.forEach(ex => { d.marks[sec][ex.id] = {}; SUBJ5.forEach(sub => { d.marks[sec][ex.id][sub] = { max: ex.max, byStudent: Object.fromEntries(ids.map((id, i) => [id, Math.round(ex.max * clamp(skill[i] + (R() - .5) * .18, .2, 1))])) }; }); });
  const hw = (n, subject, title, by, a, due) => ({ id: 'HWB-' + n, sectionId: sec, subject, title, details: '', assignedOn: a, due, by, done: Object.fromEntries(ids.filter(() => R() < .5).map(id => [id, a + 'T19:00:00'])), parentSeen: {} });
  const D = d.sections.find(s => s.id === sec), next = nextSchoolDay(T, 1), was = addDays(T, -1);
  if (D) d.homework.push(hw(1, 'અંગ્રેજી', 'Lesson 5 – ૮ નવા શબ્દો', by, was, next), hw(2, 'પર્યાવરણ', 'પાણી બચાવવાની પાંચ રીતો', 'T02', was, next));
  d.leaves.push({ id: 'LVB-1', studentId: ids[3], from: next, to: next, type: 'પ્રસંગ', note: 'ઘરે પૂજા છે.', status: 'pending', decidedBy: null, decidedAt: null, comment: '', createdAt: was + 'T20:30:00' });
  /* messages saved before there was more than one teacher get their real reader */
  (d.notifications || []).forEach(n => {
    if (n.role !== 'teacher' || n.to) return;
    n.to = n.kind === 'staffleave' ? (d.staffLeaves || []).find(x => x.id === n.ref)?.staffId : n.kind === 'substitution' ? (d.substitutions || []).find(x => x.id === n.ref)?.subId : ['leave', 'homework', 'health', 'assessment'].includes(n.kind) ? 'T05' : undefined;
  });
}
