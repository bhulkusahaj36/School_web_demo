/* =========================================================
   v1.2 BATCH 1 (07d): academic calendar (F5) + timetable builder (F6) + shared v1.2 seed
   Storage stays v:2 — new keys are added by seedV12() inside the existing seedV2Extras path.
   ========================================================= */
const TT_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const TT_DAY_L = [['સોમ', 'Mon'], ['મંગળ', 'Tue'], ['બુધ', 'Wed'], ['ગુરુ', 'Thu'], ['શુક્ર', 'Fri'], ['શનિ', 'Sat']];
const ttDayName = k => { const i = TT_DAYS.indexOf(k); return i < 0 ? k : L(TT_DAY_L[i][0], TT_DAY_L[i][1]); };
const dayKeyOf = d => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][pd(d).getDay()];
const SUBJ_EN = { 'ગુજરાતી': 'Gujarati', 'ગણિત': 'Maths', 'અંગ્રેજી': 'English', 'હિન્દી': 'Hindi', 'સંસ્કૃત': 'Sanskrit', 'પર્યાવરણ': 'EVS', 'વિજ્ઞાન': 'Science', 'સામાજિક વિજ્ઞાન': 'Social science', 'શારીરિક શિક્ષણ': 'Physical education', 'ચિત્ર': 'Drawing', 'કમ્પ્યુટર': 'Computer', 'વાર્તા-ગીત': 'Story & song' };
const subL = s => L(s, SUBJ_EN[s] || s);
const TT_PLAN = { '1-2': { 'ગુજરાતી': 10, 'ગણિત': 9, 'અંગ્રેજી': 4, 'શારીરિક શિક્ષણ': 4, 'ચિત્ર': 4, 'વાર્તા-ગીત': 3 }, '3-5': { 'ગુજરાતી': 7, 'ગણિત': 7, 'પર્યાવરણ': 6, 'અંગ્રેજી': 5, 'હિન્દી': 3, 'શારીરિક શિક્ષણ': 3, 'ચિત્ર': 2, 'કમ્પ્યુટર': 1 }, '6-8': { 'ગુજરાતી': 5, 'હિન્દી': 3, 'સંસ્કૃત': 3, 'અંગ્રેજી': 5, 'ગણિત': 6, 'વિજ્ઞાન': 6, 'સામાજિક વિજ્ઞાન': 4, 'શારીરિક શિક્ષણ': 1, 'કમ્પ્યુટર': 1 } };
const planKey = std => std <= 2 ? '1-2' : std <= 5 ? '3-5' : '6-8';
const TT_PRI = ['ગુજરાતી', 'ગણિત', 'પર્યાવરણ', 'અંગ્રેજી', 'હિન્દી', 'વાર્તા-ગીત', 'ચિત્ર', 'શારીરિક શિક્ષણ'];
const TT_QUAL = { T00: ['ગણિત'], T06: ['ગુજરાતી', 'સંસ્કૃત', 'હિન્દી', 'સામાજિક વિજ્ઞાન'], T07: ['ગણિત', 'વિજ્ઞાન', 'ગુજરાતી'], T08: ['ગુજરાતી', 'સામાજિક વિજ્ઞાન', 'હિન્દી'], T09: ['અંગ્રેજી', 'ગુજરાતી', 'હિન્દી'], T10: ['ગણિત', 'વિજ્ઞાન'], T11: ['સામાજિક વિજ્ઞાન', 'ગુજરાતી', 'હિન્દી'], T12: ['હિન્દી', 'સંસ્કૃત', 'ગુજરાતી'], T13: ['કમ્પ્યુટર', 'ચિત્ર', 'વાર્તા-ગીત'], T14: ['શારીરિક શિક્ષણ'], T15: ['ચિત્ર', 'વાર્તા-ગીત', 'શારીરિક શિક્ષણ'] };
['T01', 'T02', 'T03', 'T04', 'T05', 'T16', 'T17', 'T18', 'T19'].forEach(t => TT_QUAL[t] = TT_PRI);
const TT_SPEC = ['શારીરિક શિક્ષણ', 'ચિત્ર', 'વાર્તા-ગીત', 'કમ્પ્યુટર'];

/* offline-style greedy generator (deterministic): split plan -> teachers, then slot-by-slot bipartite matching so no teacher is in two sections at once */
function genTT(secs, seed) {
  let s = seed; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const CAP = 30, load = {}, items = [], ct = {}; secs.forEach(x => ct[x.id] = x.ct); const ids = Object.keys(TT_QUAL);
  const qual = (t, sj) => (TT_QUAL[t] || []).includes(sj);
  secs.forEach(sc => Object.entries(TT_PLAN[planKey(sc.std)]).forEach(([sj, n]) => items.push({ sec: sc.id, std: sc.std, sj, n, t: null })));
  const nq = it => ids.filter(t => qual(t, it.sj)).length;
  const place = (it, pool) => { const c = pool.filter(t => qual(t, it.sj) && (load[t] || 0) + it.n <= CAP).sort((a, b) => ((a === ct[it.sec]) ? 0 : 1) - ((b === ct[it.sec]) ? 0 : 1) || (load[a] || 0) - (load[b] || 0)); if (!c.length) return false; it.t = c[0]; load[it.t] = (load[it.t] || 0) + it.n; return true; };
  const order = items.slice().sort((a, b) => (b.std >= 6) - (a.std >= 6) || nq(a) - nq(b) || R() - .5);
  for (const it of order.filter(i => TT_SPEC.includes(i.sj))) if (!place(it, ['T13', 'T14', 'T15'])) place(it, ids);
  const rest = order.filter(i => !TT_SPEC.includes(i.sj));
  for (let k = 0; k < rest.length; k++) {
    const it = rest[k]; if (place(it, ids)) continue;
    const c = ids.filter(t => qual(t, it.sj) && CAP - (load[t] || 0) > 0).sort((a, b) => (CAP - (load[b] || 0)) - (CAP - (load[a] || 0)))[0]; if (!c) return null;
    const take = Math.min(it.n, CAP - (load[c] || 0)); const rem = { sec: it.sec, std: it.std, sj: it.sj, n: it.n - take, t: null }; it.n = take; it.t = c; load[c] = (load[c] || 0) + take; items.push(rem); rest.splice(k + 1, 0, rem);
  }
  const by = {}; items.forEach(i => (by[i.sec] = by[i.sec] || []).push(Object.assign(i, { left: i.n })));
  const grid = {}; secs.forEach(x => { grid[x.id] = {}; TT_DAYS.forEach(d => grid[x.id][d] = Array(d === 'sat' ? 4 : 6).fill(null)); });
  const slots = []; TT_DAYS.forEach(d => { for (let p = 0; p < (d === 'sat' ? 4 : 6); p++) slots.push([d, p]); });
  const tleft = {}; items.forEach(i => tleft[i.t] = (tleft[i.t] || 0) + i.n);
  for (let k = 0; k < slots.length; k++) {
    const [d, p] = slots[k]; const rem = slots.length - k; const cand = {};
    secs.forEach(x => { cand[x.id] = by[x.id].filter(i => i.left > 0 && grid[x.id][d].filter(c => c && c.subject === i.sj).length < 2 && !(p > 0 && grid[x.id][d][p - 1] && grid[x.id][d][p - 1].subject === i.sj && i.n < 6)).sort((a, b) => (tleft[b.t] / rem) - (tleft[a.t] / rem) || R() - .5); });
    const match = {}; const sids = secs.map(x => x.id).sort((a, b) => cand[a].length - cand[b].length);
    const tryS = (sid, seen) => { for (const it of cand[sid]) { if (seen.has(it.t)) continue; seen.add(it.t); if (!match[it.t] || tryS(match[it.t].sid, seen)) { match[it.t] = { sid, it }; return true; } } return false; };
    for (const sid of sids) if (!tryS(sid, new Set())) return null;
    Object.values(match).forEach(({ sid, it }) => { grid[sid][d][p] = { subject: it.sj, teacherId: it.t }; it.left--; tleft[it.t]--; });
  }
  return { grid, load };
}
function ttBuild(d) {
  const secs = d.sections.map(x => ({ id: x.id, std: x.std, ct: x.classTeacherId }));
  for (let sd = 256; sd < 2300; sd++) { const r = genTT(secs, sd); if (r) return r.grid; }
  return null;
}
const ttClone = g => JSON.parse(JSON.stringify(g));

