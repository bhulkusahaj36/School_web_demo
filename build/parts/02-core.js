'use strict';
/* =========================================================
   આનંદવન પ્રાથમિક શાળા — v1 demo portal (single file)
   Everything here is fictional demo data.
   ========================================================= */

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC[c]);
const GD = '૦૧૨૩૪૫૬૭૮૯';
const gu = v => String(v == null ? '' : v).replace(/[0-9]/g, d => GD[+d]);
const toAscii = s => String(s == null ? '' : s).replace(/[૦-૯]/g, c => String(GD.indexOf(c)));
const pad = (n, w = 2) => String(n).padStart(w, '0');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum = a => a.reduce((x, y) => x + (+y || 0), 0);
function grp(n) {
  n = Math.round(+n || 0); const neg = n < 0; let s = String(Math.abs(n));
  if (s.length > 3) { const last = s.slice(-3); let rest = s.slice(0, -3); rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ','); s = rest + ',' + last; }
  return (neg ? '-' : '') + s;
}
const money = n => '₹' + gu(grp(n));
const pct = (a, b) => b ? Math.round(a * 1000 / b) / 10 : 0;
const pctS = (a, b) => gu(b ? Math.round(a * 100 / b) : 0) + '%';

/* dates (local, never UTC) */
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
const nowISO = () => { const d = new Date(); return iso(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
const today = () => iso(new Date());
const MONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'];
const MON_S = ['જાન્યુ', 'ફેબ્રુ', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગ', 'સપ્ટે', 'ઓક્ટો', 'નવે', 'ડિસે'];
const DAYS = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'];
const DAY_S = ['રવિ', 'સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ'];
const fmtDate = s => { if (!s) return '—'; const d = pd(s); return gu(pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear()); };
const fmtLong = s => { const d = pd(s); return gu(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + gu(d.getFullYear()) + ', ' + DAYS[d.getDay()]; };
const fmtDM = s => { const d = pd(s); return gu(d.getDate()) + ' ' + MON_S[d.getMonth()]; };
const fmtTime = s => { if (!s || s.length < 16) return ''; let h = +s.slice(11, 13); const m = s.slice(14, 16); return gu(h + ':' + m); };
const dayPart = h => h < 12 ? 'સવારે' : h < 16 ? 'બપોરે' : h < 20 ? 'સાંજે' : 'રાત્રે';
const hm12 = t => { const h = +t.slice(0, 2), m = t.slice(3, 5); return { p: dayPart(h), t: gu((h % 12 || 12) + ':' + m) }; };
const fmtTime12 = s => { if (!s) return ''; const t = s.length >= 16 ? s.slice(11, 16) : s; const x = hm12(t); return x.p + ' ' + x.t; };
const fmtRange12 = (a, b) => { const x = hm12(a), y = hm12(b); return x.p + ' ' + x.t + '–' + (y.p !== x.p ? y.p + ' ' : '') + y.t; };
const fmtDT = s => s ? fmtDate(s) + ' · ' + fmtTime(s) : '—';
const daysBetween = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const ayStartOf = s => { const d = pd(s); return d.getMonth() >= 5 ? d.getFullYear() : d.getFullYear() - 1; };
const ayLabel = y => y + '-' + String(y + 1).slice(2);

/* Gujarati number words (0–99 are irregular) */
const W99 = ('શૂન્ય એક બે ત્રણ ચાર પાંચ છ સાત આઠ નવ દસ અગિયાર બાર તેર ચૌદ પંદર સોળ સત્તર અઢાર ઓગણીસ ' +
  'વીસ એકવીસ બાવીસ ત્રેવીસ ચોવીસ પચ્ચીસ છવ્વીસ સત્તાવીસ અઠ્ઠાવીસ ઓગણત્રીસ ત્રીસ એકત્રીસ બત્રીસ તેત્રીસ ચોત્રીસ પાંત્રીસ છત્રીસ સાડત્રીસ આડત્રીસ ઓગણચાલીસ ' +
  'ચાલીસ એકતાલીસ બેતાલીસ તેતાલીસ ચુંમાલીસ પિસ્તાલીસ છેતાલીસ સુડતાલીસ અડતાલીસ ઓગણપચાસ પચાસ એકાવન બાવન ત્રેપન ચોપન પંચાવન છપ્પન સત્તાવન અઠ્ઠાવન ઓગણસાઠ ' +
  'સાઠ એકસઠ બાસઠ ત્રેસઠ ચોસઠ પાંસઠ છાસઠ સડસઠ અડસઠ ઓગણસિત્તેર સિત્તેર એકોતેર બોતેર તોતેર ચુમોતેર પંચોતેર છોતેર સિત્યોતેર ઇઠ્યોતેર ઓગણએંસી ' +
  'એંસી એક્યાસી બ્યાસી ત્યાસી ચોર્યાસી પંચાસી છ્યાસી સિત્યાસી અઠ્યાસી નેવ્યાસી નેવું એકાણું બાણું ત્રાણું ચોરાણું પંચાણું છન્નું સત્તાણું અઠ્ઠાણું નવ્વાણું').split(' ');
function numToGujaratiWords(n) {
  n = Math.floor(Math.abs(+n || 0)); if (n < 100) return W99[n];
  const parts = [];
  const cr = Math.floor(n / 1e7); n %= 1e7; if (cr) parts.push(numToGujaratiWords(cr) + ' કરોડ');
  const lk = Math.floor(n / 1e5); n %= 1e5; if (lk) parts.push(W99[lk] + ' લાખ');
  const th = Math.floor(n / 1000); n %= 1000; if (th) parts.push(W99[th] + ' હજાર');
  const hu = Math.floor(n / 100); n %= 100; if (hu) parts.push(hu === 2 ? 'બસો' : W99[hu] + 'સો');
  if (n) parts.push(W99[n]);
  return parts.join(' ');
}
const rupeeWords = n => numToGujaratiWords(n) + (Math.floor(n) === 1 ? ' રૂપિયો પૂરો' : ' રૂપિયા પૂરા');
const dateWords = s => { const d = pd(s); return numToGujaratiWords(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + numToGujaratiWords(d.getFullYear()); };

/* seeded RNG (mulberry32) */
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* age rule: Std N needs (5+N) completed years on 1 June of the admission year. No Balvatika. */
function ageOn(dob, onIso) { const b = pd(dob), o = pd(onIso); let a = o.getFullYear() - b.getFullYear(); if (o.getMonth() < b.getMonth() || (o.getMonth() === b.getMonth() && o.getDate() < b.getDate())) a--; return a; }
function stdForDob(dob, year) { const a = ageOn(dob, year + '-06-01'); const s = a - 5; if (s < 1) return { std: 0, age: a, msg: 'young' }; if (s > 8) return { std: 9, age: a, msg: 'old' }; return { std: s, age: a, msg: 'ok' }; }

/* language (interface labels only) */
/* session v:2 (V11-01): per-viewer presentation state; never shared data */
const SES_DEFAULTS = () => ({ role: 'visitor', textScale: 'm', lang: 'gu', present: false, dataSaver: 'auto', tour: { active: false, step: 0, startedAt: null }, forecastWhatIf: { tuitionPct: 0, enrolPct: 0, rteDelay: 0, latePct: 20 }, lastActiveAt: null, locked: false, kpiPrev: {}, consentPrompted: {}, bytesSavedEst: 0 });
let SES = SES_DEFAULTS();
const L = (g, e) => (SES.lang === 'en' && e) ? e : g;

/* ---------- icons ---------- */
const IC = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 8h.01M11 12h1v5h1',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  form: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-4-4',
  phone: 'M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7',
  chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z',
  check: 'M5 12l4 4 10-10',
  door: 'M5 21V4h10v17M12 12h.01M3 21h18M15 5l4 1v15',
  rupee: 'M7 4h11M7 8h11M7 4c6 0 7 8 0 8h-1l8 8',
  bus: 'M5 4h14v12H5zM5 11h14M7 19v-3M17 19v-3M8 14h.01M16 14h.01',
  pen: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
  users: 'M9 11a4 4 0 1 0 0-8a4 4 0 1 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 3a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5',
  gear: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
  msg: 'M4 5h16v11H9l-5 4z',
  file: 'M6 3h9l4 4v14H6zM14 3v5h5',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  building: 'M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6',
  grade: 'M4 4h16v16H4zM8 15l2-6 2 6M8.7 13h2.6M15 9v6M13 12h4',
  card: 'M3 6h18v12H3zM7 10h4M7 14h6M15 10h3v4h-3z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  leaf: 'M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8',
  slate: 'M4 5h16v13H4zM7 8h10M7 11h7M8 21h8',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  chalk: 'M3 6h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H3zM21 6h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z',
  ledger: 'M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2zM9 7h6M9 11h6M5 17h14',
  gate: 'M3 21V8M21 21V8M3 8c4-4 14-4 18 0M7 21v-9M11 21v-9M13 21v-9M17 21v-9',
  x: 'M6 6l12 12M18 6L6 18',
  print: 'M7 8V3h10v5M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  send: 'M4 12l16-8-6 16-3-7z',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  download: 'M12 4v11M7 10l5 5 5-5M4 20h16',
  plus: 'M12 5v14M5 12h14',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  brief: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
  game: 'M6 9h12a3 3 0 0 1 3 3v2a3 3 0 0 1-5 2l-1-1H9l-1 1a3 3 0 0 1-5-2v-2a3 3 0 0 1 3-3zM8 11v3M6.5 12.5h3M16 12h.01M18 13.5h.01',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  sms: 'M4 4h16v12H8l-4 4zM8 9h8M8 12h5',
  /* v1.1 (V11-02) */
  pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v8',
  wave: 'M7 12V6a1.5 1.5 0 0 1 3 0v5M10 11V4.5a1.5 1.5 0 0 1 3 0V11M13 11V5.5a1.5 1.5 0 0 1 3 0V12M16 12V8.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.6L7 14',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3 2',
  alert: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',
  eyeOff: 'M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.6 6.6C4.1 8.2 3 12 3 12s4 6 9 6a9 9 0 0 0 4.4-1.2M9.9 10a3 3 0 0 0 4.2 4.2',
  seal: 'M12 2.5l2.1 2.6 3.3-.4.4 3.3 2.6 2.1-2.6 2.1-.4 3.3-3.3-.4-2.1 2.6-2.1-2.6-3.3.4-.4-3.3-2.6-2.1 2.6-2.1.4-3.3 3.3.4zM9 10.5l2 2 4-4',
  play: 'M7 4l13 8-13 8z',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  verify: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13zM20 20l-4.5-4.5M7.5 10.5l2 2 3.5-3.5',
  wifiOff: 'M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 4-2.4M19 12.5a10 10 0 0 0-3-2M2 8.8a15 15 0 0 1 5-2.9M22 8.8A15 15 0 0 0 11 4.3M12 20h.01',
};
const icon = (k, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k] || IC.info}"/></svg>`;
const demo = (t = 'ડેમો') => `<span class="demo-chip">${esc(t)}</span>`;

/* ---------- roles ---------- */
const ROLES = {
  visitor: { gu: 'મુલાકાતી', en: 'Visitor', who: 'રમેશભાઈ ચૌધરી', ic: 'gate', home: '' },
  student: { gu: 'વિદ્યાર્થી', en: 'Student', who: 'હેતવી પટેલ · ધો. ૫-અ', ic: 'slate', home: 'student' },
  parent: { gu: 'વાલી', en: 'Parent', who: 'ગીતાબેન પટેલ', ic: 'heart', home: 'parent' },
  teacher: { gu: 'શિક્ષક', en: 'Teacher', who: 'નયનાબેન વ્યાસ · ૫-અ', ic: 'chalk', home: 'teacher' },
  principal: { gu: 'આચાર્ય', en: 'Principal', who: 'હસમુખભાઈ દેસાઈ', ic: 'bell', home: 'principal' },
  trustee: { gu: 'ટ્રસ્ટી', en: 'Trustee', who: 'કાંતિલાલ શાહ · મંત્રી', ic: 'leaf', home: 'trustee' },
  clerk: { gu: 'કારકુન', en: 'Clerk', who: 'મહેશભાઈ પંચાલ', ic: 'ledger', home: 'clerk' },
};
const ME = { student: 'S507', parent: 'P507', teacher: 'T05', principal: 'T00', clerk: 'C01', trustee: 'TR1', visitor: 'V1' };

/* ---------- static school facts ---------- */
const SUBJ5 = ['ગુજરાતી', 'ગણિત', 'પર્યાવરણ', 'અંગ્રેજી', 'હિન્દી'];
const DOCS = [
  ['birth', 'જન્મનો દાખલો', 'ન હોય તો પ્રવેશ અટકતો નથી (RTE કલમ ૧૪)'],
  ['address', 'રહેઠાણનો પુરાવો (લાઇટ બિલ / ભાડા કરાર)', ''],
  ['photo', 'બાળકના ૨ ફોટા', ''],
  ['aadhaar', 'આધાર કાર્ડ (જો હોય તો)', 'ફરજિયાત નથી'],
  ['prevLC', 'અગાઉની શાળાનું LC (ધો. ૨ થી)', ''],
  ['caste', 'જાતિનો દાખલો (લાગુ પડે તો)', ''],
];
const ENQ_STEPS = [['submitted', 'અરજી મળી'], ['doc_check', 'દસ્તાવેજ ચકાસણી'], ['principal_review', 'આચાર્ય મંજૂરી'], ['final', 'પ્રવેશ નિશ્ચિત']];
const ENQ_LABEL = { submitted: 'નવી', doc_check: 'દસ્તાવેજ ચકાસણી', principal_review: 'આચાર્ય પાસે', approved: 'મંજૂર', waitlisted: 'પ્રતીક્ષા યાદી', rejected: 'નામંજૂર', admitted: 'પ્રવેશ નિશ્ચિત' };
const ENQ_CHIP = { submitted: 'info', doc_check: 'warn', principal_review: 'acc', approved: 'ok', waitlisted: 'warn', rejected: 'bad', admitted: 'ok' };
const JOB_STEPS = [['new', 'નવી અરજી'], ['verify', 'ચકાસણી'], ['shortlist', 'પસંદગી યાદી'], ['interview', 'ડેમો લેસન / ઇન્ટરવ્યૂ'], ['trustee', 'ટ્રસ્ટી મંજૂરી'], ['offer', 'નિમણૂક પત્ર'], ['joined', 'જોડાયા']];
const JOB_LABEL = Object.fromEntries(JOB_STEPS.concat([['rejected', 'નામંજૂર']]));
const RUBRIC = [['subject', 'વિષય જ્ઞાન'], ['pedagogy', 'શીખવવાની રીત'], ['communication', 'ગુજરાતીમાં સંવાદ'], ['classroom', 'વર્ગ સંચાલન']];
const CATS = ['GEN', 'EWS', 'SEBC', 'SC', 'ST'];
const CAT_GU = { GEN: 'સામાન્ય', EWS: 'EWS', SEBC: 'SEBC', SC: 'અ.જા.', ST: 'અ.જ.જા.' };
const LEAVE_TYPES = ['બીમારી', 'પ્રસંગ', 'બહારગામ', 'અન્ય'];
const DEFAULT_BANDS = [['A1', 91, 100], ['A2', 81, 90], ['B1', 71, 80], ['B2', 61, 70], ['C1', 51, 60], ['C2', 41, 50], ['D', 33, 40], ['E', 0, 32]].map(([grade, min, max]) => ({ grade, min, max }));
const GRADE_MEAN = { A1: 'ઉત્કૃષ્ટ', A2: 'ખૂબ સારું', B1: 'સારું', B2: 'સંતોષકારક', C1: 'મધ્યમ', C2: 'વધુ મહેનત જરૂરી', D: 'પ્રયત્ન જરૂરી', E: 'વિશેષ મદદ જરૂરી' };
const NOTICE_CAT = { holiday: 'રજા', exam: 'પરીક્ષા', admission: 'પ્રવેશ', event: 'કાર્યક્રમ', general: 'સામાન્ય', fee: 'ફી' };
const AUD = { public: 'જાહેર', parent: 'વાલીઓ', student: 'વિદ્યાર્થીઓ', teacher: 'શિક્ષકો', clerk: 'કારકુન', trustee: 'ટ્રસ્ટીઓ' };
const MODE_GU = { cash: 'રોકડ', upi: 'UPI', cheque: 'ચેક' };
const HEAD_GU = { tuition: 'શિક્ષણ ફી', activity: 'પ્રવૃત્તિ ફી', exam: 'પરીક્ષા ફી', van: 'વાન ફી', admission: 'પ્રવેશ ફી', concession: 'ફી રાહત' };
const FRC_NOTE = 'ફી નિયમન સમિતિ (FRC), ગુજરાત દ્વારા મંજૂર ફી માળખું – ડેમો નોંધ';
const RTE_NOTE = 'RTE ૨૫% હેઠળ ધોરણ ૧ પ્રવેશ માત્ર રાજ્ય સરકારની ઓનલાઈન પ્રક્રિયાથી થાય છે.';
const HIRE_NOTE = 'ખાનગી શાળામાં વાસ્તવિક ભરતી ટ્રસ્ટ અને રાજ્ય સરકારના નિયમો મુજબ થાય છે. આ માત્ર ડેમો છે — કોઈ સાચી જગ્યા નથી.';
const feeFor = std => ({ tuition: std <= 5 ? 6600 : 7800, activity: 600, exam: std <= 5 ? 300 : 400 });
const stdName = n => 'ધોરણ ' + gu(n);
function secLabel(id) { const s = S.sections.find(x => x.id === id); if (!s) return id === 'NEW' ? 'નવો પ્રવેશ' : id; return gu(s.std) + (s.div ? '-' + s.div : ''); }

/* ---------- staff seed (fictional) ---------- */
function staffSeed() {
  const P = (id, name, g, designation, qual, tet, subjects, classes, exp, joined, langs, strengths, bio, ach, sectionId) =>
    ({ id, name, gender: g, designation, qualification: qual, tet, subjects, classes, exp, joined, languages: langs, strengths, bio, achievement: ach, sectionId: sectionId || null, role: id === 'T00' ? 'principal' : 'teacher', phone: '90000 00' + (300 + parseInt(id.slice(1), 10)) });
  return [
    P('T00', 'હસમુખભાઈ દેસાઈ', 'M', 'આચાર્ય', 'M.A., B.Ed.', 'TAT પાસ', ['ગુજરાતી'], ['૮'], 31, 1995, ['ગુજરાતી', 'હિન્દી', 'અંગ્રેજી'], 'શિસ્ત, વાચન-અભિયાન', 'અગિયાર વર્ષથી આચાર્ય. સવારની પ્રાર્થના પછી દરેક વર્ગમાં એક આંટો — એ એમનો નિયમ છે.', 'જિલ્લા કક્ષાએ "વાચન સપ્તાહ" મોડેલ રજૂ કર્યું (કાલ્પનિક)'),
    P('T01', 'દક્ષાબેન રાવલ', 'F', 'વર્ગશિક્ષક — ધો. ૧-અ', 'PTC (D.El.Ed.)', 'TET-1 પાસ', ['ગુજરાતી', 'ગણિત'], ['૧'], 18, 2008, ['ગુજરાતી', 'હિન્દી'], 'બાળગીત, રમત દ્વારા અક્ષરજ્ઞાન', 'નાના બાળકોને રમતાં-રમતાં કક્કો શીખવવામાં નિષ્ણાત. વર્ગમાં "વાર્તા ખૂણો" એમણે શરૂ કર્યો.', 'તાલુકા કક્ષાએ શૈક્ષણિક રમકડાં પ્રદર્શનમાં પ્રથમ (કાલ્પનિક)', '1A'),
    P('T02', 'મનીષાબેન ત્રિવેદી', 'F', 'વર્ગશિક્ષક — ધો. ૨-અ', 'PTC (D.El.Ed.), B.A.', 'TET-1 પાસ', ['ગુજરાતી', 'ગણિત'], ['૨'], 12, 2014, ['ગુજરાતી', 'અંગ્રેજી'], 'સુલેખન, ચિત્રવાર્તા', 'દરેક બાળકની સુલેખન-નોટ પર રોજ એક સ્ટાર — ધીરજ એમની ઓળખ છે.', 'સુલેખન સ્પર્ધામાં વર્ગના ૩ બાળકો વિજેતા (કાલ્પનિક)', '2A'),
    P('T03', 'હેતલબેન ચાવડા', 'F', 'વર્ગશિક્ષક — ધો. ૩-અ', 'D.El.Ed.', 'TET-1 પાસ', ['ગુજરાતી', 'પર્યાવરણ'], ['૩'], 7, 2019, ['ગુજરાતી', 'હિન્દી'], 'બાગકામ, પર્યાવરણ પ્રવૃત્તિ', 'શાળાના કિચન-ગાર્ડનનાં સંભાળનાર. બાળકો સાથે ઋતુ પ્રમાણે છોડ વાવે છે.', 'વૃક્ષારોપણ અભિયાનમાં ૨૦૦ રોપા (કાલ્પનિક)', '3A'),
    P('T04', 'અશ્વિનભાઈ સોલંકી', 'M', 'વર્ગશિક્ષક — ધો. ૪-અ', 'PTC (D.El.Ed.), B.Com.', 'TET-1 પાસ', ['ગણિત', 'પર્યાવરણ'], ['૪'], 15, 2011, ['ગુજરાતી', 'હિન્દી'], 'માનસિક ગણિત, કોયડા', 'ગણિતને રમત બનાવે છે — "રોજનો એક કોયડો" એમનો વર્ગ ક્યારેય ચૂકતો નથી.', 'ગણિત મેળામાં શાળાનું પ્રતિનિધિત્વ (કાલ્પનિક)', '4A'),
    P('T05', 'નયનાબેન વ્યાસ', 'F', 'વર્ગશિક્ષક — ધો. ૫-અ', 'PTC (D.El.Ed.), B.A.', 'TET-1 પાસ', ['ગુજરાતી', 'પર્યાવરણ'], ['૫'], 14, 2012, ['ગુજરાતી', 'હિન્દી', 'અંગ્રેજી'], 'વાર્તાકથન, ગૃહકાર્ય ડાયરી', 'ચૌદ વર્ષનો અનુભવ. વાલીઓ સાથે નિયમિત સંવાદ અને દરેક બાળકની નોંધ — એમની ખાસિયત.', 'જિલ્લા કક્ષાની વાર્તાકથન સ્પર્ધામાં માર્ગદર્શન (કાલ્પનિક)', '5A'),
    P('T06', 'કોકિલાબેન મોદી', 'F', 'વર્ગશિક્ષક — ધો. ૬-અ', 'B.A., B.Ed.', 'TET-2 પાસ', ['ગુજરાતી', 'સંસ્કૃત'], ['૬'], 10, 2016, ['ગુજરાતી', 'સંસ્કૃત', 'હિન્દી'], 'કાવ્યપઠન, નાટ્ય', 'વાર્ષિકોત્સવનાં નાટકોનું દિગ્દર્શન દર વર્ષે એમના હાથમાં.', 'બાળ નાટ્ય સ્પર્ધામાં દ્વિતીય (કાલ્પનિક)', '6A'),
    P('T07', 'વિનોદભાઈ ઠાકોર', 'M', 'વર્ગશિક્ષક — ધો. ૭-અ', 'B.Sc., B.Ed.', 'TET-2 પાસ', ['ગણિત', 'વિજ્ઞાન'], ['૭'], 9, 2017, ['ગુજરાતી', 'અંગ્રેજી'], 'વિજ્ઞાન પ્રયોગ, મોડેલ', 'પ્રયોગશાળામાં "જાતે કરો" અભિગમ. દરેક પ્રકરણ સાથે એક નાનો પ્રયોગ.', 'વિજ્ઞાન પ્રદર્શનમાં તાલુકા કક્ષાએ પસંદગી (કાલ્પનિક)', '7A'),
    P('T08', 'સ્મિતાબેન શાહ', 'F', 'વર્ગશિક્ષક — ધો. ૮-અ', 'M.A., B.Ed.', 'TET-2 પાસ', ['ગુજરાતી', 'સામાજિક વિજ્ઞાન'], ['૮'], 16, 2010, ['ગુજરાતી', 'હિન્દી', 'અંગ્રેજી'], 'વક્તૃત્વ, ઇતિહાસ-પ્રવાસ', 'ધો. ૮ની બોર્ડ-તૈયારી પહેલાંનો પાયો મજબૂત કરે છે; શૈક્ષણિક પ્રવાસનું આયોજન કરે છે.', 'વક્તૃત્વ સ્પર્ધામાં જિલ્લા કક્ષાએ માર્ગદર્શન (કાલ્પનિક)', '8A'),
    P('T09', 'અંકિતાબેન પંડ્યા', 'F', 'વિષય શિક્ષક — અંગ્રેજી (વર્ગશિક્ષક ૫-બ)', 'B.A. (English), B.Ed.', 'TET-2 પાસ', ['અંગ્રેજી'], ['૫', '૬', '૭', '૮'], 8, 2018, ['ગુજરાતી', 'અંગ્રેજી', 'હિન્દી'], 'Spoken English ક્લબ, ફોનિક્સ', 'રોજ "આજનો શબ્દ" — ગુજરાતી માધ્યમનાં બાળકોને અંગ્રેજી બોલતાં સંકોચ ન થાય એ માટે.', 'શાળામાં English Club શરૂ કર્યું (કાલ્પનિક)', '5B'),
    P('T10', 'પ્રવીણભાઈ ચૌધરી', 'M', 'વિષય શિક્ષક — ગણિત-વિજ્ઞાન (વર્ગશિક્ષક ૮-બ)', 'B.Sc., B.Ed.', 'TET-2 પાસ', ['ગણિત', 'વિજ્ઞાન'], ['૬', '૭', '૮'], 13, 2013, ['ગુજરાતી', 'હિન્દી'], 'વૈદિક ગણિત, ખગોળ', 'શિયાળાની રાતે "તારા દર્શન" કાર્યક્રમ — બાળકોનો મનપસંદ.', 'ખગોળ શિબિરનું આયોજન (કાલ્પનિક)', '8B'),
    P('T11', 'ફારૂકભાઈ મન્સૂરી', 'M', 'વિષય શિક્ષક — સામાજિક વિજ્ઞાન (વર્ગશિક્ષક ૭-બ)', 'M.A. (ઇતિહાસ), B.Ed.', 'TET-2 પાસ', ['સામાજિક વિજ્ઞાન'], ['૬', '૭', '૮'], 11, 2015, ['ગુજરાતી', 'હિન્દી', 'ઉર્દૂ'], 'નકશાકામ, સ્થાનિક ઇતિહાસ', 'વિસનગરના ઇતિહાસ પર બાળકો સાથે "ગામની વાત" પ્રોજેક્ટ કરાવે છે.', 'સ્થાનિક ઇતિહાસ પ્રોજેક્ટ પ્રદર્શન (કાલ્પનિક)', '7B'),
    P('T12', 'ઉમેશભાઈ જોષી', 'M', 'વિષય શિક્ષક — હિન્દી/સંસ્કૃત (વર્ગશિક્ષક ૬-બ)', 'M.A. (સંસ્કૃત), B.Ed.', 'TET-2 પાસ', ['હિન્દી', 'સંસ્કૃત'], ['૫', '૬', '૭', '૮'], 20, 2006, ['ગુજરાતી', 'હિન્દી', 'સંસ્કૃત'], 'શ્લોકપઠન, સુભાષિત', 'સુભાષિતના અર્થ રોજિંદા જીવનનાં ઉદાહરણોથી સમજાવે છે.', 'સંસ્કૃત ગાન સ્પર્ધામાં માર્ગદર્શન (કાલ્પનિક)', '6B'),
    P('T13', 'નેહાબેન મકવાણા', 'F', 'વિષય શિક્ષક — કમ્પ્યુટર', 'BCA, B.Ed.', 'TET-2 પાસ', ['કમ્પ્યુટર'], ['૩', '૪', '૫', '૬', '૭', '૮'], 5, 2021, ['ગુજરાતી', 'અંગ્રેજી'], 'Scratch કોડિંગ, ટાઇપિંગ', 'ધો. ૬ થી બાળકો Scratch વડે નાની રમતો બનાવે છે.', 'કોડિંગ સપ્તાહમાં શાળાની ભાગીદારી (કાલ્પનિક)'),
    P('T14', 'દિલીપભાઈ રબારી', 'M', 'વિષય શિક્ષક — શારીરિક શિક્ષણ/યોગ', 'B.P.Ed.', '—', ['શારીરિક શિક્ષણ', 'યોગ'], ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮'], 12, 2014, ['ગુજરાતી', 'હિન્દી'], 'ખો-ખો, કબડ્ડી, યોગ', 'સવારે યોગ અને રમતોત્સવનું સંચાલન. ખો-ખો ટીમના કોચ.', 'ખો-ખો ટીમ તાલુકા કક્ષાએ વિજેતા (કાલ્પનિક)'),
    P('T15', 'રીટાબેન દરજી', 'F', 'વિષય શિક્ષક — ચિત્ર/સંગીત', 'ATD (ચિત્રકામ), સંગીત વિશારદ', '—', ['ચિત્રકામ', 'સંગીત'], ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮'], 9, 2017, ['ગુજરાતી', 'હિન્દી'], 'રંગોળી, પ્રાર્થના ગાન', 'પ્રાર્થના સભાનું સંગીત અને દિવાલ-ચિત્રો એમની દેખરેખમાં.', 'રંગોળી સ્પર્ધામાં બાળકોને પ્રથમ ઇનામ (કાલ્પનિક)'),
    P('T16', 'જાગૃતિબેન પ્રજાપતિ', 'F', 'વર્ગશિક્ષક — ધો. ૧-બ', 'D.El.Ed.', 'TET-1 પાસ', ['ગુજરાતી', 'ગણિત'], ['૧'], 6, 2020, ['ગુજરાતી', 'હિન્દી'], 'કઠપૂતળી વાર્તા, બાળરમતો', 'કઠપૂતળીથી વાર્તા કહે છે — પહેલા ધોરણનાં બાળકો શાળાએ આવવા ઉત્સુક રહે છે.', 'બાળવાર્તા સંગ્રહનું સંકલન (કાલ્પનિક)', '1B'),
    P('T17', 'ભરતભાઈ મકવાણા', 'M', 'વર્ગશિક્ષક — ધો. ૨-બ', 'PTC (D.El.Ed.), B.A.', 'TET-1 પાસ', ['ગુજરાતી', 'ગણિત'], ['૨'], 17, 2009, ['ગુજરાતી', 'હિન્દી'], 'અબેકસ, ભજન-ગાન', 'ગણતરી માટે મણકાની માળા — એમની જૂની પણ અસરકારક રીત.', 'વર્ગ ૧૦૦% હાજરી ત્રણ મહિના (કાલ્પનિક)', '2B'),
    P('T18', 'શિલ્પાબેન દેસાઈ', 'F', 'વર્ગશિક્ષક — ધો. ૩-બ', 'D.El.Ed., B.Sc.', 'TET-1 પાસ', ['ગણિત', 'પર્યાવરણ'], ['૩'], 8, 2018, ['ગુજરાતી', 'અંગ્રેજી'], 'પ્રકૃતિ-ભ્રમણ, ચાર્ટ-કામ', 'દર મહિને બાળકો સાથે શાળાના બગીચામાં "પ્રકૃતિ નોંધપોથી" લખાવે છે.', 'પર્યાવરણ ક્લબની શરૂઆત (કાલ્પનિક)', '3B'),
    P('T19', 'ઇમરાનભાઈ સૈયદ', 'M', 'વર્ગશિક્ષક — ધો. ૪-બ', 'PTC (D.El.Ed.), B.A.', 'TET-1 પાસ', ['ગુજરાતી', 'પર્યાવરણ'], ['૪'], 10, 2016, ['ગુજરાતી', 'હિન્દી', 'ઉર્દૂ'], 'સુલેખન, ક્રિકેટ', 'સુંદર અક્ષર અને મેદાનમાં ટીમ-ભાવના — બંને પર સરખું ધ્યાન.', 'સુલેખન કાર્યશાળાનું સંચાલન (કાલ્પનિક)', '4B'),
  ];
}

/* Round 3 · R3-18: four houses named after Gujarat birds (secular, local). Group points only, no per-child ranking. */
const HOUSES = {
  surkhab: { gu: 'સુરખાબ', en: 'Flamingo', col: 'kumkum', note: 'ગુજરાતનું રાજ્ય પક્ષી', crest: 'M20 36c0-8 6-10 6-16s-4-8-8-6M18 14l-4 2M26 36h-10M22 36v6' },
  saras: { gu: 'સારસ', en: 'Sarus crane', col: 'gali', note: 'જોડીમાં રહેતું, વફાદાર પક્ષી', crest: 'M14 40l6-12M26 40l-6-12M20 28c-6 0-8-6-4-10l6-6 6 2-6 2M22 12l8-4' },
  mor: { gu: 'મોર', en: 'Peacock', col: 'neem', note: 'રંગો અને ઉત્સાહ', crest: 'M20 40V24M20 24c-6-2-8-8-6-12M20 24c6-2 8-8 6-12M14 10a2 2 0 1 0 .1 0M20 7a2 2 0 1 0 .1 0M26 10a2 2 0 1 0 .1 0' },
  chakli: { gu: 'ચકલી', en: 'House sparrow', col: 'geru', note: 'નાની પણ મહેનતુ', crest: 'M10 26c0-8 8-12 16-10l6-2-4 5c2 8-6 13-12 13s-6-2-6-6zM26 18a1.4 1.4 0 1 0 .1 0M14 36l-2 6M20 36l0 6' }
};
const HOUSE_KEYS = Object.keys(HOUSES);
function houseOf(s) { if (!s) return null; if (s.house && HOUSES[s.house]) return s.house; let h = 0; String(s.id).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return HOUSE_KEYS[h % 4]; }
function houseCrest(k, size = 40) { const H = HOUSES[k]; return `<svg width="${size}" height="${size}" viewBox="0 0 40 48" aria-hidden="true"><path d="M4 4h32v24c0 10-8 15-16 18C12 43 4 38 4 28z" fill="var(--${H.col}-wash)" stroke="var(--${H.col})" stroke-width="1.6"/><path d="${H.crest}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
