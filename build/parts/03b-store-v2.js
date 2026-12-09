
/* =========================================================
   STORE v:2 (V11-01): new keys, seed extras, v:1 → v:2 migration
   ========================================================= */
const CONSENT_KEYS = ['health', 'photoInternal', 'photoWebsite', 'photoMedia', 'achievementsPublic', 'vanLocation'];
const SCHOOL_SALT = 'anandvan-demo-1978';
const CHECK_ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; /* 32 symbols, no 0 O 1 I */
function fnv1a32(str) { let h = 0x811c9dc5; for (const ch of String(str)) { const c = ch.codePointAt(0); h ^= c & 0xff; h = Math.imul(h, 0x01000193) >>> 0; if (c > 0xff) { h ^= (c >>> 8) & 0xff; h = Math.imul(h, 0x01000193) >>> 0; } } return h >>> 0; }
function crockford32(n) { let s = ''; n = n >>> 0; for (let i = 0; i < 7; i++) { s += CHECK_ABC[n & 31]; n = Math.floor(n / 32); } return s; }
/* V11-10 algorithm, used now to back-fill and to stamp every new receipt */
function payCheck(p) { return crockford32(fnv1a32(p.receiptNo + '|' + Math.round((+p.amount || 0) * 100) + '|' + String(p.at || '').slice(0, 10) + '|' + SCHOOL_SALT)).slice(0, 6); }

const PRIVACY_OFFICER = { name: 'શ્રીમતી ભારતીબેન ત્રિવેદી (કાલ્પનિક)', role: 'ટ્રસ્ટી, આનંદવન કેળવણી મંડળ', phone: '90000 00199', email: 'privacy@anandvan.example', hours: 'સોમ–શુક્ર ૧૧:૦૦–૧:૦૦', visit: 'શાળા કચેરી, સ્ટેશન રોડ, વિસનગર' };

function auditId(n) { return 'AU-' + pad(n, 4); }
/* ~15 seeded audit rows over the last week (07 §3.9) */
function seedAuditRows(d) {
  const T = d.meta.seedDay || today(); const day = n => addDays(T, -n);
  const R = (n, t, role, action, entity, recordId, fields, purpose, note) => ({ at: day(n) + 'T' + t + ':00', role, userId: ME[role], action, entity, recordId, fields: fields || [], purpose: purpose || '', note: note || '', seeded: true });
  return [
    R(6, '11:04', 'clerk', 'reveal', 'student', 'S507', ['parentPhone'], 'કાઉન્ટર પર ફોન'),
    R(6, '11:20', 'clerk', 'view', 'feeLedger', 'S505', ['fees']),
    R(5, '10:42', 'teacher', 'view', 'health', 'S507', ['allergy']),
    R(5, '12:15', 'clerk', 'print', 'receipt', 'S513', [], 'ઓફિસ રેકોર્ડ'),
    R(5, '15:30', 'principal', 'view', 'rteRegister', '5A', []),
    R(4, '11:10', 'clerk', 'print', 'bonafide', 'S510', [], 'પ્રમાણપત્ર'),
    R(4, '16:02', 'principal', 'export', 'register', 'CSV', ['gr', 'name', 'class', 'gender', 'dob'], 'સરકારી રિપોર્ટ'),
    R(3, '09:55', 'teacher', 'lock', 'session', 'T05', [], '', 'ડેમો: હાથે લૉક'),
    R(3, '10:01', 'teacher', 'unlock', 'session', 'T05', []),
    R(3, '20:14', 'parent', 'consent_change', 'consent', 'S507', ['photoInternal'], '', 'મંજૂરી આપી'),
    R(2, '11:35', 'clerk', 'data_request', 'dataRequest', 'DPR-' + addDays(T, -40).slice(0, 4) + '-0001', [], '', 'submitted → completed'),
    R(2, '12:40', 'principal', 'view', 'feeLedger', 'S522', ['fees']),
    R(1, '11:12', 'clerk', 'reveal', 'enquiry', 'ANV-' + (d.meta.ay + 1) + '-0005', ['mobile'], 'પ્રવેશ માટે ફોન'),
    R(1, '19:40', 'clerk', 'export', 'udise', 'CSV', [], 'સરકારી રિપોર્ટ'),
    R(1, '12:05', 'principal', 'view', 'health', 'S507', ['allergy']),
  ];
}
function numberAudit(d, rows) {
  rows.sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
  let n = d.meta.counters.audit || 0; rows.forEach(r => { if (!r.id) r.id = auditId(++n); }); d.meta.counters.audit = n;
  return rows.reverse();
}
function blankConsent() { const items = {}; CONSENT_KEYS.forEach(k => items[k] = { granted: false, at: null, by: null, method: null }); return { noticeVersion: '1.0', items, history: [] }; }

