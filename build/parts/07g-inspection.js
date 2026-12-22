// P15: local, human-entered inspection readiness; never a compliance certificate.
const INS_PATH='principal/inspection';
const INS_ITEMS=[
  ['attendance','હાજરી નોંધ','Attendance register','teacher'],
  ['assessment','પરીક્ષા નોંધ','Assessment records','teacher'],
  ['staff','સ્ટાફ નોંધ','Staff records','clerk'],
  ['facilities','શાળા સુવિધા','School facilities','principal'],
  ['drill','સુરક્ષા અભ્યાસ નોંધ','Safety drill record','principal'],
  ['office','કચેરી નોંધ','Office records','clerk']
];
const INS_STATUS={pending:['બાકી','Pending'],reviewed:['સમીક્ષા કરી','Reviewed'],na:['લાગુ નથી','Not applicable']};
const INS_EVIDENCE={none:['પુરાવા વગર','No evidence'],record:['નોંધ જોઈ','Record reviewed'],check:['સ્થળ તપાસ્યું','On-site check']};
const INS_OWNERS=['principal','teacher','clerk'];
const insDate=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const insFields=r=>r&&INS_OWNERS.includes(r.owner)&&typeof r.status==='string'&&typeof r.evidence==='string'&&Object.hasOwn(INS_STATUS,r.status)&&Object.hasOwn(INS_EVIDENCE,r.evidence)&&insDate(r.due)&&(r.status==='reviewed'?r.evidence!=='none':r.evidence==='none');
function insRecord(id) {
  const all=S.inspectionChecklist;
  if(all===undefined)return null;
  if(!all||typeof all!=='object'||Array.isArray(all))return false;
  if(!Object.hasOwn(all,id))return null;
  const r=all[id];
  return insFields(r)&&Number.isSafeInteger(r.rev)&&r.rev>0&&insDate(r.reviewDate)?r:false;
}
let insStore=null;
const insOptions=(map,value)=>Object.entries(map).map(([k,t])=>`<option value="${k}" ${k===value?'selected':''}>${esc(L(...t))}</option>`).join('');
const insLabel=(k)=>L(ROLES[k].gu,ROLES[k].en);
NAV.principal.splice(NAV.principal.map(x=>x[4]).lastIndexOf('office')+1,0,[INS_PATH,'તપાસની તૈયારી','Inspection readiness','check','office']);
VIEWS[INS_PATH]={title:'તપાસની તૈયારી',en:'Inspection readiness',render(){
  insStore=S;
  const cards=INS_ITEMS.map(([id,g,e,owner])=>{
    const r=insRecord(id);
    if(r===false)return `<section class="card mt"><h2>${L(g,e)}</h2><p>${L('નોંધ અમાન્ય છે; ફેરફાર બંધ.','Invalid record; editing disabled.')}</p></section>`;
    return `<section class="card mt"><h2>${L(g,e)}</h2><p class="small muted">${r?L('છેલ્લો ફેરફાર','Last update')+': '+fmtDate(r.reviewDate):L('હજી નોંધ નથી','Not recorded')}</p>
    <form data-form="insUpdate" data-item="${id}" data-rev="${r?.rev||0}">
    <div class="f"><label for="ins-owner-${id}">${L('જવાબદાર ભૂમિકા','Responsible role')}</label><select id="ins-owner-${id}" name="owner">${INS_OWNERS.map(k=>`<option value="${k}" ${k===(r?.owner||owner)?'selected':''}>${esc(insLabel(k))}</option>`).join('')}</select></div>
    <div class="f"><label for="ins-due-${id}">${L('લક્ષ્ય તારીખ','Target date')}</label><input required type="date" name="due" id="ins-due-${id}" value="${r?.due||today()}"></div>
    <div class="f"><label for="ins-status-${id}">${L('સ્થિતિ','Status')}</label><select id="ins-status-${id}" name="status">${insOptions(INS_STATUS,r?.status||'pending')}</select></div>
    <div class="f"><label for="ins-evidence-${id}">${L('સમીક્ષાનો આધાર','Evidence status')}</label><select id="ins-evidence-${id}" name="evidence">${insOptions(INS_EVIDENCE,r?.evidence||'none')}</select></div>
    <button class="btn pri" type="submit">${L('નોંધ સાચવો','Save record')}</button></form></section>`;
  }).join('');
  return pageHead(L('આચાર્ય','Principal'),L('તપાસની તૈયારી','Inspection readiness'),L('ફક્ત ડેમો માટે માનવીય સમીક્ષા. સત્તાવાર પ્રમાણપત્ર નથી.','Demo human review only. Not official certification.'))+
    `<p class="small">${L('સમીક્ષા માટે આધાર પસંદ કરો; બાકી અથવા લાગુ ન હોય તો પુરાવા વગર પસંદ કરો.','Select evidence for reviewed items; pending or not applicable must have no evidence.')}</p>`+cards;
}};
FORMS.insUpdate=(f,d)=>{
  if(!principalScope(INS_PATH)||insStore!==S)return;
  const id=f?.dataset?.item;
  if(!INS_ITEMS.some(x=>x[0]===id))return;
  const prior=insRecord(id);
  if(prior===false||String(prior?.rev||0)!==f.dataset.rev||!insFields(d)||prior?.rev===Number.MAX_SAFE_INTEGER)
    return toast(L('અમાન્ય અથવા જૂની નોંધ. ફરી ખોલો.','Invalid or stale record. Reopen the page.'),'bad');
  if(!principalWrite(()=>{
    if(S.inspectionChecklist===undefined)S.inspectionChecklist={};
    S.inspectionChecklist[id]={owner:d.owner,due:d.due,status:d.status,evidence:d.evidence,rev:(prior?.rev||0)+1,reviewDate:today()};
    audit('edit','inspection',id,{fields:['owner','due','status','evidence'],purpose:'demo readiness'});
    log('inspection.edit',L('તપાસની તૈયારી નોંધ','Inspection readiness record'),id);
  })){insStore=S;return;}
  rerender();toast(L('નોંધ સાચવી','Record saved'),'ok');
};