/* ---------- calendar seed (dates illustrative: 06 §F5) ---------- */
const CAL_CAT = { holiday: ['રજા', 'Holiday', 'door'], vacation: ['વેકેશન', 'Vacation', 'sun'], exam: ['પરીક્ષા', 'Exam', 'pen'], event: ['કાર્યક્રમ', 'Event', 'flag'], ptm: ['વાલી મીટિંગ', 'Parent meeting', 'users'], celebration: ['ઉજવણી', 'Celebration', 'star'] };
function calSeed() {
  const r = [
    ['2026-06-08', null, 'શાળા પ્રવેશોત્સવ – પ્રથમ દિવસે સ્વાગત', 'School entry festival — welcome on day one', 'celebration', 0, 0], ['2026-08-15', null, 'સ્વાતંત્ર્ય દિન – ધ્વજવંદન', 'Independence Day — flag hoisting', 'celebration', 0, 0],
    ['2026-08-28', null, 'રક્ષાબંધન', 'Raksha Bandhan', 'holiday', 1, 0], ['2026-09-04', null, 'જન્માષ્ટમી', 'Janmashtami', 'holiday', 1, 0], ['2026-09-05', null, 'શિક્ષક દિન', 'Teachers\' Day', 'celebration', 0, 0],
    ['2026-10-02', null, 'ગાંધી જયંતી', 'Gandhi Jayanti', 'holiday', 1, 0], ['2026-10-12', '2026-10-17', 'પ્રથમ સત્રાંત પરીક્ષા (SEM1)', 'First term exam (SEM1)', 'exam', 0, 0], ['2026-10-20', null, 'દશેરા', 'Dussehra', 'holiday', 1, 0],
    ['2026-11-02', '2026-11-22', 'દિવાળી વેકેશન (દિવાળી ૮-૧૧, નૂતન વર્ષ ૧૦-૧૧)', 'Diwali vacation (Diwali 8 Nov, New Year 10 Nov)', 'vacation', 1, 0],
    ['2026-12-19', null, 'વાલી મીટિંગ (PTM, ૧૧:૪૫–૧:૧૫)', 'Parent-teacher meeting (11:45–13:15)', 'ptm', 0, 0], ['2026-12-25', null, 'નાતાલ', 'Christmas', 'holiday', 1, 0],
    ['2027-01-14', '2027-01-15', 'ઉત્તરાયણ, વાસી ઉત્તરાયણ', 'Uttarayan and Vasi Uttarayan', 'holiday', 1, 0], ['2027-01-18', '2027-01-22', 'એકમ કસોટી–૨ (UT2)', 'Unit test 2 (UT2)', 'exam', 0, 0],
    ['2027-01-26', null, 'પ્રજાસત્તાક દિન – ધ્વજવંદન', 'Republic Day — flag hoisting', 'celebration', 0, 0], ['2027-01-30', null, 'રમતોત્સવ', 'Sports day', 'event', 0, 0], ['2027-02-13', null, 'વાર્ષિકોત્સવ (સાંજે ૬ વાગ્યે)', 'Annual day (6 pm)', 'event', 0, 0],
    ['2027-02-27', null, 'વિજ્ઞાન મેળો', 'Science fair', 'event', 0, 0], ['2027-03-06', null, 'મહાશિવરાત્રી', 'Mahashivratri', 'holiday', 1, 1], ['2027-03-10', null, 'રમઝાન ઈદ', 'Ramzan Eid', 'holiday', 1, 1], ['2027-03-22', null, 'ધુળેટી', 'Dhuleti', 'holiday', 1, 1],
    ['2027-04-14', null, 'ડૉ. આંબેડકર જયંતી', 'Dr. Ambedkar Jayanti', 'holiday', 1, 0], ['2027-04-15', null, 'રામનવમી', 'Ram Navami', 'holiday', 1, 1], ['2027-04-12', '2027-04-21', 'દ્વિતીય સત્રાંત પરીક્ષા (SEM2)', 'Second term exam (SEM2)', 'exam', 0, 0],
    ['2027-04-30', null, 'પરિણામ અને વાલી મીટિંગ', 'Results and parent meeting', 'event', 0, 0], ['2027-05-03', '2027-06-06', 'ઉનાળુ વેકેશન', 'Summer vacation', 'vacation', 1, 0],
  ];
  return {
    year: '2026-27',
    terms: [{ id: 'TM1', name: 'પ્રથમ સત્ર', en: 'First term', from: '2026-06-08', to: '2026-11-01', kind: 'term' }, { id: 'VC1', name: 'દિવાળી વેકેશન', en: 'Diwali vacation', from: '2026-11-02', to: '2026-11-22', kind: 'vacation' }, { id: 'TM2', name: 'દ્વિતીય સત્ર', en: 'Second term', from: '2026-11-23', to: '2027-05-01', kind: 'term' }, { id: 'VC2', name: 'ઉનાળુ વેકેશન', en: 'Summer vacation', from: '2027-05-03', to: '2027-06-06', kind: 'vacation' }],
    events: r.map((x, i) => ({ id: 'CE' + pad(i + 1, 2), title: x[2], en: x[3], date: x[0], endDate: x[1], cat: x[4], audience: ['public'], stds: [], illustrative: !!x[5], lunar: !!x[6], affectsWorkingDay: x[4] === 'holiday' || x[4] === 'vacation', note: '' })),
  };
}
/* the working-day engine also honours the v1.2 calendar (CAL-04) */
let CALCTX = null;
(() => {
  const prev = holidayOn;
  holidayOn = function (d, events) { const r = prev(d, events); if (r) return r; const c = CALCTX || (typeof S !== 'undefined' && S && S.calendar); if (!c) return null; const k = String(d).slice(0, 10); return c.events.find(e => e.affectsWorkingDay && k >= e.date && k <= (e.endDate || e.date)) || null; };
})();
const schoolDaysBetween = (a, b) => { let n = 0, x = a; while (x <= b) { if (isSchoolDay(x)) n++; x = addDays(x, 1); } return n; };
const schoolDayList = (a, b) => { const o = []; let x = a; while (x <= b) { if (isSchoolDay(x)) o.push(x); x = addDays(x, 1); } return o; };
const prevSchoolDay = d => { let x = d; do { x = addDays(x, -1); } while (!isSchoolDay(x)); return x; };
const periodsFor = (d, D = S) => dayKeyOf(d) === 'sat' ? D.periods.sat : D.periods.wk;

