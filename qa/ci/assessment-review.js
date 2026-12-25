/* Independent state-machine test, using real source and controlled storage. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../../build/parts',f),'utf8');
const ap=read('07b-approvals.js'),txn=ap.slice(ap.indexOf('function principalWrite('),ap.indexOf('let UNDO='));
const context=vm.createContext({assert,console,S:null,storeRaw:null,disk:null,fail:false,writes:0,SES:{role:'teacher'},LOCK:{locked:false},RESUME:false,ME:{teacher:'T05',principal:'T00'},UI:{},VIEWS:{},ACT:{},CHG:{},currentPath:'teacher/marks',route:()=>({path:context.currentPath}),today:()=> '2026-12-18',nowISO:()=> '2026-12-18T11:00:00',L:(_g,en)=>en,gu:String,toAscii:x=>x,esc:x=>String(x),toast:()=>{},rerender:()=>{},'$$':()=>[],'$':sel=>sel.startsWith('#as-return-')?{value:context.reason||''}:null,
  confirmDlg:(_a,_b,_c,cb)=>cb(),roster:()=>context.S.students.filter(s=>s.sectionId==='5A'&&!s.leftOn).sort((a,b)=>a.roll-b.roll),
  hasRoster:x=>x==='5A',ctOf:x=>x==='5A'?'T05':undefined,tSubs:(t,x)=>t==='T05'&&x==='5A'?['G','M','E','EN','H']:[],mySec:()=>'5A',MY_SECTION:{teacher:'5A'},secLabel:x=>x,
  fnv1a32:s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261),
  readStoreRaw:()=>context.disk,save:()=>{context.writes++;if(context.fail)return false;context.disk=context.storeRaw=JSON.stringify(context.S);return true;},
  audit:(...a)=>context.S.audit.push(a),notify:(...a)=>context.S.notify.push(a)
});
vm.runInContext('const SUBJ5=["G","M","E","EN","H"], DEFAULT_BANDS=[{grade:"A",min:50,max:100},{grade:"E",min:0,max:49}];\n'+txn+read('07f-assessments.js'),context);
vm.runInContext(`
const setup=()=>{
  S={meta:{ay:2026},exams:[{id:'UT1',max:25,label:'UT1'},{id:'SEM1',max:80,label:'SEM1'}],settings:{gradeBands:asCopy(DEFAULT_BANDS)},sections:[{id:'5A',detailed:true,classTeacherId:'T05'}],students:[{id:'S501',sectionId:'5A',roll:1},{id:'S502',sectionId:'5A',roll:2}],marks:{'5A':{UT1:Object.fromEntries(SUBJ5.map(s=>[s,{max:25,byStudent:{S501:15,S502:20}}]))}},attendance:{'5A':{}},audit:[],notify:[]};
  SES.role='teacher';currentPath='teacher/marks';LOCK.locked=false;RESUME=false;fail=false;save();
};
const id='UT1',r=()=>asRec(id),d=()=>r().draft,tok=()=>({dataset:{exam:id,rev:String(r()?.rev||0)}}),
  role=(who,path)=>{SES.role=who;currentPath=path;}, edit=(sid,i,val)=>asEdit(id,r(),[[sid,i,val]]);
setup();
const legacy=JSON.stringify(S.marks);
assert.equal(assessmentResult('S501',id).source,'legacy');
assert.equal(assessmentResult('S501',id).subs[0].v,15);
assert.equal(asParse('0',25),0);assert.equal(asParse('A',25),'A');assert.equal(asParse('E',25),'E');assert.equal(asParse('',25),null);
for(const v of ['-1','26','1.5','abc','1e2'])assert.equal(asParse(v,25),undefined);
ACT.asStart(tok());assert.equal(d().phase,'draft');assert.equal(d().cells.S501[0],15);assert.equal(JSON.stringify(S.marks),legacy);
const oldTok=tok();
assert.equal(edit('S501',0,0),true);assert.equal(edit('S501',1,'A'),true);assert.equal(edit('S501',2,'E'),true);assert.equal(edit('S501',3,null),true);
assert.equal(assessmentResult('S501',id).subs[0].v,15);
const dp=assessmentResult('S501',id,d());assert.equal(dp.subs[0].v,0);assert.equal(dp.subs[1].status,'A');assert.equal(dp.subs[2].status,'E');assert.equal(dp.missing,1);assert.equal(dp.g,'—');
ACT.asReview(tok());assert.equal(d().phase,'draft');ACT.asDiscard(oldTok);assert.ok(d());
S=JSON.parse(disk);assert.equal(d().cells.S501[0],0);assert.equal(edit('S999',0,1),false);assert.equal(edit('S501',0,26),false);
fail=true;let b=JSON.stringify(S);assert.equal(edit('S501',3,5),false);assert.equal(JSON.stringify(S),b);assert.equal(disk,b);fail=false;
assert.equal(edit('S501',3,5),true);
const reviewTok=tok();ACT.asReview(reviewTok);assert.equal(d().phase,'review');assert.equal(edit('S501',4,0),false);
const reviewState=JSON.stringify(S);ACT.asPublish(tok());assert.equal(JSON.stringify(S),reviewState);
role('principal','principal/grades');LOCK.locked=true;ACT.asPublish(tok());LOCK.locked=false;assert.equal(JSON.stringify(S),reviewState);
reason='';ACT.asReturn(tok());assert.equal(d().phase,'review');
reason='<b>fix</b>';ACT.asReturn(tok());assert.equal(d().phase,'returned');assert.equal(d().reason,'<b>fix</b>');assert.equal(asPublished(id),undefined);
role('teacher','teacher/marks');assert.equal(edit('S501',4,0),true);ACT.asReview(tok());assert.equal(d().phase,'review');
role('principal','principal/grades');let prior=JSON.stringify(S);fail=true;ACT.asPublish(tok());assert.equal(JSON.stringify(S),prior);assert.equal(disk,prior);fail=false;
const last=tok();ACT.asPublish(last);assert.equal(r().draft,undefined);assert.equal(asPublished(id).version,1);assert.equal(JSON.stringify(S.marks),legacy);
const published=assessmentResult('S501',id);assert.equal(published.source,'published');assert.equal(published.subs[0].v,0);assert.equal(published.subs[1].status,'A');assert.equal(published.subs[2].status,'E');assert.equal(published.max,75);assert.equal(published.g,'E');
const committed=JSON.stringify(S);ACT.asPublish(last);assert.equal(JSON.stringify(S),committed);
S=JSON.parse(disk);S.settings.gradeBands=[{grade:'A',min:1,max:100},{grade:'E',min:0,max:0}];save();assert.equal(assessmentResult('S501',id).g,'E');
role('teacher','teacher/marks');ACT.asStart(tok());assert.equal(d().cells.S501[1],'A');assert.equal(edit('S501',0,25),true);assert.equal(assessmentResult('S501',id).subs[0].v,0);
S.students.push({id:'S999',sectionId:'5A',roll:3});save();assert.equal(asCurrent(id),false);ACT.asReview(tok());assert.equal(d().phase,'draft');
ACT.asStart(tok());assert.equal(d().cells.S999[0],null);assert.equal(asCurrent(id),true);
const oldDisk=disk;disk='external-change';assert.equal(edit('S501',0,8),false);assert.equal(disk,'external-change');disk=oldDisk;
d().cells.S501[0]='bogus';assert.equal(asDraftValid(id),false);assert.equal(assessmentResult('S501',id).subs[0].v,0);
setup();ACT.asStart(tok());
const paste=t=>asPaste({target:{matches:()=>true,dataset:{...tok().dataset,sub:'G',s:'S501'}},clipboardData:{getData:()=>t},preventDefault(){}}),col=()=>JSON.stringify(asIDs().map(s=>d().cells[s][0]));
for(const bad of ['\\n12','10\\n\\n','99\\n12','10\\nabc','1\\n2\\n3']){paste(bad);assert.equal(col(),'[15,20]',bad);}
paste('0\\r\\nA\\r\\n');assert.equal(col(),'[0,"A"]');
setup(); S.marks['5A'].UT1.G.byStudent.S501=null;assert.equal(assessmentResult('S501',id).g,'—');assert.equal(assessmentResult('S501',id).subs[0].status,null);
for(const sub of SUBJ5)S.marks['5A'].UT1[sub].byStudent.S501=null;
assert.equal(assessmentResult('S501',id).pct,null);assert.equal(assessmentResult('S501',id).g,'—');
console.log('Assessment review: PASS — stable IDs, statuses, persistence, guards, rollback, review/revision/publish, result isolation.');
`,context);
