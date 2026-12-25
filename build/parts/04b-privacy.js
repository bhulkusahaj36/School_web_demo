
/* =========================================================
   PRIVACY (07 §2): one access matrix + can()
   F full · O own · C own class · M masked · R masked+audited reveal · A aggregates · T type only · S approval items · - none
   ========================================================= */
const ACCESS = {
  name: { visitor: '-', student: 'O', parent: 'O', teacher: 'C', principal: 'F', clerk: 'F', trustee: 'A' },
  dob: { student: 'O', parent: 'O', teacher: 'C', principal: 'F', clerk: 'F' },
  gr: { student: 'O', parent: 'O', teacher: 'C', principal: 'F', clerk: 'F' },
  penApaar: { parent: 'M', principal: 'M', clerk: 'R' },
  aadhaar: { parent: 'M', principal: 'M', clerk: 'M' },
  parentNames: { student: 'O', parent: 'O', teacher: 'C', principal: 'F', clerk: 'F' },
  parentPhone: { parent: 'M', teacher: 'M', principal: 'R', clerk: 'R' },
  address: { parent: 'O', teacher: 'C', principal: 'F', clerk: 'F', trustee: 'A' },
  category: { parent: 'O', principal: 'F', clerk: 'F', trustee: 'A' },
  rte: { parent: 'O', principal: 'F', clerk: 'F', trustee: 'A' },
  fees: { parent: 'O', principal: 'F', clerk: 'F', trustee: 'A' },
  concession: { parent: 'O', principal: 'F', clerk: 'F', trustee: 'A' },
  defaulterNames: { principal: 'F', clerk: 'F', trustee: 'A' },
  attendance: { student: 'O', parent: 'O', teacher: 'C', principal: 'F', clerk: 'A', trustee: 'A' },
  leaveReason: { student: 'O', parent: 'O', teacher: 'C', principal: 'T' },
  marks: { student: 'O', parent: 'O', teacher: 'C', principal: 'F', trustee: 'A' },
  homework: { student: 'O', parent: 'O', teacher: 'C', principal: 'A' },
  noticeAcks: { student: 'O', parent: 'O', teacher: 'C', principal: 'F', trustee: 'A' },
  enquiry: { visitor: 'O', principal: 'F', clerk: 'F', trustee: 'A' },
  applicant: { visitor: 'O', principal: 'F', clerk: 'F', trustee: 'S' },
  applicantScore: { principal: 'F', trustee: 'S' },
  staffPrivate: { principal: 'F', clerk: 'F' },
  sms: { parent: 'O', principal: 'F', clerk: 'F' },
  audit: { principal: 'F' },
  van: { parent: 'O', principal: 'F', clerk: 'F' },
  studentSearch: { teacher: 'C', principal: 'F', clerk: 'F' },
};
const level = (role, field) => (ACCESS[field] && ACCESS[field][role]) || '-';
/* the class this teacher is class teacher of (attendance, leave, register); a subject teacher sees names, homework and marks only */
const MY_SECTION = { get teacher() { return S && S.sections.find(s => s.classTeacherId === ME.teacher && hasRoster(s.id))?.id; } };
const SUBJECT_FIELDS = ['name', 'marks', 'homework', 'studentSearch'];
function ownsRecord(role, rec) {
  if (!rec) return false;
  if (role === 'student' || role === 'parent') { const linked = (S.users[role] || {}).linkedStudentIds || []; return linked.includes(rec.id) || linked.includes(rec.studentId) || rec.userId === ME[role] || rec.to === (stu('S507') || {}).parentPhone; }
  if (role === 'visitor') return !!rec.__own;
  return false;
}
/* can(role, field, record): record = null asks "aggregate / screen-level" access */
function can(role, field, rec) {
  const l = level(role, field);
  if (l === '-') return false;
  if (l === 'F' || l === 'M' || l === 'R' || l === 'T') return true;
  if (l === 'A') return rec == null;
  if (l === 'S') return rec == null || (rec.status === 'trustee' || rec.status === 'offer' || rec.status === 'joined');
  if (l === 'O') return rec == null ? true : ownsRecord(role, rec);
  if (l === 'C') { const own = MY_SECTION[role], sf = SUBJECT_FIELDS.includes(field); if (rec == null) return !!own || sf; const sec = rec.sectionId || (stu(rec.studentId) || {}).sectionId; return !!sec && (sec === own || (sf && tSubs(ME.teacher, sec).length > 0)); }
  return false;
}
const canMe = (field, rec) => can(SES.role, field, rec);

