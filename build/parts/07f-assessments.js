/* Local, versioned assessment workflow. Exam keys are 'UT1' for 5A and '5B/UT1' for other classes with a roster. Numeric 0 is scored; null, A and E are distinct. */
const asKey=(sec,ex)=>sec&&sec!=='5A'&&hasRoster(sec)?sec+'/'+ex:ex;
const asSec=id=>String(id).includes('/')?id.split('/')[0]:'5A';
const asExam=id=>{const e=String(id).split('/').pop();return asKey(asSec(id),e)===id&&['UT1','SEM1'].includes(e)&&S.exams.find(x=>x.id===e);};
const asOwn=id=>SES.role==='teacher'&&MY_SECTION.teacher===asSec(id); // class teacher: whole mark sheet; others: own subjects
const asSubs=id=>SES.role==='teacher'?tSubs(ME.teacher,asSec(id)):SUBJ5;
const asAud=id=>asSec(id)+'/'+String(id).split('/').pop();
const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // Object.hasOwn needs WebView 93
const asRec=id=>asExam(id)&&hasOwn(S.assessments||{},id)?S.assessments[id]:undefined;
const asScope=role=>SES.role===role&&!LOCK.locked&&!RESUME&&route().path===(role==='teacher'?'teacher/marks':'principal/grades')&&(role!=='teacher'||!!mySec());
const asIDs=id=>roster(asSec(id)).map(s=>s.id);
const asMap=()=>S.assessments===undefined||S.assessments&&typeof S.assessments==='object'&&!Array.isArray(S.assessments);
const asCopy=x=>JSON.parse(JSON.stringify(x));
const asEqual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const asMax=n=>Number.isInteger(n)&&n>0&&n<=1000;
const asValue=(v,max)=>v===null||v==='A'||v==='E'||(Number.isInteger(v)&&v>=0&&v<=max);
const asLabel=v=>v==='A'?L('ગેરહાજર','Absent'):v==='E'?L('માફ','Excused'):L('બાકી','Missing');
const asMark=(v,max)=>Number.isInteger(v)?gu(v)+'/'+gu(max):asLabel(v);
function asBands(b) {
  return Array.isArray(b)&&b.length===DEFAULT_BANDS.length&&b.every((r,i)=>r?.grade===DEFAULT_BANDS[i].grade&&Number.isInteger(r.min)&&Number.isInteger(r.max)&&r.min>=0&&r.min<=r.max&&r.max===(i?b[i-1].min-1:100))&&b[b.length-1].min===0;
}
function asShape(d,complete=false) {
  return !!d&&d.v===1&&hasRoster(d.sec)&&d.teacher===ctOf(d.sec)&&asMax(d.max)&&asBands(d.bands)&&asEqual(d.subjects,SUBJ5)&&Array.isArray(d.ids)&&d.ids.length>0&&d.ids.every(id=>typeof id==='string'&&/^S\d+$/.test(id))&&new Set(d.ids).size===d.ids.length&&d.cells&&typeof d.cells==='object'&&Object.keys(d.cells).length===d.ids.length&&d.ids.every(id=>hasOwn(d.cells,id)&&Array.isArray(d.cells[id])&&d.cells[id].length===SUBJ5.length&&SUBJ5.every((_,i)=>hasOwn(d.cells[id],i)&&asValue(d.cells[id][i],d.max)&&(!complete||d.cells[id][i]!==null)));
}
function asPublished(id) {
  const r=asRec(id);
  if(!hasOwn(r||{},'published'))return undefined;
  const p=r.published;
  return asShape(p,true)&&p.exam===id&&p.sec===asSec(id)&&p.ay===S.meta.ay&&Number.isSafeInteger(p.version)&&p.version>0&&p.by===ME.principal&&typeof p.at==='string'?p:null;
}
function asLegacy(id,sub,sid) {
  const x=S.marks?.[asSec(id)]?.[asExam(id)?.id]?.[sub],v=x?.byStudent?.[sid];
  return asMax(x?.max)&&Number.isInteger(v)&&v>=0&&v<=x.max?{v,max:x.max}:{v:null,max:asExam(id)?.max||0};
}
function asBase(id) { return fnv1a32(JSON.stringify([asRec(id)?.published||null,S.marks?.[asSec(id)]?.[asExam(id)?.id]||null])); }
function asDraftValid(id,r=asRec(id)) {
  const d=r?.draft;
  return asMap()&&Number.isSafeInteger(r?.rev)&&r.rev>0&&asShape(d)&&d.exam===id&&d.sec===asSec(id)&&d.ay===S.meta.ay&&['draft','review','returned'].includes(d.phase)&&Number.isInteger(d.base)&&typeof d.at==='string'&&typeof d.reason==='string'&&d.reason.length<=160;
}
function asCurrent(id,r=asRec(id)) {
  const d=r?.draft;
  return asDraftValid(id,r)&&asMax(asExam(id)?.max)&&d.max===asExam(id).max&&asEqual(d.ids,asIDs(id))&&asEqual(d.bands,S.settings.gradeBands)&&d.base===asBase(id)&&asPublished(id)!==null;
}
const asReady=d=>asShape(d,true);
const asMissing=(d,subs=SUBJ5)=>d.ids.reduce((n,id)=>n+d.cells[id].filter((v,i)=>v===null&&subs.includes(SUBJ5[i])).length,0);
const asGrade=(p,b)=>b.find(x=>p>=x.min&&p<x.max+1)?.grade||'—';
function assessmentResult(sid,id,draft) {
  const pub=asPublished(id),d=draft||pub,legacy=!draft&&pub===undefined,band=d?.bands||S.settings.gradeBands;
  let got=0,max=0,scored=0,missing=0;
  const subs=SUBJ5.map((sub,i)=>{
    const {v,max:mx}=legacy?asLegacy(id,sub,sid):{v:d?.cells?.[sid]?.[i]??null,max:d?.max||asExam(id)?.max||0};
    const val=asValue(v,mx)?v:null;
    if(Number.isInteger(val)&&asMax(mx)){got+=val;max+=mx;scored++;}else if(val===null)missing++;
    return {sub,v:typeof val==='number'?val:null,status:val,max:mx,g:Number.isInteger(val)&&asMax(mx)&&asBands(band)?asGrade(val*100/mx,band):'—'};
  });
  const pct=max?got*100/max:null;
  return {subs,got,max,pct,g:!missing&&pct!==null&&asBands(band)?asGrade(pct,band):'—',scored,missing,source:draft?'draft':legacy?'legacy':pub?'published':'unavailable',version:pub?.version};
}
const asSource=r=>r.source==='legacy'?L('જૂનું ડેમો પરિણામ','Legacy demo result'):r.source==='published'?L('પ્રકાશિત','Published')+' v'+gu(r.version):L('પરિણામ ઉપલબ્ધ નથી','Result unavailable');
const asTotal=r=>r.max?gu(r.got)+'/'+gu(r.max):'—';
const asCoverage=r=>L('ગુણ નોંધાયા','Scored')+' '+gu(r.scored)+'/'+gu(SUBJ5.length);
function asError(){toast(L('ગુણપત્રક બદલાયું અથવા માન્ય નથી. ફરી ખોલો.','Assessment changed or is invalid. Reopen it.'),'bad');}
function asToken(el,role) {
  const id=el?.dataset?.exam,r=asRec(id);
  return asScope(role)&&asExam(id)&&(role!=='teacher'||asSec(id)===mySec())&&String(r?.rev||0)===el?.dataset?.rev&&id;
}
const asData=(id,r)=>'data-exam="'+esc(id)+'" data-rev="'+(r?.rev||0)+'"';
function asWrite(fn) { try { if(readStoreRaw()!==storeRaw){asError();return false;} }catch(e){toast(L('ડેટા વાંચી શકાતો નથી.','Storage unavailable.'),'bad');return false;}return principalWrite(fn); }
function asBump(r) { r.rev=(r.rev||0)+1; }
ACT.asStart=el=>{
  const id=asToken(el,'teacher'),r=id&&asRec(id),e=id&&asExam(id);
  if(!id||!asMap()||!asMax(e.max)||!asBands(S.settings.gradeBands)||asPublished(id)===null||!asIDs(id).length||r?.draft&&!asOwn(id)||r&&(!Number.isSafeInteger(r.rev)||r.rev<=0))return asError();
  if(r?.draft&&asCurrent(id,r))return;
  const before=r,old=r?.rev||0;
  const start=()=>{
    if(!asScope('teacher')||!asMap()||asRec(id)!==before||(asRec(id)?.rev||0)!==old)return asError();
    const ids=asIDs(id),pub=asPublished(id),max=asExam(id)?.max;
    if(!asMax(max)||!asBands(S.settings.gradeBands)||pub===null||!ids.length)return asError();
    const d={v:1,sec:asSec(id),exam:id,ay:S.meta.ay,teacher:ctOf(asSec(id)),max,bands:asCopy(S.settings.gradeBands),subjects:[...SUBJ5],ids,base:asBase(id),phase:'draft',at:nowISO(),reason:'',
      cells:Object.fromEntries(ids.map(sid=>[sid,SUBJ5.map((sub,i)=>{const x=asLegacy(id,sub,sid),a=pub?(pub.max===max?pub.cells?.[sid]?.[i]??null:null):x.max===max?x.v:null;return asValue(a,max)?a:null;})]))};
    if(!asShape(d))return asError();
    if(asWrite(()=>{const q=(S.assessments||(S.assessments={}))[id]=r||{rev:0};q.draft=d;asBump(q);}))rerender();
  };
  confirmDlg(L('ડ્રાફ્ટ બનાવો?','Create draft?'),r?.draft?L('જૂનો ડ્રાફ્ટ કાઢીને પ્રકાશિત પરિણામથી શરૂ કરો.','Discard the stale draft and restart from the published result.'):L('હાલના પરિણામની નકલ. સમીક્ષા પહેલાં બધા ગુણ તપાસો.','Copy the current result. Check every mark before review.'),L('ચાલુ રાખો','Continue'),start);
};
function asParse(s,max) {
  const v=toAscii(String(s)).trim().toUpperCase();
  return v===''?null:v==='A'||v==='E'?v:/^\d{1,4}$/.test(v)&&asValue(+v,max)?+v:undefined;
}
const asInput=v=>v===null?'':typeof v==='number'?gu(v):v;
function asEdit(id,r,entries) {
  if(!asScope('teacher')||!asMap()||!asCurrent(id,r)||r!==asRec(id)||!['draft','returned'].includes(r.draft.phase)||!entries.length||entries.some(([sid,i,v])=>!r.draft.ids.includes(sid)||!Number.isInteger(i)||i<0||i>=SUBJ5.length||!asSubs(id).includes(SUBJ5[i])||!asValue(v,r.draft.max)))return false;
  return asWrite(()=>{entries.forEach(([sid,i,v])=>r.draft.cells[sid][i]=v);r.draft.phase='draft';r.draft.at=nowISO();asBump(r);});
}
function asRefresh(id) {
  const r=asRec(id),d=r.draft;
  $$('#main [data-exam]').forEach(el=>{if(el.dataset.exam===id)el.dataset.rev=r.rev;});
  d.ids.forEach(sid=>{const t=$('#as-tot-'+sid);if(t){const x=assessmentResult(sid,id,d);t.textContent=asTotal(x)+' · '+x.g;}});
  const m=$('#mfill');if(m)m.textContent=L('બાકી ગુણ','Missing marks')+' '+gu(asMissing(d,asSubs(id)));
  const s=$('#as-stage');if(s)s.textContent=L('ડ્રાફ્ટ · આ ઉપકરણમાં સાચવ્યો','Draft · saved on this device');
}
CHG.mark=el=>{
  const id=asToken(el,'teacher'),r=id&&asRec(id),sid=el.dataset.s,i=SUBJ5.indexOf(el.dataset.sub),d=r?.draft;
  if(!id||!asCurrent(id,r)||!d.ids.includes(sid)||i<0)return asError();
  const v=asParse(el.value,d.max);
  if(v===undefined||!asEdit(id,r,[[sid,i,v]])){el.setAttribute('aria-invalid','true');el.value=asInput(asRec(id)?.draft?.cells?.[sid]?.[i]??null);return toast(L('માન્ય ગુણ, A, E અથવા ખાલી લખો. સાચવ્યા નથી.','Enter a valid mark, A, E or blank. Not saved.'),'bad');}
  el.value=asInput(v);el.removeAttribute('aria-invalid');asRefresh(id);
};
function asPaste(ev) {
  const el=ev.target,raw=ev.clipboardData?.getData('text')||'';
  if(!el.matches?.('[data-chg=mark]')||!/[\r\n]/.test(raw))return;
  ev.preventDefault();
  const id=asToken(el,'teacher'),r=id&&asRec(id),d=r?.draft,i=SUBJ5.indexOf(el.dataset.sub),start=d?.ids?.indexOf(el.dataset.s)??-1;
  if(!id||!asCurrent(id,r)||i<0||start<0)return asError();
  const lines=raw.replace(/\r\n/g,'\n').split('\n');if(lines[lines.length-1]==='')lines.pop();
  const entries=lines.map((s,j)=>[d.ids[start+j],i,asParse(s,d.max)]);
  // A blank line must not erase a recorded mark; clear a single cell by hand instead.
  if(start+lines.length<=d.ids.length&&entries.some(([sid,k,v])=>v===null&&d.cells[sid][k]!==null))return toast(L('કોઈ ગુણ સાચવ્યા નથી. ખાલી લીટી નોંધાયેલા ગુણ ભૂંસી નાખત.','No marks saved. A blank line would erase a recorded mark.'),'bad');
  if(start+lines.length>d.ids.length||!asEdit(id,r,entries))return toast(L('કોઈ ગુણ સાચવ્યા નથી. કૉલમ તપાસો.','No marks saved. Check the pasted column.'),'bad');
  rerender();
}
ACT.asDiscard=el=>{
  const id=asToken(el,'teacher'),r=id&&asRec(id);
  if(!id||!asOwn(id)||!r?.draft||r.draft.phase==='review')return asError();
  const rev=r.rev;confirmDlg(L('ડ્રાફ્ટ કાઢવો?','Discard draft?'),L('પ્રકાશિત પરિણામ યથાવત્ રહેશે.','The published result remains unchanged.'),L('ડ્રાફ્ટ કાઢો','Discard draft'),()=>{
    if(asScope('teacher')&&asOwn(id)&&asRec(id)===r&&r.rev===rev&&r.draft.phase!=='review'&&asWrite(()=>{delete r.draft;asBump(r);}))rerender();
  },true);
};
ACT.asReview=el=>{
  const id=asToken(el,'teacher'),r=id&&asRec(id);
  if(id&&!asOwn(id))return asError();
  if(!id||!asCurrent(id,r)||!['draft','returned'].includes(r.draft.phase)||!asReady(r.draft))return toast(L('બધા ગુણ અથવા સ્થિતિ નોંધો.','Record every mark or status before review.'),'bad');
  const rev=r.rev;confirmDlg(L('સમીક્ષા માટે મોકલવું?','Send for review?'),L('પ્રકાશિત થાય ત્યાં સુધી વાલીને ફેરફાર દેખાશે નહીં.','Families will not see changes until publication.'),L('મોકલો','Send'),()=>{
    if(!asScope('teacher')||!asOwn(id)||asRec(id)!==r||r.rev!==rev||!asCurrent(id,r)||!asReady(r.draft)||!['draft','returned'].includes(r.draft.phase))return asError();
    if(asWrite(()=>{r.draft.phase='review';r.draft.reason='';r.draft.at=nowISO();asBump(r);audit('submit','assessment',asAud(id),{note:'v'+r.rev});notify('principal','assessment',id,L('ગુણપત્રક સમીક્ષા બાકી','Assessment review pending')+' · '+secLabel(asSec(id)),'#/principal/grades');}))rerender();
  });
};
ACT.asReturn=el=>{
  const id=asToken(el,'principal'),r=id&&asRec(id),reason=$('#as-return-'+asAud(id).replace('/','-'))?.value.trim()||'';
  if(!id||!asDraftValid(id,r)||r.draft.phase!=='review'||!reason||reason.length>160)return toast(L('કારણ જરૂરી છે (૧૬૦ અક્ષર).','Enter a return reason (160 characters).'),'bad');
  if(asWrite(()=>{r.draft.phase='returned';r.draft.reason=reason;r.draft.at=nowISO();asBump(r);audit('return','assessment',asAud(id),{note:'v'+r.rev});notify('teacher','assessment',id,L('ગુણપત્રક સુધારવા પાછું આવ્યું','Assessment returned for revision')+' · '+secLabel(asSec(id)),'#/teacher/marks',undefined,ctOf(asSec(id)));}))rerender();
};
ACT.asPublish=el=>{
  const id=asToken(el,'principal'),r=id&&asRec(id);
  if(!id||!asCurrent(id,r)||r.draft.phase!=='review'||!asReady(r.draft))return asError();
  const rev=r.rev;confirmDlg(L('પરિણામ પ્રકાશિત કરવું?','Publish results?'),L('આ સમીક્ષિત સંસ્કરણ વાલી અને વિદ્યાર્થીને દેખાશે.','This reviewed version will be visible to families and students.'),L('પ્રકાશિત કરો','Publish'),()=>{
    if(!asScope('principal')||asRec(id)!==r||r.rev!==rev||!asCurrent(id,r)||r.draft.phase!=='review'||!asReady(r.draft))return asError();
    if(asWrite(()=>{const version=(r.published?.version||0)+1,{phase,reason,base,...p}=asCopy(r.draft);r.published={...p,version,by:ME.principal,at:nowISO()};delete r.draft;asBump(r);audit('publish','assessment',asAud(id),{note:'v'+version});/* the demo parent and student belong to 5-અ */ (asSec(id)==='5A'?['teacher','parent','student']:['teacher']).forEach(role=>notify(role,'assessment',id,L('ગુણપત્રક પ્રકાશિત','Results published'),'#/'+role+(role==='teacher'?'/marks':'/results'),undefined,role==='teacher'?ctOf(asSec(id)):undefined));}))rerender();
  });
};
const asTitle=()=>L('ગુણ અને પરિણામ','Marks & results');
const asPhase=d=>d.phase==='review'?L('સમીક્ષા બાકી','Awaiting review'):d.phase==='returned'?L('સુધારવા પાછું આવ્યું','Returned for revision'):L('ડ્રાફ્ટ · સાચવ્યો','Draft · saved');
function asTable(id,r,edit=false,one='') {
  const d=r?.draft,ex=asExam(id),data=asData(id,r),full=SES.role!=='teacher'||asOwn(id),subs=(one?[one]:asSubs(id)).map(x=>SUBJ5.indexOf(x));
  const ids=d?.ids||asIDs(id),cell=(sid,i)=>{
    if(!edit){const x=assessmentResult(sid,id,d).subs[i];return esc(asMark(x.status,x.max));}
    return '<input type="text" autocomplete="off" inputmode="text" maxlength="4" data-chg="mark" '+data+' data-s="'+esc(sid)+'" data-sub="'+esc(SUBJ5[i])+'" aria-label="'+esc(shortName(stu(sid))+' '+subL(SUBJ5[i]))+'" value="'+esc(asInput(d.cells[sid][i]))+'" style="width:68px;min-height:44px;text-align:center">';
  };
  return '<div class="tw"><table id="'+(one?'m1':'mgrid')+'" class="reg"><thead><tr><th>'+L('રોલ · નામ','Roll · name')+'</th>'+subs.map(i=>'<th>'+esc(subL(SUBJ5[i]))+' / '+gu(d?.max||ex.max)+'</th>').join('')+(full?'<th>'+L('કુલ · ગ્રેડ','Total · grade')+'</th><th>'+L('પ્રકાશિત પત્રક','Published report')+'</th>':'')+'</tr></thead><tbody>'+ids.map(sid=>{const s=stu(sid),x=assessmentResult(sid,id,d);return '<tr><td>'+esc(gu(s?.roll||'')+' · '+(s?shortName(s):sid))+'</td>'+subs.map(i=>'<td>'+cell(sid,i)+'</td>').join('')+(full?'<td id="as-tot-'+esc(sid)+'">'+asTotal(x)+' · '+x.g+'</td><td>'+(s?'<button class="btn sm ghost" data-act="report" data-id="'+esc(sid)+'">'+L('પત્રક','Report')+'</button>':'—')+'</td>':'')+'</tr>';}).join('')+'</tbody></table></div>';
}
VIEWS['teacher/marks']={title:'ગુણ અને પરિણામ',en:'Marks & results',render(){
  if(SES.role==='teacher'&&!mySec())return noClassPage('ગુણ અને પરિણામ','Marks & results');
  const ex=asExam(UI.marksEx)||asExam('SEM1')||asExam('UT1');if(!asScope('teacher')||!ex)return '';
  const sec=mySec(),id=asKey(sec,ex.id),r=asRec(id),d=r?.draft,data=asData(id,r),own=asOwn(id),subs=asSubs(id),head=pageHead(secLabel(sec),asTitle(),(own?'':L('માત્ર આપના વિષય','Your subjects only')+': '+subs.map(subL).join(', ')+' · ')+L('પ્રકાશિત પરિણામથી અલગ ડ્રાફ્ટ','Drafts are separate from published results'));
  const pick='<label for="mx">'+L('પરીક્ષા','Exam')+'</label><select id="mx" data-chg="marksEx">'+S.exams.filter(e=>asExam(e.id)).map(e=>'<option value="'+esc(e.id)+'" '+(e.id===ex.id?'selected':'')+'>'+esc(e.label)+'</option>').join('')+'</select>';
  if(!d||!asCurrent(id,r))return head+'<section class="card">'+pick+'<p>'+ (d?L('જૂનો ડ્રાફ્ટ માન્ય નથી. પ્રકાશિત પરિણામ બદલાયું નથી.','Stale draft. Published results are unchanged.'):asSource(assessmentResult(asIDs(id)[0],id)))+'</p>'+(d&&!own?'<p>'+L('વર્ગશિક્ષક નવો ડ્રાફ્ટ શરૂ કરશે.','The class teacher will start a new draft.')+'</p>':'<button class="btn pri" data-act="asStart" '+data+'>'+L('ડ્રાફ્ટ બનાવો','Create draft')+'</button>')+'</section>'+asTable(id,null);
  const edit=d.phase!=='review',one=!edit?'':subs.length===1?subs[0]:subs.includes(UI.marksOne)?UI.marksOne:'';
  return head+'<section class="card">'+pick+'<p id="as-stage" role="status">'+asPhase(d)+'</p>'+(d.reason?'<p data-i18n="skip">'+esc(d.reason)+'</p>':'')+
    (edit?'<p>'+L('૦ સહિત ગુણ; A = ગેરહાજર, E = માફ, ખાલી = બાકી.','Enter a score including 0; A = absent, E = excused, blank = missing.')+'</p>'+(subs.length===1?'':'<label for="m1s">'+L('વિષય','Subject')+'</label><select id="m1s" data-chg="marksSub"><option value="">'+L('બધા વિષય','All subjects')+'</option>'+subs.map(s=>'<option value="'+esc(s)+'" '+(s===UI.marksOne?'selected':'')+'>'+esc(subL(s))+'</option>').join('')+'</select>'):'')+'</section>'+
    asTable(id,r,edit,one)+'<div class="row mt"><span role="status" id="mfill">'+L('બાકી ગુણ','Missing marks')+' '+gu(asMissing(d,subs))+'</span>'+(edit&&!own?'<span class="small muted">'+L('ગુણ આપમેળે સચવાય છે. વર્ગશિક્ષક સમીક્ષા માટે મોકલશે.','Marks save as you type. The class teacher sends them for review.')+'</span>':'')+(edit&&own?'<button class="btn pri" data-act="asReview" '+data+'>'+L('સમીક્ષા માટે મોકલો','Send for review')+'</button><button class="btn ghost" data-act="asDiscard" '+data+'>'+L('ડ્રાફ્ટ કાઢો','Discard draft')+'</button>':'')+'</div>';
},after(){const m=$('#m1')||$('#mgrid');if(!m)return;const cols=$$('tbody tr:first-child input',m).length;if(m.id==='m1')m.addEventListener('paste',asPaste);m.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.matches('[data-chg=mark]'))return;e.preventDefault();const ins=$$('input[data-chg=mark]',m);(ins[ins.indexOf(e.target)+cols]||e.target).focus();});}};
CHG.marksEx=el=>{if(asScope('teacher')&&asExam(el.value)){UI.marksEx=el.value;rerender();}};
CHG.marksSub=el=>{if(asScope('teacher')&&(el.value===''||SUBJ5.includes(el.value))){UI.marksOne=el.value;rerender();}};
function asReviewPanel() {
  if(!asScope('principal'))return '';
  return '<section class="card mt"><h2>'+L('ગુણપત્રક સમીક્ષા','Assessment review')+'</h2><p>'+L('અન્ય વર્ગના વિગતવાર ગુણ ઉપલબ્ધ નથી.','Detailed results are not available for other classes.')+'</p>'+
  Object.keys(S.attendance).flatMap(sec=>S.exams.filter(ex=>asExam(ex.id)).map(ex=>({sec,ex}))).map(({sec,ex})=>{
    const id=asKey(sec,ex.id),label=secLabel(sec)+' · '+ex.label,r=asRec(id),d=r?.draft,data=asData(id,r);
    if(!d||d.phase!=='review')return '<p>'+esc(label)+' · '+L('સમીક્ષા બાકી નથી','No review pending')+'</p>';
    if(!asDraftValid(id,r))return '<p>'+esc(label)+' · '+L('ડ્રાફ્ટ માન્ય નથી','Invalid draft')+'</p>';
    const ready=asCurrent(id,r)&&asReady(d);
    return '<section class="mt"><h3>'+esc(label)+'</h3>'+(!ready?'<p class="err">'+L('ડ્રાફ્ટ બદલાયો છે — પ્રકાશિત ન કરો.','Draft is stale — publication blocked.')+'</p>':'')+asTable(id,r)+'<label for="as-return-'+asAud(id).replace('/','-')+'">'+L('પાછું મોકલવાનું કારણ','Return reason')+'</label><input id="as-return-'+asAud(id).replace('/','-')+'" maxlength="160" autocomplete="off"><div class="row mt"><button class="btn ghost" data-act="asReturn" '+data+'>'+L('સુધારવા પાછું મોકલો','Return for revision')+'</button><button class="btn pri" data-act="asPublish" '+data+' '+(ready?'':'disabled')+'>'+L('પ્રકાશિત કરો','Publish')+'</button></div></section>';
  }).join('')+'</section>';
}
