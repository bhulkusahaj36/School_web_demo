/* =========================================================
   Principal tools: what is waiting for a decision, the teaching diaries, and the inspection checklist
   ========================================================= */
/* every row is counted from the saved records; the linked page makes the decision */
function prTasks() {
  const T = today(), open = isSchoolDay(T), out = [], ap = apprItems();
  const add = (n, ic, g, e, s, href, late) => n && out.push({ ic, t: `${L(g, e)} · ${gu(n)}`, s, href, act: L('ખોલો', 'Open'), k: late ? 'late' : '' });
  const names = a => a.slice(0, 2).map(esc).join(', ') + (a.length > 2 ? ' +' + gu(a.length - 2) : '');
  const secs = open ? S.sections.filter(s => !hasRoster(s.id) && !sectionToday(s.id)) : [], sub = open ? subRows(T).filter(r => !r.rec) : [], lv = pendingLeaves();
  add(sub.length, 'users', 'આજે અવેજી ગોઠવવાની', 'Substitutes to arrange today', names([...new Set(sub.map(r => sName(r.absentId)))]), 'principal/leaveq', 1);
  add(secs.length, 'check', 'વર્ગની હાજરી નોંધવાની', 'Class attendance to record', secs.map(s => secLabel(s.id)).join(', '), 'principal#section-attendance', new Date().getHours() >= 11);
  add(lv.length, 'door', 'કર્મચારીની રજા અરજી', 'Staff leave requests', names(lv.map(l => sName(l.staffId))), 'principal/leaveq');
  const rv = Object.keys(S.assessments || {}).filter(id => ((asRec(id) || {}).draft || {}).phase === 'review');
  add(rv.length, 'grade', 'ગુણની સમીક્ષા', 'Marks to review', rv.map(id => `${secLabel(asSec(id))} · ${esc(asExam(id).label)}`).join(', '), 'principal/grades');
  [['adm', 'પ્રવેશ મંજૂરી', 'Admissions'], ['conc', 'ફી રાહત', 'Fee relief'], ['job', 'ભરતી', 'Recruitment'], ['priv', 'ગોપનીયતા વિનંતી', 'Privacy requests']].forEach(([k, g, e]) => {
    const a = ap.filter(x => x.k === k), late = k === 'priv' ? S.dataRequests.filter(r => DPR_OPEN.includes(r.status) && r.due < T).length : 0;
    add(a.length, APPR_IC[k], g, e, late ? `${L('મુદત વીતી', 'Overdue')}: ${gu(late)}` : a.length ? `${L('સૌથી જૂની', 'Oldest')}: ${fmtDate(a[a.length - 1].at.slice(0, 10))}` : '', 'principal/approvals?k=' + k, late);
  });
  const ins = INS.filter(([id]) => insLate(id));
  add(ins.length, 'list', 'તપાસની તૈયારી', 'Inspection readiness', L('મુદત વીતી', 'Overdue') + ': ' + ins.map(([, g, e]) => L(g, e)).join(', '), 'principal/inspection', 1);
  return out.sort((a, b) => (b.k === 'late') - (a.k === 'late'));
}
function prTodo() {
  const w = isSchoolDay(today()) ? S.sections.filter(s => hasRoster(s.id) && !sectionToday(s.id)) : [];
  return taskCard(prTasks(), w.length ? `<p class="small muted mb0">${L('વર્ગશિક્ષકની હાજરી બાકી', 'Waiting for class teachers’ attendance')}: ${w.map(s => secLabel(s.id)).join(', ')}</p>` : '');
}

/* read-only: the teachers who keep a diary in this demo */
VIEWS['principal/diary'] = {
  title: 'શિક્ષણ ડાયરી', en: 'Teaching diary',
  render(q) {
    const ids = [...new Set(teachOpts().map(o => o.t.id))], t = q.get('t');
    if (ids.includes(t)) return `<a class="btn sm" href="#/principal/diary">← ${L('બધા શિક્ષકો', 'All teachers')}</a>` + diaPage(t, true);
    return pageHead(L('આચાર્ય', 'Principal'), L('શિક્ષણ ડાયરી', 'Teaching diary'), L('આ મહિને', 'This month')) + `<section class="card" data-testid="diaries"><ul class="list tday">${ids.map(id => {
      const m = diaMonth(id), n = k => sum(m.map(o => o[k]));
      return `<li><div class="grow"><b>${esc(sName(id))}</b><div class="small">${L('ભણાવ્યું', 'Taught')}: <b>${gu(n('done'))}/${gu(n('n'))}</b> ${L('તાસ', 'periods')} · ${L('આગળ લઈ ગયા', 'Carried forward')}: <b>${gu(n('carry'))}</b></div>${bdots(n('n') ? n('done') * 100 / n('n') : 0, 'ok')}</div><a class="btn sm" href="#/principal/diary?t=${id}" aria-label="${L('ખોલો', 'Open')}: ${esc(sName(id))}">${L('ખોલો', 'Open')}</a></li>`;
    }).join('')}</ul><p class="xs muted mb0">${L('ડેમોમાં આ શિક્ષકો જ ડાયરી લખે છે. ન લખેલો તાસ એટલે ભણાવ્યું નથી એમ નહીં.', 'Only these teachers keep a diary in the demo. A period with nothing written does not mean it was not taught.')}</p></section>`;
  }
};

