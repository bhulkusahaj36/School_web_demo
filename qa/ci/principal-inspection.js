// Verify P15 using the actual readiness code and current local transaction helper.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../../build/parts',f),'utf8');
const helper=read('07b-approvals.js').split('const principalScope')[1].split('let UNDO')[0];
const c=vm.createContext({assert,console,UI:{},LOCK:{locked:false},RESUME:false,SES:{role:'principal'},
  NAV:{principal:[['principal','p','P','check','office']]},VIEWS:{},FORMS:{},ROLES:{principal:{gu:'આચાર્ય',en:'Principal'},teacher:{gu:'શિક્ષક',en:'Teacher'},clerk:{gu:'કારકુન',en:'Clerk'}},
  S:{audit:[],log:[]},currentPath:'principal/inspection',route:()=>({path:c.currentPath}),today:()=> '2026-12-22',
  lang:'en',L:(g,e)=>c.lang==='en'?e:g,esc:String,fmtDate:String,pageHead:(...a)=>a.join(' '),
  audit:(...a)=>c.S.audit.push(a),log:(...a)=>c.S.log.push(a),toasts:[],toast:(...a)=>c.toasts.push(a),
  fail:false,save:()=>{if(c.fail)return false;c.disk=JSON.stringify(c.S);return true;},
  rerender:()=>c.VIEWS['principal/inspection'].render()
});
vm.runInContext('const principalScope'+helper+read('07g-inspection.js'),c);
vm.runInContext(`
const view=VIEWS[INS_PATH], form=(rev=0,id='attendance')=>({dataset:{rev:String(rev),item:id}});
const data={owner:'teacher',due:'2026-12-30',status:'reviewed',evidence:'record'};
const snapshot=JSON.stringify(S);
assert.match(view.render(),/Not official certification/);
assert.equal(JSON.stringify(S),snapshot);
lang='gu';assert.match(view.render(),/સત્તાવાર પ્રમાણપત્ર નથી/);lang='en';
for(const bad of [{...data,owner:'trustee'},{...data,status:['reviewed']},{...data,evidence:'none'},{...data,due:'2026-02-30'},{...data,status:'__proto__'},{...data,status:'pending'}]){FORMS.insUpdate(form(),bad);assert.equal(JSON.stringify(S),snapshot);}
FORMS.insUpdate(form(0,'unknown'),data);assert.equal(JSON.stringify(S),snapshot);
for(const r of ['teacher','parent','clerk','trustee','student']){SES.role=r;FORMS.insUpdate(form(),data);assert.equal(JSON.stringify(S),snapshot);}SES.role='principal';
LOCK.locked=true;FORMS.insUpdate(form(),data);LOCK.locked=false;RESUME=true;FORMS.insUpdate(form(),data);RESUME=false;
currentPath='principal';FORMS.insUpdate(form(),data);currentPath=INS_PATH;assert.equal(JSON.stringify(S),snapshot);
fail=true;FORMS.insUpdate(form(),data);assert.equal(JSON.stringify(S),snapshot);assert.match(toasts.at(-1)[0],/not saved/);fail=false;
FORMS.insUpdate(form(),data);assert.equal(S.inspectionChecklist.attendance.rev,1);assert.equal(S.audit.length,1);assert.equal(S.log.length,1);assert.equal(disk,JSON.stringify(S));
const saved=JSON.stringify(S);FORMS.insUpdate(form(),data);assert.equal(JSON.stringify(S),saved);
S={audit:[],log:[]};FORMS.insUpdate(form(),data);assert.equal(S.inspectionChecklist,undefined);view.render();
FORMS.insUpdate(form(),{...data,status:'na',evidence:'none'});assert.equal(S.inspectionChecklist.attendance.status,'na');
S.inspectionChecklist.attendance.rev=-1;assert.match(view.render(),/Invalid record/);const malformed=JSON.stringify(S);FORMS.insUpdate(form(),data);assert.equal(JSON.stringify(S),malformed);
`,c);
console.log('Principal inspection readiness regression PASS');
