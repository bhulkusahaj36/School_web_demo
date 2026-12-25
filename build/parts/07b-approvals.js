/* =========================================================
   V11-04 · Principal "મંજૂરીઓ" inbox (one list: admissions, concessions, hiring, privacy)
   ========================================================= */
const APPR_K = { all: 'બધી', adm: 'પ્રવેશ', conc: 'ફી રાહત', job: 'ભરતી', priv: 'ગોપનીયતા' };
const APPR_IC = { adm: 'form', conc: 'rupee', job: 'brief', priv: 'shield' };
const DPR_OPEN = ['submitted', 'in_review'];
const DPR_TYPE = { access: 'માહિતીની નકલ', correction: 'સુધારો', erasure: 'માહિતી કાઢવી', withdraw: 'મંજૂરી પાછી', grievance: 'ફરિયાદ', nominee: 'નોમિની' };
/* presentation mode: initials only (V11-14 sets SES.present) */
function pname(n) { n = String(n || ''); return SES.present ? n.split(/\s+/).filter(Boolean).map(w => Array.from(w)[0] + '.').join(' ') : n; }
function ageTxt(at) { const d = Math.max(0, daysBetween(String(at).slice(0, 10), today())); return d === 0 ? 'આજે' : gu(d) + ' દિવસથી'; }
function enqDocs(e) { const ks = DOCS.map(d => d[0]).filter(k => e.docs[k] !== 'na'); return { got: ks.filter(k => e.docs[k] === 'received').length, n: ks.length }; }
function apprItems() {
  const out = [];
  S.enquiries.filter(e => e.status === 'principal_review').forEach(e => { const d = enqDocs(e); out.push({ k: 'adm', id: e.id, at: e.history[e.history.length - 1].at, title: `${pname(e.childName)} — ધો. ${gu(e.stdSought)} પ્રવેશ`, ev: [[d.got === d.n ? 'ok' : 'warn', `દસ્તાવેજ ${gu(d.got)}/${gu(d.n)}`], ['', esc(e.village)]].concat(e.clerkNote ? [['info', 'કારકુન નોંધ']] : []), full: d.got === d.n }); });
  S.concessions.filter(c => c.status === 'pending').forEach(c => { const s = stu(c.studentId); const t = S.settings.concessionTypes.find(x => x.key === c.type); out.push({ k: 'conc', id: c.id, at: c.at, title: `${pname(shortName(s))} — ફી રાહત`, ev: [['acc', 'રકમ ' + money(c.amount)], ['', esc(t ? t.label : c.type)]], note: c.reason }); });
  S.applications.filter(a => ['shortlist', 'interview'].includes(a.status)).forEach(a => { const dk = Object.values(a.docs || {}); const rb = a.rubric ? sum(Object.values(a.rubric)) : null; out.push({ k: 'job', id: a.id, at: a.history[a.history.length - 1].at, title: `${pname(a.name)} — ${a.status === 'shortlist' ? L('ડેમો લેસન ગોઠવવો', 'Arrange demo lesson') : L('રૂબ્રિક અને પગાર', 'Rubric and salary')}`, ev: [[dk.every(x => x === 'received') ? 'ok' : 'warn', `દસ્તાવેજ ${gu(dk.filter(x => x === 'received').length)}/${gu(dk.length)}`], rb == null ? ['', 'રૂબ્રિક બાકી'] : ['info', `રૂબ્રિક ${gu(rb)}/${gu(RUBRIC.length * 10)}`], [a.conduct ? 'ok' : 'warn', a.conduct ? 'પોલીસ વેરિફિકેશન થયું' : 'પોલીસ વેરિફિકેશન જોડાતાં પહેલાં']] }); });
  (S.dataRequests || []).filter(r => DPR_OPEN.includes(r.status)).forEach(r => { out.push({ k: 'priv', id: r.id, at: r.at, title: `${DPR_TYPE[r.type] || r.type} — ${gu(r.id)}`, ev: [['', ROLES[r.role] ? ROLES[r.role].gu : r.role], [daysBetween(today(), r.due) < 15 ? 'bad' : 'warn', 'મુદત ' + fmtDate(r.due)]], note: r.details }); });
  return out.sort((a, b) => a.at < b.at ? 1 : -1);
}
function apprCount() { return apprItems().length; }
// Principal-only local transactions. Do not report success until persistence succeeds.
const principalScope = (...paths) => SES.role==='principal' && !LOCK.locked && !RESUME && paths.includes(route().path);
function principalWrite(fn) {
  const before=JSON.stringify(S), ui=UI.att, draft=S.attendanceDraft, rec=S.attendance?.['5A']?.[today()];
  try { if (fn()!==false && save()) return true; } catch(e) {}
  S=JSON.parse(before);
  if(ui?.draft===draft && draft) ui.draft=S.attendanceDraft; if(ui?.base===rec && rec) ui.base=S.attendance['5A'][today()];
  toast(L('ફેરફાર સાચવાયો નથી. ફરી પ્રયાસ કરો.','Change not saved. Try again.'),'bad'); return false;
}
let UNDO=null, apprToken=0, apprBatchReview=null, aggregateReview=null;
function principalInvalidate(){ UNDO=null; apprBatchReview=null; aggregateReview=null; }
function apprDo(label,fn) {
  if(!principalScope('principal/approvals')) return false;
  const before=JSON.stringify(S);
  if(!principalWrite(fn)) return false;
  const token=++apprToken, after=JSON.stringify(S);
  UNDO={before,after,store:S,token,until:Date.now()+5000};
  rerender();
  const box=$('#toasts'), el=document.createElement('div'); el.className='toast ok';
  el.innerHTML=`<span class="grow">${esc(label)}</span><button class="btn sm" data-act="apprUndo" data-token="${token}">${icon('undo')} પાછું લો</button>`; box.appendChild(el);
  setTimeout(()=>{ if(UNDO?.token===token) UNDO=null; el.remove(); },5000);
  return true;
}
ACT.apprUndo = el => {
  const u=UNDO;
  if(!principalScope('principal/approvals') || !u || String(u.token)!==el?.dataset?.token || Date.now()>u.until || u.store!==S || JSON.stringify(S)!==u.after)
    return toast(L('નિર્ણય બદલાયો છે. પાછો લઈ શકાતો નથી.','Decision changed. Undo unavailable.'),'bad');
  if(!principalWrite(()=>{const post=S; S=JSON.parse(u.before); S.audit=post.audit; S.log=post.log; S.meta.counters=post.meta.counters; audit('edit','approval',String(u.token),{purpose:'undo'});log('approval.undo',L('નિર્ણય પાછો લીધો','Decision undone'),String(u.token));})) { u.store=S; return; }
  UNDO=null; el.closest?.('.toast')?.remove(); rerender(); toast(L('નિર્ણય પાછો લીધો','Decision undone'),'ok');
};
const apprEligible=(k,id)=>['adm','conc','job','priv'].includes(k) && typeof id==='string' && /^[A-Za-z0-9_-]{1,64}$/.test(id) && ({adm:S.enquiries,conc:S.concessions,job:S.applications,priv:S.dataRequests}[k]||[]).filter(x=>x.id===id).length===1 && (
  k==='adm'? S.enquiries.some(e=>e.id===id && e.status==='principal_review'):
  k==='conc'? S.concessions.some(c=>c.id===id && c.status==='pending' && stu(c.studentId) && Number.isFinite(c.amount) && c.amount>0):
  k==='job'? S.applications.some(a=>a.id===id && ['shortlist','interview'].includes(a.status)):
  k==='priv'? S.dataRequests?.some(r=>r.id===id && DPR_OPEN.includes(r.status)):false);