/* masking (07 §3.5) */
function maskPhone(p) { const d = toAscii(p).replace(/\D/g, ''); if (!d) return ''; return '×××××-×' + gu(d.slice(-4)); }
function maskId(v, keep = 4) { const d = toAscii(v).replace(/\D/g, ''); if (!d) return '—'; return '×××× ×××× ' + gu(d.slice(-keep)); }
let revealSeq = 0;
/* phoneHtml: masked by default; principal/clerk get an audited "બતાવો" */
function phoneHtml(phone, kind, id, field = 'parentPhone') {
  const l = level(SES.role, field); if (l === '-' || !phone) return '—';
  if (l === 'F') return gu(esc(phone));
  const m = maskPhone(phone); const last = gu(toAscii(phone).replace(/\D/g, '').slice(-4));
  if (l === 'R') { const rid = 'rv' + (++revealSeq); return `<span class="row" style="gap:4px;flex-wrap:nowrap"><span id="${rid}" aria-label="છેલ્લા ચાર અંક ${last}">${m}</span><button class="linkbtn xs" data-act="reveal" data-kind="${kind}" data-id="${esc(id)}" data-field="${field}" data-target="${rid}" aria-label="${L('પૂરો નંબર બતાવો (ઓડિટ થશે)', 'Show full number (will be audited)')}">બતાવો</button></span>`; }
  return `<span aria-label="છેલ્લા ચાર અંક ${last}">${m}</span>`;
}
function phoneOf(kind, id) {
  if (kind === 'student') { const s = stu(id); return s && s.parentPhone; }
  if (kind === 'dpr') { const r = (S.dataRequests || []).find(x => x.id === id); return r && r.newValue; }
  if (kind === 'enquiry') { const e = S.enquiries.find(x => x.id === id); return e && e.mobile; }
  if (kind === 'app') { const a = S.applications.find(x => x.id === id); return a && a.mobile; }
  if (kind === 'staff') { const s = staffBy(id); return s && s.phone; }
  return '';
}
/* audit v2 (07 §3.9): append-only, cap 500 FIFO. extra = purpose string or {fields, purpose, note} */
const AUDIT_CAP = 500;
function audit(action, entity, recordId, extra) {
  const x = typeof extra === 'string' ? { purpose: extra } : (extra || {}); if (!Array.isArray(S.audit)) S.audit = [];
  S.meta.counters.audit = (S.meta.counters.audit || 0) + 1;
  S.audit.unshift({ id: auditId(S.meta.counters.audit), at: nowISO(), role: SES.role, userId: ME[SES.role] || SES.role, action, entity: entity || '', recordId: recordId || '', fields: x.fields || [], purpose: x.purpose || '', note: x.note || '' });
  if (S.audit.length > AUDIT_CAP) S.audit.length = AUDIT_CAP;
}
/* Restoring an older copy (tour snapshot, app backup) must not undo privacy decisions made since:
   the latest consent choice wins, withdrawn or erased health notes stay gone, and completed
   requests and audit rows are kept. Returns `old`, updated from the live store. */
function keepPrivacy(old, live) {
  const ids = (a, b) => [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])];
  const was = old.consents || {}, now = live.consents || {}, out = {}, health = {};
  ids(was, now).forEach(sid => {
    const a = was[sid] || blankConsent(), b = now[sid] || blankConsent(), seen = new Set(), c = Object.assign({}, a, b, { items: {}, history: [] });
    CONSENT_KEYS.forEach(k => { const x = a.items[k], y = b.items[k]; c.items[k] = ((x && x.at) || '') > ((y && y.at) || '') ? x : y || x; });
    c.history = b.history.concat(a.history).filter(h => { const k = h.at + h.key + h.granted; return !seen.has(k) && seen.add(k); }).sort((x, y) => x.at < y.at ? 1 : x.at > y.at ? -1 : 0);
    if (a.verified || b.verified) c.verified = true;
    out[sid] = c;
  });
  const doneAt = r => (r.history.filter(h => h.status === 'completed').pop() || {}).at || '';
  ids(old.health, live.health).forEach(sid => {
    const a = (old.health || {})[sid], b = (live.health || {})[sid];
    const gone = [].concat((out[sid] ? out[sid].history : []).filter(h => h.key === 'health' && !h.granted).map(h => h.at),
      (live.dataRequests || []).filter(r => r.type === 'erasure' && r.forStudent === sid && r.status === 'completed').map(doneAt)).sort().pop() || '';
    const keep = a && a.updatedAt > gone && !(b && b.updatedAt >= a.updatedAt) ? a : b; if (keep) health[sid] = keep;
  });
  const reqs = (live.dataRequests || []).slice(), aud = (live.audit || []).slice(), n = old.meta.counters, m = live.meta.counters;
  ['dpr', 'audit'].forEach(k => { n[k] = Math.max(n[k] || 0, m[k] || 0); });
  (old.dataRequests || []).forEach(r => { const x = reqs.find(q => q.id === r.id); if (!x) reqs.push(r); else if (x.at !== r.at) reqs.push(Object.assign({}, r, { id: r.id.slice(0, -4) + pad(++n.dpr, 4) })); else if (r.history.length > x.history.length) reqs[reqs.indexOf(x)] = r; });
  const rows = new Set(aud.map(r => JSON.stringify(r))), used = new Set(aud.map(r => r.id));
  (old.audit || []).forEach(r => { if (rows.has(JSON.stringify(r))) return; aud.push(used.has(r.id) ? Object.assign({}, r, { id: auditId(++n.audit) }) : r); });
  const late = (x, y) => x.at < y.at ? 1 : x.at > y.at ? -1 : 0;
  reqs.filter(r => r.status === 'completed' && r.forStudent).forEach(r => { const s = old.students.find(x => x.id === r.forStudent), v = live.students.find(x => x.id === r.forStudent); if (s && v && reqs.includes(r) && (live.dataRequests || []).includes(r)) { if (r.type === 'erasure') s.aadhaar = v.aadhaar; else if (r.field === 'parentPhone') s.parentPhone = v.parentPhone; } });
  old.consents = out; old.health = health; old.dataRequests = reqs.sort(late); old.audit = aud.sort(late).slice(0, AUDIT_CAP);
  return old;
}
ACT.reveal = el => {
  const l = level(SES.role, el.dataset.field); if (l !== 'R') return;
  const ph = phoneOf(el.dataset.kind, el.dataset.id); const t = document.getElementById(el.dataset.target); if (!t || !ph) return;
  audit('reveal', el.dataset.kind, el.dataset.id, { fields: [el.dataset.field] }); save();
  t.textContent = gu(ph); el.hidden = true; toast('પૂરો નંબર ૩૦ સેકન્ડ માટે દેખાય છે — ઓડિટ લોગમાં નોંધાયું');
  setTimeout(() => { if (t.isConnected) { t.textContent = maskPhone(ph); el.hidden = false; } }, 30000);
};

