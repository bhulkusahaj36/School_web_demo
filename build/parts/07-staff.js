
/* =========================================================
   TEACHER (class from MY_SECTION, see teachOpts)
   ========================================================= */
const ATT_LBL = { get P() { return L('હા', 'P'); }, get A() { return L('ગે', 'A'); }, get L() { return L('ર', 'L'); }, get U() { return L('બાકી','U'); } };
const attLabel = c => c==='P'?L('હાજર','Present'):c==='A'?L('ગેરહાજર','Absent'):c==='L'?L('રજા','Leave'):L('બાકી','Unmarked');
function attLineup(all) { return UI.att?.day === today() && UI.att.ids?.length === all.length && all.every((s,i) => UI.att.ids[i] === s.id); }
function attRole() { return SES.role === 'teacher' && !!MY_SECTION.teacher && !LOCK.locked && !RESUME && isSchoolDay(today()); }
// Local draft state belongs to this school's existing store; no reason text is persisted.
// Each class keeps its own draft; 5-અ keeps the original key.
const attKey = () => 'attendanceDraft' + (MY_SECTION.teacher === '5A' ? '' : MY_SECTION.teacher || '');
const attHasDraft = () => S[attKey()] !== undefined;
const attAccess = () => SES.role === 'teacher' && !!MY_SECTION.teacher && !LOCK.locked && !RESUME && route().path === 'teacher';
const attRec = () => S.attendance[MY_SECTION.teacher]?.[today()];
const attBase = r => r ? JSON.stringify([r.at,r.ids,r.marks,r.sms,!!r.edited,r.corrections?.length || 0]) : '';
const attFlags = all => all.map(s => s.leftOn ? '-' : approvedLeave(s.id,today()) ? 'L' : '*').join('');
function attDraftIssue(d, all = allRoster(MY_SECTION.teacher), rec = attRec()) {
  if (d?.v===1) return L('જૂના ડ્રાફ્ટમાં હાજર આપમેળે હતું. ફરીથી હાજરી નોંધો.','Old drafts had default present marks. Discard and mark attendance again.');
  if (!d || d.v !== 2 || d.by !== ME.teacher || d.sec !== MY_SECTION.teacher || !['mark','review'].includes(d.phase) || !['initial','correction'].includes(d.mode) ||
      !Array.isArray(d.ids) || !d.ids.every(id=>typeof id==='string' && /^S[0-9]+$/.test(id)) || typeof d.updatedAt !== 'string' || typeof d.marks !== 'string' || d.ids.length !== d.marks.length || !/^[PALU-]*$/.test(d.marks) || (d.phase==='review' && d.marks.includes('U')) || new Set(d.ids).size !== d.ids.length)
    return L('ડ્રાફ્ટ માન્ય નથી.','Draft is invalid.');
  if (d.day !== today() || !isSchoolDay(today())) return L('ડ્રાફ્ટ આજના શાળા દિવસનો નથી.','Draft is not for today’s school day.');
  if (d.ids.length !== all.length || !all.every((s,i) => s.id === d.ids[i])) return L('વિદ્યાર્થી યાદી બદલાઈ છે.','The learner roster changed.');
  const flags = attFlags(all);
  if (d.flags !== flags || !all.every((s,i) => flags[i] === '*' ? ['P','A','L','U'].includes(d.marks[i]) : flags[i] === d.marks[i])) return L('રજા અથવા નોંધણી બદલાઈ છે.','Leave or enrolment changed.');
  if ((rec ? d.mode !== 'correction' || !attIds(rec) : d.mode !== 'initial') || d.base !== attBase(rec))
    return L('સબમિટ કરેલી હાજરી બદલાઈ છે.','Submitted attendance changed.');
  return '';
}
function attCurrent(fast = false) {
  if (!attRole() || (!attAccess() && !(fast && SES.tour?.active && !attHasDraft()))) return false;
  const all = allRoster(MY_SECTION.teacher), rec = attRec();
  if (attLineup(all) && UI.att.step !== 'done' && UI.att.flags === attFlags(all) &&
      (rec ? UI.att.base === rec && UI.att.before === JSON.stringify(rec) : !UI.att.base) &&
      (!attHasDraft() || (UI.att.draft === S[attKey()] && !attDraftIssue(S[attKey()],all,rec)))) return true;
  UI.att = null; rerender(); return false;
}
function attDraft() {
  const T = today(); const rs = roster(MY_SECTION.teacher); const all = allRoster(MY_SECTION.teacher); const rec = attRec();
  if (!attLineup(all)) {
    UI.att = { day:T, ids:all.map(s=>s.id), flags:attFlags(all), step:rec ? 'done' : 'mark', marks:all.map(s=>s.leftOn ? '-' : approvedLeave(s.id,T) ? 'L' : recordMark(rec,s.id)?.replace('-','U') || 'U') };
  }
  return { rs, all, rec };
}
function attDraftData() {
  return {v:2,by:ME.teacher,sec:MY_SECTION.teacher,day:today(),mode:UI.att.base?'correction':'initial',ids:[...UI.att.ids],
    marks:UI.att.marks.join(''),phase:UI.att.step,flags:UI.att.flags,base:attBase(attRec()),updatedAt:nowISO()};
}
function attStatusText() {
  return L('ડ્રાફ્ટ · હજી સબમિટ નથી','Draft · Not submitted') + (UI.attDraftSaved === false
    ? ' — '+L('ડ્રાફ્ટ સાચવી શકાયો નથી','Draft not saved')
    : attHasDraft() ? ' — '+L('આ ઉપકરણમાં સાચવ્યો','Saved on this device') : '');
}
function attDrawStatus() {
  const el = $('#att-draft-status'); if (el) el.textContent = attStatusText();
  const retry = $('#att-draft-retry'); if (retry) retry.hidden = UI.attDraftSaved !== false;
  const discard=$('#att-draft-discard'); if(discard) discard.hidden=!attHasDraft() && !UI.att?.base;
}
function attPersist(force = false) {
  const d = attDraftData(), old = S[attKey()];
  if (!force && old === UI.att.draft && old?.marks === d.marks && old.phase === d.phase) return;
  if (attDraftIssue(d)) { UI.att = null; rerender(); return; }
  S[attKey()] = d; UI.att.draft = d; UI.attDraftSaved = save(); attDrawStatus();
}
function attDraftStatus() {
  return `<div class="row mt"><p class="small muted grow" id="att-draft-status" aria-live="polite">${attStatusText()}</p><button id="att-draft-retry" class="btn sm" data-act="attRetry" ${UI.attDraftSaved===false?'':'hidden'}>${L('ફરી સાચવો','Retry saving draft')}</button><button id="att-draft-discard" class="btn sm ghost" data-act="attCancel" ${attHasDraft()||UI.att?.base?'':'hidden'}>${L('ડ્રાફ્ટ કાઢી નાખો','Discard draft')}</button></div>`;
}
function attDraftPrompt(issue) {
  const d=S[attKey()];
  return `<section class="card" data-att-draft-prompt><h2>${issue ? L('જૂનો ડ્રાફ્ટ હવે લાગુ નથી','This draft is out of date') : L('અધૂરી હાજરી મળી','Unfinished attendance found')}</h2><p>${issue || L('હજી સબમિટ નથી.','Not yet submitted.')}</p>${UI.attDraftSaved===false?`<p class="err">${L('ડ્રાફ્ટ સાચવી શકાયો નથી','Draft not saved')}</p>`:''}<div class="row">${issue?'':`<button class="btn pri" data-act="attResume">${d.phase==='review'?L('સમીક્ષા ચાલુ રાખો','Resume review'):L('ચાલુ રાખો','Resume')}</button>`}<button class="btn ghost" data-act="attCancel">${L('ડ્રાફ્ટ કાઢી નાખો','Discard draft')}</button></div></section>`;
}
ACT.attResume = () => {
  const d=S[attKey()], rec=attRec();
  if (!attAccess() || attDraftIssue(d)) return;
  UI.att = {day:d.day,ids:[...d.ids],flags:d.flags,step:d.phase,marks:[...d.marks],draft:d};
  if (rec) Object.assign(UI.att,{base:rec,before:JSON.stringify(rec),policy:attPolicy(allRoster(MY_SECTION.teacher)),reason:''});
  rerender(); $('#att-correction-reason')?.focus();
};
ACT.attRetry = () => { if (attCurrent()) attPersist(true); };
function attClear() {
  if (!attHasDraft()) { UI.att=null; UI.attDraftSaved=true; rerender(); return true; }
  const d=S[attKey()]; delete S[attKey()];
  if (!save()) { S[attKey()]=d; toast(L('ડ્રાફ્ટ કાઢી શકાયો નથી.','Draft not discarded.'),'bad'); return false; }
  UI.att=null; UI.attDraftSaved=true; rerender(); return true;
}
ACT.attCancel = () => {
  if (!attAccess()) return;
  if (!attHasDraft()) { attClear(); return; }
  const d=S[attKey()];
  confirmDlg(L('ડ્રાફ્ટ કાઢી નાખો?','Discard draft?'),L('સબમિટ ન કરેલા ફેરફારો દૂર થશે.','Unsubmitted changes will be removed.'),L('ડ્રાફ્ટ કાઢી નાખો','Discard draft'),()=>{if(attAccess() && S[attKey()]===d) attClear();},true);
};
function attHistory(rec) {
  if (!rec.corrections?.length) return '';
  const label = c => c === 'P' ? L('હાજર','Present') : c === 'A' ? L('ગેરહાજર','Absent') : c === 'L' ? L('રજા','Leave') : '—';
  return `<details class="mt" data-att-history><summary>${L('સુધારાનો ઇતિહાસ','Correction history')} (${gu(rec.corrections.length)})</summary><ul class="list">${rec.corrections.slice().reverse().map(c => `<li><div class="grow"><b>${esc(fmtDT(c.at))} · ${esc(c.by)}</b><p data-i18n="skip" style="overflow-wrap:anywhere">${esc(c.reason)}</p><div class="small">${c.changes.map(([id,a,b]) => `<div>${esc(id)}: ${label(a)} → ${label(b)}</div>`).join('')}</div></div></li>`).join('')}</ul></details>`;
}
const attPolicy = all => JSON.stringify(all.map(s => [s.id,!!s.leftOn,!!approvedLeave(s.id,today())]));
function attReasonField() {
  return `<div class="f mt"><label for="att-correction-reason">${L('સુધારાનું કારણ (જરૂરી)','Correction reason (required)')}</label><textarea id="att-correction-reason" data-inp="attReason" rows="2" maxlength="160" required aria-describedby="att-reason-hint att-reason-err">${esc(UI.att.reason || '')}</textarea><p id="att-reason-hint" class="xs muted">${L('ડેમો માટે જ; સાચી વ્યક્તિગત માહિતી ન લખો.','Demo only; do not enter real personal information.')}</p><p id="att-reason-err" class="err" role="status"></p></div>`;
}
INP.attReason = el => {
  if (!UI.att?.base) return;
  UI.att.reason = el.value;
  el.removeAttribute('aria-invalid'); const err = $('#att-reason-err'); if (err) err.textContent = '';
};
function attReasonError() {
  const msg = L('કારણ જરૂરી છે (૧ થી ૧૬૦ અક્ષર).','Enter a reason (1–160 characters).');
  const el = $('#att-correction-reason'), err = $('#att-reason-err');
  if (el) { el.setAttribute('aria-invalid','true'); el.focus(); }
  if (err) err.textContent = msg;
  toast(msg,'bad');
}
VIEWS.teacher = {
  title: 'હાજરી', en: 'Attendance',
  render() {
    if (!MY_SECTION.teacher) return noClassPage('હાજરી', 'Attendance');
    const T = today(); const k = dayKind(T);
    const head = pageHead('ધો. ' + secLabel(MY_SECTION.teacher) + ' · ' + fmtLong(T), 'હાજરી પૂરો', L('દરેક વિદ્યાર્થીની હાજરી નોંધો અથવા બાકી વિદ્યાર્થીઓને હાજર તરીકે ખાતરી કરો.','Mark every learner or confirm the remaining unmarked learners are present.'));
    if (attHasDraft()) {
      const issue = attDraftIssue(S[attKey()]);
      if (issue || UI.att?.draft !== S[attKey()]) { UI.att=null; return head + attDraftPrompt(issue); }
    }
    if (k.k === 'sun' || k.k === 'hol') return head + `<div class="card empty">${kolamEmpty()}<p><b>આજે રજા છે.</b> ${esc(k.t)}</p><button class="btn" disabled>હાજરી બંધ</button></div>`;
    const { all, rec } = attDraft(); const m = UI.att.marks;
    if (rec && !attIds(rec)) return head + '<div class="card">' + L('જૂની હાજરી સાથે વિદ્યાર્થીઓને સુરક્ષિત રીતે જોડી શકાતા નથી.', 'Legacy attendance cannot be linked safely.') + '</div>';
    const summary = `<div class="row" role="status" aria-live="polite">${attSummary()}</div>`;
    if (UI.att.step === 'done' && rec) {
      const abs = all.filter(s => recordMark(rec,s.id) === 'A');
      return head + leaveBanner() + `<section class="card"><div class="card-h"><h2 id="att-done-title" tabindex="-1">${icon('check')} આજની હાજરી પૂરી ${rec.edited ? '<span class="chip warn">સુધારેલ</span>' : ''}</h2><button class="btn sm" data-act="attEdit">${icon('pen')} સુધારો (આજે જ)</button></div>
      <p>હાજર ${gu((rec.marks.match(/P/g) || []).length)} · ગેરહાજર ${gu((rec.marks.match(/A/g) || []).length)} · રજા ${gu((rec.marks.match(/L/g) || []).length)} — ${fmtTime12(rec.submittedAt || rec.at)} વાગ્યે પૂરી.</p>
      ${abs.length ? `<p class="small"><b>ગેરહાજર:</b> ${abs.map(s => esc(shortName(s))).join(', ')}</p>` : ''}<p class="small muted mb0">ડેમો SMS: ${gu((rec.sms || []).length)} વાલીઓને (દરેક બાળક દીઠ દિવસમાં એક જ). આચાર્યની "આજની ઝલક"માં ${secLabel(MY_SECTION.teacher)} હવે દેખાય છે.</p>${attHistory(rec)}</section>`;
    }
    if (UI.att.step === 'review') {
      const abs = all.filter((s, i) => m[i] === 'A'); const sent = new Set((rec && rec.sms) || []); const toSend = abs.filter(s => !sent.has(s.id) && recordMark(rec,s.id) !== 'A');
      return head + `<section class="card"><h2>${L('સમીક્ષા — SMS જતાં પહેલાં', 'Review — before SMS goes out')}</h2>${summary}${attDraftStatus()}
      ${abs.length ? `<p class="mt">આ ${gu(abs.length)} બાળકો ગેરહાજર છે:</p><ul class="list">${abs.map(s => `<li><span class="rn" style="width:30px">${gu(s.roll)}</span><span class="grow">${esc(fullName(s))}</span><span class="chip ${toSend.includes(s) ? 'warn' : ''}">${sent.has(s.id) ? 'SMS આજે ગયો છે' : recordMark(rec,s.id) === 'A' ? L('ફેરફાર નથી — SMS નહીં જાય','Unchanged — no SMS') : 'ડેમો SMS જશે'}</span></li>`).join('')}</ul>` : '<p class="mt">' + icon('sparkle') + ` ${L('કોઈ ગેરહાજર નથી — કોઈ SMS નહીં જાય.', 'No one is absent — no SMS will be sent.')}</p>`}
      ${all.some((s, i) => m[i] === 'L') ? `<p class="small muted">રજા (મંજૂર): ${all.filter((s, i) => m[i] === 'L').map(s => esc(shortName(s))).join(', ')} — SMS નહીં જાય.</p>` : ''}
      ${rec ? attReasonField() : ''}<div class="row mt"><button class="btn ghost" data-act="attUndo">${L('← પાછા જાઓ', '← Go back')}</button><button class="btn pri" data-act="attSubmit">${icon('check')} ${rec ? L('સુધારો સાચવો','Save correction') : L('હાજરી સાચવો', 'Save attendance')}${toSend.length ? ` · ${gu(toSend.length)} SMS` : ''}</button></div></section>`;
    }
    const quick = !!UI.attQuick;
    return head + leaveBanner() + `<section class="card"><div class="card-h"><label class="check" style="min-height:44px"><input type="checkbox" data-chg="attQuick" ${quick ? 'checked' : ''}> ${L('ફક્ત ગેરહાજર પસંદ કરો', 'Select absentees only')}</label><button class="btn sm ghost" data-act="attAllP">${L('બાકી બધાને હાજર નોંધો','Mark unmarked present')}</button></div>${attDraftStatus()}
    ${quick ? `<p class="small muted">${L('બાકી રોલ પર ટૅપ કરવાથી ગેરહાજર; ફરી ટૅપ કરવાથી હાજર. બાકી હાજર માટે ખાતરી કરો.','Tap unmarked rolls to mark absent; tap again for present. Confirm remaining learners present.')}</p><div class="rollgrid" role="group" aria-label="ગેરહાજર રોલ નંબર">${all.map((s, i) => s.leftOn ? '' : `<button type="button" data-act="attQuickSet" data-i="${i}" data-status="${m[i]}" aria-pressed="${m[i] === 'A'}" ${m[i] === 'L' ? 'disabled' : ''} aria-label="${esc(shortName(s)+' · '+attLabel(m[i]))}">${gu(s.roll)}<small>${ATT_LBL[m[i]]}</small></button>`).join('')}</div>` : ''}
    <ul class="roll"${quick ? ' hidden' : ''}>${all.map((s, i) => { if (s.leftOn) return ''; const lv = approvedLeave(s.id, T); const v = m[i]; return `<li data-sid="${s.id}" data-status="${v}"><span class="rn">${gu(s.roll)}</span><span class="nm">${esc(fullName(s))}<br><span class="xs muted" data-att-status>${attLabel(v)}</span>${healthChip(s) ? '<br>' + healthChip(s) : ''}${lv ? `<br><span class="xs muted">રજા અરજી મંજૂર (${esc(lv.type)}) — લૉક</span>` : ''}</span><span class="seg" role="group" aria-label="${esc(shortName(s))} હાજરી">${['P', 'A', 'L'].map(c => `<button data-act="attSet" data-i="${i}" data-v="${c}" aria-pressed="${v === c}" ${lv ? 'disabled' : ''} title="${attLabel(c)}" aria-label="${attLabel(c)}">${ATT_LBL[c]}</button>`).join('')}</span></li>`; }).join('')}</ul>
    <div class="act-bar" data-tour="act-bar">${summary}<button class="btn pri" data-act="attReview">${L('આગળ — સમીક્ષા', 'Next — review')}</button></div></section>`;
  }
};
function attSummary() { return ['P','A','L','U'].map((c,i)=>`<span class="chip ${['ok','bad','warn',''][i]}">${attLabel(c)} ${gu(UI.att.marks.filter(x=>x===c).length)}</span>`).join(''); }
function attCounts() { const st=$('#main [role=status]'); if(st) st.innerHTML=attSummary(); }
function attReady() {
  const all=allRoster(MY_SECTION.teacher), m=UI.att?.marks;
  return Array.isArray(m) && m.length===all.length && all.every((s,i)=>UI.att.flags[i]==='*'?['P','A','L'].includes(m[i]):m[i]===UI.att.flags[i]);
}
function attIncomplete() {
  const n=UI.att.marks.filter(m=>m==='U').length;
  toast(L('હજી '+gu(n)+' વિદ્યાર્થીની હાજરી બાકી છે.','Unmarked learners: '+n+'. Complete attendance first.'),'bad');
  ($('#main .rollgrid [data-status="U"]') || $('#main .roll li[data-status="U"] button'))?.focus();
}
ACT.attSet = el => { if (!attCurrent() || UI.att.step !== 'mark') return; const i = +el.dataset.i, s = allRoster(MY_SECTION.teacher)[i]; if (!s || s.leftOn || approvedLeave(s.id,today()) || !['P','A','L'].includes(el.dataset.v) || UI.att.marks[i]===el.dataset.v) return; UI.att.marks[i] = el.dataset.v; const li = el.closest('li'); li.dataset.status = el.dataset.v; const label=li.querySelector('[data-att-status]'); if(label) label.textContent=attLabel(el.dataset.v); $$('button', li).forEach(b => b.setAttribute('aria-pressed', b === el)); attCounts(); attPersist(); };
ACT.attQuickSet = el => { if (!attCurrent() || UI.att.step !== 'mark') return; const i = +el.dataset.i; const m = UI.att.marks, s = allRoster(MY_SECTION.teacher)[i]; if (!s || s.leftOn || approvedLeave(s.id,today()) || m[i] === '-' || m[i] === 'L') return; m[i] = m[i] === 'A' ? 'P' : 'A'; el.setAttribute('aria-pressed', m[i] === 'A'); el.dataset.status = m[i]; el.setAttribute('aria-label',shortName(s)+' · '+attLabel(m[i])); const label=el.querySelector('small'); if(label) label.textContent=ATT_LBL[m[i]]; attCounts(); attPersist(); };
CHG.attQuick = el => { UI.attQuick = el.checked; rerender(); };
/* V11-03 pending-leave banner (teacher home + attendance) */
function leaveBanner() {
  const pend = S.leaves.filter(l => l.status === 'pending' && can('teacher', 'leaveReason', l)); if (!pend.length) return '';
  return `<section class="lvbanner" data-tour="leave-banner" aria-label="બાકી રજા અરજીઓ">${pend.slice(0, 3).map(l => { const s = stu(l.studentId); return `<div class="row"><span class="grow">${icon('door')} <b>${esc(s.name)}ની રજા અરજી</b> <span class="small">· ${fmtDate(l.from)}${l.to !== l.from ? '–' + fmtDate(l.to) : ''} · ${esc(l.type)}</span></span><button class="btn sm ok" data-act="leaveDecide" data-id="${l.id}" data-v="approved">${icon('check')} મંજૂર</button><a class="btn sm ghost" href="#/teacher/leaves">${icon('x')} નામંજૂર</a></div>`; }).join('')}${pend.length > 3 ? `<a class="small" href="#/teacher/leaves">બધી ${gu(pend.length)} અરજીઓ જુઓ</a>` : ''}</section>`;
}
function attFillUnmarked() { UI.att.marks=UI.att.marks.map((m,i)=>m==='U' && UI.att.flags[i]==='*'?'P':m); }
ACT.attAllP = () => {
  if (!attCurrent() || UI.att.step!=='mark') return;
  const d=UI.att, before=d.marks.join(''), n=d.marks.filter(m=>m==='U').length; if(!n) return;
  confirmDlg(L('બાકી વિદ્યાર્થીઓ હાજર છે?','Confirm remaining learners present?'),L(gu(n)+' બાકી વિદ્યાર્થીઓને હાજર નોંધો. પહેલાની નોંધ યથાવત્ રહેશે.','Mark '+n+' unmarked learners present. Existing marks stay unchanged.'),L('હાજર નોંધો','Confirm present'),()=>{
    if(attCurrent() && UI.att===d && d.step==='mark' && d.marks.join('')===before) { attFillUnmarked(); attPersist(); rerender(); }
  });
};
ACT.attReview = () => { if (!attCurrent() || UI.att.step !== 'mark') return; if(!attReady()){attIncomplete();return;} UI.att.step = 'review'; attPersist(); rerender(); $('#att-correction-reason')?.focus(); };
ACT.attUndo = () => { if (!attCurrent() || UI.att.step !== 'review') return; UI.att.step = 'mark'; attPersist(); rerender(); };
ACT.attEdit = () => {
  const rec = attRec();
  if (!attRole() || !attAccess() || attHasDraft() || !attIds(rec)) return;
  UI.att = null; attDraft();
  Object.assign(UI.att,{step:'mark',base:rec,before:JSON.stringify(rec),policy:attPolicy(allRoster(MY_SECTION.teacher)),reason:''}); rerender();
};
ACT.attSubmit = fast => {
  const T = today(); const all = allRoster(MY_SECTION.teacher); const prev = S.attendance[MY_SECTION.teacher]?.[T];
  const tourFast=fast===true && SES.tour?.active && !attHasDraft();
  if (!attCurrent(tourFast) || (prev && !attIds(prev)) || (UI.att.step !== 'review' && !tourFast)) return;
  if (prev && (route().path !== 'teacher' || UI.att.step !== 'review' || UI.att.base !== prev || UI.att.before !== JSON.stringify(prev) || UI.att.policy !== attPolicy(all))) {
    UI.att=null; rerender(); toast(L('હાજરી બદલાઈ છે. ફરી ખોલો.','Attendance changed. Reopen correction.'),'bad'); return;
  }
  attDraft();
  if (!attReady()) { attIncomplete(); return; }
  if (attHasDraft() && (S[attKey()].marks !== UI.att.marks.join('') || S[attKey()].phase !== UI.att.step)) return;
  const ids = prev ? [...prev.ids] : [], values = prev ? [...prev.marks] : [], changes = [];
  all.forEach((s,i) => {
    const j = ids.indexOf(s.id), m = UI.att.marks[i];
    if (j < 0) { if (!prev || !s.leftOn) { ids.push(s.id); values.push(m); changes.push([s.id,null,m]); } }
    else if (!s.leftOn && values[j] !== m) { changes.push([s.id,values[j],m]); values[j] = m; }
  });
  if (prev && !changes.length) { if(attClear()) toast(L('કોઈ ફેરફાર નથી.','No changes.'),'ok'); return; }
  const reason = prev ? String($('#att-correction-reason')?.value ?? UI.att.reason ?? '').trim() : '';
  if (prev && (!reason || reason.length > 160)) { attReasonError(); return; }
  const marks = values.join(''), at = nowISO();
  const write = () => {
    const sent = new Set((prev && prev.sms) || []);
    const rec = { ...prev, marks, attV: 1, ids, by: ME.teacher, at, submittedAt: prev?.submittedAt || (!prev?.edited ? prev?.at || at : undefined), edited: !!prev, sms: [...sent] };
    if (prev) {
      rec.corrections = [...(prev.corrections || []), {at, by:ME.teacher, reason, changes}];
      changes.forEach(([id,a,b]) => audit('edit','attendance',id,{fields:['marks'],note:T+' #'+rec.corrections.length+': '+(a || '—')+'→'+b}));
    }
    const absent = new Set(changes.filter(c => c[2] === 'A').map(c => c[0]));
    all.forEach(s => { if (absent.has(s.id) && !s.leftOn && !sent.has(s.id)) { sendSms(s.parentPhone, `આનંદવન શાળા: આપનું બાળક ${s.name} આજે (${fmtDate(T)}) શાળામાં ગેરહાજર છે. કારણ હોય તો વર્ગશિક્ષકને જણાવશો. – વર્ગશિક્ષક`, 'absence'); rec.sms.push(s.id); if (s.id === 'S507') notify('parent', 'absence', T, `હેતવી આજે ગેરહાજર તરીકે નોંધાઈ છે (${fmtDate(T)})`, '#/parent'); } });
    /* the parent was told the child was absent: tell them when that is corrected */
    const back = new Set(changes.filter(c => c[2] === 'P' && sent.has(c[0])).map(c => c[0]));
    all.forEach(s => { if (back.has(s.id)) { sendSms(s.parentPhone, `આનંદવન શાળા: સુધારો — આપનું બાળક ${s.name} આજે (${fmtDate(T)}) શાળામાં હાજર છે. – વર્ગશિક્ષક`, 'absence'); if (s.id === 'S507') notify('parent', 'absence', T, 'સુધારો: હેતવી આજે શાળામાં હાજર છે.', '#/parent/attendance'); } });
    rec.sms = rec.sms.filter(id => !back.has(id));
    S.attendance[MY_SECTION.teacher][T] = rec;
    notify('principal', 'attendance', MY_SECTION.teacher + '/' + T, `ધો. ${secLabel(MY_SECTION.teacher)}ની હાજરી ${prev ? 'સુધારી' : 'પૂરી'}: ${gu((marks.match(/P/g) || []).length)}/${gu((marks.match(/[PAL]/g) || []).length)}`, '#/principal');
    log(prev ? 'attendance.edit' : 'attendance.submit', `${secLabel(MY_SECTION.teacher)} હાજરી ${prev ? 'સુધારી' : 'પૂરી'}`, MY_SECTION.teacher + '/' + T);
  };
  // Draft deletion and all official effects share one storage commit, for first submit and correction.
  const backup = JSON.stringify(S);
  let saved = false;
  try { write(); delete S[attKey()]; saved = save(); } catch (e) { /* restore below */ }
  if (!saved) {
    S = JSON.parse(backup);
    if (prev) { UI.att.base=attRec(); UI.att.reason=reason; }
    if (!attHasDraft()) { S[attKey()]=attDraftData(); UI.attDraftSaved=false; }
    UI.att.draft=S[attKey()];
    rerender(); toast(L('હાજરી સાચવાઈ નથી. ફરી પ્રયાસ કરો.','Attendance not saved. Try again.'),'bad'); return;
  }
  UI.att=null; UI.attDraftSaved=true; rerender(); $('#att-done-title')?.focus();
  toast(prev ? L('સુધારો સાચવાયો.','Correction saved.') : L('ધો. ' + secLabel(MY_SECTION.teacher) + 'ની હાજરી પૂરી થઈ.','Class ' + MY_SECTION.teacher + ' attendance submitted.'),'ok');

};

