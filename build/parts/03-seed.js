
/* =========================================================
   STORE + SEED
   ========================================================= */
const KEY = 'anandvan.v1', SKEY = 'anandvan.session', VERSION = 3, STORE_V = 2; /* key name kept; v bumps per release (D7) */
let S = null, storageOK = true, storeRaw = null;
const readStoreRaw=()=>localStorage.getItem(KEY);

function makeEvents(ay) {
  const n = ay + 1;
  return [
    { id: 'E01', title: 'ગાંધી જયંતી', date: ay + '-10-02', endDate: null, type: 'holiday', desc: 'સવારે સ્વચ્છતા કાર્યક્રમ, પછી રજા.' },
    { id: 'E02', title: 'પ્રથમ સત્રાંત પરીક્ષા', date: ay + '-10-12', endDate: ay + '-10-20', type: 'exam', desc: 'ધો. ૧ થી ૮ — સમયપત્રક સૂચના બોર્ડ પર.' },
    { id: 'E03', title: 'દિવાળી વેકેશન', date: ay + '-10-29', endDate: ay + '-11-18', type: 'holiday', desc: 'દ્વિતીય સત્ર ૧૯ નવેમ્બરથી શરૂ.' },
    { id: 'E04', title: 'વિજ્ઞાન પ્રદર્શન', date: ay + '-11-28', endDate: null, type: 'event', desc: 'ધો. ૫ થી ૮ના બાળકોનાં મોડેલ, વાલીઓ માટે ખુલ્લું.' },
    { id: 'E05', title: 'વાલી મીટિંગ', date: ay + '-12-19', endDate: null, type: 'ptm', desc: 'શનિવાર સવારે ૮:૩૦ થી ૧૧:૩૦, વર્ગ પ્રમાણે.' },
    { id: 'E06', title: 'રમતોત્સવ', date: n + '-01-09', endDate: null, type: 'event', desc: 'ખો-ખો, કબડ્ડી, દોડ — શાળાનું મેદાન.' },
    { id: 'E07', title: 'ઉત્તરાયણ', date: n + '-01-14', endDate: n + '-01-15', type: 'holiday', desc: 'ઉત્તરાયણ અને વાસી ઉત્તરાયણની રજા. પતંગ ચગાવતાં સાવચેતી રાખજો.' },
    { id: 'E08', title: 'પ્રજાસત્તાક દિન', date: n + '-01-26', endDate: null, type: 'holiday', desc: 'સવારે ૮:૦૦ ધ્વજવંદન, પછી રજા.' },
    { id: 'E09', title: 'વાર્ષિકોત્સવ', date: n + '-02-06', endDate: null, type: 'event', desc: 'સાંજે ૬:૦૦, શાળાનું પ્રાંગણ. તમામ વાલીઓને આમંત્રણ.' },
    { id: 'E10', title: 'એકમ કસોટી – ૨', date: n + '-02-16', endDate: n + '-02-18', type: 'exam', desc: 'ધો. ૩ થી ૮.' },
    { id: 'E11', title: 'દ્વિતીય સત્રાંત પરીક્ષા', date: n + '-03-23', endDate: n + '-04-02', type: 'exam', desc: 'વિગતવાર સમયપત્રક માર્ચમાં.' },
  ];
}
function holidayOn(d, events) {
  const ev = (events || (S && S.events) || []).find(e => e.type === 'holiday' && d >= e.date && d <= (e.endDate || e.date));
  return ev || null;
}
function dayKind(d, events) {
  if (typeof S !== 'undefined' && S && S.demo && S.demo.openDay && S.demo.openDay === String(d).slice(0, 10)) return { k: 'open', t: 'ડેમો દિવસ — શાળા ચાલુ (ડેમો)', demo: true };
  const wd = pd(d).getDay();
  if (wd === 0) return { k: 'sun', t: 'રવિવાર — રજા' };
  const h = holidayOn(d, events); if (h) return { k: 'hol', t: h.title + L(' — રજા', ' — holiday') };
  if (wd === 6) return { k: 'sat', t: 'શનિવાર — સવારની શાળા ૭:૩૦–૧૧:૩૦' };
  return { k: 'open', t: 'શાળા ચાલુ: સવારે ૧૦:૩૦ થી સાંજે ૫:૦૦' };
}
const isSchoolDay = (d, ev) => { const k = dayKind(d, ev).k; return k === 'open' || k === 'sat'; };
function nextSchoolDay(d, n = 1) { let x = d, c = 0; while (c < n) { x = addDays(x, 1); if (isSchoolDay(x)) c++; } return x; }

function instDates(ay) { return [ay + '-06-15', ay + '-10-15', (ay + 1) + '-01-15']; }
function buildInstallments(std, van, rte, concAmt, ay) {
  const f = feeFor(std); const V = van === 'A' ? 3000 : van === 'B' ? 4500 : 0; const due = instDates(ay);
  if (rte) return [1, 2, 3].map((no, i) => ({ no, due: due[i], breakup: {}, amount: 0, paid: 0, free: true }));
  const T = f.tuition, c = concAmt || 0;
  const raw = [
    { tuition: Math.round(T * .4), activity: f.activity, exam: Math.round(f.exam / 2), van: Math.round(V / 3), concession: -Math.round(c * .4) },
    { tuition: Math.round(T * .3), exam: f.exam - Math.round(f.exam / 2), van: Math.round(V / 3), concession: -Math.round(c * .3) },
    { tuition: T - Math.round(T * .4) - Math.round(T * .3), van: V - 2 * Math.round(V / 3), concession: -(c - Math.round(c * .4) - Math.round(c * .3)) },
  ];
  return raw.map((b, i) => { Object.keys(b).forEach(k => { if (!b[k]) delete b[k]; }); return { no: i + 1, due: due[i], breakup: b, amount: sum(Object.values(b)), paid: 0 }; });
}