/* print / export warning (07 §3.11) · V11-07: opts {action:'print'|'export', entity, recordId, extra(html), collect()} */
let exportFn = null, exportOpts = {};
function guardedExport(what, fn, opts) {
  exportFn = fn; exportOpts = opts || {};
  openDlg(L('અંગત માહિતી — ધ્યાન રાખો', 'Personal information — be careful'), `${exportOpts.extra || ''}<p class="mb0"><b>${L('આ દસ્તાવેજમાં બાળકોની અંગત માહિતી છે.', 'This document contains children\'s personal information.')}</b></p><ul class="small"><li>${L('જરૂર હોય તેટલી જ નકલ છાપો/સાચવો', 'Print/save only as many copies as needed')}</li><li>${L('કામ પૂરું થાય પછી ફાઇલ કાઢી નાખો', 'Delete the file after the work is done')}</li><li>${L('વોટ્સએપ ગ્રુપમાં કે જાહેરમાં શેર ન કરો', 'Do not share in WhatsApp groups or publicly')}</li></ul>
    <div class="f"><label for="xpurpose">હેતુ</label><select id="xpurpose"><option>પ્રમાણપત્ર</option><option>ઓફિસ રેકોર્ડ</option><option>સરકારી રિપોર્ટ</option><option>અન્ય</option></select></div>
    <label class="check mt"><input type="checkbox" id="xok" data-chg="xok"> ${L('હું સમજું છું', 'I understand')}</label><p class="xs muted">(${esc(what)} · ઓડિટ લોગમાં નોંધાશે)</p>`,
    `<button class="btn ghost" data-act="closeDlg">રદ કરો</button><button class="btn pri" id="xgo" data-act="exportGo" disabled>${exportOpts.action === 'export' ? icon('download') + ' ડાઉનલોડ' : icon('print') + ' છાપો'}</button>`);
}
CHG.xok = el => { $('#xgo').disabled = !el.checked; };
ACT.exportGo = () => {
  if (!$('#xok') || !$('#xok').checked) return;
  const p = $('#xpurpose') ? $('#xpurpose').value : ''; const f = exportFn; const o = exportOpts; const data = o.collect ? o.collect() : undefined; exportFn = null; exportOpts = {};
  audit(o.action || 'print', o.entity || 'document', o.recordId || '', { purpose: p, fields: (data && data.fields) || [] }); save(); closeDlg(); if (f) setTimeout(() => f(data), 60);
};
/* view logging with a 60 s de-dup so re-renders don't flood the log */
const AV_SEEN = {};
function auditView(entity, id, fields) { const k = SES.role + entity + id; if (AV_SEEN[k] && Date.now() - AV_SEEN[k] < 60000) return; AV_SEEN[k] = Date.now(); audit('view', entity, id, { fields: fields || [] }); save(); }
const confFooter = () => `<p class="fine">ગોપનીય · છાપનાર: ${esc(ROLES[SES.role].gu)} (ડેમો) · તા. ${fmtDate(today())} ${fmtTime(nowISO())}</p>`;