/* ---------- v1.2 seed (adds keys only; never overwrites) ---------- */
(() => {
  const prev = seedV2Extras;
  seedV2Extras = function (d) { prev(d); try { seedV12(d); } catch (e) { console.warn('seedV12', e); } return d; };
})();
/* v1 events -> calendar events (once; no duplicates: same title, same date, or overlapping holiday/vacation ranges are skipped) */
function migrateEventsV1(d) {
  if (!Array.isArray(d.events)) return;
  const cal = d.calendar.events, off = c => c === 'holiday' || c === 'vacation';
  d.events.forEach(v => {
    const cat = ['holiday', 'exam', 'event', 'ptm'].includes(v.type) ? v.type : 'event', e1 = v.endDate || v.date;
    const dup = cal.some(c => c.title === v.title || c.date === v.date || (off(c.cat) && off(cat) && v.date <= (c.endDate || c.date) && e1 >= c.date));
    if (dup) return;
    cal.push({ id: 'CEv' + String(v.id || cal.length).replace(/\W/g, ''), title: v.title, en: v.title, date: v.date, endDate: v.endDate || null, cat, audience: ['public'], stds: [], illustrative: false, lunar: false, affectsWorkingDay: off(cat), note: v.desc || '' });
  });
  delete d.events; if (d.meta) d.meta.eventsMigrated = nowISO();
}
function seedV12(d) {
  const c = d.meta.counters; ['staffLeave', 'sub'].forEach(k => { if (c[k] == null) c[k] = 0; });
  if (!d.calendar) d.calendar = calSeed();
  CALCTX = d.calendar;
  migrateEventsV1(d); /* one events source: fold any v1 d.events into d.calendar.events once, then drop the old key */
  try {
    if (!d.periods) d.periods = { wk: [{ no: 1, start: '10:45', end: '11:35' }, { no: 2, start: '11:35', end: '12:25' }, { no: 3, start: '12:25', end: '13:15' }, { no: 4, start: '13:50', end: '14:40' }, { no: 5, start: '14:40', end: '15:30' }, { no: 6, start: '15:40', end: '16:30' }], sat: [{ no: 1, start: '07:45', end: '08:35' }, { no: 2, start: '08:35', end: '09:25' }, { no: 3, start: '09:45', end: '10:35' }, { no: 4, start: '10:35', end: '11:25' }], breaks: [{ name: 'રિસેસ', start: '13:15', end: '13:50' }] };
    if (!d.subjectPlan) d.subjectPlan = ttClone(TT_PLAN);
    d.staff.forEach(t => { if (!t.ttSubjects) t.ttSubjects = TT_QUAL[t.id] || []; });
    if (!d.staffExtra) d.staffExtra = [{ id: 'C01', name: 'મહેશભાઈ પંચાલ', role: 'clerk', designation: 'કારકુન', dEn: 'Clerk', canCheckIn: true }, { id: 'PE01', name: 'રમણભાઈ ચાવડા', role: 'peon', designation: 'સેવક', dEn: 'Peon', canCheckIn: false }, { id: 'DR01', name: 'જગદીશભાઈ ઠાકોર', role: 'driver', designation: 'ડ્રાઇવર — વાન ૧', dEn: 'Driver — van 1', canCheckIn: false }, { id: 'DR02', name: 'ઇમરાનભાઈ સૈયદ', role: 'driver', designation: 'ડ્રાઇવર — વાન ૨', dEn: 'Driver — van 2', canCheckIn: false }, { id: 'AT01', name: 'શારદાબેન પરમાર', role: 'attendant', designation: 'સહાયક — વાન ૧', dEn: 'Attendant — van 1', canCheckIn: false }, { id: 'AT02', name: 'રેખાબેન ચાવડા', role: 'attendant', designation: 'સહાયક — વાન ૨', dEn: 'Attendant — van 2', canCheckIn: false }];
    if (!d.timetable) {
      const g = ttBuild(d);
      if (g) {
        d.timetable = { version: 1, effectiveFrom: '2026-06-08', publishedBy: 'T00', publishedAt: '2026-06-01T11:00:00', grid: g, previous: null };
        const dr = ttClone(g); /* deliberate H1 clash for the badge demo: the 6B teacher also placed in 7A, Tue period 3 */
        if (dr['6B'] && dr['7A']) dr['7A'].tue[2] = { subject: dr['6B'].tue[2].subject, teacherId: dr['6B'].tue[2].teacherId };
        d.ttDraft = { version: 1, grid: dr, editedAt: nowISO() };
      }
    }
    if (!d.payrollSettings) d.payrollSettings = { attendance: { lateAfter: { wk: '10:40', sat: '07:40' }, earlyBefore: { wk: '16:45', sat: '11:15' }, cutoff: { wk: '10:45', sat: '07:45' } } };
    seedStaffV12(d);
  } finally { CALCTX = null; }
}

/* ---------- timetable queries ---------- */
const ttGrid = (which, D = S) => which === 'draft' ? (D.ttDraft ? D.ttDraft.grid : null) : D.timetable.grid;
function ttCellsOf(grid, tid, day) { const o = []; Object.keys(grid).forEach(sec => (grid[sec][day] || []).forEach((c, i) => { if (c && c.teacherId === tid) o.push({ sec, p: i + 1, subject: c.subject }); })); return o.sort((a, b) => a.p - b.p); }
function busyAt(grid, day, p) { const o = {}; Object.keys(grid).forEach(sec => { const c = (grid[sec][day] || [])[p - 1]; if (c && c.teacherId) o[c.teacherId] = sec; }); return o; }
function freeTeachers(grid, day, p, D = S) { const b = busyAt(grid, day, p); return D.staff.filter(t => t.role === 'teacher' && !b[t.id]); }
const weekLoad = (grid, tid) => { let n = 0; Object.keys(grid).forEach(sec => TT_DAYS.forEach(d => (grid[sec][d] || []).forEach(c => { if (c && c.teacherId === tid) n++; }))); return n; };
const ttQualified = (tid, sj, D = S) => { const t = D.staff.find(x => x.id === tid); return !!t && (t.ttSubjects || []).includes(sj); };
function ttClashes(grid, D = S) {
  const out = []; const secName = id => secLabel(id); const tn = id => { const t = D.staff.find(x => x.id === id); return t ? t.name : id; };
  TT_DAYS.forEach(day => { const n = day === 'sat' ? 4 : 6; for (let p = 0; p < n; p++) { const seen = {}; Object.keys(grid).forEach(sec => { const c = grid[sec][day][p]; if (!c) return; if (c.subject && !c.teacherId) { out.push({ sev: 'hard', code: 'H2', sec, day, p, gu: `${secName(sec)}, ${ttDayName(day)}, તાસ ${gu(p + 1)}: વિષય છે પણ શિક્ષક નથી`, en: `${secName(sec)}, ${ttDayName(day)}, period ${p + 1}: subject set but no teacher` }); return; } if (!c.teacherId) return; if (seen[c.teacherId]) out.push({ sev: 'hard', code: 'H1', sec, day, p, other: seen[c.teacherId], gu: `${tn(c.teacherId)} પહેલેથી ${secName(seen[c.teacherId])}, ${ttDayName(day)}, ${gu(p + 1)} તાસમાં છે — ${secName(sec)} સાથે અથડામણ`, en: `${tn(c.teacherId)} is already in ${secName(seen[c.teacherId])}, ${ttDayName(day)}, period ${p + 1} — clashes with ${secName(sec)}` }); else seen[c.teacherId] = sec; }); } });
  D.staff.filter(t => t.role === 'teacher').forEach(t => {
    const w = weekLoad(grid, t.id); if (w > 30) out.push({ sev: 'soft', code: 'S1', sec: null, gu: `${t.name}: અઠવાડિયે ${gu(w)} તાસ (૩૦ થી વધુ)`, en: `${t.name}: ${w} periods a week (over 30)` });
    TT_DAYS.forEach(day => { const n = ttCellsOf(grid, t.id, day).length; if (n > 6) out.push({ sev: 'soft', code: 'S1', sec: null, gu: `${t.name}: ${ttDayName(day)} ${gu(n)} તાસ`, en: `${t.name}: ${n} periods on ${ttDayName(day)}` }); });
  });
  D.sections.forEach(s => {
    const plan = D.subjectPlan[planKey(s.std)]; const cnt = {}; let empty = 0;
    TT_DAYS.forEach(day => { const dc = {}; (grid[s.id] ? grid[s.id][day] : []).forEach((c, p) => { if (!c) { empty++; return; } cnt[c.subject] = (cnt[c.subject] || 0) + 1; dc[c.subject] = (dc[c.subject] || 0) + 1; if (c.teacherId && !ttQualified(c.teacherId, c.subject, D)) out.push({ sev: 'soft', code: 'S3', sec: s.id, day, p, gu: `${secName(s.id)}, ${ttDayName(day)}, તાસ ${gu(p + 1)}: ${tn(c.teacherId)} આ વિષય માટે નક્કી નથી`, en: `${secName(s.id)}, ${ttDayName(day)}, period ${p + 1}: ${tn(c.teacherId)} is not listed for this subject` }); }); Object.keys(dc).forEach(sj => { if (dc[sj] > 2) out.push({ sev: 'soft', code: 'S4', sec: s.id, day, p: 0, gu: `${secName(s.id)}, ${ttDayName(day)}: ${sj} ${gu(dc[sj])} તાસ`, en: `${secName(s.id)}, ${ttDayName(day)}: ${subL(sj)} ${dc[sj]} periods` }); }); });
    Object.keys(plan).forEach(sj => { if ((cnt[sj] || 0) !== plan[sj]) out.push({ sev: 'soft', code: 'S2', sec: s.id, day: 'mon', p: 0, gu: `${secName(s.id)}: ${sj} ${gu(cnt[sj] || 0)} તાસ, યોજના ${gu(plan[sj])}`, en: `${secName(s.id)}: ${subL(sj)} ${cnt[sj] || 0} periods, plan ${plan[sj]}` }); });
    if (empty) out.push({ sev: 'soft', code: 'S5', sec: s.id, day: 'mon', p: 0, gu: `${secName(s.id)}: ${gu(empty)} ખાલી તાસ`, en: `${secName(s.id)}: ${empty} empty periods` });
  });
  return out;
}

/* =========================================================
   CALENDAR VIEW (all roles; principal edits)
   ========================================================= */
