// Read-only principal queue: existing workflows own every decision and write.
function principalActionModel() {
  const day=today(), open=isSchoolDay(day), approvals=apprItems();
  const missing=open?S.sections.filter(s=>!sectionToday(s.id)):[];
  const tasks=[
    ['adm','પ્રવેશ સમીક્ષા','Admissions review','#/principal/approvals?k=adm',0],
    ['conc','ફી રાહત','Fee relief','#/principal/approvals?k=conc',0],
    ['job','ભરતી સમીક્ષા','Recruitment review','#/principal/approvals?k=job',0],
    ['priv','ગોપનીયતા વિનંતીઓ','Privacy requests','#/principal/approvals?k=priv',0],
    ['staff','કર્મચારી રજા','Staff leave','#/principal/leaveq',pendingLeaves().length],
    ['section','વર્ગની હાજરી','Class attendance','#/principal#section-attendance',missing.filter(s=>!s.detailed).length]
  ];
  const validDate=d=>typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
  const deadlines=(S.dataRequests||[]).filter(r=>DPR_OPEN.includes(r.status)&&validDate(r.due)).map(r=>r.due);
  approvals.forEach(a=>{const task=tasks.find(t=>t[0]===a.k);if(task)task[4]++;});
  return {tasks,total:tasks.reduce((n,t)=>n+t[4],0),overdue:deadlines.filter(d=>d<day).length,due:deadlines.filter(d=>d===day).length,
    studentLeaves:S.leaves.filter(l=>l.status==='pending').length,detailed:missing.filter(s=>s.detailed).length,open};
}
const actionCentreLabel=()=>L('કાર્ય કેન્દ્ર','Action centre');
const actionNumber=n=>L(gu(n),String(n));
NAV.principal.splice(1,0,['principal/actions','કાર્ય કેન્દ્ર','Action centre','check','today']);
VIEWS['principal/actions']={
  title:'કાર્ય કેન્દ્ર',en:'Action centre',
  render(){
    if(!principalScope('principal/actions')) return '';
    const m=principalActionModel(), rows=m.tasks.filter(t=>t[4]);
    return pageHead(fmtLong(today()),actionCentreLabel(),L('નિર્ણય માટે સંબંધિત પાનું ખોલો.','Open the relevant workflow to act.'))+
      `<section class="card" data-action-centre><h2>${L('તમારી કાર્યવાહી બાકી','Pending principal actions')}: <span data-action-total>${actionNumber(m.total)}</span></h2>${rows.length?`<ul class="list">${rows.map(([k,g,e,href,n])=>`<li class="row" data-task="${k}" data-count="${n}"><div class="grow"><b>${L(g,e)} · ${actionNumber(n)}</b>${k==='priv'?`<div class="small" data-task-deadlines>${L('મુદત વીતી','Overdue')}: ${actionNumber(m.overdue)} · ${L('આજે મુદત','Due today')}: ${actionNumber(m.due)}</div>`:''}</div><a class="btn" href="${href}" aria-label="${L(g,e)}">${L('ખોલો','Open')}</a></li>`).join('')}</ul>`:`<p>${L('તમારી કોઈ કાર્યવાહી બાકી નથી.','No pending principal actions.')}</p>`}</section>
      <section class="card mt" data-action-monitor><h2>${L('વર્ગશિક્ષક પાસે બાકી','Pending with class teachers')}</h2><p>${L('વિદ્યાર્થી રજા અરજીઓ','Student leave requests')}: <b data-student-leaves>${actionNumber(m.studentLeaves)}</b></p><p class="mb0">${L('વિગતવાર વર્ગ હાજરી','Detailed class attendance')}: <b data-detailed-attendance>${m.open?actionNumber(m.detailed):L('આજે રજા','School closed')}</b></p></section>`;
  }
};
{
  const renderPrincipal=VIEWS.principal.render;
  VIEWS.principal.render=function(q){
    const html=renderPrincipal.call(this,q), count=principalActionModel().total;
    return html.replace('<div class="kpis">',`<div class="kpis"><a class="kpi acc" href="#/principal/actions" data-action-link><div class="k">${actionCentreLabel()}</div><div class="v" data-action-total>${actionNumber(count)}</div><div class="s">${L('તમારી કાર્યવાહી બાકી','Pending principal actions')}</div></a>`);
  };
}