/* Demo dates must respect the school calendar, which is only attached to the store at the end of seeding. */
function seed() { CALCTX = calSeed(); try { return seedDemo(); } finally { CALCTX = null; } }
function seedDemo() {
  const R = rng(20261209);
  const pick = a => a[Math.floor(R() * a.length)];
  const T = today(); const ay = ayStartOf(T); const AY = ayLabel(ay), NY = ayLabel(ay + 1);
  const events = makeEvents(ay);
  const d = {
    v: STORE_V, meta: { version: VERSION, seededAt: nowISO(), seedDay: T, ay, academicYear: AY, nextAdmissionYear: NY, counters: { enquiry: 12, gr: 4870, receipt: 456, lc: 11, bonafide: 7, notice: 8, sms: 0, leave: 3, hw: 5, notif: 0, job: 4, vac: 3, staff: 19, conc: 3, cert: 0, log: 0, audit: 0, dpr: 0, digest: 0 } },
    school: { name: 'આનંદવન પ્રાથમિક શાળા', nameEn: 'Anandvan Primary School', trust: 'આનંદવન કેળવણી મંડળ', address: 'સ્ટેશન રોડ, વિસનગર, જિ. મહેસાણા, ગુજરાત', phone: '90000 00178', email: 'office@anandvan.example', udise: '24020000000', founded: 1978, type: 'private_unaided' },
    settings: { gradeBands: DEFAULT_BANDS.map(b => ({ ...b })), rteEntryStd: 1, rteRate: 10000, concessionTypes: [{ key: 'sibling', label: 'ભાઈ-બહેન રાહત (શિક્ષણ ફીના ૧૦%)', kind: 'pct', value: 10 }, { key: 'staff', label: 'સ્ટાફ સંતાન (શિક્ષણ ફીના ૫૦%)', kind: 'pct', value: 50 }, { key: 'trust', label: 'ટ્રસ્ટ સહાય (નિશ્ચિત રકમ)', kind: 'fixed', value: 0 }] },
  };
  /* sections: Std 1–8 only (no Balvatika), two divisions each. Total 412 */
  const SECS = [['1A', 1, 'અ', 26, 13, 7, 'T01'], ['1B', 1, 'બ', 26, 14, 6, 'T16'], ['2A', 2, 'અ', 26, 13, 6, 'T02'], ['2B', 2, 'બ', 26, 13, 6, 'T17'], ['3A', 3, 'અ', 26, 14, 6, 'T03'], ['3B', 3, 'બ', 26, 13, 6, 'T18'], ['4A', 4, 'અ', 26, 13, 6, 'T04'], ['4B', 4, 'બ', 26, 14, 5, 'T19'], ['5A', 5, 'અ', 24, 12, 3, 'T05'], ['5B', 5, 'બ', 26, 13, 3, 'T09'], ['6A', 6, 'અ', 26, 13, 3, 'T06'], ['6B', 6, 'બ', 26, 14, 3, 'T12'], ['7A', 7, 'અ', 26, 13, 2, 'T07'], ['7B', 7, 'બ', 26, 12, 2, 'T11'], ['8A', 8, 'અ', 26, 13, 2, 'T08'], ['8B', 8, 'બ', 24, 13, 2, 'T10']];
  d.sections = SECS.map(([id, std, div, n, boys, rte, ct]) => {
    const girls = n - boys; const cat = {};
    ['M', 'F'].forEach(g => { const c = g === 'M' ? boys : girls; const w = [.3, .06, .44, .1, .1]; let left = c; cat[g] = {}; CATS.forEach((k, i) => { const v = i === CATS.length - 1 ? left : Math.min(left, Math.round(c * w[i])); cat[g][k] = v; left -= v; }); });
    return { id, std, div, classTeacherId: ct, strength: { boys, girls, rte }, cat, detailed: id === '5A', intake: n };
  });
  d.newSeats = { 1: 13, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2 };
  d.staff = staffSeed();
  d.office = [{ id: 'C01', name: 'મહેશભાઈ પંચાલ', designation: 'કારકુન' }, { id: 'X01', name: 'રામજીભાઈ પરમાર', designation: 'સેવક' }];

  /* 5-અ detailed students */
  const L5 = [
    [1, 'ક્રિષ્ના', 'ભરતભાઈ', 'ચૌધરી', 'ભાવનાબેન', 'F'], [2, 'ખુશી', 'રાજુભાઈ', 'ઠાકોર', 'નીતાબેન', 'F'], [3, 'જાનવી', 'દિનેશભાઈ', 'પ્રજાપતિ', 'હેતલબેન', 'F'],
    [4, 'ઝીલ', 'અશોકભાઈ', 'મોદી', 'મનીષાબેન', 'F'], [5, 'ઝોયા', 'ઇમરાનભાઈ', 'મન્સૂરી', 'શબાનાબેન', 'F'], [6, 'દિયા', 'સંજયભાઈ', 'રાવલ', 'દક્ષાબેન', 'F'],
    [7, 'હેતવી', 'કિરણભાઈ', 'પટેલ', 'ગીતાબેન', 'F'], [8, 'ધ્વનિ', 'વિપુલભાઈ', 'સોલંકી', 'પાયલબેન', 'F'], [9, 'નિધિ', 'જગદીશભાઈ', 'પરમાર', 'ભાવનાબેન', 'F'],
    [10, 'પ્રિયાંશી', 'મહેશભાઈ', 'શાહ', 'હેતલબેન', 'F'], [11, 'મીરા', 'અશોકભાઈ', 'દરજી', 'નીતાબેન', 'F'], [12, 'વૃંદા', 'ઉમેશભાઈ', 'જોષી', 'મનીષાબેન', 'F'],
    [13, 'આરવ', 'મહેશભાઈ', 'ચૌધરી', 'દક્ષાબેન', 'M'], [14, 'અયાન', 'ઇમરાનભાઈ', 'સૈયદ', 'શબાનાબેન', 'M'], [15, 'ઓમ', 'ભરતભાઈ', 'પંચાલ', 'પાયલબેન', 'M'],
    [16, 'કવન', 'રાજુભાઈ', 'રબારી', 'ગીતાબેન', 'M'], [17, 'જય', 'વિપુલભાઈ', 'મકવાણા', 'ભાવનાબેન', 'M'], [18, 'દેવાંશ', 'સંજયભાઈ', 'ત્રિવેદી', 'મનીષાબેન', 'M'],
    [19, 'ધ્રુવ', 'જગદીશભાઈ', 'ચાવડા', 'હેતલબેન', 'M'], [20, 'નીલ', 'કિરણભાઈ', 'દેસાઈ', 'નીતાબેન', 'M'], [21, 'પાર્થ', 'દિનેશભાઈ', 'પટેલ', 'દક્ષાબેન', 'M'],
    [22, 'માનવ', 'ભરતભાઈ', 'પરમાર', 'પાયલબેન', 'M'], [23, 'યશ', 'અશોકભાઈ', 'ઠાકોર', 'મનીષાબેન', 'M'], [24, 'રુદ્ર', 'રાજુભાઈ', 'પ્રજાપતિ', 'શબાનાબેન', 'M'],
  ];
  const RTE5 = [2, 16, 23], VAN = { 7: 'A', 13: 'A', 1: 'B', 19: 'B' }, CAT5 = ['SEBC', 'SEBC', 'GEN', 'SEBC', 'GEN', 'GEN', 'GEN', 'SEBC', 'SC', 'GEN', 'SEBC', 'GEN', 'SEBC', 'SEBC', 'SEBC', 'SEBC', 'SC', 'GEN', 'SEBC', 'GEN', 'GEN', 'SC', 'SEBC', 'ST'];
  const AREAS = ['સ્ટેશન રોડ', 'કાંસા ચાર રસ્તા', 'ગંજ બજાર', 'આનંદપુરા', 'રામપુરા', 'ગામ – ૧'];
  d.students = L5.map(([roll, name, father, surname, mother, g], i) => {
    const id = 'S5' + pad(roll);
    let dob = roll === 7 ? '2016-08-21' : iso(new Date(2015, 6 + Math.floor(R() * 13), 1 + Math.floor(R() * 28)));
    return { id, gr: 4505 + roll, roll, name, fatherName: father, motherName: mother, surname, gender: g, dob, sectionId: '5A', admittedOn: (ay - 4) + '-06-' + pad(8 + (roll % 10)), admittedStd: 1, rte: RTE5.includes(roll), category: CAT5[i], religion: '', birthPlace: roll % 3 ? 'વિસનગર' : 'મહેસાણા', prevSchool: '', parentPhone: '90000 00' + (500 + roll), area: roll === 7 ? 'કાંસા ચાર રસ્તા' : AREAS[roll % AREAS.length], van: VAN[roll] || null, house: HOUSE_KEYS[roll % 4], pen: '', apaar: '', leftOn: null };
  });

  d.users = { student: { userId: 'S507', displayName: 'હેતવી પટેલ', linkedStudentIds: ['S507'] }, parent: { userId: 'P507', displayName: 'ગીતાબેન પટેલ', linkedStudentIds: ['S507'] } };

  /* attendance: 5-અ detailed for ~40 school days, aggregates for others */
  const days = []; let x = addDays(T, -1); while (days.length < 40) { if (isSchoolDay(x, events)) days.unshift(x); x = addDays(x, -1); }
  d.attendance = { '5A': {} }; d.attendanceAgg = {};
  const li = Math.max(0, days.findIndex((d0, i) => i >= 20 && days[i + 1] === addDays(d0, 1))); const leaveDays = [days[li], days[li + 1]];
  days.forEach((day, di) => {
    let m = '';
    d.students.forEach(s => {
      let p = .955; if (s.roll === 16 || s.roll === 22) p = .66; if (s.roll === 5) p = .86; if (s.roll === 7) p = .97;
      if (s.roll === 7 && leaveDays.includes(day)) { m += 'L'; return; }
      const r = R(); m += r < p ? 'P' : (r < p + .015 ? 'L' : 'A');
    });
    d.attendance['5A'][day] = { marks: m, attV: 1, ids: d.students.map(s => s.id), by: 'T05', at: day + 'T11:0' + (di % 10), edited: false, sms: [] };
  });
  d.sections.filter(s => !s.detailed).forEach(s => {
    d.attendanceAgg[s.id] = {};
    days.slice(-30).forEach((day, i) => { let v = .86 + R() * .1; const prev = addDays(day, -1); if (holidayOn(prev, events) && !holidayOn(day, events)) v -= .07; d.attendanceAgg[s.id][day] = Math.round(v * 1000) / 1000; });
  });

  /* leaves */
  d.leaves = [
    { id: 'LV-0001', studentId: 'S507', from: leaveDays[0], to: leaveDays[1], type: 'બીમારી', note: 'તાવ આવ્યો છે.', status: 'approved', decidedBy: 'T05', decidedAt: leaveDays[0] + 'T09:10:00', comment: 'તબિયત સાચવજો.', createdAt: addDays(leaveDays[0], -1) + 'T20:15:00' },
    { id: 'LV-0002', studentId: 'S513', from: days[30], to: days[30], type: 'પ્રસંગ', note: 'કુટુંબમાં લગ્ન.', status: 'approved', decidedBy: 'T05', decidedAt: days[29] + 'T12:00:00', comment: '', createdAt: days[28] + 'T19:00:00' },
    { id: 'LV-0003', studentId: 'S510', from: nextSchoolDay(T, 1), to: nextSchoolDay(T, 2), type: 'બહારગામ', note: 'મામાના ઘરે અમદાવાદ જવાનું છે.', status: 'pending', decidedBy: null, decidedAt: null, comment: '', createdAt: addDays(T, -1) + 'T21:05:00' },
  ];

  /* homework */
  const H = (id, subj, title, details, assignedOn, due, doneRate, hetviDone, seenRate) => {
    const done = {}, parentSeen = {};
    d.students.forEach(s => { if (s.roll === 7) { if (hetviDone) { done[s.id] = due + 'T18:00:00'; parentSeen[s.id] = due + 'T20:30:00'; } return; } if (R() < doneRate) { done[s.id] = addDays(assignedOn, 1) + 'T19:00:00'; if (R() < seenRate) parentSeen[s.id] = addDays(assignedOn, 1) + 'T21:00:00'; } });
    return { id, sectionId: '5A', subject: subj, title, details, assignedOn, due, by: 'T05', done, parentSeen };
  };
  const pS = (n) => { let y = T, c = 0; while (c < n) { y = addDays(y, -1); if (isSchoolDay(y, events)) c++; } return y; };
  d.homework = [
    H('HW-0001', 'ગણિત', 'પાઠ ૫ – અપૂર્ણાંકના દાખલા ૧ થી ૮', 'નોટમાં ચોખ્ખા અક્ષરે, દરેક દાખલાની રીત સાથે.', pS(4), pS(2), .86, true, .6),
    H('HW-0002', 'ગુજરાતી', 'પાઠ ૭ – પ્રશ્ન ૧ થી ૫ના ઉત્તર', 'ઉત્તર બે-ત્રણ વાક્યમાં લખો. અઘરા શબદ નીચે લીટી દોરો.', pS(2), pS(1), .78, false, .5),
    H('HW-0003', 'પર્યાવરણ', 'આપણા ગામનાં પાંચ વૃક્ષો', 'પાંચ વૃક્ષોનાં નામ, દરેકનો એક ઉપયોગ અને એક પાનનું ચિત્ર.', pS(1), T, .55, false, .4),
    H('HW-0004', 'અંગ્રેજી', 'Lesson 4 – ૧૦ નવા શબ્દો', 'Lesson 4 માંથી ૧૦ નવા શબ્દો, ગુજરાતી અર્થ સાથે.', T, nextSchoolDay(T, 1), .2, false, .3),
    H('HW-0005', 'ગણિત', 'પાઠ ૬ – દાખલા ૧ થી ૧૦', 'પરિમિતિના દાખલા. માપ સેન્ટિમીટરમાં લખવું.', T, nextSchoolDay(T, 3), .08, false, .2),
  ];
  d.homework[1].title = 'પાઠ ૭ – પ્રશ્ન ૧ થી ૫ના ઉત્તર'; d.homework[1].details = 'ઉત્તર બે-ત્રણ વાક્યમાં લખો. અઘરા શબ્દો નીચે લીટી દોરો.';

  /* marks */
  d.exams = [{ id: 'UT1', label: 'એકમ કસોટી – ૧', max: 25 }, { id: 'SEM1', label: 'પ્રથમ સત્રાંત પરીક્ષા', max: 80 }];
  d.marks = { '5A': {} };
  const ability = {}; d.students.forEach(s => { ability[s.id] = s.roll === 7 ? .84 : clamp(.5 + R() * .45, .3, .97); });
  d.exams.forEach(ex => { d.marks['5A'][ex.id] = {}; SUBJ5.forEach(sub => { const by = {}; d.students.forEach(s => { by[s.id] = Math.round(ex.max * clamp(ability[s.id] + (R() - .5) * .18, .15, 1)); }); d.marks['5A'][ex.id][sub] = { max: ex.max, byStudent: by }; }); });
  d.remarks = { S507: 'હેતવી વર્ગમાં ઉત્સાહથી ભાગ લે છે. ગુજરાતી લેખનમાં ખૂબ સારી પ્રગતિ; ગણિતમાં ઝડપ વધારવા રોજ અભ્યાસ કરે.' };

  /* fees */
  d.feeLedger = {};
  const CONC = { 21: { type: 'sibling', amount: 660, reason: 'મોટી બહેન ધો. ૮-અમાં અભ્યાસ કરે છે.', status: 'approved' }, 12: { type: 'staff', amount: 3300, reason: 'સ્ટાફ સંતાન (પિતા શાળામાં શિક્ષક).', status: 'approved' } };
  const OVERDUE2 = [5, 7, 17, 22];
  d.payments = [];
  let rcp = 18;
  d.students.forEach(s => {
    const c = CONC[s.roll]; const inst = buildInstallments(5, s.van, s.rte, c ? c.amount : 0, ay);
    const led = { year: AY, std: 5, van: s.van, rte: s.rte, heads: feeFor(5), concession: c ? { ...c, id: 'CN-000' + (s.roll === 21 ? 1 : 2), at: ay + '-06-20T11:00:00' } : null, installments: inst };
    if (!s.rte) {
      const paidN = OVERDUE2.includes(s.roll) ? 1 : (s.roll % 9 === 0 ? 3 : 2);
      for (let k = 0; k < paidN; k++) {
        const it = inst[k]; it.paid = it.amount;
        const mon = k === 0 ? ay + '-06-' + pad(3 + Math.floor(R() * 20)) : k === 1 ? ay + '-10-' + pad(3 + Math.floor(R() * 12)) : ay + '-11-' + pad(20 + Math.floor(R() * 8));
        const mode = pick(['cash', 'cash', 'upi', 'upi', 'cheque']);
        rcp += k === 0 ? 3 + Math.floor(R() * 4) : 0;
        d.payments.push({ receiptNo: '', studentId: s.id, year: AY, items: [{ no: it.no, amount: it.amount, full: true }], amount: it.amount, mode, ref: mode === 'upi' ? 'UPI' + Math.floor(1e8 + R() * 9e8) : mode === 'cheque' ? 'ચેક ' + Math.floor(100000 + R() * 899999) + ' · ડેમો બેંક' : '', channel: mode === 'upi' && R() < .5 ? 'online' : 'counter', by: 'C01', at: mon + 'T1' + Math.floor(1 + R() * 4) + ':' + pad(Math.floor(R() * 60)) + ':00', printCount: 1 });
      }
    }
    d.feeLedger[s.id] = led;
  });
  d.payments.sort((a, b) => a.at < b.at ? -1 : 1);
  // receipt numbers interleave with the aggregate (summarised) series; all ≤ 456
  d.payments.forEach((p, i) => { p.receiptNo = 'AVR/' + AY + '/' + pad(Math.round(12 + i * (440 / d.payments.length)), 4); });
  // a pending trust-support concession for the principal to see
  d.concessions = [{ id: 'CN-0003', studentId: 'S522', type: 'trust', amount: 1500, reason: 'પિતાની નોકરી છૂટી છે; ટ્રસ્ટ સહાય માટે વિનંતી.', status: 'pending', by: 'C01', at: addDays(T, -2) + 'T12:40:00', decidedAt: null, note: '' },
  { id: 'CN-0001', studentId: 'S521', type: 'sibling', amount: 660, reason: CONC[21].reason, status: 'approved', by: 'C01', at: ay + '-06-20T11:00:00', decidedAt: ay + '-06-21T10:00:00', note: '' },
  { id: 'CN-0002', studentId: 'S512', type: 'staff', amount: 3300, reason: CONC[12].reason, status: 'approved', by: 'C01', at: ay + '-06-20T11:10:00', decidedAt: ay + '-06-21T10:00:00', note: '' }];

  /* fee aggregates for the other 11 sections */
  const dd = instDates(ay); const dueFrac = { tuition: [.4, .3, .3], activity: [1, 0, 0], exam: [.5, .5, 0], van: [1 / 3, 1 / 3, 1 / 3] };
  const nDue = dd.filter(x => x <= T).length;
  const agg = { sections: {}, monthly: {}, receiptsCount: 456 - d.payments.length };
  const months = []; { let m = new Date(ay, 5, 1); const end = pd(T); while (m <= end) { months.push(m.getFullYear() + '-' + pad(m.getMonth() + 1)); m.setMonth(m.getMonth() + 1); } }
  const mWeight = { '06': 46, '07': 14, '08': 5, '09': 3, '10': 20, '11': 6, '12': 4, '01': 30, '02': 8, '03': 4, '04': 2, '05': 1 };
  months.forEach(m => agg.monthly[m] = { cash: 0, upi: 0, cheque: 0 });
  d.sections.filter(s => !s.detailed).forEach(s => {
    const n = s.strength.boys + s.strength.girls, payers = n - s.strength.rte, f = feeFor(s.std), vanUsers = Math.round(payers * .2), V = vanUsers * 3000;
    const heads = { tuition: payers * f.tuition, activity: payers * f.activity, exam: payers * f.exam, van: V };
    const expected = sum(Object.values(heads));
    const dueHeads = {}; Object.keys(heads).forEach(h => dueHeads[h] = Math.round(heads[h] * sum(dueFrac[h].slice(0, nDue))));
    const dueToDate = sum(Object.values(dueHeads));
    const r = .78 + R() * .07; const collHeads = {}; Object.keys(dueHeads).forEach(h => collHeads[h] = Math.round(dueHeads[h] * r));
    const concessionCount = Math.floor(R() * 3) + 1, concessionTotal = concessionCount * 660;
    const collected = sum(Object.values(collHeads)) - concessionTotal;
    agg.sections[s.id] = { expected, dueToDate, collected, overdueCount: Math.max(1, Math.round(payers * (1 - r) * 1.15)), concessionTotal, concessionCount, heads: collHeads, vanUsers };
  });
  const aggTotal = sum(Object.values(agg.sections).map(a => a.collected));
  const mw = months.map(m => mWeight[m.slice(5)] || 2); const mwS = sum(mw);
  let left = aggTotal; months.forEach((m, i) => { const v = i === months.length - 1 ? left : Math.round(aggTotal * mw[i] / mwS); left -= v; const cash = Math.round(v * .55), upi = Math.round(v * .38); agg.monthly[m] = { cash, upi, cheque: v - cash - upi }; });
  d.feeAgg = agg;
  const rteTotal = sum(d.sections.map(s => s.strength.rte));
  d.rteReimbursement = [
    { year: ayLabel(ay - 1), students: rteTotal - 6, ratePerStudent: 10000, claimedAmount: (rteTotal - 6) * 10000, receivedAmount: (rteTotal - 6) * 10000, status: 'received', claimedOn: ay + '-02-10', receivedOn: ay + '-09-18' },
    { year: AY, students: rteTotal, ratePerStudent: 10000, claimedAmount: 0, receivedAmount: 0, status: 'not_claimed', claimedOn: null, receivedOn: null },
  ];
  d.donations = [
    { id: 'DN-01', donor: 'સ્વ. મણિબેન ચીમનલાલ શાહ પરિવાર', village: 'વિસનગર', amount: 111111, purpose: 'building', date: ay + '-07-15', receiptNo: 'DAN/' + AY + '/001' },
    { id: 'DN-02', donor: 'શ્રી રામજીભાઈ પટેલ પરિવાર', village: 'આનંદપુરા', amount: 51000, purpose: 'library', date: ay + '-08-15', receiptNo: 'DAN/' + AY + '/002' },
    { id: 'DN-03', donor: 'વિસનગર વેપારી મિત્ર મંડળ', village: 'વિસનગર', amount: 75000, purpose: 'building', date: ay + '-09-05', receiptNo: 'DAN/' + AY + '/003' },
    { id: 'DN-04', donor: 'જૂના વિદ્યાર્થી મંડળ (૧૯૯૦ બેચ)', village: 'વિસનગર', amount: 31000, purpose: 'prize', date: ay + '-11-25', receiptNo: 'DAN/' + AY + '/004' },
    { id: 'DN-05', donor: 'શ્રીમતી સુશીલાબેન મોદી', village: 'રામપુરા', amount: 21000, purpose: 'building', date: addDays(T, -6), receiptNo: 'DAN/' + AY + '/005' },
  ];
  d.buildingFund = { target: 2500000, raisedBefore: 1312000 };
  d.enrolTrend = [[ayLabel(ay - 4), 376], [ayLabel(ay - 3), 389], [ayLabel(ay - 2), 397], [ayLabel(ay - 1), 405], [AY, 412]];

  /* notices */
  const N = (id, ago, title, body, category, audience, opt = {}) => ({ id, title, body, category, audience, stds: opt.stds || [], sections: opt.sections || [], pinned: !!opt.pinned, ackRequired: !!opt.ack, by: opt.by || 'T00', publishedAt: addDays(T, -ago) + 'T' + (opt.time || '09:30') + ':00', acks: [], seededAckPct: opt.pct || {} });
  d.notices = [
    N('NT-0001', 1, 'ઉત્તરાયણ નિમિત્તે ૧૪ અને ૧૫ જાન્યુઆરીએ રજા', 'ઉત્તરાયણ અને વાસી ઉત્તરાયણ નિમિત્તે શાળા બે દિવસ બંધ રહેશે. ૧૬ જાન્યુઆરીથી શાળા નિયમિત સમયે શરૂ થશે. પતંગ ચગાવતી વખતે બાળકો ધાબાની ધાર અને વીજળીના તારથી દૂર રહે — વાલીઓ ખાસ ધ્યાન રાખે.', 'holiday', ['public', 'parent', 'student', 'teacher'], { pinned: true, ack: true, pct: {} }),
    N('NT-0002', 12, 'પ્રજાસત્તાક દિન: સવારે ૮:૦૦ વાગ્યે ધ્વજવંદન', 'પ્રજાસત્તાક દિને સવારે ૮:૦૦ વાગ્યે શાળાના પ્રાંગણમાં ધ્વજવંદન થશે. બાળકો શાળાના ગણવેશમાં આવે. કાર્યક્રમ પછી રજા.', 'holiday', ['public', 'parent', 'student', 'teacher'], { pct: { parent: .52, student: .61, teacher: .88 } }),
    N('NT-0003', 20, 'પ્રવેશ ' + gu(NY) + ': પૂછપરછ શરૂ', 'ધોરણ ૧ (૧ જૂન સુધીમાં ૬ વર્ષ પૂર્ણ) તથા ધો. ૨ થી ૮માં ખાલી જગ્યા માટે પ્રવેશ પૂછપરછ ઓનલાઈન શરૂ છે. પ્રવેશ માટે કોઈ કસોટી કે ઇન્ટરવ્યૂ નથી. સરકારી નિયમ મુજબ અનામત બેઠકોની વિગત "પ્રવેશ પૂછપરછ" પાના પર છે.', 'admission', ['public'], { pinned: true }),
    N('NT-0004', 8, 'બીજો હપ્તો ભરવા વિનંતી', 'શૈક્ષણિક વર્ષ ' + gu(AY) + 'નો બીજો હપ્તો ૧૫ ઓક્ટોબર સુધીમાં ભરવાનો હતો. જેમનો હપ્તો બાકી છે તેઓ કચેરીમાં (સોમ–શનિ ૧૧–૧) અથવા પોર્ટલ પરથી ભરી શકે છે. હપ્તો ભરાઈ ગયો હોય તો આ સૂચના અવગણશો.', 'fee', ['parent'], { ack: true, pct: { parent: .47 } }),
    N('NT-0005', 3, 'શિક્ષકોની બેઠક: શનિવારે ૧૧:૪૫', 'દ્વિતીય સત્રના આયોજન અને રમતોત્સવ અંગે શનિવારે સવારની શાળા પછી ૧૧:૪૫ વાગ્યે આચાર્ય કાર્યાલયમાં બેઠક છે.', 'general', ['teacher'], { ack: true, pct: { teacher: .64 } }),
    N('NT-0006', 5, 'મંડળની માસિક બેઠક', 'આનંદવન કેળવણી મંડળની માસિક બેઠક આવતા રવિવારે સવારે ૧૦:૦૦ વાગ્યે શાળાના સભાખંડમાં. એજન્ડા: ફી વસૂલાત, મકાન ભંડોળ, શિક્ષક ભરતી.', 'general', ['trustee'], { ack: true, pct: { trustee: .57 } }),
    N('NT-0007', 6, 'એકમ કસોટી – ૨: સમયપત્રક', 'એકમ કસોટી – ૨ ફેબ્રુઆરીમાં લેવાશે. વિષયવાર તારીખ: ગુજરાતી, ગણિત, પર્યાવરણ/વિજ્ઞાન, અંગ્રેજી, હિન્દી — દરરોજ એક વિષય. અભ્યાસક્રમ વર્ગશિક્ષક આપશે.', 'exam', ['parent', 'student'], { ack: true, pct: { parent: .58, student: .66 } }),
    N('NT-0008', 4, '૫-અ: વિજ્ઞાન પ્રદર્શનનાં મોડેલ પાછાં લઈ જવાં', 'વિજ્ઞાન પ્રદર્શનમાં મૂકેલાં મોડેલ શુક્રવાર સુધીમાં વર્ગમાંથી લઈ જવાં. મોડેલ પર બાળકનું નામ લખેલું છે.', 'event', ['parent', 'student'], { sections: ['5A'], by: 'T05', pct: { parent: .62, student: .7 } }),
  ];
  // seeded acks for detailed 5-અ parents/students (deterministic)
  d.notices.forEach(n => { ['parent', 'student'].forEach(role => { const p = n.seededAckPct[role]; if (!p) return; d.students.forEach(s => { if (s.roll === 7) return; if (R() < p) n.acks.push({ role, userId: (role === 'parent' ? 'P' : 'S') + s.id.slice(1), at: addDays(n.publishedAt, Math.floor(R() * 3)) + 'T20:' + pad(Math.floor(R() * 60)) + ':00', seeded: true }); }); }); });
  // Hetvi's mother already read the exam timetable
  d.notices[6].acks.push({ role: 'parent', userId: 'P507', at: addDays(T, -5) + 'T21:10:00' });

  /* enquiries (2027-28 style admissions; Std 1 is the entry class) */
  const E = (no, child, g, dob, std, parent, mob, village, prev, status, ago, extra = {}) => {
    const id = 'ANV-' + (ay + 1) + '-' + pad(no, 4);
    const created = addDays(T, -ago) + 'T1' + (no % 8) + ':2' + (no % 6) + ':00';
    const order = ['submitted', 'doc_check', 'principal_review', 'approved', 'admitted'];
    const hist = [{ status: 'submitted', at: created, by: 'visitor', note: '' }];
    const target = ['waitlisted', 'rejected'].includes(status) ? 'principal_review' : status;
    const ti = order.indexOf(target);
    for (let i = 1; i <= ti; i++) hist.push({ status: order[i], at: addDays(created, i * 2) + 'T12:00:00', by: i <= 1 || i === 4 ? 'clerk' : i === 2 ? 'clerk' : 'principal', note: i === 1 ? '' : '' });
    if (status === 'waitlisted' || status === 'rejected') hist.push({ status, at: addDays(created, 7) + 'T12:30:00', by: 'principal', note: extra.decisionNote });
    const docs = {}; DOCS.forEach(([k]) => docs[k] = status === 'submitted' ? 'pending' : (k === 'prevLC' && std === 1 ? 'na' : k === 'caste' ? 'na' : k === 'aadhaar' && no % 2 ? 'na' : 'received'));
    if (extra.birthPending) docs.birth = 'pending';
    return { id, childName: child, gender: g, dob, stdSought: std, parentName: parent, mobile: '90000 00' + mob, village, prevSchool: prev, message: extra.message || '', status, docs, clerkNote: extra.clerkNote || '', decisionNote: extra.decisionNote || '', gr: extra.gr || null, rte: false, createdAt: created, history: hist };
  };
  const yb = ay - 6; // Std 1 for admission year ay+1: born 2 Jun (ay-6) .. 1 Jun (ay-5)
  d.enquiries = [
    E(1, 'ધ્રુવી રાકેશભાઈ પટેલ', 'F', (yb) + '-09-14', 1, 'રાકેશભાઈ પટેલ', '611', 'આનંદપુરા', '', 'admitted', 26, { gr: 4870, clerkNote: 'બધા દસ્તાવેજ મળ્યા.' }),
    E(2, 'તીર્થ મનોજભાઈ રાવલ', 'M', (ay - 9) + '-03-02', 4, 'મનોજભાઈ રાવલ', '612', 'સ્ટેશન રોડ', 'પ્રા. શાળા, ગામ – ૨', 'rejected', 24, { decisionNote: 'ધો. ૪માં ' + gu(NY) + ' માટે જગ્યા નથી; ધો. ૫ માટે આવતા વર્ષે ફરી પૂછપરછ કરી શકાય.' }),
    E(3, 'માહી સુરેશભાઈ ઠાકોર', 'F', (yb + 1) + '-01-20', 1, 'સુરેશભાઈ ઠાકોર', '613', 'રામપુરા', '', 'waitlisted', 22, { decisionNote: 'સામાન્ય બેઠકો પૂર્ણ થવાની નજીક છે; રાહ યાદીમાં ક્રમ ૨.' }),
    E(4, 'ક્રિશ અલ્પેશભાઈ પ્રજાપતિ', 'M', (yb) + '-11-03', 1, 'અલ્પેશભાઈ પ્રજાપતિ', '614', 'ગંજ બજાર', '', 'approved', 18, { clerkNote: 'બધા દસ્તાવેજ મળ્યા.' }),
    E(5, 'રિયા હિતેશભાઈ મોદી', 'F', (yb + 1) + '-03-28', 1, 'હિતેશભાઈ મોદી', '615', 'કાંસા ચાર રસ્તા', '', 'principal_review', 12, { birthPending: true, clerkNote: 'જન્મનો દાખલો પછી આપશે.' }),
    E(6, 'હર્ષ નરેશભાઈ ચૌધરી', 'M', (ay - 8) + '-07-11', 3, 'નરેશભાઈ ચૌધરી', '616', 'આનંદપુરા', 'પ્રા. શાળા, ગામ – ૧', 'principal_review', 10, { clerkNote: 'અગાઉની શાળાનું LC મળ્યું.' }),
    E(7, 'તનવી વિજયભાઈ શાહ', 'F', (yb) + '-12-30', 1, 'વિજયભાઈ શાહ', '617', 'વિસનગર', '', 'doc_check', 7, { birthPending: true, clerkNote: 'જન્મનો દાખલો બાકી.' }),
    E(8, 'વેદ પ્રકાશભાઈ દરજી', 'M', (yb + 1) + '-05-02', 1, 'પ્રકાશભાઈ દરજી', '618', 'સ્ટેશન રોડ', '', 'doc_check', 6),
    E(9, 'કાવ્યા જીતુભાઈ સોલંકી', 'F', (yb) + '-07-19', 1, 'જીતુભાઈ સોલંકી', '619', 'ગામ – ૨', '', 'doc_check', 5),
    E(10, 'હેત રમેશભાઈ ચૌધરી', 'M', (yb + 1) + '-03-05', 1, 'રમેશભાઈ ચૌધરી', '620', 'ગામ – ૧', '', 'submitted', 3, { message: 'સ્કૂલ વાન અમારા ગામ સુધી આવે છે?' }),
    E(11, 'ઝીલ અમિતભાઈ પંચાલ', 'F', (yb) + '-10-08', 1, 'અમિતભાઈ પંચાલ', '621', 'ગંજ બજાર', '', 'submitted', 2),
    E(12, 'અયાન સલીમભાઈ સૈયદ', 'M', (ay - 7) + '-02-17', 2, 'સલીમભાઈ સૈયદ', '622', 'વિસનગર', 'આંગણવાડી પછી ધો. ૧, ગામ – ૨', 'submitted', 1),
  ];
  d.newStudents = [{ id: 'N4870', gr: 4870, name: 'ધ્રુવી', fatherName: 'રાકેશભાઈ', surname: 'પટેલ', motherName: 'સંગીતાબેન', gender: 'F', dob: (yb) + '-09-14', sectionId: 'NEW', std: 1, year: NY, admittedOn: addDays(T, -18), admittedStd: 1, rte: false, category: 'SEBC', birthPlace: 'વિસનગર', prevSchool: '', parentPhone: '90000 00611', leftOn: null, enquiryId: 'ANV-' + (ay + 1) + '-0001' }];

  /* recruitment (WF-8) */
  d.vacancies = [
    { id: 'VAC-001', title: 'પ્રાથમિક શિક્ષક (ધો. ૧–૫)', subject: 'ગુજરાતી / ગણિત / પર્યાવરણ', stds: '૧–૫', posts: 1, eligibility: 'D.El.Ed. (PTC) + TET-1 પાસ; ગુજરાતી માધ્યમમાં અભ્યાસ ઇચ્છનીય', salary: '₹૧૮,૦૦૦ – ₹૨૨,૦૦૦ (ડેમો)', status: 'open', postedAt: addDays(T, -21), lastDate: addDays(T, 12) },
    { id: 'VAC-002', title: 'ગણિત-વિજ્ઞાન શિક્ષક (ધો. ૬–૮)', subject: 'ગણિત-વિજ્ઞાન', stds: '૬–૮', posts: 1, eligibility: 'B.Sc. + B.Ed. + TET-2 પાસ', salary: '₹૨૨,૦૦૦ – ₹૨૬,૦૦૦ (ડેમો)', status: 'open', postedAt: addDays(T, -14), lastDate: addDays(T, 16) },
    { id: 'VAC-003', title: 'સંગીત શિક્ષક (અંશકાલીન)', subject: 'સંગીત', stds: '૧–૮', posts: 1, eligibility: 'સંગીત વિશારદ અથવા સમકક્ષ', salary: '₹૮,૦૦૦ (અંશકાલીન, ડેમો)', status: 'closed', postedAt: ay + '-06-20', lastDate: ay + '-07-10' },
  ];
  const J = (no, vac, name, g, qual, tet, exp, subject, note, resume, status, ago, extra = {}) => {
    const id = 'ANV-JOB-' + pad(no, 4); const created = addDays(T, -ago) + 'T19:1' + no + ':00';
    const order = JOB_STEPS.map(x => x[0]); const hist = [{ status: 'new', at: created, by: 'visitor', note: '' }];
    for (let i = 1; i <= order.indexOf(status); i++) hist.push({ status: order[i], at: addDays(created, i * 2) + 'T12:00:00', by: i === 1 || i === 2 ? 'clerk' : i === 5 ? 'trustee' : 'principal', note: '' });
    return { id, vacancyId: vac, name, gender: g, qualification: qual, tet, exp, subject, note, resume, mobile: '90000 00' + (700 + no), status, createdAt: created, docs: extra.docs || { degree: 'pending', tet: 'pending', exp: 'pending', id: 'pending' }, slot: extra.slot || null, rubric: extra.rubric || null, salary: extra.salary || null, decisionNote: '', history: hist, staffId: null };
  };
  const allOk = { degree: 'received', tet: 'received', exp: 'received', id: 'received' };
  d.applications = [
    J(1, 'VAC-001', 'પૂજાબેન કનુભાઈ પરમાર', 'F', 'D.El.Ed., B.A.', 'TET-1 પાસ', 4, 'ગુજરાતી / ગણિત', 'ગામની પ્રાથમિક શાળામાં ૪ વર્ષ પ્રવાસી શિક્ષક તરીકે કામ કર્યું છે.', 'D.El.Ed. (૨૦૨૦), B.A. ગુજરાતી (૨૦૨૨). વાર્તાકથન અને બાળગીતોમાં રસ. (ડેમો રિઝ્યુમે)', 'trustee', 16, { docs: allOk, slot: addDays(T, -6) + 'T11:00', rubric: { subject: 4, pedagogy: 5, communication: 5, classroom: 4 }, salary: 20000 }),
    J(2, 'VAC-002', 'સાગરભાઈ ભીખાભાઈ ચૌધરી', 'M', 'B.Sc., B.Ed.', 'TET-2 પાસ', 3, 'ગણિત-વિજ્ઞાન', 'પ્રયોગ આધારિત શિક્ષણ ગમે છે.', 'B.Sc. (ભૌતિકશાસ્ત્ર), B.Ed. (૨૦૨૧). ખાનગી શાળામાં ૩ વર્ષ. (ડેમો રિઝ્યુમે)', 'interview', 10, { docs: allOk, slot: nextSchoolDay(T, 2) + 'T12:30' }),
    J(3, 'VAC-001', 'ફરીદાબેન યુસુફભાઈ મન્સૂરી', 'F', 'D.El.Ed.', 'TET-1 પાસ', 1, 'ગુજરાતી', 'નાના બાળકો સાથે ચિત્ર-વાર્તા દ્વારા ભણાવવાનો અનુભવ.', 'D.El.Ed. (૨૦૨૪). એક વર્ષ ઇન્ટર્નશિપ. (ડેમો રિઝ્યુમે)', 'shortlist', 7, { docs: allOk }),
    J(4, 'VAC-002', 'કેતનભાઈ રમણભાઈ પટેલ', 'M', 'B.Sc., B.Ed.', 'TET-2 પરિણામ બાકી', 0, 'ગણિત-વિજ્ઞાન', 'તાજેતરમાં B.Ed. પૂર્ણ કર્યું છે.', 'B.Sc. ગણિત (૨૦૨૩), B.Ed. (૨૦૨૫). (ડેમો રિઝ્યુમે)', 'new', 2),
  ];

  /* notifications, sms, log */
  d.notifications = []; d.sms = []; d.log = []; d.certificates = [];
  S = d;
  notify('teacher', 'leave', 'LV-0003', 'પ્રિયાંશી શાહ (૫-અ)ની રજા અરજી મંજૂરી માટે', '#/teacher/leaves', addDays(T, -1) + 'T21:05:00');
  notify('principal', 'admission', 'ANV-' + (ay + 1) + '-0005', '૨ પ્રવેશ અરજીઓ આપની મંજૂરી માટે', '#/principal/admissions', addDays(T, -1) + 'T12:00:00');
  notify('principal', 'concession', 'CN-0003', 'ફી રાહત (ટ્રસ્ટ સહાય) મંજૂરી માટે', '#/principal/approvals', addDays(T, -2) + 'T12:40:00');
  notify('clerk', 'enquiry', 'ANV-' + (ay + 1) + '-0012', '૩ નવી પ્રવેશ પૂછપરછ', '#/clerk', addDays(T, -1) + 'T10:00:00');
  notify('clerk', 'job', 'ANV-JOB-0004', 'નવી ભરતી અરજી: કેતનભાઈ પટેલ', '#/clerk/hiring', addDays(T, -2) + 'T19:14:00');
  notify('trustee', 'job', 'ANV-JOB-0001', 'ભરતી મંજૂરી: પૂજાબેન પરમાર (પગાર ₹૨૦,૦૦૦)', '#/trustee/hiring', addDays(T, -4) + 'T12:00:00');
  notify('parent', 'homework', 'HW-0005', 'નવું ગૃહકાર્ય: ગણિત – પાઠ ૬', '#/parent/homework', T + 'T08:00:00');
  notify('student', 'homework', 'HW-0005', 'નવું ગૃહકાર્ય: ગણિત – પાઠ ૬', '#/student/homework', T + 'T08:00:00');
  sendSms('90000 00507', 'આનંદવન શાળા: હેતવીનું ગૃહકાર્ય — અંગ્રેજી Lesson 4 અને ગણિત પાઠ ૬ આપવામાં આવ્યું છે.', 'homework', T + 'T08:00:00');
  sendSms('90000 00620', 'આનંદવન શાળા: આપની પ્રવેશ પૂછપરછ નં. ANV-' + (ay + 1) + '-0010 મળી છે. દસ્તાવેજો સાથે કચેરીમાં આવો (સોમ–શનિ ૧૧–૧).', 'enquiry', addDays(T, -3) + 'T11:20:00');
  log('seed', 'ડેમો ડેટા તૈયાર', '', 'system', addDays(T, -1) + 'T07:00:00');
  log('notice.publish', 'સૂચના પ્રકાશિત: ઉત્તરાયણ રજા', 'NT-0001', 'principal', addDays(T, -1) + 'T09:30:00');
  seedV2Extras(d);
  S = null;
  return d;
}