VIEWS['teacher/leaves'] = {
  title: 'રજા અરજીઓ', en: 'Leave requests',
  render() {
    if (!MY_SECTION.teacher) return noClassPage('રજા અરજીઓ', 'Leave requests');
    const mine = S.leaves.filter(l => can('teacher', 'leaveReason', l)); const pend = mine.filter(l => l.status === 'pending'), done = mine.filter(l => l.status !== 'pending').sort((a, b) => (a.decidedAt || '') < (b.decidedAt || '') ? 1 : -1);
    return pageHead('ધો. ' + secLabel(MY_SECTION.teacher), 'રજા અરજીઓ', '') + `<section class="card"><h2>મંજૂરી બાકી (${gu(pend.length)})</h2>${pend.length ? `<ul class="list">${pend.map(l => { const s = stu(l.studentId); return `<li><div class="grow"><b>${esc(fullName(s))}</b> <span class="small muted">રોલ ${gu(s.roll)}</span><div class="small">${fmtDate(l.from)}${l.to !== l.from ? ' – ' + fmtDate(l.to) : ''} · ${esc(l.type)}${l.note ? ' — "' + esc(l.note) + '"' : ''}</div>
      <div class="f mt"><label for="cm-${l.id}" class="small">${L('ટિપ્પણી (નામંજૂર માટે જરૂરી)', 'Comment (needed to reject)')}</label><input id="cm-${l.id}" type="text" maxlength="120" placeholder="દા.ત. તબિયત સાચવજો"></div>
      <div class="row mt"><button class="btn sm ok" data-act="leaveDecide" data-id="${l.id}" data-v="approved">${icon('check')} મંજૂર</button><button class="btn sm danger" data-act="leaveDecide" data-id="${l.id}" data-v="rejected">${icon('x')} નામંજૂર</button></div></div></li>`; }).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>કોઈ અરજી બાકી નથી.</p></div>`}</section>
    <section class="card mt"><h2>નિર્ણય લીધેલી</h2>${done.length ? `<ul class="list">${done.map(l => `<li><div class="grow"><b>${esc(shortName(stu(l.studentId)))}</b> · ${fmtDate(l.from)}${l.to !== l.from ? '–' + fmtDate(l.to) : ''} <span class="chip ${l.status === 'approved' ? 'ok' : 'bad'}">${l.status === 'approved' ? icon('check') + ' મંજૂર' : icon('x') + ' નામંજૂર'}</span>${l.comment ? `<div class="small muted">"${esc(l.comment)}"</div>` : ''}</div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${L('હજી કોઈ નિર્ણય નથી.', 'No decisions yet.')}</p></div>`}</section>`;
  }
};
const leaveDateOK = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
ACT.leaveDecide = (el, fast) => {
  const path = route().path, id = el?.dataset?.id, v = el?.dataset?.v;
  if (SES.role !== 'teacher' || LOCK.locked || RESUME || (!['teacher','teacher/leaves'].includes(path) && !(fast===true && SES.tour?.active && !attHasDraft())) ||
      typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id) || !['approved','rejected'].includes(v)) return;
  const l = S.leaves.find(x => x.id === id), s = l && stu(l.studentId);
  if (!l || l.status !== 'pending' || !s || s.sectionId !== MY_SECTION.teacher || !can('teacher','leaveReason',l) ||
      !leaveDateOK(l.from) || !leaveDateOK(l.to) || l.from > l.to) return;
  const inp = $('#cm-' + id), c = (inp?.value || '').trim();
  if ((v === 'rejected' && !c) || c.length > 120) {
    inp?.setAttribute('aria-invalid','true'); inp?.focus();
    toast(L('ટિપ્પણી જરૂરી છે (૧ થી ૧૨૦ અક્ષર).','Enter a comment (1–120 characters).'),'bad'); return;
  }
  const d = S[attKey()], ui = UI.att, rec = attRec(), valid = !!d && !attDraftIssue(d);
  const i = valid ? d.ids.indexOf(s.id) : -1;
  const overlap = v === 'approved' && l.from <= today() && today() <= l.to;
  const backup = JSON.stringify(S);
  let next = d, saved = false;
  try {
    l.status = v; l.comment = c; l.decidedBy = ME.teacher; l.decidedAt = nowISO();
    if (v === 'approved') {
      Object.entries(S.attendance[s.sectionId] || {}).forEach(([day,r]) => {
        const j = attIds(r)?.indexOf(s.id) ?? -1;
        if (j >= 0 && day >= l.from && day <= l.to && ['P','A'].includes(r.marks[j])) {
          const was = r.marks[j]; r.corrections = [...(r.corrections || []), { at: nowISO(), by: ME.teacher, reason: 'રજા મંજૂર ' + l.id, changes: [[s.id, was, 'L']] }];
          audit('edit', 'attendance', s.id, { fields: ['marks'], note: day + ' ' + l.id + ': ' + was + '→L' });
          r.marks = r.marks.slice(0,j)+'L'+r.marks.slice(j+1); r.edited = true;
        }
      });
      if (overlap && i >= 0) {
        const flags = attFlags(allRoster(MY_SECTION.teacher)), base = attBase(attRec());
        const marks = flags[i] === 'L' ? d.marks.slice(0,i)+'L'+d.marks.slice(i+1) : d.marks;
        if (flags !== d.flags || marks !== d.marks || base !== d.base) {
          next = {...d,flags,marks,base,phase:'mark',updatedAt:nowISO()};
          if (attDraftIssue(next)) throw new Error('Invalid leave draft rebase');
          S[attKey()] = next;
        }
      }
    }
    const txt = `રજા અરજી (${fmtDate(l.from)}–${fmtDate(l.to)}) ${v === 'approved' ? 'મંજૂર' : 'નામંજૂર'}${c ? ': ' + c : ''}`;
    if (s.id === 'S507') notify('parent','leave',l.id,txt,'#/parent/leave');
    sendSms(s.parentPhone,`આનંદવન શાળા: ${s.name}ની ${txt}. – વર્ગશિક્ષક`,'leave');
    log('leave.'+(v === 'approved'?'approve':'reject'),`${shortName(s)} — ${txt}`,l.id);
    saved = save();
  } catch (e) { /* Restore all effects together below. */ }
  if (!saved) {
    S = JSON.parse(backup);
    if (ui?.draft === d && d) ui.draft = S[attKey()];
    if (ui?.base === rec && rec) ui.base = attRec();
    rerender(); const input = $('#cm-'+id); if (input) input.value = c;
    toast(L('રજાનો નિર્ણય સાચવાયો નથી. ફરી પ્રયાસ કરો.','Leave decision not saved. Try again.'),'bad'); return;
  }
  if (attHasDraft()) UI.attDraftSaved = true;
  if (next !== d && ui?.draft === d) {
    Object.assign(ui,{marks:[...next.marks],flags:next.flags,draft:next,step:'mark',reason:''});
    if (rec) Object.assign(ui,{base:attRec(),before:JSON.stringify(attRec()),policy:attPolicy(allRoster(MY_SECTION.teacher))});
  } else if (overlap && (!valid || attDraftIssue(next))) UI.att = null;
  rerender();
  toast(v === 'approved' ? L('રજા મંજૂર — વાલીને જાણ કરી','Leave approved — parent notified') : L('રજા નામંજૂર — વાલીને જાણ કરી','Leave rejected — parent notified'),'ok');
  if (next !== d) toast(L('ડ્રાફ્ટમાં રજા નોંધાઈ. ફરી સમીક્ષા કરો.','Draft updated for leave. Review again.'),'ok');
};

VIEWS['teacher/homework'] = {
  title: 'ગૃહકાર્ય', en: 'Homework',
  render(q) {
    const sec = mySec(); if (!sec) return noClassPage('ગૃહકાર્ય', 'Homework');
    const one = q && hwById(q.get('h')); if (one && one.sectionId === sec) return hwPage(one);
    const list = hwFor(sec).filter(hwMine).reverse();
    return pageHead('ધો. ' + secLabel(sec), L('ગૃહકાર્ય આપો', 'Assign homework'), '') + `<div class="g2" style="align-items:start">${hwForm()}
    <section class="card"><h2>${L('આપેલું ગૃહકાર્ય', 'Homework assigned')}</h2>${list.length ? `<ul class="list">${list.map(h => { const kids = hwKids(h), n = kids.length, c = hwCount(h), d = c.done + c.ok, sn = kids.filter(s => h.parentSeen[s.id]).length; const editable = h.due >= today(); return `<li><div class="grow"><div class="row" style="gap:6px"><span class="chip">${esc(h.subject)}</span><span class="meta">${L('જમા', 'Due')} ${fmtDate(h.due)}</span></div><div class="ttl">${esc(h.title)}</div>
      <div class="small">પૂર્ણ: <b>${gu(d)}/${gu(n)}</b> · વાલીએ જોયું: <b>${gu(sn)}/${gu(n)}</b>${c.done ? ` · ${hwLbl('done')}: <b>${gu(c.done)}</b>` : ''}</div>${bdots(d * 100 / (n || 1), 'ok')}
      <div class="row mt"><a class="btn sm" href="#/teacher/homework?h=${h.id}" aria-label="${L('વિદ્યાર્થીઓ જુઓ', 'See learners')}: ${esc(h.title)}">${icon('users')} ${L('વિદ્યાર્થીઓ જુઓ', 'See learners')}</a><button class="btn sm ghost" data-act="hwCopy" data-id="${h.id}">${icon('copy')} ${L('ફરી વાપરો', 'Use again')}</button>${editable ? `<button class="btn sm ghost" data-act="hwEdit" data-id="${h.id}">${icon('pen')} ${L('સુધારો', 'Edit')}</button><button class="btn sm danger" data-act="hwDel" data-id="${h.id}">કાઢી નાખો</button>` : ''}</div></div></li>`; }).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>હજી ગૃહકાર્ય આપ્યું નથી.</p></div>`}</section></div>`;
  }
};
/* unsent homework text survives a screen change (this tab only) */
document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('form[data-form=hw]'); if (f && !f.elements.id) UI.hwDraft = { title: f.title.value, details: f.details.value, subject: f.subject.value }; });
const hwMine = h => !!h && SES.role === 'teacher' && !LOCK.locked && !RESUME && tSubs(ME.teacher, h.sectionId).includes(h.subject);
function hwForm(h) {
  const dr = (!h && UI.hwDraft) || {};
  const T = today();
  return `<form class="card" data-form="hw" novalidate>${h ? `<input type="hidden" name="id" value="${h.id}">` : '<h2>નવું ગૃહકાર્ય</h2>'}<div class="fgrid two">
    <div class="f"><label for="hw-s">વિષય</label><select id="hw-s" name="subject">${tSubs(ME.teacher, h ? h.sectionId : mySec()).map(x => `<option value="${x}" ${(h || dr).subject === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    <div class="f"><label for="hw-c">વર્ગ</label><select id="hw-c" name="sectionId"><option value="${h ? h.sectionId : mySec()}">${secLabel(h ? h.sectionId : mySec())}</option></select></div>
    <div class="f span2"><label for="hw-t">શીર્ષક *</label><input id="hw-t" name="title" type="text" maxlength="80" required value="${esc(h ? h.title : dr.title || '')}"></div>
    <div class="f span2"><label for="hw-d">વિગત (૫૦૦ અક્ષર સુધી)</label><textarea id="hw-d" name="details" maxlength="500">${esc(h ? h.details : dr.details || '')}</textarea></div>
    <div class="f"><label for="hw-due">${L('જમા તારીખ *', 'Due date *')}</label><input id="hw-due" name="due" type="date" min="${T}" value="${h ? h.due : nextSchoolDay(T, 1)}" required></div></div>
    <button class="btn pri block mt" type="submit">${icon('send')} ${h ? 'સાચવો' : 'પ્રકાશિત કરો'}</button></form>`;
}
FORMS.hw = (form, d) => {
  const sec = d.id ? S.homework.find(x => x.id === d.id)?.sectionId : mySec();
  if (!hwMine({ sectionId: sec, subject: d.subject }) || (d.id && !hwMine(S.homework.find(x => x.id === d.id)))) return;
  clearErrs(form); if (!String(d.title || '').trim()) { fieldErr(form, 'title', 'શીર્ષક લખો.'); form.title.focus(); return; } if (!d.due || d.due < today()) { fieldErr(form, 'due', 'આજની કે પછીની તારીખ.'); return; } if (!isSchoolDay(d.due)) { fieldErr(form, 'due', L('આ દિવસે શાળા બંધ છે. શાળા ચાલુ હોય તે દિવસ લો.', 'School is closed that day. Pick a school day.')); return; }
  if (d.id) { const h = S.homework.find(x => x.id === d.id); if (h.due < today()) { closeDlg(); toast(L('મુદત વીતી ગઈ છે. ફેરફાર સચવાયો નથી.', 'The due date has passed. Change not saved.'), 'bad'); return; } if (!commit(() => { Object.assign(h, { subject: d.subject, title: d.title.trim().slice(0, 80), details: String(d.details || '').slice(0, 500), due: d.due }); log('homework.edit', `ગૃહકાર્ય સુધાર્યું: ${h.title}`, h.id); })) return; closeDlg(); toast('સુધારો સચવાયો', 'ok'); return; }
  const id = 'HW-' + pad(S.meta.counters.hw + 1, 4);
  if (!commit(() => { S.meta.counters.hw++; const h = { id, sectionId: sec, subject: d.subject, title: d.title.trim().slice(0, 80), details: String(d.details || '').slice(0, 500), assignedOn: today(), due: d.due, by: ME.teacher, ids: roster(sec).map(s => s.id), done: {}, parentSeen: {} }; S.homework.push(h); if (sec === '5A') { notify('student', 'homework', id, `નવું ગૃહકાર્ય: ${h.subject} — ${h.title}`, '#/student/homework'); notify('parent', 'homework', id, `નવું ગૃહકાર્ય: ${h.subject} — ${h.title}`, '#/parent/homework'); } log('homework.post', `ગૃહકાર્ય આપ્યું: ${h.title}`, id); })) return;
  UI.hwDraft = null; rerender();
  toast('ગૃહકાર્ય ' + secLabel(sec) + 'ના વિદ્યાર્થીઓ અને વાલીઓને પહોંચ્યું', 'ok');
};
ACT.hwEdit = el => { const h = hwById(el.dataset.id); if (!h || h.due < today()) return; openDlg('ગૃહકાર્ય સુધારો', hwForm(h).replace('class="card"', 'class=""')); };
ACT.hwDel = el => hwById(el.dataset.id)?.due >= today() && confirmDlg(L('ગૃહકાર્ય કાઢી નાખવું?', 'Delete homework?'), L('વિદ્યાર્થીઓ અને વાલીઓની યાદીમાંથી પણ નીકળી જશે.', 'Will also be removed from the students\' and parents\' lists.'), 'કાઢી નાખો', () => hwById(el.dataset.id) && commit(() => { S.homework = S.homework.filter(h => h.id !== el.dataset.id); log('homework.delete', 'ગૃહકાર્ય કાઢ્યું', el.dataset.id); }), true);

VIEWS['teacher/register'] = {
  title: 'વર્ગ રજિસ્ટર', en: 'Class register',
  render() {
    const sec = MY_SECTION.teacher; if (!sec) return noClassPage('વર્ગ રજિસ્ટર', 'Class register');
    const [a] = monthRange(0); const rs = roster(sec);
    return pageHead('ધો. ' + secLabel(sec), 'વર્ગ રજિસ્ટર', '૭૫%થી ઓછી હાજરી લાલ પટ્ટીમાં. મોબાઇલ નંબર ઢાંકેલા છે.', `<button class="btn" data-act="printRegister">${icon('print')} છાપો</button>`) + `<div class="tw"><table class="reg"><thead><tr><th>રોલ · નામ</th><th>GR</th><th>જન્મ તારીખ</th><th>વાલી</th><th>મોબાઇલ</th><th>ગામ</th><th>આરોગ્ય</th><th class="num">આ મહિને</th></tr></thead><tbody>${rs.filter(s => can(SES.role, 'name', s)).map(s => { const st = attStats(s.id, a); return `<tr class="${st.pct < 75 ? 'hl' : ''}"><td>${gu(s.roll)} · ${esc(fullName(s))}</td><td>${gu(s.gr)}</td><td>${fmtDate(s.dob)}</td><td>${esc(s.motherName)} / ${esc(s.fatherName)}</td><td>${phoneHtml(s.parentPhone, 'student', s.id)}</td><td>${esc(s.area)}</td><td>${healthChip(s, true)}</td><td class="num">${gu(st.pct)}%${st.pct < 75 ? ' !' : ''}</td></tr>`; }).join('')}</tbody></table></div>`;
  }
};
ACT.printRegister = () => { const sec = MY_SECTION.teacher; if (!sec || SES.role !== 'teacher') return; guardedExport('વર્ગ રજિસ્ટર ' + secLabel(sec), () => { const [a] = monthRange(0); printDoc(`<div class="doc">${wm()}<div class="dh"><b>${esc(brandName())}</b><h3>વર્ગ રજિસ્ટર — ધો. ${secLabel(sec)}</h3></div><table><thead><tr><th>રોલ</th><th>નામ</th><th>GR</th><th>જન્મ તારીખ</th><th>મોબાઇલ</th><th class="num">હાજરી</th></tr></thead><tbody>${roster(sec).map(s => `<tr><td>${gu(s.roll)}</td><td>${esc(fullName(s))}</td><td>${gu(s.gr)}</td><td>${fmtDate(s.dob)}</td><td>${maskPhone(s.parentPhone)}</td><td class="num">${gu(attStats(s.id, a).pct)}%</td></tr>`).join('')}</tbody></table>${confFooter()}</div>`); }, { action: 'print', entity: 'classRegister', recordId: sec }); };
VIEWS['teacher/notices'] = { title: 'સૂચનાઓ', en: 'Notices', render() { return pageHead('શિક્ષક', L('મારા માટે સૂચનાઓ', 'Notices for me'), '') + noticesView('teacher'); } };

/* =========================================================
   PRINCIPAL
   ========================================================= */
function lastAckNotice() { return sortNotices(S.notices.filter(n => n.ackRequired)).sort((a, b) => a.publishedAt < b.publishedAt ? 1 : -1)[0]; }
// Principal enters section totals only; no fabricated learner records.
const aggregateSec=id=>S.sections.find(s=>s.id===id&&!s.detailed&&!hasRoster(id));
ACT.sectionEntry = el=>{
  if(!principalScope('principal') || !isSchoolDay(today())) return;
  const sec=aggregateSec(el?.dataset?.id); if(!sec) return;
  const rec=sectionToday(sec.id), n=secCount(sec), old=aggregateToday(sec.id);
  aggregateReview={store:S,id:sec.id,day:today(),n,base:JSON.stringify(old)};
  openDlg(L('વર્ગની હાજરી','Section attendance'),`<p>${secLabel(sec.id)} · ${fmtDate(today())} · ${L('નોંધાયેલા વિદ્યાર્થીઓ','Enrolment')}: ${gu(n)}</p><p class="small muted">${L('ફક્ત વર્ગની કુલ સંખ્યા. વ્યક્તિગત હાજરી નહીં.','Section totals only, not individual attendance.')}</p>
    ${['P','A','L'].map((c,i)=>`<div class="f"><label for="agg-${c}">${attLabel(c)}</label><input id="agg-${c}" inputmode="numeric" value="${rec?gu(rec[c]):''}" required></div>`).join('')}
    ${old?`<div class="f"><label for="agg-why">${L('સુધારાનું કારણ (જરૂરી)','Correction reason (required)')}</label><input id="agg-why" maxlength="160" required></div>`:''}<p id="agg-err" role="alert" class="err"></p>`,`<button class="btn ghost" data-act="closeDlg">${L('રદ','Cancel')}</button><button class="btn pri" data-act="sectionSave">${L('સાચવો','Save')}</button>`,{onClose:()=>{aggregateReview=null;}});
};
ACT.sectionSave = ()=>{
  const q=aggregateReview, sec=q&&aggregateSec(q.id), old=q&&aggregateToday(q.id);
  if(!q || !sec || q.store!==S || !principalScope('principal') || !$('#dlg').open || today()!==q.day || !isSchoolDay(q.day) || secCount(sec)!==q.n || JSON.stringify(old)!==q.base)
    return toast(L('વર્ગની માહિતી બદલાઈ છે. ફરી ખોલો.','Section changed. Reopen attendance.'),'bad');
  const vals=['P','A','L'].map(c=>toAscii($('#agg-'+c)?.value||'').trim()), [P,A,Lv]=vals.map(Number), reason=($('#agg-why')?.value||'').trim();
  if(vals.some(x=>!/^\d+$/.test(x)) || ![P,A,Lv].every(Number.isSafeInteger) || P+A+Lv!==q.n || (old&&(!reason||reason.length>160))) {
    $('#agg-err').textContent=L('કુલ સંખ્યા મળવી જોઈએ અને સુધારાનું કારણ જરૂરી છે.','Counts must match enrolment; corrections require a reason.'); return;
  }
  if(old&&old.P===P&&old.A===A&&old.L===Lv&&old.n===q.n){closeDlg();return;}
  if(!principalWrite(()=>{
    S.attendanceEntered = S.attendanceEntered || {}; S.attendanceEntered[q.id] = S.attendanceEntered[q.id] || {};
    S.attendanceEntered[q.id][q.day]={v:1,sec:q.id,day:q.day,by:'T00',at:nowISO(),P,A,L:Lv,n:q.n,...(old?{corrections:[...(old.corrections||[]),{at:nowISO(),by:'T00',reason,before:[old.P,old.A,old.L,old.n]}]}:{})};
    audit('edit','sectionAttendance',q.id,{fields:['counts'],note:q.day}); log('attendance.aggregate',q.id+' · '+q.day,q.id);
  })){q.store=S;return;}
  aggregateReview=null;closeDlg();rerender();toast(L('વર્ગની હાજરી સાચવી','Section attendance saved'),'ok');
};
function principalSectionRow(s,late,open) {
  const t=sectionToday(s.id), illustration=typeof S.attendanceAgg[s.id]?.[today()]==='number';
  const state=!open?L('આજે રજા','Closed'):t?(t.n?gu(Math.round(t.pct*100))+'% · '+gu(t.P)+'/'+gu(t.n):L('ખાલી વર્ગ','Empty class')):illustration?L('માત્ર ડેમો · નોંધ બાકી','Illustrative · not recorded'):L('નોંધ બાકી','Not recorded');
  return `<div class="row mt"><div class="grow"><b>${secLabel(s.id)}</b><div class="small ${t&&t.n&&t.pct<.88?'err':'muted'}" ${s.id==='5A'?'data-track="pr.att.5A" data-tour="att-5a"':''}>${state}</div>${t&&t.n!==secCount(s)?`<div class="xs muted">${L('જૂની નોંધની વિદ્યાર્થી સંખ્યા','Recorded enrolment')}: ${gu(t.n)}</div>`:''}</div>${!s.detailed&&!hasRoster(s.id)&&open?`<button class="btn" data-act="sectionEntry" data-id="${esc(s.id)}">${t?L('સુધારો','Correct'):L('હાજરી નોંધો','Record')}</button>`:''}</div>`;
}
VIEWS.principal = {
  title: 'આજની ઝલક', en: 'Today at a glance',
  render() {
    const T = today(); const sc = schoolToday(); const notMarked = S.sections.filter(s => !sectionToday(s.id)); const open = isSchoolDay(T);
    const late = new Date().getHours() >= 11;
    const pendAdm = S.enquiries.filter(e => e.status === 'principal_review'); const pendLv = S.leaves.filter(l => l.status === 'pending');
    const feesToday = S.payments.filter(p => p.at.slice(0, 10) === T && !p.cancelled); const ft = sum(feesToday.map(p => p.amount));
    const ln = lastAckNotice(); const ak = ln ? ackStats(ln) : null; const akR = ak ? sum(Object.values(ak).map(x => x.read)) : 0, akT = ak ? sum(Object.values(ak).map(x => x.total)) : 0;
    const smsToday = S.sms.filter(m => m.at.slice(0, 10) === T).length;
    const [a] = monthRange(0); const lowKids = Object.keys(S.attendance).flatMap(roster).map(s => ({ s, st: attStats(s.id, a) })).filter(x => x.st.n && x.st.pct < 75);
    const lowSecs = S.sections.map(s => ({ s, t: sectionToday(s.id) })).filter(x => x.t && x.t.n>0 && x.t.pct < .88);
    const concP = S.concessions.filter(c => c.status === 'pending'); const jobsP = S.applications.filter(x => ['shortlist', 'interview', 'offer'].includes(x.status));
    return pageHead(fmtLong(T), 'આજની ઝલક', L('શાળા એક નજરે — દરેક ટાઇલ પર ટૅપ કરી વિગત જુઓ.', 'School at a glance — tap each tile to see details.'), `<button class="btn ghost" data-act="regCsv">${icon('download')} રજિસ્ટર CSV</button>`) + `
    <div class="kpis">
      <a class="kpi ok" href="#/principal#section-attendance"><div class="k">${L('નોંધાયેલી હાજરી','Recorded attendance')}</div><div class="v" data-track="pr.att.school">${open && sc.n ? gu(Math.round(sc.pct * 100)) + '%' : '—'}</div>${sc.n?bdots(sc.pct*100,'ok'):''}<div class="s">${gu(sc.P)} / ${gu(sc.n)} · ${gu(sc.marked)}/${gu(sc.total)} વર્ગ</div></a>
      <a class="kpi ${notMarked.length && late ? 'bad' : 'warn'}" href="#/principal#section-attendance"><div class="k">${L('હાજરી બાકી વર્ગો', 'Classes with attendance pending')}</div><div class="v">${gu(open ? notMarked.length : 0)}</div><div class="s">${open ? (notMarked.map(s => secLabel(s.id)).join(', ') || icon('check') + ' બધા ભરાયા') + (late && notMarked.length ? ' · ' + L('૧૧ વાગી ગયા', 'past 11:00') : '') : 'આજે રજા'}</div></a>
      <a class="kpi acc" href="#/principal/approvals"><div class="k">મંજૂરી બાકી</div><div class="v" data-track="pr.approvals" data-tour="approvals-badge">${gu(apprCount())}</div><div class="s">પ્રવેશ · ફી રાહત · ભરતી · ગોપનીયતા</div></a>
      <a class="kpi" href="#/principal/admissions"><div class="k">પ્રવેશ મંજૂરી બાકી</div><div class="v">${gu(pendAdm.length)}</div><div class="s">આચાર્ય પાસે</div></a>
      <a class="kpi" href="#/principal#leave-waiting"><div class="k">રજા અરજી બાકી</div><div class="v">${gu(pendLv.length)}</div><div class="s">વર્ગશિક્ષક પાસે</div></a>
      <a class="kpi ok" href="#/principal"><div class="k">${L('આજે ફી જમા', 'Fees collected today')}</div><div class="v">${money(ft)}</div><div class="s">${gu(feesToday.length)} પાવતી · રોકડ ${money(sum(feesToday.filter(p => p.mode === 'cash').map(p => p.amount)))} · UPI ${money(sum(feesToday.filter(p => p.mode === 'upi').map(p => p.amount)))}</div></a>
      <a class="kpi warn" href="#/principal/notices"><div class="k">${L('છેલ્લી સૂચના વાંચી', 'Read the last notice')}</div><div class="v">${gu(akR)}<span class="small muted">/${gu(akT)}</span></div><div class="s">${ln ? esc(ln.title.slice(0, 30)) : '—'}</div></a>
      <a class="kpi" href="#/principal/sms"><div class="k">${L('આજના ડેમો SMS', 'Today\'s demo SMS')}</div><div class="v">${gu(smsToday)}</div><div class="s">કોઈ સાચો SMS નહીં</div></a>
      ${savedTile()}<a class="kpi" href="#/principal/staff"><div class="k">${L('ભરતી — મારી કાર્યવાહી', 'Recruitment — my actions')}</div><div class="v">${gu(jobsP.length)}</div><div class="s">${L('શોર્ટલિસ્ટ / ઇન્ટરવ્યૂ / ઓફર', 'Shortlist / interview / offer')}</div></a>
    </div>
    <div class="g2 mt" style="align-items:start">
      <section class="card" id="section-attendance"><h2>${L('વર્ગ પ્રમાણે હાજરી', 'Attendance by class')}</h2><p class="xs muted">${L('૫-અ અને ૫-બ શિક્ષકની નોંધ; અન્ય વર્ગો આચાર્યની કુલ નોંધ. ડેમો અંદાજ ગણતરીમાં નથી.','5A and 5B teacher records; other sections use entered totals. Illustrative estimates excluded.')}</p>${S.sections.map(s=>principalSectionRow(s,late,open)).join('')}</section>
      <div class="stack">
      <section class="card" id="leave-waiting"><h2>${L('વર્ગશિક્ષક પાસે બાકી રજા','Leave waiting with class teachers')}</h2>${pendLv.length ? `<ul class="list">${Object.keys(S.attendance).map(x => [x, pendLv.filter(l => stu(l.studentId)?.sectionId === x).length]).filter(x => x[1]).map(([x, n]) => `<li><div class="grow"><b>${secLabel(x)}</b> · ${esc(staffBy(ctOf(x))?.name || '')}</div><span class="chip warn">${gu(n)}</span></li>`).join('')}</ul>` : `<p class="muted mb0">${L('કોઈ અરજી બાકી નથી.','No requests waiting.')}</p>`}</section>
      <section class="card"><h2>ધ્યાન આપો</h2>${lowKids.length || lowSecs.length ? `<ul class="list">${lowKids.map(x => `<li><span class="chip bad">!</span><div class="grow"><b>${esc(shortName(x.s))}</b> (${secLabel(x.s.sectionId)}) — આ મહિને ${gu(x.st.pct)}% હાજરી</div></li>`).join('')}${lowSecs.map(x => `<li><span class="chip warn">!</span><div class="grow">ધો. ${secLabel(x.s.id)} — આજે ${gu(Math.round(x.t.pct * 100))}%</div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${L('કોઈ ચેતવણી નથી.', 'No warnings.')}</p></div>`}</section>
      <section class="card"><h2>મંજૂરીઓ</h2><ul class="list">
        ${pendAdm.map(e => `<li>${icon('form')}<div class="grow"><a href="#/principal/admissions">${esc(e.childName)}</a> — ધો. ${gu(e.stdSought)} પ્રવેશ</div></li>`).join('')}
        ${concP.map(c => `<li>${icon('rupee')}<div class="grow"><a href="#/principal/approvals?k=conc">ફી રાહત: ${esc(shortName(stu(c.studentId)))}</a> — ${money(c.amount)}</div></li>`).join('')}
        ${jobsP.map(j => `<li>${icon('brief')}<div class="grow"><a href="#/principal/staff">${esc(j.name)}</a> — ${JOB_LABEL[j.status]}</div></li>`).join('')}
        ${(S.dataRequests||[]).some(r=>DPR_OPEN.includes(r.status))?`<li><a href="#/principal/approvals?k=priv">${L('ગોપનીયતા વિનંતીઓ','Privacy requests')}: ${gu(S.dataRequests.filter(r=>DPR_OPEN.includes(r.status)).length)}</a></li>`:''}
        ${!apprCount() && !jobsP.length ? `<li class="empty" style="display:block">${kolamEmpty()}${icon('check')} બધું પૂર્ણ</li>` : ''}</ul></section>
      <section class="card" style="background:var(--paper-2)"><h2>${L('બાળ સુરક્ષા', 'Child protection')} ${demo()}</h2><p class="small mb0">સમિતિ: આચાર્ય, ${esc(staffBy('T08').name)}, ${esc(staffBy('T14').name)}, વાલી પ્રતિનિધિ (કાલ્પનિક). POCSO કલમ ૧૯: બાળ શોષણની જાણ થાય તો તરત પોલીસને જણાવવું ફરજિયાત. સ્ટાફ પોલીસ વેરિફિકેશન: ${gu(S.staff.length)}/${gu(S.staff.length)} (ડેમો). ચાઇલ્ડલાઇન ૧૦૯૮.</p></section>
      </div></div>`;
  }
};

VIEWS['principal/admissions'] = {
  title: 'પ્રવેશ મંજૂરી', en: 'Admission approvals',
  render() {
    const list = S.enquiries.filter(e => ['principal_review', 'waitlisted'].includes(e.status)); const done = S.enquiries.filter(e => ['approved', 'admitted', 'rejected'].includes(e.status));
    const seat = std => { const used = S.enquiries.filter(e => e.stdSought === std && ['approved', 'admitted'].includes(e.status)).length; return { used, cap: S.newSeats[std] || 0 }; };
    return pageHead('પ્રવેશ ' + gu(S.meta.nextAdmissionYear), 'પ્રવેશ મંજૂરી', L('કોઈ કસોટી કે ઇન્ટરવ્યૂ નહીં. જન્મનો દાખલો બાકી હોય તો પણ પ્રવેશ અટકતો નથી.', 'No test or interview. Admission is not stopped even if the birth certificate is pending.')) +
      (list.length ? `<div class="g2">${list.map(e => { const s = seat(e.stdSought); const over = s.used + 1 > s.cap; return `<section class="card"><div class="card-h"><h2>${esc(e.childName)}</h2><span class="chip ${ENQ_CHIP[e.status]}">${ENQ_LABEL[e.status]}</span></div>
      <p class="small muted">${gu(esc(e.id))} · ધો. ${gu(e.stdSought)} · જન્મ ${fmtDate(e.dob)} (${gu(ageOn(e.dob, (S.meta.ay + 1) + '-06-01'))} વર્ષ, ૧ જૂને) · ${esc(e.village)}</p>
      <ul class="small" style="padding-left:18px">${DOCS.map(([k, t]) => `<li>${esc(t)}: <b>${e.docs[k] === 'received' ? icon('check') + ' જમા' : e.docs[k] === 'na' ? L('આપ્યું નથી (ફરજિયાત નથી)', 'Not given (not mandatory)') : icon('clock') + ' બાકી'}</b></li>`).join('')}</ul>
      ${e.clerkNote ? `<div class="note">કારકુન: ${esc(e.clerkNote)}</div>` : ''}
      <p class="small mt ${over ? '' : 'muted'}" style="${over ? 'color:var(--kumkum);font-weight:600' : ''}">બેઠક: ધો. ${gu(e.stdSought)} — ${gu(s.used)} / ${gu(s.cap)} ભરાઈ${over ? ' · ચેતવણી: મંજૂર કરવાથી નિયત સંખ્યા વટાશે (અટકાવતું નથી)' : ''}</p>
      <div class="f"><label for="dn-${e.id}" class="small">${L('નોંધ / કારણ (પ્રતીક્ષા યાદી કે નામંજૂર માટે જરૂરી)', 'Note / reason (required for waitlist or rejection)')}</label><input id="dn-${e.id}" type="text" maxlength="150"></div>
      <div class="row mt"><button class="btn sm ok" data-act="enqDecide" data-id="${e.id}" data-v="approved">${icon('check')} મંજૂર</button>${e.status !== 'waitlisted' ? `<button class="btn sm" data-act="enqDecide" data-id="${e.id}" data-v="waitlisted">પ્રતીક્ષા યાદી</button>` : ''}<button class="btn sm danger" data-act="enqDecide" data-id="${e.id}" data-v="rejected">નામંજૂર</button></div></section>`; }).join('')}</div>` : `<div class="card empty">${kolamEmpty()}<p>કોઈ અરજી મંજૂરી માટે બાકી નથી.</p></div>`) +
      `<section class="card mt"><h2>${L('તાજેતરના નિર્ણયો', 'Recent decisions')}</h2>${done.length ? `<div class="tw"><table class="reg"><thead><tr><th>નામ</th><th>ધોરણ</th><th>સ્થિતિ</th><th>તારીખ</th></tr></thead><tbody>${done.map(e => `<tr><td>${esc(e.childName)}</td><td>${gu(e.stdSought)}</td><td><span class="chip ${ENQ_CHIP[e.status]}">${ENQ_LABEL[e.status]}</span>${e.gr ? ' GR ' + gu(e.gr) : ''}</td><td>${fmtDate(e.history[e.history.length - 1].at)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${kolamEmpty()}<p>હજી નિર્ણય નથી.</p></div>`}</section>`;
  }
};
ACT.enqDecide = el => {
  if(!principalScope('principal/admissions')) return;
  const e = S.enquiries.find(x => x.id === el?.dataset?.id), v=el?.dataset?.v; if(!e || !['principal_review','waitlisted'].includes(e.status) || !ENQ_NEXT[e.status].includes(v)) return;
  const inp=$('#dn-'+e.id), note=inp?.value.trim()||'';
  if ((v !== 'approved' && !note) || note.length>150) { inp?.setAttribute('aria-invalid', 'true'); inp?.focus(); toast(L('કારણ લખવું જરૂરી છે', 'A reason is required'), 'bad'); return; }
  if(!principalWrite(() => {
    if (!moveEnq(e, v, note, 'principal')) return false; if (v !== 'approved') e.decisionNote = note;
    const sms = v === 'approved' ? 'પ્રવેશ મંજૂર. ફી ભરી પ્રવેશ નિશ્ચિત કરો.' : v === 'waitlisted' ? 'અરજી રાહ યાદીમાં છે. કારણ: ' + note : 'પ્રવેશ શક્ય નથી. કારણ: ' + note;
    sendSms(e.mobile, `આનંદવન શાળા (${gu(e.id)}): ${sms}`, 'enquiry');
    notify('clerk', 'admission', e.id, `આચાર્ય: ${e.childName} — ${ENQ_LABEL[v]}`, '#/clerk');
    log('admission.' + v, `${e.childName} — ${ENQ_LABEL[v]}`, e.id); audit('edit','enquiry',e.id,{fields:['status'],purpose:v});
  }))return; rerender();
  toast(`${e.childName}: ${ENQ_LABEL[v]}`, 'ok');
};

VIEWS['principal/notices'] = {
  title: 'સૂચનાઓ', en: 'Notices',
  render() {
    const list = S.notices.slice().sort((a, b) => a.publishedAt < b.publishedAt ? 1 : -1);
    return pageHead('સૂચનાઓ', L('સૂચના મોકલો અને કોણે વાંચી તે જુઓ', 'Send a notice and see who has read it'), '') + `<div class="g2" style="align-items:start"><form class="card" data-form="notice" novalidate><h2>નવી સૂચના</h2><div class="fgrid">
      <div class="f"><label for="nt-t">શીર્ષક *</label><input id="nt-t" name="title" type="text" maxlength="100" required data-inp="ntPrev"></div>
      <div class="f"><label for="nt-b">વિગત * <span class="muted xs">(૧૦૦૦ અક્ષર સુધી)</span></label><textarea id="nt-b" name="body" maxlength="1000" required data-inp="ntPrev"></textarea></div>
      <div class="f"><label for="nt-c">પ્રકાર</label><select id="nt-c" name="category">${Object.entries(NOTICE_CAT).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
      <fieldset class="f" style="border:0;padding:0;margin:0"><legend class="flabel">${L('કોના માટે *', 'For whom *')}</legend><div class="row" role="group" aria-label="${L('ઝડપી પસંદગી', 'Quick select')}" style="margin-bottom:8px">${[['parents', 'બધા વાલી'], ['std', 'ધોરણ…'], ['staff', 'સ્ટાફ'], ['public', 'જાહેર']].map(([k, t], i) => `<button type="button" class="fchip" data-act="audPreset" data-v="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div><div class="row">${Object.entries(AUD).map(([k, v]) => `<label class="check" style="border:1px solid var(--rule-strong);border-radius:10px;padding:0 10px"><input type="checkbox" name="audience" value="${k}" ${k === 'parent' ? 'checked' : ''}> ${v}</label>`).join('')}</div><div class="hint">${L('વિદ્યાર્થીઓ આપમેળે પસંદ થતા નથી — જરૂર હોય તો ટિક કરો.', 'Students are not selected automatically — tick if needed.')}</div></fieldset>
      <fieldset class="f" style="border:0;padding:0;margin:0"><legend class="flabel">ધોરણ (ખાલી = બધાં)</legend><div class="row">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<label class="check" style="min-height:36px"><input type="checkbox" name="stds" value="${n}"> ${gu(n)}</label>`).join('')}</div></fieldset>
      <label class="check"><input type="checkbox" name="pinned" value="1"> ${L('ઉપર પિન કરો', 'Pin to top')}</label><label class="check"><input type="checkbox" name="ack" value="1" checked> ${L('"વાંચ્યું" પુષ્ટિ જરૂરી', '"Read" confirmation required')}</label></div>
      <div class="f mt"><span class="flabel">${L('WhatsApp લખાણ (પૂર્વાવલોકન)', 'WhatsApp text (preview)')}</span><pre id="ntprev" class="small" style="white-space:pre-wrap;background:var(--neem-wash);padding:10px;border-radius:10px;margin:0;font-family:var(--font-ui)">—</pre></div>
      <button class="btn pri block mt" type="submit">${icon('send')} પ્રકાશિત કરો</button></form>
      <section class="card"><h2>${L('વાંચ્યાની સ્થિતિ', 'Read status')}</h2>${list.length ? `<ul class="list">${list.map(n => { const st = ackStats(n); return `<li><div class="grow"><div class="ttl">${esc(n.title)}</div><div class="meta">${fmtDate(n.publishedAt)} · ${n.audience.map(a => AUD[a]).join(', ')}${n.stds.length ? ' · ધો. ' + n.stds.map(gu).join(',') : ''}${n.sections.length ? ' · ' + n.sections.map(secLabel).join(',') : ''}</div>
      ${n.ackRequired || Object.keys(st).length ? Object.entries(st).map(([r, x]) => `<div class="small mt" style="margin-top:6px">${AUD[r]}${r === 'teacher' ? ' (આચાર્ય સિવાય)' : ''}: <b>વાંચ્યું ${gu(x.read)} / ${gu(x.total)}</b>${bdots(x.total ? x.read * 100 / x.total : 0)}</div>`).join('') : ''}
      ${st.parent && st.parent.unread && st.parent.unread.length ? `<details class="small mt"><summary style="cursor:pointer">૫-અના ${gu(st.parent.unread.length)} વાલીઓએ હજી વાંચ્યું નથી</summary><ul>${st.parent.unread.map(s => `<li>${esc(s.motherName)} (${esc(shortName(s))}) · ${phoneHtml(s.parentPhone, 'student', s.id)}</li>`).join('')}</ul><p class="xs muted">${L('અન્ય વર્ગો: માત્ર સંખ્યા.', 'Other classes: count only.')}</p></details>` : ''}
      ${Object.keys(st).length ? `<div class="row mt"><button class="btn sm" data-act="remind" data-id="${n.id}" ${n.lastRemindAt && Date.now() - new Date(n.lastRemindAt).getTime() < 864e5 ? 'disabled' : ''}>${icon('bell')} ${L('ફરી યાદ અપાવો', 'Remind again')}</button>${n.lastRemindAt ? `<span class="xs muted">છેલ્લે યાદ: ${fmtDT(n.lastRemindAt)}</span>` : ''}${waPair(waText(n), true)}</div>` : `<div class="row mt">${waPair(waText(n), true)}</div>`}</div></li>`; }).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>હજી સૂચના નથી.</p></div>`}</section></div>`;
  },
  after() { ntPreview(); }
};
function waText(n) { return `*${brandName()}*\n${n.title}\n\n${n.body}\n\n— આચાર્ય, ${fmtDate(n.publishedAt || today())}`; }
function ntPreview() { const t = $('#nt-t'), b = $('#nt-b'), p = $('#ntprev'); if (!p) return; p.textContent = (t.value || b.value) ? waText({ title: t.value, body: b.value, publishedAt: nowISO() }) : '—'; }
INP.ntPrev = ntPreview;
FORMS.notice = (form, d) => {
  if(!principalScope('principal/notices')) return;
  clearErrs(form); const aud = [...new Set([].concat(d.audience || []))]; let bad = null;
  if (!String(d.title || '').trim()) { fieldErr(form, 'title', 'શીર્ષક લખો.'); bad = bad || 'title'; }
  if (!String(d.body || '').trim()) { fieldErr(form, 'body', 'વિગત લખો.'); bad = bad || 'body'; }
  if (!aud.length || aud.some(a=>!hasOwn(AUD,a)) || !hasOwn(NOTICE_CAT,d.category) || [].concat(d.stds||[]).some(n=>!['1','2','3','4','5','6','7','8'].includes(String(n)))) { toast('ઓછામાં ઓછું એક જૂથ પસંદ કરો', 'bad'); bad = bad || 'audience'; }
  if (bad) { const el = form.querySelector(`[name="${bad}"]`); el && el.focus(); return; }
  if(!principalWrite(() => {
    const id = 'NT-' + pad(++S.meta.counters.notice, 4);
    const n = { id, title: d.title.trim().slice(0, 100), body: d.body.trim().slice(0, 1000), category: d.category, audience: aud, stds: [].concat(d.stds || []).map(Number), sections: [], pinned: !!d.pinned, ackRequired: !!d.ack, by: 'T00', publishedAt: nowISO(), acks: [], seededAckPct: {} };
    S.notices.push(n);
    aud.filter(a => a !== 'public').forEach(r => { const probe = r === 'parent' || r === 'student' ? canSee(n, r) : true; if (probe) notify(r, 'notice', id, 'નવી સૂચના: ' + n.title, '#/' + r + '/notices'); });
    if (aud.includes('parent')) { const secs = scopeStudents(n); const det = secs.some(s => s.id === '5A') ? roster('5A') : []; det.forEach(s => sendSms(s.parentPhone, `આનંદવન શાળા: ${n.title}`, 'notice')); const rest = sum(secs.map(secCount)) - det.length; if (rest > 0) sendSms(`+${gu(rest)} અન્ય વાલીઓ (સારાંશ)`, `આનંદવન શાળા: ${n.title}`, 'notice'); }
    log('notice.publish', 'સૂચના પ્રકાશિત: ' + n.title, id);
  }))return; rerender();
  toast('સૂચના પ્રકાશિત થઈ', 'ok');
};
ACT.remind = el => {
  if(!principalScope('principal/notices')) return; const n=S.notices.find(x=>x.id===el?.dataset?.id); if(!n)return; const st=ackStats(n);
  if (n.lastRemindAt && Date.now() - new Date(n.lastRemindAt).getTime() < 864e5) { toast('આજે યાદ મોકલાઈ ગઈ છે (' + fmtDT(n.lastRemindAt) + '). ૨૪ કલાક પછી ફરી મોકલી શકાશે.', 'bad'); return; }
  if(!principalWrite(() => { n.lastRemindAt=nowISO(); let c = 0; if (st.parent && st.parent.unread) st.parent.unread.forEach(s => { sendSms(s.parentPhone, `આનંદવન શાળા — યાદી: "${n.title}" વાંચીને પોર્ટલમાં "વાંચ્યું" દબાવો.`, 'reminder'); c++; }); const other = st.parent ? st.parent.total - st.parent.read - (st.parent.unread || []).length : 0; if (other > 0) sendSms(`+${gu(other)} અન્ય વાલીઓ (સારાંશ)`, `યાદી: ${n.title}`, 'reminder'); log('notice.remind', `યાદી મોકલી: ${n.title} (${c} + ${other})`, n.id); }))return; rerender();
  toast(L('ન વાંચનાર વાલીઓને યાદ-સંદેશ મોકલ્યો (ડેમો SMS)', 'Reminder sent to parents who haven\'t read it (demo SMS)'), 'ok');
};

/* staff + recruitment */
VIEWS['principal/staff'] = {
  title: 'સ્ટાફ', en: 'Staff',
  render() {
    return pageHead(L('શિક્ષકગણ', 'Teaching staff'), L('સ્ટાફ અને ભરતી', 'Staff & recruitment'), `${gu(S.staff.length)} શિક્ષકો (આચાર્ય સહિત) · કારકુન ૧ · સેવક ૧`) +
      `<section class="card"><div class="card-h"><h2>${L('સ્ટાફ યાદી', 'Staff list')}</h2><a class="small" href="#/teachers">${L('જાહેર પાનું →', 'Public page →')}</a></div><div class="tw"><table class="reg"><thead><tr><th>નામ</th><th>હોદ્દો</th><th>લાયકાત</th><th>વિષય</th><th>વર્ગ</th><th class="num">અનુભવ</th><th>મોબાઇલ</th></tr></thead><tbody>${S.staff.map(s => `<tr><td><span class="row" style="flex-wrap:nowrap">${avatar(s, 30)} ${esc(s.name)}${s.isNew ? ' <span class="chip new">નવા</span>' : ''}</span></td><td>${esc(s.designation)}</td><td>${esc(s.qualification)} · ${esc(s.tet)}</td><td>${esc(s.subjects.join(', '))}</td><td>${s.sectionId ? secLabel(s.sectionId) : '—'}</td><td class="num">${gu(s.exp)}</td><td>${phoneHtml(s.phone, 'staff', s.id, 'parentPhone')}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="g2 mt" style="align-items:start"><section class="card"><h2>જગ્યાઓ</h2><ul class="list">${S.vacancies.map(v => `<li><div class="grow"><div class="row between"><b>${esc(v.title)}</b><span class="chip ${v.status === 'open' ? 'ok' : ''}">${v.status === 'open' ? 'ખુલ્લી' : 'બંધ'}</span></div><div class="small muted">${esc(v.eligibility)} · ${esc(v.salary)}</div><div class="meta">અરજીઓ: ${gu(S.applications.filter(a => a.vacancyId === v.id).length)} · છેલ્લી તારીખ ${fmtDate(v.lastDate)}</div><button class="btn sm ghost mt" data-act="vacToggle" data-id="${v.id}">${v.status === 'open' ? L('જગ્યા બંધ કરો', 'Close post') : 'ફરી ખોલો'}</button></div></li>`).join('')}</ul></section>
      <form class="card" data-form="vacancy" novalidate><h2>નવી જગ્યા</h2><div class="fgrid two"><div class="f span2"><label for="vc-t">હોદ્દો *</label><input id="vc-t" name="title" type="text" maxlength="60" required placeholder="દા.ત. અંગ્રેજી શિક્ષક (ધો. ૬–૮)"></div><div class="f"><label for="vc-s">વિષય</label><input id="vc-s" name="subject" type="text" maxlength="40"></div><div class="f"><label for="vc-std">ધોરણ</label><select id="vc-std" name="stds"><option>૧–૫</option><option>૬–૮</option><option>૧–૮</option></select></div><div class="f span2"><label for="vc-e">પાત્રતા *</label><input id="vc-e" name="eligibility" type="text" maxlength="100" required value="D.El.Ed. + TET-1 પાસ (ધો. ૧–૫) / B.Ed. + TET-2 પાસ (ધો. ૬–૮)"></div><div class="f"><label for="vc-p">${L('પગાર (ડેમો)', 'Salary (demo)')}</label><input id="vc-p" name="salary" type="text" maxlength="40" value="₹૨૦,૦૦૦ – ₹૨૪,૦૦૦ (ડેમો)"></div><div class="f"><label for="vc-d">છેલ્લી તારીખ</label><input id="vc-d" name="lastDate" type="date" min="${today()}" value="${addDays(today(), 21)}"></div></div><button class="btn pri block mt" type="submit">${icon('plus')} ${L('જગ્યા જાહેર કરો', 'Announce post')}</button><p class="xs muted mt mb0">${esc(HIRE_NOTE)}</p></form></div>
      <section class="card mt"><div class="card-h"><h2>${L('ભરતી પ્રક્રિયા', 'Recruitment process')} ${demo()}</h2><span class="xs muted">${L('કાર્ડ પર ટૅપ કરી આગળ વધારો', 'Tap the card to proceed')}</span></div>${jobKanban('principal')}</section>`;
  }
};
function jobKanban(role) {
  const cols = JOB_STEPS.map(([k, t]) => [k, t, S.applications.filter(a => a.status === k)]); const rej = S.applications.filter(a => a.status === 'rejected');
  return `<div class="kanban" role="list">${cols.map(([k, t, list]) => `<div class="kcol" role="listitem"><h3><span>${esc(t)}</span><span>${gu(list.length)}</span></h3>${list.map(a => `<button class="kitem" data-act="jobOpen" data-id="${a.id}"><b>${esc(a.name)}</b><span class="xs muted">${esc((vacBy(a.vacancyId) || {}).title || '')}</span><span class="meta"><span class="chip">${esc(a.tet)}</span><span class="chip">${gu(a.exp)} વર્ષ</span>${a.slot && k === 'interview' ? `<span class="chip info">${fmtDM(a.slot)} ${gu(a.slot.slice(11, 16))}</span>` : ''}</span></button>`).join('') || '<p class="xs muted" style="text-align:center">ખાલી</p>'}</div>`).join('')}</div>${rej.length ? `<p class="xs muted">અસ્વીકાર: ${gu(rej.length)}</p>` : ''}`;
}
ACT.vacToggle = el => { if(!principalScope('principal/staff'))return; const v=vacBy(el?.dataset?.id); if(!v||!['open','closed'].includes(v.status))return; if(!principalWrite(() => { v.status = v.status === 'open' ? 'closed' : 'open'; log('vacancy.' + v.status, `જગ્યા ${v.status === 'open' ? 'ખોલી' : 'બંધ કરી'}: ${v.title}`, v.id); }))return; rerender(); toast(v.status === 'open' ? 'જગ્યા ખુલ્લી — કારકિર્દી પાના પર દેખાશે' : 'જગ્યા બંધ', 'ok'); };
FORMS.vacancy = (form, d) => {
  if(!principalScope('principal/staff')||!['૧–૫','૬–૮','૧–૮'].includes(d.stds))return;
  clearErrs(form); if (d.lastDate && (!leaveDateOK(d.lastDate) || d.lastDate < today())) { fieldErr(form, 'lastDate', 'આજની કે પછીની તારીખ.'); return; } if (!String(d.title || '').trim()) { fieldErr(form, 'title', 'હોદ્દો લખો.'); form.title.focus(); return; } if (!String(d.eligibility || '').trim()) { fieldErr(form, 'eligibility', 'પાત્રતા લખો.'); return; }
  if(!principalWrite(() => { const id='VAC-'+pad(++S.meta.counters.vac,3); S.vacancies.unshift({ id, title: d.title.trim().slice(0, 60), subject: String(d.subject || '').trim().slice(0, 40) || '—', stds: d.stds, posts: 1, eligibility: d.eligibility.trim().slice(0, 100), salary: String(d.salary || '').slice(0, 40), status: 'open', postedAt: today(), lastDate: d.lastDate || addDays(today(), 21) }); log('vacancy.post', 'નવી જગ્યા: ' + d.title, id); }))return; rerender();
  toast('જગ્યા જાહેર — કારકિર્દી પાના પર દેખાય છે', 'ok');
};
function jobDetail(a) {
  const v = vacBy(a.vacancyId) || {}; const role = SES.role;
  const scoreOk = canMe('applicantScore', a); const tot = a.rubric ? sum(Object.values(a.rubric)) : null;
  let act = '';
  if (role === 'clerk' && ['new', 'verify'].includes(a.status)) act = `<h3 class="mt">દસ્તાવેજ ચકાસણી</h3>${[['degree', 'ડિગ્રી / D.El.Ed. / B.Ed. પ્રમાણપત્ર'], ['tet', 'TET / TAT પરિણામ'], ['exp', 'અનુભવનો દાખલો'], ['id', 'ઓળખનો પુરાવો (નંબર લખવો નહીં)']].map(([k, t]) => `<label class="check"><input type="checkbox" data-chg="jobDoc" data-id="${a.id}" data-k="${k}" ${a.docs[k] === 'received' ? 'checked' : ''}> ${t}</label>`).join('')}<div class="row mt">${a.status === 'new' ? `<button class="btn" data-act="jobMove" data-id="${a.id}" data-to="verify">ચકાસણી શરૂ કરો</button>` : `<button class="btn pri" data-act="jobMove" data-id="${a.id}" data-to="shortlist">ચકાસણી પૂર્ણ — આચાર્યને મોકલો</button>`}</div>`;
  if (role === 'principal' && a.status === 'shortlist') act = `<h3 class="mt">ડેમો લેસન / ઇન્ટરવ્યૂ ગોઠવો</h3><div class="fgrid two"><div class="f"><label for="sl-d">તારીખ</label><input id="sl-d" type="date" min="${today()}" value="${nextSchoolDay(today(), 2)}"></div><div class="f"><label for="sl-t">સમય</label><input id="sl-t" type="time" value="12:30"></div></div><button class="btn pri mt" data-act="jobSlot" data-id="${a.id}">સમય નક્કી કરો</button>`;
  if (role === 'principal' && a.status === 'interview') act = `<h3 class="mt">મૂલ્યાંકન (૧–૫)</h3><div class="fgrid two">${RUBRIC.map(([k, t]) => `<div class="f"><label for="rb-${k}">${t}</label><select id="rb-${k}">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${(a.rubric && a.rubric[k] === n) || (!a.rubric && n === 4) ? 'selected' : ''}>${gu(n)}</option>`).join('')}</select></div>`).join('')}<div class="f span2"><label for="rb-sal">સૂચિત માસિક પગાર (₹)</label><input id="rb-sal" type="text" inputmode="numeric" value="${a.salary || 20000}"></div></div><button class="btn pri mt" data-act="jobToTrustee" data-id="${a.id}">ટ્રસ્ટીની મંજૂરી માટે મોકલો</button>`;
  if (role === 'trustee' && a.status === 'trustee') act = `<h3 class="mt">${L('ટ્રસ્ટી નિર્ણય', 'Trustee decision')}</h3><p>હોદ્દો: <b>${esc(v.title || '')}</b> · સૂચિત પગાર: <b>${money(a.salary)}</b> ${L('/ માસ (ડેમો)', '/ month (demo)')}</p><div class="f"><label for="tr-n">નોંધ</label><input id="tr-n" type="text" maxlength="120"></div><div class="row mt"><button class="btn ok" data-act="jobTrustee" data-id="${a.id}" data-v="offer">${icon('check')} પગાર અને જગ્યા મંજૂર</button><button class="btn" data-act="jobTrustee" data-id="${a.id}" data-v="interview">પાછું મોકલો</button></div>`;
  if (role === 'principal' && a.status === 'offer') act = `<h3 class="mt">ઓફર લેટર અને જોડાણ</h3><button class="btn" data-act="offerLetter" data-id="${a.id}">${icon('print')} ઓફર લેટર જુઓ / છાપો</button><label class="check mt"><input type="checkbox" id="pv-ok" data-chg="pvOk"> પોલીસ વેરિફિકેશન + આચારસંહિતા સ્વીકાર (ડેમો) પૂર્ણ</label><button class="btn pri mt" id="joinBtn" data-act="jobJoin" data-id="${a.id}" disabled>${icon('users')} જોડાયા — સ્ટાફમાં ઉમેરો</button>`;
  const canReject = (role === 'principal' && ['new', 'verify', 'shortlist', 'interview', 'trustee'].includes(a.status)) || (role === 'trustee' && a.status === 'trustee');
  return `<p class="small muted">${gu(esc(a.id))} · ${esc(v.title || '')} · અરજી ${fmtDate(a.createdAt)}</p><span class="chip acc">${JOB_LABEL[a.status]}</span>
  <table class="reg wrap mt" style="font-stretch:100%"><tbody><tr><th>લાયકાત</th><td>${esc(a.qualification)}</td></tr><tr><th>TET / TAT</th><td>${esc(a.tet)}</td></tr><tr><th>અનુભવ</th><td>${gu(a.exp)} વર્ષ</td></tr><tr><th>વિષય</th><td>${esc(a.subject)}</td></tr>${role !== 'trustee' ? `<tr><th>મોબાઇલ</th><td>${phoneHtml(a.mobile, 'app', a.id)}</td></tr>` : ''}${a.note ? `<tr><th>નોંધ</th><td>${esc(a.note)}</td></tr>` : ''}${role !== 'trustee' ? `<tr><th>${L('રિઝ્યુમે (ડેમો)', 'Résumé (demo)')}</th><td>${esc(a.resume)}</td></tr>` : ''}${a.slot ? `<tr><th>ડેમો લેસન</th><td>${fmtDate(a.slot)} · ${gu(a.slot.slice(11, 16))}</td></tr>` : ''}${scoreOk && tot != null ? `<tr><th>મૂલ્યાંકન</th><td>${RUBRIC.map(([k, t]) => `${t} ${gu(a.rubric[k])}`).join(' · ')} — <b>કુલ ${gu(tot)}/${gu(20)}</b></td></tr>` : ''}${a.salary && (role !== 'clerk') ? `<tr><th>સૂચિત પગાર</th><td>${money(a.salary)} / માસ</td></tr>` : ''}<tr><th>દસ્તાવેજ</th><td>${Object.values(a.docs).filter(x => x === 'received').length === 4 ? icon('check') + ' બધા ચકાસ્યા' : gu(Object.values(a.docs).filter(x => x === 'received').length) + '/૪ ચકાસ્યા'}</td></tr></tbody></table>
  ${act}${canReject ? `<details class="mt"><summary class="small" style="cursor:pointer">${L('અસ્વીકાર કરો', 'Reject')}</summary><div class="f mt"><label for="rj-n">કારણ *</label><input id="rj-n" type="text" maxlength="120"></div><button class="btn sm danger mt" data-act="jobReject" data-id="${a.id}">અસ્વીકાર</button></details>` : ''}
  <p class="xs muted mt mb0">${esc(HIRE_NOTE)}</p>`;
}
ACT.jobOpen = el => { const a = S.applications.find(x => x.id === el.dataset.id); if (!a || !canMe('applicant', a)) return; openDlg(esc(a.name), jobDetail(a), '', { wide: true }); };
const jobScope=(role,...paths)=>SES.role===role && !LOCK.locked && !RESUME && paths.includes(route().path);
CHG.jobDoc=el=>{const a=S.applications.find(x=>x.id===el?.dataset?.id),k=el?.dataset?.k;if(!jobScope('clerk','clerk/hiring')||!a||!['new','verify'].includes(a.status)||!['degree','tet','exp','id'].includes(k))return;if(!principalWrite(()=>{a.docs[k]=el.checked?'received':'pending';}))el.checked=!el.checked;};
CHG.pvOk = el => { $('#joinBtn').disabled = !el.checked; };
ACT.jobMove = el => {
  const a = S.applications.find(x => x.id === el?.dataset?.id), to=el?.dataset?.to;
  if(!jobScope('clerk','clerk/hiring')||!a||!((a.status==='new'&&to==='verify')||(a.status==='verify'&&to==='shortlist')))return;
  if (to === 'shortlist' && Object.values(a.docs).some(x => x !== 'received')) { toast('બધા દસ્તાવેજ ટિક કરો', 'bad'); return; }
  if(!principalWrite(()=>{if (!moveJob(a, to, '', SES.role)) return false;
  if (to === 'shortlist') notify('principal', 'job', a.id, `ભરતી: ${a.name} — દસ્તાવેજ ચકાસ્યા, શોર્ટલિસ્ટ માટે`, '#/principal/staff');
  log('job.' + to, `${a.name} → ${JOB_LABEL[to]}`, a.id);}))return; toast(`${a.name}: ${JOB_LABEL[to]}`, 'ok'); jobSaved(a);
};
const principalJob=el=>principalScope('principal/staff','principal/approvals') && S.applications.find(a=>a.id===el?.dataset?.id);
const jobSaved=a=>{if($('#dlg').open)openDlg(esc(a.name),jobDetail(a),'',{wide:true,onClose:()=>rerender()});else rerender();};
ACT.jobSlot = el=>{
  const a=principalJob(el),d=$('#sl-d')?.value,t=$('#sl-t')?.value;
  if(!a||a.status!=='shortlist'||!leaveDateOK(d)||d<today()||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t||''))return;
  if(!principalWrite(()=>{if(!moveJob(a,'interview','','principal'))return false;a.slot=d+'T'+t;sendSms(a.mobile,`આનંદવન શાળા: ડેમો લેસન ${fmtDate(d)} ${gu(t)} વાગ્યે. અરજી ${gu(a.id)}.`,'job');log('job.interview',a.name+' — '+a.slot,a.id);}))return;
  toast('સમય નક્કી — ઉમેદવારને ડેમો SMS','ok');jobSaved(a);
};
ACT.jobToTrustee = el=>{
  const a=principalJob(el), raw=toAscii($('#rb-sal')?.value||'').trim(),sal=Number(raw),rubric=Object.fromEntries(RUBRIC.map(([k])=>[k,+($('#rb-'+k)?.value)]));
  if(!a||a.status!=='interview'||!/^\d+$/.test(raw)||sal<5000||sal>200000||Object.values(rubric).some(n=>!Number.isInteger(n)||n<1||n>5))return toast(L('યોગ્ય મૂલ્યાંકન અને પગાર લખો','Enter valid scores and salary'),'bad');
  if(!principalWrite(()=>{if(!moveJob(a,'trustee','','principal'))return false;a.rubric=rubric;a.salary=sal;notify('trustee','job',a.id,`ભરતી મંજૂરી: ${a.name} (પગાર ${money(sal)})`,'#/trustee/hiring');log('job.trustee',a.name,a.id);}))return;
  toast('ટ્રસ્ટીને મંજૂરી માટે મોકલ્યું','ok');jobSaved(a);
};
ACT.jobTrustee=el=>{const a=S.applications.find(x=>x.id===el?.dataset?.id),v=el?.dataset?.v,note=$('#tr-n')?.value.trim()||'';
  if(!jobScope('trustee','trustee/hiring')||a?.status!=='trustee'||!['offer','interview'].includes(v)||note.length>120)return;
  if(!principalWrite(()=>{if(!moveJob(a,v,note,'trustee'))return false;notify('principal','job',a.id,`ટ્રસ્ટી: ${a.name} — ${JOB_LABEL[v]}`,'#/principal/staff');log('job.'+v,a.name,a.id);}))return;
  toast(v==='offer'?'મંજૂર — આચાર્ય નિમણૂક પત્ર આપશે':'આચાર્યને પાછું મોકલ્યું','ok');jobSaved(a);
};
ACT.jobReject=el=>{const a=S.applications.find(x=>x.id===el?.dataset?.id),inp=$('#rj-n'),r=inp?.value.trim()||'';
  if(!a||!(principalJob(el)&&['new','verify','shortlist','interview','trustee'].includes(a.status) || jobScope('trustee','trustee/hiring')&&a.status==='trustee'))return;
  if(!r||r.length>120){inp?.setAttribute('aria-invalid','true');return toast('કારણ જરૂરી છે','bad');}
  if(!principalWrite(()=>{if(!moveJob(a,'rejected',r,SES.role))return false;a.decisionNote=r;log('job.reject',a.name,a.id);}))return;
  toast('અરજી નામંજૂર કરી','ok');jobSaved(a);
};
function offerDoc(a) { const v = vacBy(a.vacancyId) || {}; return `<div class="doc cert sealed">${wm()}<div class="dh"><b>આનંદવન કેળવણી મંડળ સંચાલિત<br>${esc(brandName())}</b><div class="small">${esc(S.school.address)}</div></div><p style="text-align:right">તા. ${fmtDate(today())}</p><p>પ્રતિ,<br><b>${esc(a.name)}</b></p><p><b>વિષય: નિમણૂક ઓફર — ${esc(v.title || '')}</b></p><p>આપની અરજી (${gu(esc(a.id))}), દસ્તાવેજ ચકાસણી અને ડેમો લેસન પછી ટ્રસ્ટ મંડળે આપને <b>${esc(v.title || '')}</b> તરીકે માસિક <b>${money(a.salary)}</b> (${esc(rupeeWords(a.salary))}) પગારે નિમણૂક આપવાનું મંજૂર કર્યું છે.</p><p>જોડાતાં પહેલાં પોલીસ વેરિફિકેશન અને શાળાની આચારસંહિતા પર સહી જરૂરી છે. પ્રથમ વર્ષ અજમાયશી સમયગાળો રહેશે.</p><div class="sig"><div>મંત્રી, ટ્રસ્ટ મંડળ</div><div>આચાર્ય</div></div><p class="fine">${esc(HIRE_NOTE)} નમૂનો / ડેમો — માન્ય નથી.</p>${sealSvg({ stampKey: 'offer' + a.id })}</div>`; }
ACT.offerLetter = el => { const a=principalJob(el);if(!a||!['offer','joined'].includes(a.status))return;openDlg('ઓફર લેટર', `<div class="preview">${offerDoc(a)}</div>`, `<button class="btn ghost" data-act="jobOpenBack" data-id="${a.id}">← પાછા</button><button class="btn pri" data-act="printOffer" data-id="${a.id}">${icon('print')} છાપો</button>`, { wide: true }); };
ACT.jobOpenBack = el => ACT.jobOpen(el);
ACT.printOffer = el => { const a=principalJob(el);if(!a||!['offer','joined'].includes(a.status))return;printDoc(offerDoc(a)); audit('print', 'offerLetter', a.id); save(); };
ACT.jobJoin = el => {
  const a=principalJob(el); if(!a||a.status!=='offer'||!vacBy(a.vacancyId))return; if (!$('#pv-ok') || !$('#pv-ok').checked) return toast('પોલીસ વેરિફિકેશન અને આચારસંહિતા પહેલાં', 'bad');
  if(!principalWrite(()=>{ if (!moveJob(a, 'joined', '', 'principal')) return false; const v = vacBy(a.vacancyId) || {};
  const id = 'T' + pad(++S.meta.counters.staff, 2);
  const isUpper = /૬|6/.test(v.stds || '');
  S.staff.push({ id, name: a.name.split(' ').length > 2 ? a.name.split(' ')[0] + ' ' + a.name.split(' ').slice(-1)[0] : a.name, gender: a.gender, designation: 'શિક્ષક — ' + (v.title || a.subject), qualification: a.qualification, tet: a.tet, subjects: a.subject.split(/[\/,]/).map(x => x.trim()).filter(Boolean), classes: isUpper ? ['૬', '૭', '૮'] : ['૧', '૨', '૩', '૪', '૫'], exp: a.exp, joined: new Date().getFullYear(), languages: ['ગુજરાતી', 'હિન્દી'], strengths: a.note ? a.note.slice(0, 60) : 'નવા જોડાયેલ', bio: 'આનંદવન પરિવારમાં નવા જોડાયેલ શિક્ષક. ' + (a.note || ''), achievement: 'નવા જોડાયેલ — સ્વાગત!', sectionId: null, role: 'teacher', phone: a.mobile, isNew: true, conduct: true });
  a.staffId = id; a.conduct = true;
  v.status = 'closed';
  notify('clerk', 'job', a.id, `નવા શિક્ષક જોડાયા: ${a.name} — સ્ટાફ ફાઇલ બનાવો`, '#/principal/staff');
  log('job.joined', `${a.name} સ્ટાફમાં જોડાયા`, a.id); }))return; toast(`${a.name} સ્ટાફમાં જોડાયા — "અમારા શિક્ષકો" પાના પર દેખાય છે`, 'ok'); jobSaved(a);
};

function applyConcession(sid, c) {
  const l = ledger(sid); const unpaid = l.installments.filter(it => !it.free && it.paid === 0); const tw = sum(unpaid.map(it => it.breakup.tuition || 0)); if (!tw) return false;
  let left = Math.min(c.amount, tw); unpaid.forEach((it, i) => { const share = i === unpaid.length - 1 ? left : Math.round(c.amount * (it.breakup.tuition || 0) / tw); const take = Math.min(share, left, it.breakup.tuition || 0); it.breakup.concession = (it.breakup.concession || 0) - take; it.amount = sum(Object.values(it.breakup)); left -= take; });
  l.concession = { type: c.type, amount: c.amount, reason: c.reason, status: 'approved', id: c.id, at: nowISO() }; return true;
}

CHG.lockMin = el => { if(!principalScope('principal/grades') || ![1,2,5,10].includes(+el.value))return; if(!principalWrite(()=>{S.privacySettings.lockMinutes=+el.value;})){el.value=String(lockMins());return;} LOCK.last = Date.now(); toast('લૉક સમય: ' + gu(el.value) + ' મિનિટ', 'ok'); };
VIEWS['principal/grades'] = {
  title: 'ગ્રેડ પદ્ધતિ', en: 'Grade bands',
  render() {
    const b = S.settings.gradeBands;
    return pageHead('ડેમો સેટિંગ', 'ગ્રેડ પદ્ધતિ (ડેમો સેટિંગ)', L('જૂના ડેમો તથા નવા ડ્રાફ્ટ પર સેટિંગ લાગુ પડે છે; પ્રકાશિત સંસ્કરણ અચળ છે.','Applies to legacy demo results and new drafts; published versions stay fixed.')) + asReviewPanel() + `<form class="card" data-form="bands" novalidate style="max-width:560px"><div class="tw"><table class="reg"><thead><tr><th>ગ્રેડ</th><th>${L('થી (%)', 'From (%)')}</th><th>${L('સુધી (%)', 'To (%)')}</th><th>અર્થ</th></tr></thead><tbody>${b.map((x, i) => `<tr><td><b>${x.grade}</b></td><td><input type="text" inputmode="numeric" name="min${i}" value="${gu(x.min)}" aria-label="${x.grade} થી" style="width:70px;min-height:38px"></td><td><input type="text" inputmode="numeric" name="max${i}" value="${gu(x.max)}" aria-label="${x.grade} સુધી" style="width:70px;min-height:38px"></td><td class="small muted">${GRADE_MEAN[x.grade]}</td></tr>`).join('')}</tbody></table></div><div id="banderr" class="err mt" role="alert"></div>
    <div class="row mt"><button class="btn pri" type="submit">સાચવો</button><button class="btn ghost" type="button" data-act="bandsDefault">મૂળ સેટિંગ</button></div></form>` + `<section class="card mt" style="max-width:560px"><h2>${icon('lock')} ${L('સ્ટાફ સ્ક્રીન લૉક (ડેમો સેટિંગ)', 'Staff screen lock (demo setting)')}</h2><div class="f"><label for="lk-min">${L('કોઈ ક્રિયા ન થાય તો લૉક થાય', 'Locks if no action is taken')}</label><select id="lk-min" data-chg="lockMin">${[1, 2, 5, 10].map(m => `<option value="${m}" ${lockMins() === m ? 'selected' : ''}>${gu(m)} મિનિટ${m === 5 ? ' (મૂળ)' : m === 1 ? ' (QA માટે)' : ''}</option>`).join('')}</select><div class="hint">લૉક પહેલાં ૬૦ સેકન્ડની ચેતવણી. વાલી અને વિદ્યાર્થી માટે આપમેળે લૉક નથી.</div></div></section>`;
  }
};
FORMS.bands = (form, d) => {
  if(!principalScope('principal/grades'))return;
  const nb = S.settings.gradeBands.map((x, i) => ({ grade: x.grade, min: +toAscii(d['min' + i]).trim(), max: +toAscii(d['max' + i]).trim() }));
  let err = ''; if (nb.some(x => !Number.isInteger(x.min) || !Number.isInteger(x.max) || x.min > x.max || x.min < 0 || x.max > 100)) err = 'દરેક પંક્તિમાં ૦–૧૦૦ વચ્ચે, "થી" ≤ "સુધી" હોવું જોઈએ.';
  else if (nb[0].max !== 100 || nb[nb.length - 1].min !== 0) err = 'ગ્રેડ ૦ થી ૧૦૦ પૂરા આવરવા જોઈએ (A1 ૧૦૦ સુધી, E ૦ થી).';
  else for (let i = 1; i < nb.length; i++) if (nb[i].max !== nb[i - 1].min - 1) { err = `${nb[i - 1].grade} અને ${nb[i].grade} વચ્ચે ગાબડું કે ઓવરલેપ છે.`; break; }
  if (err) { $('#banderr').textContent = err; return; }
  if(!principalWrite(() => { S.settings.gradeBands = nb; log('settings.grades', 'ગ્રેડ પદ્ધતિ બદલી', ''); }))return; rerender(); toast(L('ગ્રેડ પદ્ધતિ સચવાઈ','Grade bands saved'), 'ok');
};
ACT.bandsDefault=()=>{if(principalScope('principal/grades')&&principalWrite(()=>{S.settings.gradeBands=DEFAULT_BANDS.map(b=>({...b}));log('settings.grades','ગ્રેડ પદ્ધતિ મૂળ સેટિંગ પર','');}))rerender();};

VIEWS['principal/sms'] = {
  title: 'SMS અને લોગ', en: 'SMS & log',
  render() {
    return pageHead(L('પારદર્શિતા', 'Transparency'), L('SMS આઉટબોક્સ, પ્રવૃત્તિ અને ઓડિટ લોગ', 'SMS outbox, activity and audit log'), '') + `<div class="note bad">કોઈ સાચો SMS મોકલાતો નથી. ${demo()}</div>
    <section class="card mt"><h2>ડેમો SMS આઉટબોક્સ (${gu(S.sms.length)})</h2>${smsTable(S.sms.slice(0, 40))}</section>
    <div class="g2 mt" style="align-items:start"><section class="card"><h2>પ્રવૃત્તિ (છેલ્લી ૨૦)</h2>${S.log.length ? `<ol class="tl">${S.log.slice(0, 20).map(l => `<li><time>${fmtDT(l.at)} · ${esc((ROLES[l.role] || {}).gu || (l.role === 'system' ? 'સિસ્ટમ' : l.role))}</time>${esc(l.text)}</li>`).join('')}</ol>` : `<div class="empty">${kolamEmpty()}<p>કોઈ પ્રવૃત્તિ નથી.</p></div>`}</section>
    <section class="card"><h2>ઓડિટ લોગ</h2><p class="small">નંબર જોવા, છાપવા, ડાઉનલોડ અને મંજૂરી ફેરફારની નોંધ હવે અલગ પાને છે — ${gu((S.audit || []).length)} નોંધ.</p><a class="btn" href="#/principal/audit">${icon('eyeOff')} ${L('ઓડિટ લોગ ખોલો', 'Open audit log')}</a></section></div>`;
  }
};
