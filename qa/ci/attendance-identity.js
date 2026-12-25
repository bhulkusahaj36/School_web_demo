// Regression against actual domain/actions, with offline UI/notification stubs.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const part = name => fs.readFileSync(path.join(__dirname,'../../build/parts',name),'utf8');
const core = part('04-shell.js').split('/* fees */')[0];
const teacher = part('07-staff.js').split("VIEWS['teacher/homework']")[0];
const context = vm.createContext({ assert, console });
vm.runInContext(core + teacher, Object.assign(context, {
  VIEWS:{}, ACT:{}, CHG:{}, INP:{}, UI:{}, S:null, SES:{role:'teacher'}, ME:{teacher:'T05'}, MY_SECTION:{teacher:'5A'}, can:()=>true, LOCK:{locked:false}, RESUME:false,
  today:()=>context.currentDay, currentDay:'2026-12-14', route:()=>({path:context.currentRoute}), currentRoute:'teacher', isSchoolDay:()=>true,
  L:(gu,en)=>en, gu:String, secLabel:x=>x, nowISO:()=> '2026-12-14T10:00:00',
  fmtDate:String, fmtDT:String, esc:s=>String(s ?? '').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])),
  audit:(...args)=>context.S.audits.push(args), commit:fn=>{fn();context.save();}, notify:(...args)=>context.S.notifications.push(args), log:(...args)=>context.S.logs.push(args), toast:(...args)=>context.toasts.push(args),
  rerender:()=>{}, '$':sel=>sel.startsWith('#cm-') ? context.leaveInput : null, leaveInput:null, '$$':()=>[], confirmDlg:(title,msg,ok,fn)=>fn(), sendSms:(...args)=>context.S.sms.push(args), save:()=>{context.writes++;if(context.failSave)return false;context.disk=JSON.stringify(context.S);return true;}, writes:0, failSave:false, disk:null, toasts:[]
}));
vm.runInContext(`
const day = today(), prior = '2026-12-12';
const seed = () => ({
  students: Array.from({length:24},(_,i)=>({id:'S5'+String(i+1).padStart(2,'0'),roll:i+1,gr:4506+i,sectionId:'5A',admittedOn:'2022-06-08',name:'Learner '+i,parentPhone:'phone'+i})),
  newStudents:[], leaves:[], audits:[], sms:[], notifications:[], logs:[], sections:[{id:'5A',detailed:true}],
  attendance:{'5A':{[prior]:{marks:'AP'+'L'+'P'.repeat(21),sms:[]}}}
});
const records = () => S.attendance['5A'];
const added = (day=prior) => ({id:'S4871',roll:25,gr:4871,sectionId:'5A',admittedOn:day,name:'New',parentPhone:'new'});
S=seed(); S.students.push(added(day)); S.students.reverse();
migrateAttendance(S); assert.equal(markOf('S501',prior),'A'); assert.equal(markOf('S503',prior),'L'); assert.equal(markOf('S4871',prior),null);
const snapshot=JSON.stringify(S); migrateAttendance(S); assert.equal(JSON.stringify(S),snapshot);
S.students[0].roll=2; S.students.find(s=>s.id==='S501').roll=99; S.students.find(s=>s.id==='S502').leftOn=day;
assert.equal(markOf('S501',prior),'A'); assert.equal(markOf('S502',prior),'P'); assert.equal(attStats('S503').L,1);
S.students=S.students.filter(s=>s.id!=='S501'); assert.equal(markOf('S501',prior),'A');
S=JSON.parse(snapshot); migrateAttendance(S); assert.equal(markOf('S501',prior),'A');
// The old append-only roster needs complete provenance; do not relabel ambiguities.
for (const mutate of [
  d=>{d.students[0].id='S9999'}, d=>{d.students[0].roll=2}, d=>{d.students[1].id=d.students[0].id},
  d=>{d.students.pop()}, d=>{d.attendance['5A'][prior].marks+='A'},
  d=>{d.attendance['5A'][prior].marks='X'+d.attendance['5A'][prior].marks.slice(1)},
  d=>{d.students.push(added('2026-12-10'))}
]) {
  const d=seed(); mutate(d); const raw=d.attendance['5A'][prior].marks; S=d; migrateAttendance(S);
  assert.equal(records()[prior].ids,null); assert.equal(records()[prior].marks,raw); assert.equal(markOf('S501',prior),null); assert.equal(attStats('S501').n,0);
  S.students=seed().students; migrateAttendance(S); assert.equal(records()[prior].ids,null);
}
S=seed(); S.students.push(added(prior)); records()[prior].marks+='A'; migrateAttendance(S); assert.equal(markOf('S4871',prior),'A');
const official = () => JSON.stringify({...S,attendanceDraft:undefined});
const mark = (i,v) => ACT.attSet({dataset:{i:String(i),v},closest:()=>({dataset:{},querySelector:()=>null})});
const quick = i => ACT.attQuickSet({dataset:{i:String(i)},setAttribute:()=>{},querySelector:()=>null});
const begin = () => {UI.att=null;UI.attDraftSaved=true;attDraft();};
const submit = () => {ACT.attAllP();ACT.attReview();ACT.attSubmit();};
const correct = (fn,reason) => {ACT.attEdit();fn();UI.att.reason=reason;submit();};
const reopen = () => {S=JSON.parse(disk);UI.att=null;UI.attDraftSaved=true;};
// A new record keeps marks and SMS associated with immutable IDs; stale indexes cannot submit.
S=seed(); migrateAttendance(S); begin(); mark(0,'A'); submit();
assert.equal(markOf('S501',day),'A'); assert.deepEqual(records()[day].sms,['S501']);
assert.equal(S.sms.length,1); attDraft(); S.students[0].roll=24; S.students[23].roll=1;
ACT.attSubmit(); assert.equal(markOf('S501',day),'A'); assert.equal(S.sms.length,1);
attDraft(); assert.equal(UI.att.marks[23],'A'); S.students[0].leftOn=day; S.students.push(added(day));
correct(()=>{assert.equal(UI.att.marks[24],'U');},'Added today'); assert.equal(markOf('S501',day),'A'); assert.equal(markOf('S4871',day),'P'); assert.equal(S.sms.length,1);
S.students=S.students.filter(s=>s.id!=='S501'); correct(()=>{},'No change'); assert.equal(markOf('S501',day),'A');
// Approve a leave by historical ID after reorder; leave for a not-yet-enrolled child cannot extend history.
S.leaves.push({id:'one',studentId:'S503',from:day,to:day,status:'pending'},{id:'two',studentId:'S4871',from:prior,to:prior,status:'pending'});
ACT.leaveDecide({dataset:{id:'one',v:'approved'}}); ACT.leaveDecide({dataset:{id:'two',v:'approved'}});
assert.equal(markOf('S503',day),'L'); assert.equal(markOf('S4871',prior),null); assert.equal(markOf('S501',day),'A');
// Legacy drafts are stale, while a real v2 incomplete draft survives restart without defaulting to P.
S=seed(); migrateAttendance(S); S.students[1].leftOn=day; S.leaves.push({id:'approved',studentId:'S503',from:day,to:day,status:'approved'}); begin();
assert.equal(UI.att.marks.slice(0,3).join(''),'U-L'); mark(1,'P'); mark(2,'A'); assert.equal(UI.att.marks.slice(0,3).join(''),'U-L');
mark(0,'A'); const old={...S.attendanceDraft,v:1,marks:S.attendanceDraft.marks.replace(/U/g,'P')}; S.attendanceDraft=old; UI.att=null;
ACT.attResume(); assert.equal(UI.att,null); assert.ok(attDraftIssue(old)); ACT.attCancel(); assert.equal(S.attendanceDraft,undefined);
begin(); mark(0,'A'); reopen(); ACT.attResume(); assert.equal(UI.att.marks.slice(0,4).join(''),'A-LU'); ACT.attReview(); assert.equal(UI.att.step,'mark'); ACT.attAllP();
assert.equal(UI.att.marks.slice(0,4).join(''),'A-LP'); assert.ok(attReady()); delete UI.att.marks[3]; ACT.attReview(); assert.equal(UI.att.step,'mark'); assert.equal(attReady(),false); ACT.attCancel();
// Initial draft: one write per real action; neither render nor duplicate mark writes.
S=seed(); migrateAttendance(S); begin(); const originalInitial=official(), n=writes;
assert.equal(UI.att.marks.join(''),'U'.repeat(24)); ACT.attReview(); ACT.attSubmit(); ACT.attSubmit(true);
assert.equal(UI.att.step,'mark'); assert.equal(official(),originalInitial); assert.equal(writes,n);
mark(0,'A');
assert.equal(writes,n+1); assert.equal(official(),originalInitial); assert.equal(S.attendanceDraft.marks[0],'A'); assert.equal(S.attendanceDraft.mode,'initial');
mark(0,'A'); attDraft(); assert.equal(writes,n+1); assert.ok(JSON.stringify(S.attendanceDraft).length<4096);
quick(1); assert.equal(writes,n+2); assert.equal(S.attendanceDraft.marks.slice(0,2),'AA');
ACT.attAllP(); assert.equal(writes,n+3); assert.equal(UI.att.marks.join(''),'AA'+'P'.repeat(22)); ACT.attAllP(); assert.equal(writes,n+3); mark(1,'P');
ACT.attReview(); assert.equal(S.attendanceDraft.phase,'review'); const durable=disk; assert.equal(official(),originalInitial);
// Reload requires explicit resume, and direct submit while unopened changes nothing.
reopen(); ACT.attSubmit(); assert.equal(disk,durable); assert.equal(UI.att,null); ACT.attResume();
assert.equal(UI.att.step,'review'); assert.equal(UI.att.marks[0],'A'); ACT.attUndo(); assert.equal(S.attendanceDraft.phase,'mark');
const beforeDenied=disk; failSave=true; mark(1,'A'); assert.equal(disk,beforeDenied); assert.equal(UI.attDraftSaved,false); assert.equal(UI.att.marks[1],'A');
failSave=false; ACT.attRetry(); assert.equal(UI.attDraftSaved,true); assert.equal(JSON.parse(disk).attendanceDraft.marks[1],'A');
const savedDraft=disk; failSave=true; mark(2,'A'); assert.equal(JSON.parse(savedDraft).attendanceDraft.marks[2],'P'); reopen(); ACT.attResume(); assert.equal(UI.att.marks[2],'P'); failSave=false;
ACT.attReview(); const pending=JSON.stringify(S), pendingDisk=disk;
failSave=true; ACT.attSubmit(); assert.equal(JSON.stringify(S),pending); assert.equal(disk,pendingDisk); assert.equal(official(),originalInitial); assert.equal(UI.att.step,'review');
failSave=false; ACT.attSubmit(); assert.equal(markOf('S501',day),'A'); assert.equal(markOf('S502',day),'A'); assert.equal(S.sms.length,2); assert.equal(S.attendanceDraft,undefined); assert.equal(JSON.parse(disk).attendanceDraft,undefined);
const afterSubmit=official(); ACT.attSubmit(); assert.equal(official(),afterSubmit);
// Correction validation, reason never durable before submit, stable deltas and retry.
S=seed(); migrateAttendance(S); begin(); submit(); const priorRaw=JSON.stringify(records()[prior]); const original=official();
ACT.attEdit(); mark(0,'A'); mark(1,'L'); ACT.attReview(); ACT.attSubmit(); assert.equal(official(),original);
UI.att.reason='   '; ACT.attSubmit(); assert.equal(official(),original);
UI.att.reason='x'.repeat(161); ACT.attSubmit(); assert.equal(official(),original);
UI.att.reason='   <b>synthetic</b>   '; ACT.attUndo(); ACT.attReview(); assert.equal(UI.att.reason,'   <b>synthetic</b>   ');
assert.ok(!disk.includes('<b>synthetic</b>')); assert.ok(!('reason' in S.attendanceDraft));
reopen(); ACT.attResume(); assert.equal(UI.att.reason,''); assert.equal(UI.att.step,'review'); assert.equal(UI.att.marks[0],'A');
ACT.attSubmit(); assert.equal(official(),original); UI.att.reason='   <b>synthetic</b>   ';
const beforeCorrection=disk; failSave=true; ACT.attSubmit(); assert.equal(official(),original); assert.equal(disk,beforeCorrection); assert.equal(UI.att.step,'review'); assert.equal(UI.att.reason,'<b>synthetic</b>');
failSave=false; ACT.attSubmit(); assert.equal(markOf('S501',day),'A'); assert.equal(markOf('S502',day),'L'); assert.equal(S.sms.length,1); assert.equal(S.audits.length,2); assert.equal(S.attendanceDraft,undefined);
const correction=records()[day].corrections[0]; assert.equal(correction.by,'T05'); assert.equal(correction.reason,'<b>synthetic</b>'); assert.deepEqual(correction.changes,[['S501','P','A'],['S502','P','L']]); assert.ok(attHistory(records()[day]).includes('&lt;b&gt;synthetic&lt;/b&gt;')); assert.equal(JSON.stringify(records()[prior]),priorRaw);
const corrected=official(); ACT.attSubmit(); assert.equal(official(),corrected);
correct(()=>{},'No change'); assert.equal(official(),corrected); assert.equal(S.attendanceDraft,undefined);
correct(()=>mark(0,'P'),'Present now'); correct(()=>mark(0,'A'),'Absent again'); assert.equal(S.sms.length,3); /* absent, corrected to present, absent again */ assert.equal(records()[day].corrections.length,3);
const saved=official(); reopen(); assert.equal(official(),saved);
// Locked/wrong role, stale date/roster/leave/baseline/schema never resume or submit.
ACT.attEdit(); mark(3,'A'); UI.att.reason='Stale'; ACT.attReview(); SES.role='parent'; ACT.attSubmit(); ACT.attResume(); assert.equal(official(),saved); SES.role='teacher';
LOCK.locked=true; ACT.attSubmit(); ACT.attResume(); assert.equal(official(),saved); LOCK.locked=false;
const savedCorrection=S.attendanceDraft;
currentDay='2026-12-15'; ACT.attSubmit(); assert.ok(attDraftIssue(S.attendanceDraft)); ACT.attResume(); assert.equal(UI.att,null); assert.equal(official(),saved); currentDay=day;
const roll0=S.students[0].roll,roll1=S.students[1].roll; S.students[0].roll=roll1; S.students[1].roll=roll0; assert.ok(attDraftIssue(S.attendanceDraft)); ACT.attResume(); assert.equal(UI.att,null); S.students[0].roll=roll0; S.students[1].roll=roll1;
S.leaves.push({id:'lock',studentId:'S505',status:'approved',from:day,to:day}); assert.ok(attDraftIssue(S.attendanceDraft)); ACT.attResume(); assert.equal(UI.att,null); S.leaves.pop();
records()[day].sms.push('S504'); const concurrent=official(); assert.ok(attDraftIssue(S.attendanceDraft)); ACT.attResume(); ACT.attSubmit(); assert.equal(official(),concurrent);
assert.ok(attDraftIssue({...savedCorrection,v:1})); assert.ok(attDraftIssue({...savedCorrection,marks:'U'+savedCorrection.marks.slice(1),phase:'review'})); assert.ok(attDraftIssue({...savedCorrection,marks:'X'})); assert.ok(attDraftIssue({...savedCorrection,by:'T06'}));
const staleDisk=disk; failSave=true; ACT.attCancel(); assert.equal(S.attendanceDraft,savedCorrection); assert.equal(disk,staleDisk);
failSave=false; ACT.attCancel(); assert.equal(S.attendanceDraft,undefined); assert.equal(official(),concurrent);
S.leaves.push({id:'lock',studentId:'S505',status:'approved',from:day,to:day}); ACT.attEdit(); mark(4,'A'); assert.equal(UI.att.marks[4],'L'); UI.att.reason='Lock will apply'; submit(); assert.equal(markOf('S505',day),'L');
// A fresh independent store cannot resume another campus' draft; scope is the store key.
ACT.attEdit(); mark(6,'A'); const draftSchool=S; S=seed(); UI.att=null; assert.equal(attHasDraft(),false); ACT.attResume(); assert.equal(UI.att,null); S=draftSchool; ACT.attResume(); assert.equal(UI.att.marks[6],'A'); ACT.attCancel();
// Leave decisions rebase only valid affected drafts, preserve exact other marks and atomically roll back.
const request = (id,sid='S503',from=day,to=day) => S.leaves.push({id,studentId:sid,from,to,status:'pending'});
const decide = (id,v='approved') => ACT.leaveDecide({dataset:{id,v}});
S=seed(); migrateAttendance(S); S.students[3].leftOn=day; begin(); mark(0,'A'); request('today');
const pendingMarks=S.attendanceDraft.marks, pendingIds=[...S.attendanceDraft.ids]; const beforeLeave=JSON.stringify(S), diskLeave=disk;
failSave=true; decide('today'); assert.equal(JSON.stringify(S),beforeLeave); assert.equal(disk,diskLeave); assert.equal(UI.att.draft,S.attendanceDraft); assert.equal(UI.att.marks.join(''),pendingMarks);
failSave=false; decide('today'); assert.equal(S.leaves[0].status,'approved'); assert.equal(UI.att.marks.slice(0,4).join(''),'AUL-'); assert.deepEqual(S.attendanceDraft.ids,pendingIds); assert.equal(attDraftIssue(S.attendanceDraft),''); assert.equal(records()[day],undefined);
assert.equal(S.sms.length,1); const once=JSON.stringify(S); decide('today'); assert.equal(JSON.stringify(S),once);
reopen(); ACT.attResume(); assert.equal(UI.att.marks.slice(0,4).join(''),'AUL-'); ACT.attAllP(); ACT.attReview();
request('next','S502'); const pendingReview=S.attendanceDraft; decide('next'); assert.equal(UI.att.step,'mark'); assert.equal(S.attendanceDraft.phase,'mark'); assert.equal(UI.att.marks.slice(0,4).join(''),'ALL-'); assert.equal(attDraftIssue(S.attendanceDraft),'');
ACT.attReview(); const untouched=S.attendanceDraft; request('unrelated','S502',prior,prior); decide('unrelated'); assert.equal(S.attendanceDraft,untouched); assert.equal(UI.att.step,'review');
request('duplicate','S503'); decide('duplicate'); assert.equal(S.attendanceDraft,untouched);
request('withdrawn','S504'); decide('withdrawn'); assert.equal(S.attendanceDraft,untouched); assert.equal(UI.att.marks[3],'-');
request('reject','S505'); currentRoute='teacher/leaves'; const beforeReject=JSON.stringify(S); decide('reject','rejected'); assert.equal(JSON.stringify(S),beforeReject);
leaveInput={value:'x'.repeat(121),setAttribute:()=>{},focus:()=>{}}; decide('reject','rejected'); assert.equal(JSON.stringify(S),beforeReject);
leaveInput.value='  Synthetic reason  '; decide('reject','rejected'); assert.equal(S.leaves.at(-1).comment,'Synthetic reason'); assert.equal(S.attendanceDraft,untouched); leaveInput=null;
request('malformed','S505','2026-02-30',day); request('unknown','S999'); request('wrong','S506'); S.students[5].sectionId='6A';
const denied=JSON.stringify(S); decide('malformed'); decide('unknown'); decide('wrong'); decide('wrong','invented'); assert.equal(JSON.stringify(S),denied); S.students[5].sectionId='5A';
request('guard','S505'); const deniedGuard=JSON.stringify(S); SES.role='parent'; decide('guard'); SES.role='teacher'; LOCK.locked=true; decide('guard'); LOCK.locked=false; RESUME=true; decide('guard'); RESUME=false; currentRoute='teacher/homework'; decide('guard'); assert.equal(JSON.stringify(S),deniedGuard); currentRoute='teacher';
ACT.attSubmit(); assert.equal(markOf('S501',day),'A'); assert.equal(markOf('S502',day),'L'); assert.equal(markOf('S503',day),'L'); assert.equal(markOf('S504',day),'-');
const smsIds=JSON.stringify(records()[day].sms);
correct(()=>mark(6,'A'),'Prior correction'); const history=JSON.stringify(records()[day].corrections);
ACT.attEdit(); mark(4,'A'); ACT.attReview(); UI.att.reason='Unsubmitted reason'; request('correction','S508');
const correctionBefore=JSON.stringify(S), correctionDisk=disk, correctionDraftSaved=UI.attDraftSaved;
failSave=true; decide('correction'); assert.equal(JSON.stringify(S),correctionBefore); assert.equal(disk,correctionDisk); assert.equal(UI.att.reason,'Unsubmitted reason'); assert.equal(UI.att.step,'review'); assert.equal(UI.att.base,attRec()); assert.equal(UI.att.draft,S.attendanceDraft); assert.equal(UI.attDraftSaved,correctionDraftSaved);
failSave=false; decide('correction'); assert.equal(markOf('S508',day),'L'); assert.equal(UI.att.marks[4],'A'); assert.equal(UI.att.marks[7],'L'); assert.equal(UI.att.step,'mark'); assert.equal(UI.att.reason,''); assert.equal(attDraftIssue(S.attendanceDraft),''); assert.equal(UI.att.before,JSON.stringify(attRec())); const withLeave=records()[day].corrections; assert.equal(JSON.stringify(withLeave.slice(0,-1)),history); assert.deepEqual(withLeave.at(-1).changes,[['S508','P','L']]); /* approving leave is itself recorded */ assert.ok(JSON.parse(smsIds).every(id=>records()[day].sms.includes(id)));
reopen(); ACT.attResume(); assert.equal(UI.att.step,'mark'); ACT.attReview(); UI.att.reason='Re-reviewed'; ACT.attSubmit(); assert.equal(markOf('S505',day),'A'); assert.equal(markOf('S508',day),'L'); assert.equal(records()[day].corrections.length,3);
ACT.attEdit(); mark(8,'A'); request('stale','S509'); const stale=S.attendanceDraft; stale.v=1; decide('stale'); assert.equal(S.attendanceDraft,stale); assert.equal(UI.att,null); assert.ok(attDraftIssue(stale)); ACT.attCancel();
// Tour's explicit fast first submit remains compatible, but cannot bypass drafts.
S=seed(); migrateAttendance(S); begin(); SES.tour={active:true}; currentRoute='principal'; UI.att.marks[0]='A'; ACT.attSubmit(true); assert.equal(markOf('S501',day),null); assert.ok(!records()[day]); attFillUnmarked(); ACT.attSubmit(true); assert.equal(markOf('S501',day),'A'); currentRoute='teacher'; SES.tour={active:false};
// Isolated stores with matching student IDs but distinct marks; roundtrip cannot share mapping.
const first=S; S=seed(); records()[prior].marks='P'.repeat(24); migrateAttendance(S); assert.equal(markOf('S501',prior),'P');
S=first; assert.equal(markOf('S501',prior),'A');
console.log('Attendance stable identity regression PASS');
`,context);