function apprCard(it) {
  const rejId = 'rj-' + it.id; const open = UI.apprRej === it.id;
  const okBtn = it.k === 'job' ? (S.applications.find(a => a.id === it.id).status === 'shortlist' ? 'ડેમો લેસન ગોઠવો' : 'રૂબ્રિક ભરો') : 'મંજૂર';
  return `<li class="appr" data-k="${it.k}" data-id="${esc(it.id)}"><span class="appr-ic" aria-hidden="true">${icon(APPR_IC[it.k])}</span><div class="grow"><div class="row between"><b>${esc(it.title)}</b><span class="xs muted">${APPR_K[it.k]} · ${ageTxt(it.at)}</span></div>
    <div class="row" style="gap:6px;margin-top:4px">${it.ev.map(([c, t]) => `<span class="chip ${c}">${t}</span>`).join('')}</div>${it.note ? `<div class="small muted mt">${esc(String(it.note).slice(0, 140))}</div>` : ''}
    ${open ? `<div class="f mt"><label for="${rejId}" class="small">${L('નામંજૂરનું કારણ *', 'Reason for rejection *')} <span class="xs muted" id="${rejId}-c">૦/૧૪૦</span></label><input id="${rejId}" type="text" maxlength="140" data-inp="apprReason" data-id="${esc(it.id)}" autocomplete="off"></div><div class="row mt"><button class="btn sm danger" data-act="apprReject" data-id="${esc(it.id)}" data-k="${it.k}" disabled>${icon('x')} નામંજૂર કરો</button><button class="btn sm ghost" data-act="apprRejOpen" data-id="">રદ</button></div>`
    : `<div class="row mt"><button class="btn sm ok" data-act="apprOk" data-id="${esc(it.id)}" data-k="${it.k}">${icon('check')} ${okBtn}</button><button class="btn sm ghost" data-act="apprRejOpen" data-id="${esc(it.id)}">${icon('x')} નામંજૂર</button></div>`}</div></li>`;
}
VIEWS['principal/approvals'] = {
  title: 'મંજૂરીઓ', en: 'Approvals',
  render(q) {
    const k = APPR_K[q.get('k')] ? q.get('k') : 'all'; const all = apprItems(); const list = k === 'all' ? all : all.filter(x => x.k === k);
    const batch = all.filter(x => x.k === 'adm' && x.full);
    const doneC = S.concessions.filter(c => c.status !== 'pending');
    return pageHead('આચાર્ય', 'મંજૂરીઓ', 'એક જ યાદી — નવી ઉપર. નિર્ણય પછી ૫ સેકન્ડ સુધી "પાછું લો".') +
      `<div class="row chips-f" role="group" aria-label="પ્રકાર પ્રમાણે">${Object.entries(APPR_K).map(([x, t]) => { const n = x === 'all' ? all.length : all.filter(i => i.k === x).length; return `<a class="fchip" href="#/principal/approvals${x === 'all' ? '' : '?k=' + x}" aria-current="${x === k}">${t} <span class="n">${gu(n)}</span></a>`; }).join('')}</div>
      ${batch.length && (k === 'all' || k === 'adm') ? `<button class="btn mt" data-act="apprBatch">${icon('check')} દસ્તાવેજ પૂરા હોય તે બધા પ્રવેશ મંજૂર (${gu(batch.length)})</button>` : ''}
      <section class="card mt">${list.length ? `<ul class="list appr-list">${list.map(apprCard).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${icon('check')} આ યાદીમાં કંઈ બાકી નથી.</p></div>`}</section>
      ${k === 'conc' ? `<section class="card mt"><h2>ફી રાહત — નિર્ણય લીધેલી</h2>${doneC.length ? `<div class="tw"><table class="reg"><thead><tr><th>વિદ્યાર્થી</th><th>પ્રકાર</th><th class="num">રકમ</th><th>સ્થિતિ</th></tr></thead><tbody>${doneC.map(c => `<tr><td>${esc(pname(shortName(stu(c.studentId))))}</td><td>${esc((S.settings.concessionTypes.find(x => x.key === c.type) || {}).label || c.type)}</td><td class="num">${money(c.amount)}</td><td><span class="chip ${c.status === 'approved' ? 'ok' : 'bad'}">${c.status === 'approved' ? 'મંજૂર' : 'નામંજૂર'}</span></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${kolamEmpty()}<p>${L('હજી કોઈ નિર્ણય નથી.', 'No decisions yet.')}</p></div>`}<p class="xs muted mb0">રાહત માત્ર શિક્ષણ ફીમાં — બાકી હપ્તાઓમાં સમાયોજિત થાય છે.</p></section>` : ''}`;
  }
};
ACT.apprRejOpen = el => { if(!principalScope('principal/approvals')) return; UI.apprRej = el.dataset.id || null; rerender(); const i = UI.apprRej && $('#rj-' + UI.apprRej); if (i) i.focus(); };
INP.apprReason = el => { const n = el.value.trim().length; const b = el.closest('li').querySelector('[data-act=apprReject]'); if (b) b.disabled = !n; const c = $('#' + el.id + '-c'); if (c) c.textContent = gu(el.value.length) + '/૧૪૦'; };
function concDo(c, v, note) {
  const s=stu(c.studentId), led=ledger(c.studentId);
  if(c.status!=='pending'||!s||!['approved','rejected'].includes(v))return false;
  if(v==='approved'&&(!led||s.rte||s.leftOn||led.concession||S.concessions.some(x=>x!==c&&x.studentId===c.studentId&&x.status==='approved')||!Number.isSafeInteger(c.amount)||c.amount<1||c.amount>led.heads.tuition||!S.settings.concessionTypes.some(x=>x.key===c.type)))return false; c.status = v; c.decidedAt = nowISO(); c.note = String(note || '').slice(0, 140);
  if (v === 'approved' && !applyConcession(c.studentId, c)) toast(L('બધા હપ્તા ભરાઈ ગયા છે — રાહત આવતા વર્ષે ગણાશે', 'All instalments are paid — concession will be counted next year'));
  notify('clerk', 'concession', c.id, `ફી રાહત ${v === 'approved' ? 'મંજૂર' : 'નામંજૂર'}: ${shortName(s)}`, '#/clerk/concessions');
  if (c.studentId === 'S507') notify('parent', 'concession', c.id, 'ફી રાહત ' + (v === 'approved' ? 'મંજૂર' : 'નામંજૂર'), '#/parent/fees');
  log('concession.' + v, `ફી રાહત ${v === 'approved' ? 'મંજૂર' : 'નામંજૂર'} — ${shortName(s)} ${money(c.amount)}${note ? ' · કારણ: ' + note : ''}`, c.id);
  audit('edit', 'concession', c.id, { fields: ['status'], purpose: v });
}
function enqDo(e, v, note) {
  if (!moveEnq(e, v, note, 'principal')) return false; if (v !== 'approved') e.decisionNote = note;
  const sms = v === 'approved' ? 'પ્રવેશ મંજૂર. ફી ભરી પ્રવેશ નિશ્ચિત કરો.' : 'પ્રવેશ શક્ય નથી. કારણ: ' + note;
  sendSms(e.mobile, `આનંદવન શાળા (${gu(e.id)}): ${sms}`, 'enquiry');
  notify('clerk', 'admission', e.id, `આચાર્ય: ${e.childName} — ${ENQ_LABEL[v]}`, '#/clerk');
  log('admission.' + v, `${e.childName} — ${ENQ_LABEL[v]}${note ? ' · કારણ: ' + note : ''}`, e.id);
  audit('edit', 'enquiry', e.id, { fields: ['status'], purpose: v });
}
function dprStatus(r, st, reason, by) {
  r.status = st; if (reason) r.reason = String(reason).slice(0, 300); r.history.push({ at: nowISO(), status: st, by: by || SES.role, note: reason || '' });
  if (st === 'completed') dprApply(r);
  log('dpr.' + st, `ગોપનીયતા વિનંતી ${r.id} — ${DPR_ST[st] || st}${reason ? ' · ' + reason : ''}`, r.id);
  audit('data_request', 'dataRequest', r.id, { fields: ['status'], purpose: st, note: reason || '' });
  if (r.by === 'P507') notify('parent', 'privacy', r.id, `ગોપનીયતા વિનંતી ${gu(r.id)}: ${DPR_ST[st] || st}`, '#/parent/mydata');
}
const DPR_ST = { submitted: 'મળી', in_review: 'તપાસમાં', approved: 'મંજૂર — અમલ બાકી', completed: 'પૂર્ણ', partly_done: 'અંશતઃ પૂર્ણ', declined: 'અસ્વીકાર' };
/* approved correction updates the record; approved erasure clears optional fields only */
function dprApply(r) {
  const s = r.forStudent && stu(r.forStudent); if (!s) return;
  if (r.type === 'correction' && r.field === 'parentPhone' && r.newValue) s.parentPhone = String(r.newValue).replace(/[^\d ]/g, '').slice(0, 12);
  if (r.type === 'erasure') { if (S.health && S.health[s.id]) delete S.health[s.id]; const c = S.consents && S.consents[s.id]; if (c) ['health', 'photoInternal', 'photoWebsite', 'photoMedia'].forEach(k => { if (c.items[k].granted) { c.items[k] = { granted: false, at: nowISO(), by: 'C01', method: 'erasure' }; c.history.unshift({ at: nowISO(), key: k, granted: false, by: 'C01', note: r.id }); } }); s.aadhaar = ''; }
}
ACT.apprOk = el => {
  const id = el?.dataset?.id, k = el?.dataset?.k; if(!principalScope('principal/approvals') || !apprEligible(k,id)) return;
  if (k === 'job') { const a = S.applications.find(x => x.id === id); if (a.status === 'shortlist') { return apprDo(`${a.name}: ડેમો લેસન ${fmtDate(nextSchoolDay(today(), 2))} ૧૨:૩૦ — ડેમો SMS`, () => { if (!moveJob(a, 'interview', '', 'principal')) return false; a.slot = nextSchoolDay(today(), 2) + 'T12:30'; sendSms(a.mobile, `આનંદવન શાળા: ડેમો લેસન ${fmtDate(a.slot.slice(0, 10))} ૧૨:૩૦ વાગ્યે. અરજી ${gu(a.id)}.`, 'job'); log('job.interview', `${a.name} — ડેમો લેસન ${a.slot}`, a.id); audit('edit', 'application', a.id, { fields: ['status'], purpose: 'interview' }); }); } return ACT.jobOpen({ dataset: { id } }); }
  if (k === 'conc') { const c = S.concessions.find(x => x.id === id); return apprDo(`ફી રાહત મંજૂર — ${shortName(stu(c.studentId))}`, () => concDo(c, 'approved', '')); }
  if (k === 'adm') { const e = S.enquiries.find(x => x.id === id); return apprDo(`${e.childName}: પ્રવેશ મંજૂર`, () => enqDo(e, 'approved', '')); }
  if (k === 'priv') { const r = S.dataRequests.find(x => x.id === id); return apprDo(`${r.id}: મંજૂર — કારકુન અમલ કરશે`, () => { dprStatus(r, 'approved', '', 'principal'); notify('clerk', 'privacy', r.id, `ગોપનીયતા વિનંતી ${gu(r.id)} મંજૂર — અમલ કરો`, '#/clerk/privacy'); }); }
};
ACT.apprReject = el => {
  const id = el?.dataset?.id, k = el?.dataset?.k; if(!principalScope('principal/approvals') || !apprEligible(k,id)) return; const inp = $('#rj-' + id); const why = inp ? inp.value.trim() : '';
  if (!why || why.length>140) { if (inp) { inp.setAttribute('aria-invalid', 'true'); inp.focus(); } return; }
  if (k === 'conc') { const c = S.concessions.find(x => x.id === id); return apprDo('ફી રાહત નામંજૂર', () => concDo(c, 'rejected', why)); }
  if (k === 'adm') { const e = S.enquiries.find(x => x.id === id); return apprDo(`${e.childName}: નામંજૂર`, () => enqDo(e, 'rejected', why)); }
  if (k === 'job') { const a = S.applications.find(x => x.id === id); return apprDo(`${a.name}: અરજી નામંજૂર`, () => { if (!moveJob(a, 'rejected', why, 'principal')) return false; a.decisionNote = why; log('job.reject', `${a.name} — અસ્વીકાર · કારણ: ${why}`, a.id); audit('edit', 'application', a.id, { fields: ['status'], purpose: 'rejected' }); }); }
  if (k === 'priv') { const r = S.dataRequests.find(x => x.id === id); return apprDo(`${r.id}: અસ્વીકાર`, () => dprStatus(r, 'declined', why, 'principal')); }
};
ACT.apprBatch = () => {
  if(!principalScope('principal/approvals')) return;
  const list = apprItems().filter(x => x.k === 'adm' && x.full); if (!list.length) return;
  apprBatchReview={store:S,records:list.map(x=>[x.id,JSON.stringify(S.enquiries.find(e=>e.id===x.id))])};
  openDlg(L('દસ્તાવેજ પૂરા — પ્રવેશ મંજૂર કરો?', 'Documents complete — approve admission?'), `<p>આ ${gu(list.length)} અરજીઓના બધા જરૂરી દસ્તાવેજ જમા છે:</p><ul class="list">${list.map(x => `<li>${icon('form')}<span class="grow">${esc(x.title)}</span>${x.ev.slice(0, 1).map(([c, t]) => `<span class="chip ${c}">${t}</span>`).join('')}</li>`).join('')}</ul><p class="small muted">${L('દસ્તાવેજ બાકી હોય તેવી અરજીઓ આ યાદીમાં નથી — તે અલગથી જુઓ.', 'Applications with pending documents are not in this list — see them separately.')}</p>`,
    `<button class="btn ghost" data-act="closeDlg">રદ કરો</button><button class="btn pri" data-act="apprBatchGo">${icon('check')} ${gu(list.length)} મંજૂર કરો</button>`,{onClose:()=>{apprBatchReview=null;}});
};
ACT.apprBatchGo = () => {
  const review=apprBatchReview;
  if(!principalScope('principal/approvals') || !review || review.store!==S || !$('#dlg').open) return;
  const rows=review.records.map(([id,raw])=>S.enquiries.find(e=>e.id===id && e.status==='principal_review' && JSON.stringify(e)===raw));
  if(rows.some(e=>!e || enqDocs(e).n!==enqDocs(e).got)) { apprBatchReview=null; closeDlg(); toast(L('યાદી બદલાઈ છે. ફરી સમીક્ષા કરો.','Batch changed. Review again.'),'bad'); return; }
  if(apprDo(`${gu(rows.length)} પ્રવેશ મંજૂર`,()=>rows.every(e=>enqDo(e,'approved','')!==false))) { apprBatchReview=null; closeDlg(); }
  else review.store=S;
};
/* notice composer audience presets (bundled fix) */
ACT.audPreset = el => {
  if(!principalScope('principal/notices')) return;
  const f = el.closest('form'); const v = el.dataset.v; const set = { parents: ['parent'], std: ['parent'], staff: ['teacher', 'clerk', 'trustee'], public: ['public', 'parent'] }[v] || [];
  $$('input[name=audience]', f).forEach(i => { i.checked = set.includes(i.value); }); if (v !== 'std') $$('input[name=stds]', f).forEach(i => { i.checked = false; });
  $$('[data-act=audPreset]', f).forEach(b => b.setAttribute('aria-pressed', b === el)); if (v === 'std') { const s = $('input[name=stds]', f); if (s) s.focus(); }
};