/* ---------- persistence ---------- */
let damagedStore = false; const DAMAGED_KEY = KEY + '.damaged';
let memOnly = false; /* storage unavailable from the start: changes live only in this tab */
function loadSession() {
  try { const r = localStorage.getItem(SKEY); if (r) { const o = JSON.parse(r); if (o && ROLES[o.role]) { const d = SES_DEFAULTS(); Object.keys(d).forEach(k => { if (o[k] !== undefined && o[k] !== null && typeof o[k] === typeof d[k]) d[k] = o[k]; else if (k === 'lastActiveAt' && o[k]) d[k] = o[k]; }); SES = d; } } } catch (e) { /* defaults */ }
}
function saveSession() { try { localStorage.setItem(SKEY, JSON.stringify(Object.assign({ v: 2 }, SES))); } catch (e) { storageOK = false; } }
/* V11-01: v:2 is used as is; a valid v:1 store is migrated (never re-seeded); anything else re-seeds v:2. */
function load() {
  let raw = null, o = null;
  try { raw = readStoreRaw(); storeRaw=raw; } catch (e) { storageOK = false; }
  if (raw) { try { o = JSON.parse(raw); } catch (e) { o = null; } }
  const valid = x => x && typeof x === 'object' && x.meta && Array.isArray(x.students) && x.students.length && x.feeLedger;
  let fresh = true;
  if (valid(o) && o.v === STORE_V) { S = o; fresh = false; try { seedV2Extras(S); } catch (e) { /* keep */ } }
  else if (valid(o) && o.v === 1) { try { S = migrate1to2(o); fresh = false; } catch (e) { fresh = true; } }
  /* Unreadable saved data: keep a copy instead of silently replacing it, and say so. */
  if (fresh && raw) { try { localStorage.setItem(DAMAGED_KEY, raw); } catch (e) { /* no room for a copy */ } damagedStore = true; }
  if (fresh) S = seed();
  migrateAttendance(S);
  memOnly = !save() && raw === null;
  simulateOthersToday();
}
function save() { try { const raw=JSON.stringify(S); localStorage.setItem(KEY, raw); storeRaw=raw; if (!storageOK) { storageOK = true; memOnly = false; if (typeof renderStorageWarn === 'function' && document.getElementById('swarn')) renderStorageWarn(); } return true; } catch (e) { if (storageOK) { storageOK = false; if (typeof renderStorageWarn === 'function' && document.getElementById('swarn')) renderStorageWarn(); } return false; } }
function resetData() { const before = S; S = seed(); simulateOthersToday(); if (!save() && !memOnly) { S = before; return false; } UI.att = null; UI.attDraftSaved=true; tourSnapDrop(); try { localStorage.removeItem(DAMAGED_KEY); } catch (e) { /* ignore */ } return true; }