UI.cal2 = { m: null, view: 'grid', cat: '' };
const calEvs = () => (S.calendar && S.calendar.events) || [];
const evTitle = e => L(e.title, e.en || e.title);
const catChip = k => { const c = CAL_CAT[k] || CAL_CAT.event; return `<span class="chip soft">${icon(c[2])} ${esc(L(c[0], c[1]))}</span>`; };
function monthLabel(m) { const [y, mo] = m.split('-').map(Number); const en = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return L(MONTHS[mo - 1] + ' ' + gu(y), en[mo - 1] + ' ' + y); }
function calVisible() { const pub = SES.role === 'visitor'; return calEvs().filter(e => (!pub || (e.audience || []).includes('public')) && (!UI.cal2.cat || e.cat === UI.cal2.cat)); }
function calTermStrip() {
  const T = today(); const terms = S.calendar.terms; const cur = terms.find(t => T >= t.from && T <= t.to); const nextVac = terms.filter(t => t.kind === 'vacation' && t.from > T).sort((a, b) => a.from < b.from ? -1 : 1)[0];
  const days = x => Math.round((pd(x) - pd(T)) / 864e5);
  return `<div class="row chips-f" role="group" aria-label="${L('સત્ર', 'Terms')}">${terms.filter(t => t.kind === 'term').map(t => `<span class="fchip" ${cur && cur.id === t.id ? 'aria-current="true"' : ''}>${esc(L(t.name, t.en))} <span class="n">${fmtDate(t.from)} – ${fmtDate(t.to)}</span></span>`).join('')}</div>` +
    (cur && cur.kind === 'vacation' ? `<p class="small mb0 mt">${icon('sun')} ${esc(L(cur.name, cur.en))} ${L('ચાલુ છે', 'is on')}</p>` : '') +
    (nextVac ? `<p class="small muted mb0 mt">${icon('clock')} ${esc(L(nextVac.name, nextVac.en))} — ${L(gu(days(nextVac.from)) + ' દિવસ બાકી', days(nextVac.from) + ' days to go')}</p>` : '');
}
function calGrid(m) {
  const [y, mo] = m.split('-').map(Number); const first = new Date(y, mo - 1, 1); const off = (first.getDay() + 6) % 7; const nd = new Date(y, mo, 0).getDate(); const T = today(); const evs = calVisible();
  const heads = [['સોમ', 'Mo'], ['મંગળ', 'Tu'], ['બુધ', 'We'], ['ગુરુ', 'Th'], ['શુક્ર', 'Fr'], ['શનિ', 'Sa'], ['રવિ', 'Su']].map(([g, e]) => `<div class="h">${L(g, e)}</div>`).join('');
  let cells = ''; for (let i = 0; i < off; i++) cells += '<div class="mc blank" aria-hidden="true"></div>';
  for (let n = 1; n <= nd; n++) {
    const k = m + '-' + pad(n); const e = evs.filter(x => k >= x.date && k <= (x.endDate || x.date)); const wd = pd(k).getDay(); const off2 = !isSchoolDay(k);
    cells += `<div class="mc ${off2 ? 'off' : ''} ${k === T ? 'today' : ''}" ${k === T ? 'aria-current="date"' : ''} data-d="${k}"><b>${gu(n)}</b>${e.slice(0, 3).map(x => `<span class="mk ${x.cat}" title="${esc(evTitle(x))}">${icon((CAL_CAT[x.cat] || CAL_CAT.event)[2])}</span>`).join('')}${wd === 0 && !e.length ? '' : ''}</div>`;
  }
  return `<div class="mcal" role="group" aria-label="${monthLabel(m)}">${heads}${cells}</div>`;
}
function calRow(e) {
  const rng = e.endDate && e.endDate !== e.date ? fmtDate(e.date) + ' – ' + fmtDate(e.endDate) : fmtDate(e.date);
  return `<li><div class="grow"><div class="row between"><b>${esc(evTitle(e))}</b><span class="xs muted">${rng}</span></div><div class="row chips-f mt0">${catChip(e.cat)}${e.illustrative ? `<span class="demo-chip">${L('ડેમો', 'Demo')}</span>` : ''}${e.lunar ? `<span class="chip">${L('(તારીખ બદલાઈ શકે)', '(date may change)')}</span>` : ''}${SES.role === 'principal' ? `<button class="btn sm ghost" data-act="calDel" data-id="${e.id}" aria-label="${L('કાઢી નાખો', 'Delete')} ${esc(evTitle(e))}">${icon('x')}</button>` : ''}</div></div></li>`;
}
function calView(prole) {
  const c = UI.cal2; const T = today(); if (!c.m) { c.m = T < '2026-06' ? '2026-06' : T > '2027-06-30' ? '2027-06' : T.slice(0, 7); }
  const evs = calVisible().sort((a, b) => a.date < b.date ? -1 : 1);
  const mStart = c.m + '-01', mEnd = c.m + '-31'; const monthEvs = evs.filter(e => e.date <= mEnd && (e.endDate || e.date) >= mStart);
  const head = pageHead(L('૨૦૨૬-૨૭', '2026-27'), L('શૈક્ષણિક કેલેન્ડર', 'Academic calendar'), L('સત્ર, રજા, પરીક્ષા અને કાર્યક્રમો એક જ જગ્યાએ.', 'Terms, holidays, exams and events in one place.'));
  const bar = `<div class="row between mt" style="flex-wrap:wrap;gap:8px"><div class="row" style="gap:6px"><button class="btn sm" data-act="calMonth" data-d="-1" ${c.m <= '2026-06' ? 'disabled' : ''} aria-label="${L('પાછલો મહિનો', 'Previous month')}">‹</button><b aria-live="polite">${monthLabel(c.m)}</b><button class="btn sm" data-act="calMonth" data-d="1" ${c.m >= '2027-06' ? 'disabled' : ''} aria-label="${L('આવતો મહિનો', 'Next month')}">›</button></div>
    <span class="seg-mini" role="group" aria-label="${L('દૃશ્ય', 'View')}"><button data-act="calView" data-v="grid" aria-pressed="${c.view === 'grid'}">${L('મહિનો', 'Month')}</button><button data-act="calView" data-v="list" aria-pressed="${c.view === 'list'}">${L('યાદી', 'List')}</button></span></div>
    <div class="row chips-f mt" role="group" aria-label="${L('શ્રેણી', 'Category')}"><button class="fchip" data-act="calCat" data-v="" aria-pressed="${!c.cat}">${L('બધું', 'All')}</button>${Object.keys(CAL_CAT).map(k => `<button class="fchip" data-act="calCat" data-v="${k}" aria-pressed="${c.cat === k}">${icon(CAL_CAT[k][2])} ${esc(L(CAL_CAT[k][0], CAL_CAT[k][1]))}</button>`).join('')}</div>`;
  let body;
  if (c.view === 'list') {
    const by = {}; evs.forEach(e => (by[e.date.slice(0, 7)] = by[e.date.slice(0, 7)] || []).push(e));
    body = Object.keys(by).sort().map(m => `<section class="card"><h2>${monthLabel(m)}</h2><ul class="list">${by[m].map(calRow).join('')}</ul></section>`).join('<div class="mt"></div>') || `<div class="card empty"><p>${L('કંઈ મળ્યું નથી', 'Nothing found')}</p></div>`;
  } else body = `<section class="card">${calGrid(c.m)}<p class="xs muted mb0 mt">${L('શેડ થયેલા દિવસો: રવિવાર / રજા — શાળા બંધ.', 'Shaded days: Sunday / holiday — school closed.')}</p></section><section class="card mt"><h2>${monthLabel(c.m)}</h2>${monthEvs.length ? `<ul class="list">${monthEvs.map(calRow).join('')}</ul>` : `<p class="muted mb0">${L('આ મહિને કોઈ નોંધ નથી.', 'No entries this month.')}</p>`}</section>`;
  const note = `<div class="note mt" role="note"><b>${L('ડેમો', 'Demo')}:</b> ${L('રજાની તારીખો ઉદાહરણ (ડેમો) છે. સત્તાવાર સરકારી ઠરાવ/પરિપત્ર સાથે ચકાસો.', 'Holiday dates are illustrative (demo). Check against the official government resolution/circular.')}</div>`;
  const form = SES.role === 'principal' ? `<form class="card mt" data-form="calEvent" novalidate><h2>${L('નવી નોંધ ઉમેરો', 'Add an entry')}</h2><div class="fgrid two"><div class="f span2"><label for="ce-t">${L('શીર્ષક *', 'Title *')}</label><input id="ce-t" name="title" type="text" maxlength="80" required></div><div class="f"><label for="ce-d">${L('તારીખ *', 'Date *')}</label><input id="ce-d" name="date" type="date" required></div><div class="f"><label for="ce-e">${L('છેલ્લી તારીખ', 'End date')}</label><input id="ce-e" name="endDate" type="date"></div><div class="f span2"><label for="ce-c">${L('શ્રેણી', 'Category')}</label><select id="ce-c" name="cat">${Object.keys(CAL_CAT).map(k => `<option value="${k}">${esc(L(CAL_CAT[k][0], CAL_CAT[k][1]))}</option>`).join('')}</select></div></div><button class="btn pri mt" type="submit">${icon('plus')} ${L('ઉમેરો', 'Add')}</button></form>` : '';
  const pr = `<div class="row mt"><button class="btn sm" data-act="calPrint">${icon('print')} ${L('વર્ષ-નજરે છાપો', 'Print year view')}</button></div>`;
  return head + `<section class="card">${calTermStrip()}</section>` + bar + `<div class="mt">${body}</div>` + note + pr + form;
}
['calendar', 'student/calendar', 'parent/calendar', 'teacher/calendar', 'principal/calendar', 'trustee/calendar', 'clerk/calendar'].forEach(p => { VIEWS[p] = { title: 'કેલેન્ડર', en: 'Calendar', render() { return calView(p); } }; });
ACT.calMonth = el => { const [y, m] = UI.cal2.m.split('-').map(Number); const d = new Date(y, m - 1 + (+el.dataset.d), 1); UI.cal2.m = d.getFullYear() + '-' + pad(d.getMonth() + 1); rerender(); };
ACT.calView = el => { UI.cal2.view = el.dataset.v; rerender(); };
ACT.calCat = el => { UI.cal2.cat = el.dataset.v; rerender(); };
ACT.calDel = el => { const e = calEvs().find(x => x.id === el.dataset.id); if (!e) return; confirmDlg(L('નોંધ કાઢી નાખો?', 'Delete this entry?'), esc(evTitle(e)), L('કાઢી નાખો', 'Delete'), () => commit(() => { S.calendar.events = S.calendar.events.filter(x => x.id !== e.id); audit('delete', 'calendar', e.id); log('calendar.del', 'કેલેન્ડર નોંધ કાઢી: ' + e.title, e.id); }), true); };
ACT.calPrint = () => { audit('print', 'calendar', 'year'); save(); const evs = calEvs().slice().sort((a, b) => a.date < b.date ? -1 : 1); printDoc(`<div class="pdoc">${wm()}<h1>${L('શૈક્ષણિક કેલેન્ડર ૨૦૨૬-૨૭', 'Academic calendar 2026-27')}</h1><table class="reg"><tbody>${evs.map(e => `<tr><td>${fmtDate(e.date)}${e.endDate ? ' – ' + fmtDate(e.endDate) : ''}</td><td>${esc(evTitle(e))}${e.illustrative ? ' (' + L('ડેમો', 'Demo') + ')' : ''}</td><td>${esc(L(CAL_CAT[e.cat][0], CAL_CAT[e.cat][1]))}</td></tr>`).join('')}</tbody></table><p>${L('રજાની તારીખો ઉદાહરણ (ડેમો) છે. સત્તાવાર સરકારી ઠરાવ/પરિપત્ર સાથે ચકાસો.', 'Holiday dates are illustrative (demo). Check against the official government resolution/circular.')}</p><p class="xs">${L('કમ્પ્યુટર જનરેટેડ ડેમો – કાલ્પનિક શાળા', 'Computer generated demo — fictional school')}</p></div>`); };
FORMS.calEvent = (form, d) => {
  clearErrs(form); const title = String(d.title || '').trim().slice(0, 80);
  if (!title) { fieldErr(form, 'title', L('શીર્ષક લખો.', 'Enter a title.')); return; }
  if (!d.date) { fieldErr(form, 'date', L('તારીખ પસંદ કરો.', 'Pick a date.')); return; }
  const end = d.endDate && d.endDate > d.date ? d.endDate : null; const cat = CAL_CAT[d.cat] ? d.cat : 'event'; const e1 = end || d.date;
  const clash = [].concat(S.homework.filter(h => h.due >= d.date && h.due <= e1).map(h => L('ગૃહકાર્ય મુદત', 'Homework due') + ' ' + secLabel(h.sectionId)), calEvs().filter(x => ['exam', 'ptm'].includes(x.cat) && d.date <= (x.endDate || x.date) && e1 >= x.date).map(x => evTitle(x)));
  const doAdd = () => { if (commit(() => { const id = 'CE' + pad(calEvs().length + 1 + Math.floor(Math.random() * 90), 2) + String(Date.now()).slice(-3); S.calendar.events.push({ id, title, en: title, date: d.date, endDate: end, cat, audience: ['public'], stds: [], illustrative: false, lunar: false, affectsWorkingDay: cat === 'holiday' || cat === 'vacation', note: '' }); audit('edit', 'calendar', id); log('calendar.add', 'કેલેન્ડર નોંધ ઉમેરી: ' + title, id); })) toast(L('કેલેન્ડરમાં ઉમેર્યું', 'Added to the calendar'), 'ok'); };
  if (['holiday', 'vacation'].includes(cat) && clash.length) confirmDlg(L('આ દિવસે બીજું કામ છે', 'Something else is scheduled'), esc(L('આ દિવસે ', 'On these days: ') + clash.join(', ')), L('તો પણ ઉમેરો', 'Add anyway'), doAdd); else doAdd();
};