// Principal transactions, exact reviewed batches, recorded-only section totals.
vm.runInContext(part('07b-approvals.js'),Object.assign(context,{
  FORMS:{}, DOCS:[['birth']], DAYS:[], daysBetween:()=>0, secLabel:String, fmtDate:String, icon:()=>'', money:String, sum:a=>a.reduce((x,y)=>x+y,0),
  ROLES:{parent:{gu:'Parent'}}, ENQ_LABEL:{approved:'Approved'}, $:sel=>sel==='#dlg'?context.dialog:sel==='#toasts'?{appendChild:()=>{}}:context.fields[sel]||null,
  fields:{}, dialog:{open:false}, openDlg:()=>{context.dialog.open=true;}, closeDlg:()=>{context.dialog.open=false;}, document:{createElement:()=>({remove(){}})},setTimeout:()=>0,
  moveEnq:(e,to)=>{if(e.status!=='principal_review')return false;e.status=to;return true;}, applyConcession:()=>true
}));
vm.runInContext(`{
audit=(...args)=>S.audit.push(args);log=(...args)=>S.log.push(args); S=seed(); S.meta={counters:{notice:4}}; S.audit=[]; S.log=[]; S.sections.push({id:'3B',detailed:false,strength:{boys:10,girls:10}}); S.attendanceAgg={'3B':{[day]:0.92}}; S.enquiries=[{id:'E1',status:'principal_review',docs:{birth:'received'},history:[{at:day}],childName:'Demo'}]; S.concessions=[]; S.applications=[]; S.dataRequests=[];
SES.role='principal'; currentRoute='principal'; const p0=schoolToday(); assert.equal(p0.marked,0); assert.equal(p0.n,0); assert.equal(p0.pct,null);
S.attendanceEntered={'3B':{[day]:{v:1,by:'T00',sec:'3B',day,n:20,P:0,A:20,L:0}}}; assert.equal(schoolToday().marked,1); assert.equal(schoolToday().pct,0); assert.equal(schoolToday().n,20);
S.attendanceEntered['3B'][day].P=21; assert.equal(sectionToday('3B'),null); delete S.attendanceEntered;
currentRoute='principal/approvals'; save(); const prev=JSON.stringify(S), disk0=disk; const appr={dataset:{k:'adm',id:'E1'}};
ACT.apprOk({dataset:{k:'__proto__',id:'E1'}}); assert.equal(JSON.stringify(S),prev); failSave=true; ACT.apprOk(appr); assert.equal(JSON.stringify(S),prev); assert.equal(disk,disk0);
failSave=false; ACT.apprOk(appr); assert.equal(S.enquiries[0].status,'approved'); const u=UNDO, post=JSON.stringify(S); const postAudit=S.audit.length,postLog=S.log.length;
ACT.apprUndo({dataset:{token:'wrong'}}); assert.equal(JSON.stringify(S),post);
failSave=true; ACT.apprUndo({dataset:{token:String(u.token)}}); assert.equal(JSON.stringify(S),post); assert.equal(UNDO,u);
failSave=false; ACT.apprUndo({dataset:{token:String(u.token)}}); assert.equal(S.enquiries[0].status,'principal_review'); assert.equal(UNDO,null); assert.equal(S.audit.length,postAudit+1); assert.equal(S.log.length,postLog+1); assert.equal(S.meta.counters.notice,4);
const once=JSON.stringify(S); ACT.apprUndo({dataset:{token:String(u.token)}}); assert.equal(JSON.stringify(S),once);
ACT.apprOk(appr); const staleToken=String(UNDO.token); S.meta.counters.notice++; const stalePost=JSON.stringify(S); ACT.apprUndo({dataset:{token:staleToken}}); assert.equal(JSON.stringify(S),stalePost);
S.enquiries[0].status='principal_review'; ACT.apprBatch(); const reviewed=apprBatchReview; S.enquiries.push({...S.enquiries[0],id:'E2'}); ACT.apprBatchGo(); assert.equal(S.enquiries[0].status,'approved'); assert.equal(S.enquiries[1].status,'principal_review');
ACT.apprBatch(); S.enquiries[1].docs.birth='pending'; ACT.apprBatchGo(); assert.equal(S.enquiries[1].status,'principal_review');
const noWrite=JSON.stringify(S); SES.role='teacher'; ACT.apprOk({dataset:{k:'adm',id:'E2'}}); SES.role='principal'; LOCK.locked=true; ACT.apprOk({dataset:{k:'adm',id:'E2'}}); LOCK.locked=false; currentRoute='principal'; ACT.apprOk({dataset:{k:'adm',id:'E2'}}); assert.equal(JSON.stringify(S),noWrite);
console.log('Principal transaction and recorded attendance regression PASS');
}`,context);