/* Other sections' attendance today is simulated (two are deliberately "not yet marked"). */
function simulateOthersToday() {
  const T = today(); if (!isSchoolDay(T)) return; const R = rng(+T.replace(/-/g, ''));
  S.sections.filter(s => !s.detailed).forEach(s => { const a = S.attendanceAgg[s.id] || (S.attendanceAgg[s.id] = {}); const v = .86 + R() * .1; if (a[T] == null && !['3B', '7B'].includes(s.id)) a[T] = Math.round(v * 1000) / 1000; });
}

/* ---------- cross-role plumbing ---------- */
function nid(prefix, key, w = 4) { S.meta.counters[key] = (S.meta.counters[key] || 0) + 1; return prefix + pad(S.meta.counters[key], w); }
function notify(role, kind, ref, text, href, at, to) { S.notifications.unshift({ to, id: nid('NF-', 'notif', 5), role, kind, ref, text, href: href || '', at: at || nowISO(), read: false, batched: role === 'parent' && !['absence', 'leave', 'emergency'].includes(kind) && typeof digestMode === 'function' && digestMode(), urgent: ['absence', 'leave', 'emergency'].includes(kind) }); }
function sendSms(to, text, trigger, at) { S.sms.unshift({ id: nid('SMS-', 'sms', 5), to, text, trigger, at: at || nowISO() }); }
function log(action, text, ref, role, at) { S.log.unshift({ at: at || nowISO(), role: role || SES.role, action, text, ref: ref || '' }); if (S.log.length > 200) S.log.length = 200; }