/* =========================================================
   TIMETABLE (principal builds, teacher views)
   ========================================================= */
UI.tt = { tab: 'sec', sec: '6B', day: 'mon', tchr: 'T05', fd: 'mon', fp: '1', jump: null };
const ttTabs = (cur, items, act) => `<div class="row chips-f mt" role="group" aria-label="${L('વિભાગ', 'Sections')}">${items.map(([k, g, e, n]) => `<button class="fchip" data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${esc(L(g, e))}${n != null ? ` <span class="n">${gu(n)}</span>` : ''}</button>`).join('')}</div>`;
const tnm = id => { const t = (S.staff || []).find(x => x.id === id); return t ? t.name : (id || ''); };
function cellBtn(sec, day, p, c, which) {
  const lbl = c ? `${subL(c.subject)} · ${c.teacherId ? esc(tnm(c.teacherId)) : L('શિક્ષક નથી', 'no teacher')}` : L('ખાલી', 'empty');
  return `<button class="ttc ${c ? '' : 'empty'}" data-act="ttCell" data-sec="${sec}" data-day="${day}" data-p="${p}" aria-label="${ttDayName(day)} ${L('તાસ', 'period')} ${p + 1}: ${lbl}" id="tc-${day}-${p}">${c ? `<b>${esc(subL(c.subject))}</b><span>${c.teacherId ? esc(tnm(c.teacherId)) : '⚠'}</span>` : '<span>+</span>'}</button>`;
}
function ttSecTab(g) {
  const u = UI.tt; const grid = g[u.sec] || {};
  const sel = `<div class="f mt" style="max-width:260px"><label for="tt-sec">${L('વર્ગ', 'Section')}</label><select id="tt-sec" data-chg="ttSec">${S.sections.map(s => `<option value="${s.id}" ${s.id === u.sec ? 'selected' : ''}>${L('ધો. ', 'Std ')}${secLabel(s.id)}</option>`).join('')}</select></div>`;
  const maxP = 6; let tbl = `<div class="tw ttg-wide mt"><table class="reg ttg"><thead><tr><th scope="col">${L('તાસ', 'Period')}</th>${TT_DAYS.map(d => `<th scope="col">${ttDayName(d)}</th>`).join('')}</tr></thead><tbody>`;
  for (let p = 0; p < maxP; p++) tbl += `<tr><th scope="row">${gu(p + 1)}</th>${TT_DAYS.map(d => p < (d === 'sat' ? 4 : 6) ? `<td>${cellBtn(u.sec, d, p, (grid[d] || [])[p], 'draft')}</td>` : '<td class="muted">—</td>').join('')}</tr>`;
  tbl += '</tbody></table></div>';
  const day = u.day; const cards = `<div class="ttg-narrow mt"><div class="row chips-f" role="group" aria-label="${L('દિવસ', 'Day')}">${TT_DAYS.map(d => `<button class="fchip" data-act="ttDay" data-v="${d}" aria-pressed="${day === d}">${ttDayName(d)}</button>`).join('')}</div><ol class="ttl2 mt">${(grid[day] || []).map((c, p) => `<li><span class="pn">${gu(p + 1)}</span>${cellBtn(u.sec, day, p, c, 'draft')}</li>`).join('')}</ol></div>`;
  const acts = `<div class="row mt" style="flex-wrap:wrap;gap:8px"><button class="btn sm" data-act="ttCopyDay">${icon('copy')} ${L('આ દિવસ સોમ–શુક્ર નકલ કરો', 'Copy this day to Mon–Fri')}</button><button class="btn sm ghost" data-act="ttClearDay">${icon('x')} ${L('આ દિવસ ખાલી કરો', 'Clear this day')}</button></div>`;
  return `<p class="small muted mb0">${L('ફેરફાર ડ્રાફ્ટમાં થાય છે; પ્રકાશિત કરો ત્યાં સુધી લાઇવ સમયપત્રક બદલાતું નથી.', 'Edits go to the draft; the live timetable changes only when you publish.')}</p>` + sel + tbl + cards + acts + ttPrintBtn('ttPrintSec');
}
function ttTchTab(g) {
  const u = UI.tt; const t = S.staff.find(x => x.id === u.tchr) || S.staff[1];
  const sel = `<div class="f mt" style="max-width:300px"><label for="tt-t">${L('શિક્ષક', 'Teacher')}</label><select id="tt-t" data-chg="ttTchr">${S.staff.filter(x => x.role === 'teacher').map(x => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>`;
  let tbl = `<div class="tw mt"><table class="reg ttg"><thead><tr><th scope="col">${L('તાસ', 'Period')}</th>${TT_DAYS.map(d => `<th scope="col">${ttDayName(d)}</th>`).join('')}</tr></thead><tbody>`;
  for (let p = 1; p <= 6; p++) tbl += `<tr><th scope="row">${gu(p)}</th>${TT_DAYS.map(d => { if (p > (d === 'sat' ? 4 : 6)) return '<td class="muted">—</td>'; const c = ttCellsOf(g, t.id, d).find(x => x.p === p); return c ? `<td><b>${secLabel(c.sec)}</b> <span class="xs">${esc(subL(c.subject))}</span></td>` : `<td><span class="chip ok">${L('ફ્રી', 'Free')}</span></td>`; }).join('')}</tr>`;
  tbl += '</tbody></table></div>';
  const fp = +u.fp; const free = TT_DAYS.includes(u.fd) && fp <= (u.fd === 'sat' ? 4 : 6) ? freeTeachers(g, u.fd, fp) : [];
  const finder = `<section class="card mt"><h2>${L('આ તાસે કોણ ફ્રી?', 'Who is free this period?')}</h2><div class="fgrid two"><div class="f"><label for="ff-d">${L('દિવસ', 'Day')}</label><select id="ff-d" data-chg="ttFd">${TT_DAYS.map(d => `<option value="${d}" ${u.fd === d ? 'selected' : ''}>${ttDayName(d)}</option>`).join('')}</select></div><div class="f"><label for="ff-p">${L('તાસ', 'Period')}</label><select id="ff-p" data-chg="ttFp">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${fp === n ? 'selected' : ''}>${gu(n)}</option>`).join('')}</select></div></div><p class="mt mb0" id="ff-out">${free.length ? free.map(x => `<span class="chip ok">${esc(x.name)}</span>`).join(' ') : L('કોઈ નથી', 'None')}</p></section>`;
  return sel + tbl + ttPrintBtn('ttPrintTchr') + finder;
}
function ttChkTab() {
  const list = ttClashes(ttGrid('draft')); const hard = list.filter(x => x.sev === 'hard'), soft = list.filter(x => x.sev === 'soft');
  const row = x => `<li><div class="grow"><span class="chip ${x.sev === 'hard' ? 'bad' : 'warn'}">${x.code}</span> ${esc(L(x.gu, x.en))}</div>${x.sec && x.day ? `<button class="btn sm" data-act="ttJump" data-sec="${x.sec}" data-day="${x.day}" data-p="${x.p}">${L('ત્યાં જાઓ', 'Go to cell')}</button>` : ''}</li>`;
  return `<section class="card mt"><h2>${icon('alert')} ${L('ગંભીર અથડામણ', 'Hard clashes')} <span class="chip ${hard.length ? 'bad' : 'ok'}">${gu(hard.length)}</span></h2>${hard.length ? `<ul class="list">${hard.map(row).join('')}</ul>` : `<p class="mb0">${L('કોઈ નથી — પ્રકાશિત કરી શકાય.', 'None — ready to publish.')}</p>`}</section><section class="card mt"><h2>${L('ચેતવણીઓ', 'Warnings')} <span class="chip warn">${gu(soft.length)}</span></h2>${soft.length ? `<ul class="list">${soft.slice(0, 40).map(row).join('')}</ul>` : `<p class="mb0">${L('કોઈ નથી', 'None')}</p>`}</section>`;
}
// Coverage is an observed planning record, not timesheet evidence.
function workloadWeek(D=S,T=today()) {
  const [from,to]=weekRange(T), g=D.timetable.grid, subs=D.substitutions.filter(s=>s.date>=from&&s.date<=to);
  const rows=D.staff.filter(t=>['teacher','principal'].includes(t.role)).map(t=>({t,b:weekLoad(g,t.id),a:0,d:0,u:0}));
  const by=new Map(rows.map(r=>[r.t.id,r])); let unknown=0,gaps=0,other=0;
  const leave=(id,date)=>D.staffLeaves.find(l=>l.staffId===id&&l.status==='approved'&&l.from<=date&&date<=l.to);
  const att=(id,date)=>attOf(date,id,D);
  const away=(id,date,p)=>{const l=leave(id,date);return l?(!l.halfDay||l.from!==l.to||p<=(dayKeyOf(date)==='sat'?2:3)):['A','L','OD'].includes(att(id,date)?.status);};
  for(const date of schoolDayList(from,to)) {
    if(date<D.timetable.effectiveFrom)continue;
    const day=dayKeyOf(date);
    for(const sec of D.sections) for(let p=1;p<=(day==='sat'?4:6);p++){
      const c=g[sec.id]?.[day]?.[p-1], r=by.get(c?.teacherId);
      if(!r||ttCellsOf(g,r.t.id,day).filter(c=>c.p===p).length!==1){gaps++;if(r)r.u++;continue;}
      if(!away(r.t.id,date,p)){if(date<=T&&(att(r.t.id,date)?.status!=='P'||!att(r.t.id,date)?.in))unknown++;continue;}
      const list=subs.filter(s=>s.date===date&&s.period===p&&s.sectionId===sec.id), s=list[0];
      if(list.length===1&&s.absentId===r.t.id&&s.subject===c.subject&&(!s.leaveId||leave(r.t.id,date)?.id===s.leaveId)&&['assigned','done'].includes(s.status)&&!(s.status==='done'&&date>T)){
        const sub=by.get(s.subId);
        if(s.mode==='teacher'&&sub?.t.role==='teacher'&&!away(s.subId,date,p)&&!busyAt(g,day,p)[s.subId]&&subs.filter(x=>x.date===date&&x.period===p&&x.subId===s.subId).length===1){
          sub[s.status==='done'?'d':'a']++;continue;
        }
        if(!s.subId&&['merge','principal','activity'].includes(s.mode)){other++;continue;}
      }
      gaps++;r.u++;
    }
  }
  return {from,to,rows,gaps,unknown,other};
}
function ttPubTab() {
  const T=S.timetable, w=workloadWeek();
  return `<section class="card mt"><div class="card-h"><h2>${L('પ્રકાશિત સમયપત્રક', 'Published timetable')} <span class="chip info">v${gu(T.version)}</span></h2></div><p class="small">${L('અમલ તારીખ', 'Effective from')}: ${fmtDate(T.effectiveFrom)} · ${L('પ્રકાશક', 'By')}: ${esc(tnm(T.publishedBy))}</p><div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn pri" data-act="ttPublish">${icon('send')} ${L('ડ્રાફ્ટ પ્રકાશિત કરો', 'Publish draft')}</button><button class="btn" data-act="ttRestore" ${T.previous ? '' : 'disabled'}>${icon('undo')} ${L('પાછું લાવો', 'Restore previous')}</button><button class="btn ghost" data-act="ttDiscard">${L('ડ્રાફ્ટ રદ કરો', 'Reset draft')}</button></div></section>
  <section class="card mt" data-testid="workload"><h2>${L('સાપ્તાહિક ભાર','Weekly workload')}</h2><p class="small">${fmtDate(w.from)} – ${fmtDate(w.to)} · ${L('બાકી','Uncovered')}: <b>${gu(w.gaps)}</b> · ${L('હાજરી અસ્પષ્ટ','Attendance unknown')}: ${gu(w.unknown)} · ${L('અન્ય યોજના','Alternative plans')}: ${gu(w.other)}</p>
  <div class="tw"><table class="reg"><thead><tr>${[['શિક્ષક','Teacher'],['તાસ/અઠવાડિયું','Template periods/week'],['ગોઠવ્યું','Assigned'],['લીધો','Reported taken'],['બાકી','Uncovered']].map(x=>`<th scope="col">${L(...x)}</th>`).join('')}</tr></thead><tbody>${w.rows.map(r=>`<tr><th scope="row">${esc(r.t.name)}</th>${['b','a','d','u'].map(k=>`<td>${gu(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="xs muted">${L('અવેજી: શાળા દિવસો, હાલનું સંસ્કરણ. કામના કલાકો નહીં.','Coverage: school days, current version. Not hours worked.')}</p><a href="#/principal/leaveq">${L('અવેજી પત્રક','Substitution sheet')}</a></section>`;
}
/* ---------- prints (watermarked via printDoc + wm(); each one is audited) ---------- */
function ttPrintGrid(cellFn) {
  let t = `<table class="reg ttg"><thead><tr><th scope="col">${L('તાસ', 'Period')}</th>${TT_DAYS.map(d => `<th scope="col">${ttDayName(d)}</th>`).join('')}</tr></thead><tbody>`;
  for (let p = 0; p < 6; p++) { const pw = S.periods.wk[p], ps = S.periods.sat[p]; t += `<tr><th scope="row">${gu(p + 1)}<div class="xs">${fmtRange12(pw.start, pw.end)}</div></th>${TT_DAYS.map(d => p < (d === 'sat' ? 4 : 6) ? `<td>${cellFn(d, p)}</td>` : '<td>—</td>').join('')}</tr>`; }
  return t + '</tbody></table>';
}
const ttPrintFoot = () => `<p class="xs">${L('ગોપનીય · છાપનાર', 'Confidential · printed by')} ${esc(L(ROLES[SES.role].gu, ROLES[SES.role].en))} · ${fmtDate(today())} · ${L('કમ્પ્યુટર જનરેટેડ ડેમો – કાલ્પનિક શાળા', 'Computer generated demo — fictional school')}</p>`;
const ttIsDraft = g => !!(S.ttDraft && g === S.ttDraft.grid && JSON.stringify(g) !== JSON.stringify(S.timetable.grid));
ACT.ttPrintSec = () => {
  const g = ttGrid('draft') || S.timetable.grid; const sec = UI.tt.sec; const grid = g[sec] || {}; const dr = ttIsDraft(g);
  audit('print', 'timetable', 'class:' + sec, { purpose: 'વર્ગ સમયપત્રક' }); save();
  printDoc(`<div class="pdoc">${wm()}<h1>${L('વર્ગ સમયપત્રક', 'Class timetable')} · ${L('ધો. ', 'Std ')}${secLabel(sec)}</h1><p class="small">v${gu(S.timetable.version)} · ${L('અમલ', 'effective')} ${fmtDate(S.timetable.effectiveFrom)}${dr ? ' · ' + L('ડ્રાફ્ટ — હજી પ્રકાશિત નથી', 'DRAFT — not yet published') : ''}</p>${ttPrintGrid((d, p) => { const c = (grid[d] || [])[p]; return c ? `<b>${esc(subL(c.subject))}</b><div class="xs">${esc(tnm(c.teacherId))}</div>` : '—'; })}${ttPrintFoot()}</div>`);
};
function ttPrintTeacher(tid, g, dr) {
  const t = S.staff.find(x => x.id === tid); if (!t) return;
  audit('print', 'timetable', 'teacher:' + tid, { purpose: 'શિક્ષક સમયપત્રક' }); save();
  printDoc(`<div class="pdoc">${wm()}<h1>${L('શિક્ષક સમયપત્રક', 'Teacher timetable')} · ${esc(t.name)}</h1><p class="small">v${gu(S.timetable.version)} · ${L('અમલ', 'effective')} ${fmtDate(S.timetable.effectiveFrom)} · ${L('કુલ તાસ/અઠવાડિયું', 'Periods a week')}: ${gu(weekLoad(g, tid))}${dr ? ' · ' + L('ડ્રાફ્ટ — હજી પ્રકાશિત નથી', 'DRAFT — not yet published') : ''}</p>${ttPrintGrid((d, p) => { const c = ttCellsOf(g, tid, d).find(x => x.p === p + 1); return c ? `<b>${secLabel(c.sec)}</b> <span class="xs">${esc(subL(c.subject))}</span>` : L('ફ્રી', 'Free'); })}${ttPrintFoot()}</div>`);
}
ACT.ttPrintTchr = () => { const g = ttGrid('draft') || S.timetable.grid; ttPrintTeacher(UI.tt.tchr, g, ttIsDraft(g)); };
ACT.ttPrintMine = () => ttPrintTeacher(ME.teacher, S.timetable.grid, false);
const ttPrintBtn = act => `<div class="row mt"><button class="btn sm" data-act="${act}">${icon('print')} ${L('છાપો', 'Print')}</button></div>`;
VIEWS['principal/timetable'] = {
  title: 'સમયપત્રક', en: 'Timetable',
  render() {
    const u = UI.tt; const g = ttGrid('draft') || S.timetable.grid; const hard = ttClashes(g).filter(x => x.sev === 'hard').length;
    const tabs = ttTabs(u.tab, [['sec', 'વર્ગ મુજબ', 'By section'], ['tch', 'શિક્ષક મુજબ', 'By teacher'], ['chk', 'તપાસ', 'Checks', hard], ['pub', 'પ્રકાશિત', 'Published']], 'ttTab');
    const body = u.tab === 'tch' ? ttTchTab(g) : u.tab === 'chk' ? ttChkTab() : u.tab === 'pub' ? ttPubTab() : ttSecTab(g);
    return pageHead(L('સમયપત્રક રચના', 'Timetable builder'), L('સમયપત્રક', 'Timetable'), L('વર્ગ મુજબ ભરો, અથડામણ તપાસો, પછી પ્રકાશિત કરો.', 'Fill by section, check clashes, then publish.'), `<div class="row" aria-live="polite"><span class="chip ${hard ? 'bad' : 'ok'}" data-testid="tt-badge">${icon(hard ? 'alert' : 'check')} ${L('ગંભીર અથડામણ', 'Hard clashes')}: ${gu(hard)}</span></div>`) + tabs + body;
  }
};
ACT.ttTab = el => { UI.tt.tab = el.dataset.v; rerender(); };
ACT.ttDay = el => { UI.tt.day = el.dataset.v; rerender(); };
CHG.ttSec = el => { UI.tt.sec = el.value; rerender(); };
CHG.ttTchr = el => { UI.tt.tchr = el.value; rerender(); };
CHG.ttFd = el => { UI.tt.fd = el.value; rerender(); };
CHG.ttFp = el => { UI.tt.fp = el.value; rerender(); };
const ttTouch = () => { S.ttDraft.editedAt = nowISO(); };
ACT.ttJump = el => { UI.tt.tab = 'sec'; UI.tt.sec = el.dataset.sec; UI.tt.day = el.dataset.day; rerender(); setTimeout(() => { const c = document.getElementById('tc-' + el.dataset.day + '-' + el.dataset.p); if (c) { c.scrollIntoView({ block: 'center' }); c.focus(); } }, 30); };
ACT.ttCell = el => {
  const sec = el.dataset.sec, day = el.dataset.day, p = +el.dataset.p; const sc = S.sections.find(x => x.id === sec); const cur = ttGrid('draft')[sec][day][p]; const plan = Object.keys(S.subjectPlan[planKey(sc.std)]);
  const sjs = plan.concat(Object.keys(SUBJ_EN).filter(x => !plan.includes(x)));
  const sel = cur ? cur.subject : plan[0];
  const teachers = sj => { const q = S.staff.filter(t => t.role === 'teacher' && (t.ttSubjects || []).includes(sj)), o = S.staff.filter(t => t.role === 'teacher' && !(t.ttSubjects || []).includes(sj)); return `<option value="">${L('— શિક્ષક પસંદ કરો —', '— choose teacher —')}</option>` + q.map(t => `<option value="${t.id}" ${cur && cur.teacherId === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('') + `<optgroup label="${L('અન્ય (ચેતવણી)', 'Others (warning)')}">${o.map(t => `<option value="${t.id}" ${cur && cur.teacherId === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</optgroup>`; };
  UI.ttEdit = { sec, day, p };
  openDlg(`${L('ધો. ', 'Std ')}${secLabel(sec)} · ${ttDayName(day)} · ${L('તાસ ', 'Period ')}${gu(p + 1)}`, `<form data-form="ttCell" id="ttf" novalidate><div class="f"><label for="tc-s">${L('વિષય', 'Subject')}</label><select id="tc-s" name="subject" data-chg="ttSubj">${sjs.map(s => `<option value="${s}" ${s === sel ? 'selected' : ''}>${esc(subL(s))}</option>`).join('')}</select></div><div class="f mt"><label for="tc-t">${L('શિક્ષક', 'Teacher')}</label><select id="tc-t" name="teacherId">${teachers(sel)}</select></div></form>`, `<button class="btn ghost" data-act="closeDlg">${L('રદ કરો', 'Cancel')}</button><button class="btn danger" data-act="ttCellClear">${L('ખાલી કરો', 'Clear')}</button><button class="btn pri" type="submit" form="ttf">${L('સાચવો', 'Save')}</button>`);
  UI.ttT = teachers;
};
CHG.ttSubj = el => { const t = document.getElementById('tc-t'); if (t && UI.ttT) t.innerHTML = UI.ttT(el.value); };
FORMS.ttCell = (f, d) => { const e = UI.ttEdit; if (!e) return; if (commit(() => { ttGrid('draft')[e.sec][e.day][e.p] = { subject: d.subject, teacherId: d.teacherId || '' }; ttTouch(); })) closeDlg(); };
ACT.ttCellClear = () => { const e = UI.ttEdit; if (!e) return; if (commit(() => { ttGrid('draft')[e.sec][e.day][e.p] = null; ttTouch(); })) closeDlg(); };
ACT.ttCopyDay = () => { if (commit(() => { const g = ttGrid('draft')[UI.tt.sec]; const src = g[UI.tt.day]; ['mon', 'tue', 'wed', 'thu', 'fri'].forEach(d => { if (d !== UI.tt.day && src.length === 6) g[d] = ttClone(src); }); ttTouch(); })) toast(L('દિવસ નકલ થયો', 'Day copied'), 'ok'); };
ACT.ttClearDay = () => commit(() => { const g = ttGrid('draft')[UI.tt.sec]; g[UI.tt.day] = g[UI.tt.day].map(() => null); ttTouch(); });
ACT.ttDiscard = () => confirmDlg(L('ડ્રાફ્ટ રદ કરવો?', 'Reset the draft?'), L('ડ્રાફ્ટ પ્રકાશિત સમયપત્રક જેવો થઈ જશે.', 'The draft will return to the published timetable.'), L('રદ કરો', 'Reset'), () => commit(() => { S.ttDraft = { version: S.timetable.version, grid: ttClone(S.timetable.grid), editedAt: nowISO() }; }));
ACT.ttPublish = () => {
  const hard = ttClashes(ttGrid('draft')).filter(x => x.sev === 'hard');
  if (hard.length) { toast(L('ગંભીર અથડામણ છે — પહેલા સુધારો', 'Hard clashes exist — fix them first'), 'bad'); UI.tt.tab = 'chk'; rerender(); return; }
  if (commit(() => {
    const T = S.timetable; const prevV = { version: T.version, effectiveFrom: T.effectiveFrom, publishedBy: T.publishedBy, publishedAt: T.publishedAt, grid: T.grid };
    const eff = isSchoolDay(today()) ? today() : nextSchoolDay(today()); /* a school day: effective today; otherwise the next school day */
    S.timetable = { version: T.version + 1, effectiveFrom: eff, publishedBy: ME.principal, publishedAt: nowISO(), grid: ttClone(S.ttDraft.grid), previous: prevV };
    S.ttDraft = { version: S.timetable.version, grid: ttClone(S.timetable.grid), editedAt: nowISO() };
    ['teacher', 'student', 'parent'].forEach(r => notify(r, 'timetable', 'v' + S.timetable.version, `નવું સમયપત્રક (v${S.timetable.version}) ${fmtDate(eff)} થી લાગુ`, '#/' + (r === 'parent' ? 'parent' : r + '/timetable')));
    audit('publish', 'timetable', 'v' + S.timetable.version); log('timetable.publish', 'સમયપત્રક પ્રકાશિત v' + S.timetable.version, 'TT');
  })) toast(L('સમયપત્રક પ્રકાશિત થયું', 'Timetable published'), 'ok');
};
ACT.ttRestore = () => { const T = S.timetable; if (!T.previous) return; confirmDlg(L('પાછલું સમયપત્રક પાછું લાવવું?', 'Restore the previous timetable?'), L('હાલનું સંસ્કરણ ડ્રાફ્ટમાં જશે.', 'The current version moves to the draft.'), L('પાછું લાવો', 'Restore'), () => { if (commit(() => { const cur = S.timetable; S.timetable = Object.assign({}, cur.previous, { version: cur.version + 1, previous: { version: cur.version, effectiveFrom: cur.effectiveFrom, publishedBy: cur.publishedBy, publishedAt: cur.publishedAt, grid: cur.grid } }); S.ttDraft = { version: S.timetable.version, grid: ttClone(S.timetable.grid), editedAt: nowISO() }; audit('restore', 'timetable', 'v' + S.timetable.version); })) toast(L('પાછલું સમયપત્રક પાછું આવ્યું', 'Previous timetable restored'), 'ok'); }); };

/* TEA: my week + my class */
VIEWS['teacher/timetable'] = {
  title: 'સમયપત્રક', en: 'Timetable',
  render() {
    const g = S.timetable.grid; const me = ME.teacher; const my = S.sections.find(s => s.classTeacherId === me);
    let t1 = `<div class="tw"><table class="reg ttg"><thead><tr><th scope="col">${L('તાસ', 'Period')}</th>${TT_DAYS.map(d => `<th scope="col">${ttDayName(d)}</th>`).join('')}</tr></thead><tbody>`;
    for (let p = 1; p <= 6; p++) t1 += `<tr><th scope="row">${gu(p)}</th>${TT_DAYS.map(d => { if (p > (d === 'sat' ? 4 : 6)) return '<td class="muted">—</td>'; const c = ttCellsOf(g, me, d).find(x => x.p === p); return c ? `<td><b>${secLabel(c.sec)}</b> <span class="xs">${esc(subL(c.subject))}</span></td>` : `<td><span class="chip ok">${L('ફ્રી', 'Free')}</span></td>`; }).join('')}</tr>`;
    t1 += '</tbody></table></div>';
    const cg = my ? g[my.id] : null; let t2 = '';
    if (cg) { t2 = `<section class="card mt"><h2>${L('મારો વર્ગ', 'My class')} · ${secLabel(my.id)}</h2><div class="tw"><table class="reg ttg"><thead><tr><th scope="col">${L('તાસ', 'Period')}</th>${TT_DAYS.map(d => `<th scope="col">${ttDayName(d)}</th>`).join('')}</tr></thead><tbody>${[0, 1, 2, 3, 4, 5].map(p => `<tr><th scope="row">${gu(p + 1)}</th>${TT_DAYS.map(d => { const c = (cg[d] || [])[p]; return `<td>${c ? esc(subL(c.subject)) : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>`; }
    return pageHead(L('આ અઠવાડિયું', 'This week'), L('સમયપત્રક', 'Timetable'), `v${gu(S.timetable.version)} · ${L('અમલ', 'effective')} ${fmtDate(S.timetable.effectiveFrom)}`) + `<section class="card">${t1}<p class="small muted mb0 mt">${L('કુલ તાસ/અઠવાડિયું', 'Periods a week')}: ${gu(weekLoad(g, me))}</p></section${ttPrintBtn('ttPrintMine')}</section>` + t2;
  }
};