/* inspection checklist: S.inspect[id] = { s: todo/ok/na, by: responsible role, due, note, at }. A person's own record, not a certificate */
const INS = [['att', 'હાજરી પત્રક', 'Attendance register', 'teacher'], ['marks', 'પરીક્ષાની નોંધ', 'Exam records', 'teacher'], ['staff', 'સ્ટાફની નોંધ', 'Staff records', 'clerk'], ['room', 'શાળાની સુવિધા', 'School facilities', 'principal'], ['drill', 'સુરક્ષા કવાયત', 'Safety drill', 'principal'], ['office', 'ઓફિસનાં દફતર', 'Office records', 'clerk']];
const INS_ST = { todo: ['બાકી', 'To do', 'warn'], ok: ['તપાસ્યું', 'Checked', 'ok'], na: ['લાગુ નથી', 'Not applicable', ''] };
const insGet = id => (S.inspect || {})[id];
const insLate = id => { const r = insGet(id); return !!r && r.s === 'todo' && r.due < today(); };
const insScope = () => principalScope('principal/inspection');
VIEWS['principal/inspection'] = {
  title: 'તપાસની તૈયારી', en: 'Inspection readiness',
  render: () => pageHead(L('આચાર્ય', 'Principal'), L('તપાસની તૈયારી', 'Inspection readiness'), L('આ આપની પોતાની નોંધ છે, સરકારી પ્રમાણપત્ર નથી.', 'This is your own record, not an official certificate.')) + `<section class="card" data-testid="inspection"><div class="card-h"><h2>${L('તપાસ્યું', 'Checked')}: ${gu(INS.filter(([id]) => (insGet(id) || {}).s === 'ok').length)}/${gu(INS.filter(([id]) => (insGet(id) || {}).s !== 'na').length)}</h2></div><ul class="list tday">${INS.map(([id, g, e, by]) => {
    const r = insGet(id), st = INS_ST[(r || {}).s || 'todo'], ro = ROLES[r ? r.by : by], late = insLate(id);
    return `<li><div class="grow"><b>${L(g, e)}</b> <span class="chip ${late ? 'bad' : st[2]}">${late ? L('મુદત વીતી', 'Overdue') : L(st[0], st[1])}</span><div class="small muted">${L('જવાબદાર', 'Responsible')}: ${L(ro.gu, ro.en)}${r && r.s === 'todo' ? ` · ${L('મુદત', 'Due')} ${fmtDate(r.due)}` : ''}</div>${r && r.note ? `<div class="small">${esc(r.note)}</div>` : ''}${r ? `<div class="xs muted">${L('છેલ્લે સુધાર્યું', 'Last updated')}: ${fmtDate(r.at.slice(0, 10))}</div>` : ''}</div><button class="btn sm" data-act="insEdit" data-id="${id}" aria-label="${L('સુધારો', 'Edit')}: ${L(g, e)}">${L('સુધારો', 'Edit')}</button></li>`;
  }).join('')}</ul></section>`
};
ACT.insEdit = el => {
  const it = INS.find(x => x[0] === el.dataset.id); if (!it || !insScope()) return; const r = insGet(it[0]) || { s: 'todo', by: it[3], due: today(), note: '' }, opt = (v, on, t) => `<option value="${v}" ${v === on ? 'selected' : ''}>${t}</option>`;
  openDlg(L(it[1], it[2]), `<form data-form="ins" novalidate><input type="hidden" name="id" value="${it[0]}">
  <div class="f"><label for="in-s">${L('સ્થિતિ', 'Status')}</label><select id="in-s" name="s">${Object.keys(INS_ST).map(k => opt(k, r.s, L(INS_ST[k][0], INS_ST[k][1]))).join('')}</select></div>
  <div class="f mt"><label for="in-by">${L('જવાબદાર', 'Responsible')}</label><select id="in-by" name="by">${['principal', 'teacher', 'clerk'].map(k => opt(k, r.by, L(ROLES[k].gu, ROLES[k].en))).join('')}</select></div>
  <div class="f mt"><label for="in-due">${L('મુદત', 'Due')}</label><input id="in-due" name="due" type="date" required value="${r.due}"></div>
  <div class="f mt"><label for="in-note">${L('શું તપાસ્યું? (તપાસ્યું હોય તો જરૂરી)', 'What was checked? (needed when checked)')}</label><textarea id="in-note" name="note" maxlength="200">${esc(r.note)}</textarea></div>
  <button class="btn pri block mt" type="submit">${L('સાચવો', 'Save')}</button></form>`);
};
FORMS.ins = form => {
  const [id, s, by, due, note] = ['id', 's', 'by', 'due', 'note'].map(k => form.elements[k].value.trim()), bad = (k, m) => { fieldErr(form, k, m); form.elements[k].focus(); };
  if (!insScope() || !INS.some(x => x[0] === id) || !INS_ST[s] || !['principal', 'teacher', 'clerk'].includes(by)) return;
  clearErrs(form);
  if (!/^20\d\d-\d\d-\d\d$/.test(due) || iso(pd(due)) !== due) return bad('due', L('તારીખ પસંદ કરો.', 'Pick a date.'));
  if (s === 'ok' && !note) return bad('note', L('શું તપાસ્યું તે લખો.', 'Write what was checked.'));
  if (!principalWrite(() => { (S.inspect || (S.inspect = {}))[id] = { s, by, due, note: note.slice(0, 200), at: nowISO() }; audit('edit', 'inspection', id, { fields: ['status'] }); log('inspection.edit', 'તપાસની તૈયારી: ' + INS.find(x => x[0] === id)[1], id); })) return;
  closeDlg(); rerender(); toast(L('નોંધ સચવાઈ', 'Record saved'), 'ok'); $(`[data-act=insEdit][data-id=${id}]`)?.focus();
};
