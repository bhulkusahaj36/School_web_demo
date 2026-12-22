// Principal action centre: real queue model/view with deterministic domain fixtures.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const parts=path.join(__dirname,'../../build/parts'), read=name=>fs.readFileSync(path.join(parts,name),'utf8');
const approve=read('07b-approvals.js');
const src=approve.slice(approve.indexOf('const DPR_OPEN'),approve.indexOf('// Principal-only local transactions.'))+
  '\n'+read('07e-staffatt.js').split('\n').find(l=>l.startsWith('const pendingLeaves ='))+'\n'+read('07f-action-centre.js');
const ctx=vm.createContext({assert,console,lang:'en',L:(g,e)=>ctx.lang==='en'?e:g,gu:String,today:()=> '2026-12-14',
  isSchoolDay:()=>ctx.open,open:true,sectionToday:id=>ctx.recorded.includes(id)?{P:5,n:5}:null,recorded:['1A'],
  NAV:{principal:[['principal']]},VIEWS:{principal:{render:()=>'<div class="kpis">EXISTING</div>'}},
  principalScope:()=>ctx.allowed,allowed:true,fmtLong:String,fmtDate:String,esc:String,icon:()=>'',pageHead:(_,t)=>'<h1>'+t+'</h1>',
  SES:{present:false},DOCS:[],ROLES:{parent:{gu:'Parent'}},stu:()=>({name:'Demo'}),shortName:s=>s.name,money:String,
  daysBetween:(a,b)=>(new Date(b)-new Date(a))/86400000,sum:xs=>xs.reduce((a,b)=>a+b,0),RUBRIC:[],S:null});
vm.runInContext(src,ctx);
vm.runInContext(String.raw`
  const at='2026-12-14T09:00'; const history=[{at}];
  S={enquiries:[{id:'E1',status:'principal_review',history,docs:{},stdSought:2},{id:'E2',status:'doc_check',history}],
    concessions:[{id:'C1',status:'pending',at,studentId:'S0',type:'fee',amount:1},{id:'C2',status:'approved'}],
    applications:[{id:'J1',status:'shortlist',history,docs:{}},{id:'J2',status:'offer',history}],
    dataRequests:[
      {id:'D1',status:'submitted',at,due:'2026-12-13',role:'parent',type:'access'},
      {id:'D2',status:'in_review',at,due:'2026-12-14',role:'parent',type:'access'},
      {id:'D3',status:'submitted',at,due:'2026-02-30',role:'parent',type:'access'},
      {id:'D4',status:'approved',at,due:'2026-12-13',role:'parent',type:'access'}
    ],
    staffLeaves:[{status:'pending'},{status:'approved'},{status:'pending'}],leaves:[{status:'pending'},{status:'approved'}],
    settings:{concessionTypes:[]},sections:[{id:'5A',detailed:true},{id:'1A'},{id:'2A'},{id:'3A'}]};
  const before=JSON.stringify(S);
  const model=principalActionModel();
  assert.equal(model.total,10);assert.equal(model.overdue,1);assert.equal(model.due,1);
  assert.equal(model.studentLeaves,1);assert.equal(model.detailed,1);
  assert.equal(JSON.stringify(model.tasks.map(t=>t[4])),JSON.stringify([1,1,1,3,2,2]));
  assert.equal(NAV.principal[1][0],'principal/actions');
  const page=VIEWS['principal/actions'].render();
  assert.match(page,/data-action-total>10</);assert.match(page,/Overdue: 1 · Due today: 1/);
  assert.match(page,/href="#\/principal\/approvals\?k=priv"/);assert.match(page,/href="#\/principal#section-attendance"/);
  assert.match(page,/href="#\/principal\/leaveq"/);assert.ok(!page.includes('#/teacher'));
  assert.ok(!page.includes('D1'));assert.equal(JSON.stringify(S),before);
  assert.match(VIEWS.principal.render(),/data-action-total>10<.*EXISTING/);
  lang='gu';assert.match(VIEWS['principal/actions'].render(),/કાર્ય કેન્દ્ર/);
  allowed=false;assert.equal(VIEWS['principal/actions'].render(),'');allowed=true;
  S.enquiries[0].status='approved';S.concessions[0].status='approved';S.applications[0].status='offer';
  S.dataRequests.forEach(r=>r.status='completed');S.staffLeaves.forEach(l=>l.status='approved');open=false;
  assert.equal(principalActionModel().total,0);
  lang='en';const closed=VIEWS['principal/actions'].render();assert.match(closed,/No pending principal actions/);
  assert.match(closed,/School closed/);assert.match(closed,/data-student-leaves>1</);
`,ctx);
console.log('Principal action centre: pending status, counts, due dates, role guard, bilingual rendering, read-only state and closure PASS');

async function verifyPrincipalActions(page) {
  const snapshot=await page.evaluate(()=>({model:principalActionModel(),data:JSON.stringify(S)}));
  await page.locator('#main [data-action-link]').click();
  await page.locator('#main [data-action-centre]').waitFor();
  const result=await page.evaluate(()=>({
    count:+toAscii(document.querySelector('[data-action-total]').textContent),
    tasks:[...document.querySelectorAll('[data-task]')].map(el=>[el.dataset.task,+el.dataset.count,el.querySelector('a').getAttribute('href')]),
    scope:location.hash==='#/principal/actions'&&document.body.dataset.role==='principal',
    fits:document.documentElement.scrollWidth<=innerWidth+1, data:JSON.stringify(S)
  }));
  assert.equal(result.scope,true);assert.equal(result.fits,true);assert.equal(result.data,snapshot.data);
  assert.equal(result.count,snapshot.model.total);
  assert.deepEqual(result.tasks,snapshot.model.tasks.filter(t=>t[4]).map(t=>[t[0],t[4],t[3]]));
  if(result.tasks.length){
    const href=result.tasks[0][2];
    await page.locator('[data-task] a').first().click();
    await page.waitForFunction(expected=>location.hash===expected,href);
  }
}
module.exports={verifyPrincipalActions};