/* Adds every v:2 key that is missing; never overwrites existing data (idempotent). */
function seedV2Extras(d) {
  const T = d.meta.seedDay || today(); const ay = d.meta.ay; const c = d.meta.counters;
  ['audit', 'dpr', 'digest'].forEach(k => { if (c[k] == null) c[k] = 0; });
  if (!d.consents) {
    const g = (n, t) => ({ granted: true, at: addDays(T, -n) + 'T' + t + ':00', by: 'P507', method: 'demo-otp' });
    const h = blankConsent(); h.items.health = g(20, '20:10'); h.items.photoInternal = g(3, '20:14');
    h.history = [{ at: h.items.photoInternal.at, key: 'photoInternal', granted: true, by: 'P507' }, { at: h.items.health.at, key: 'health', granted: true, by: 'P507' }];
    d.consents = { S507: h, S501: blankConsent(), S502: blankConsent() };
  }
  if (!d.health) d.health = { S507: { allergy: 'મગફળી', medicine: '', note: 'મગફળીવાળો નાસ્તો ન આપવો.', updatedAt: addDays(T, -20) + 'T20:12:00', by: 'P507', ackBy: 'T05', ackAt: addDays(T, -19) + 'T10:40:00' } };
  if (!Array.isArray(d.audit)) d.audit = [];
  if (!d.meta.auditSeeded) { d.audit = numberAudit(d, d.audit.concat(seedAuditRows(d))); d.meta.auditSeeded = true; }
  if (!Array.isArray(d.dataRequests)) {
    const at1 = addDays(T, -3) + 'T21:05:00', at2 = addDays(T, -40) + 'T11:00:00';
    d.dataRequests = [
      { id: 'DPR-' + at1.slice(0, 4) + '-0002', at: at1, by: 'P507', role: 'parent', forStudent: 'S507', forName: '', type: 'correction', field: 'parentPhone', newValue: '90000 00577', details: 'મારો મોબાઇલ નંબર બદલાયો છે. નવો નંબર રેકોર્ડમાં સુધારશો.', contact: 'sms', status: 'submitted', reason: '', due: addDays(at1.slice(0, 10), 90), history: [{ at: at1, status: 'submitted', by: 'parent', note: '' }] },
      { id: 'DPR-' + at2.slice(0, 4) + '-0001', at: at2, by: 'P4471', role: 'parent', forStudent: 'S4471', forName: 'પૂર્વ વિદ્યાર્થી (GR ૪૪૭૧)', type: 'erasure', field: 'health', newValue: '', details: 'બાળકે શાળા છોડી છે; આરોગ્ય માહિતી કાઢી નાખો.', contact: 'portal', status: 'completed', reason: 'આરોગ્ય માહિતી કાઢી નાખી. GR રજિસ્ટરની નોંધ કાયદાથી કાયમી રાખવી જરૂરી છે.', due: addDays(at2.slice(0, 10), 90), history: [{ at: at2, status: 'submitted', by: 'parent', note: '' }, { at: addDays(T, -38) + 'T11:30:00', status: 'in_review', by: 'clerk', note: '' }, { at: addDays(T, -2) + 'T11:35:00', status: 'completed', by: 'clerk', note: 'આરોગ્ય માહિતી કાઢી નાખી.' }] },
    ];
    c.dpr = Math.max(c.dpr || 0, 2);
  }
  if (!d.privacySettings) d.privacySettings = { lockMinutes: 5, noticeVersion: '1.0', officer: Object.assign({}, PRIVACY_OFFICER) };
  if (!d.prefs) d.prefs = { notify: { P507: { mode: 'digest', digestAt: '18:00' } } };
  if (!Array.isArray(d.digests)) d.digests = [];
  if (!d.trustBudget) {
    const me = {}; for (let i = 0; i < 12; i++) { const m = new Date(ay, 5 + i, 1); const k = m.getFullYear() + '-' + pad(m.getMonth() + 1); me[k] = [5, 10].includes(m.getMonth()) ? 310000 : 255000; }
    const rteN = sum((d.sections || []).map(s => s.strength.rte));
    d.trustBudget = { openingBalance: 640000, reserve: 300000, monthlyExpense: me, rteExpected: { amount: rteN * (d.settings ? d.settings.rteRate : 10000), month: (ay + 1) + '-03' } };
  }
  if (!d.demo) d.demo = { busyDay: null, openDay: null, tourEvents: [] };
  (d.payments || []).forEach(p => { if (!p.check) p.check = payCheck(p); });
  (d.notifications || []).forEach(n => { if (n.batched === undefined) n.batched = false; if (n.urgent === undefined) n.urgent = ['absence', 'leave', 'emergency'].includes(n.kind); });
  return d;
}

/* v:1 → v:2. Keeps every record; old audit rows map field→entity, ref→recordId and get ids. */
function migrate1to2(o) {
  o.v = 2; o.meta.migratedAt = nowISO(); o.meta.counters = o.meta.counters || {};
  const old = Array.isArray(o.audit) ? o.audit : [];
  o.audit = old.map(a => ({ at: a.at || nowISO(), role: a.role || 'system', userId: ME[a.role] || a.role || '', action: a.action || 'view', entity: a.entity || a.field || '', recordId: a.recordId || a.ref || '', fields: a.fields || (a.field ? [a.field] : []), purpose: a.purpose || '', note: a.note || '', migrated: true }));
  o.audit = numberAudit(o, o.audit);
  seedV2Extras(o);
  return o;
}
