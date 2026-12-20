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
  VIEWS:{}, ACT:{}, CHG:{}, INP:{}, UI:{}, S:null, SES:{role:'teacher'}, ME:{teacher:'T05'}, LOCK:{locked:false}, RESUME:false,
  today:()=>context.currentDay, currentDay:'2026-12-14', route:()=>({path:context.currentRoute}), currentRoute:'teacher', isSchoolDay:()=>true,
  L:(gu,en)=>en, gu:String, nowISO:()=> '2026-12-14T10:00:00',
  fmtDate:String, fmtDT:String, esc:s=>String(s ?? '').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])),
  audit:(...args)=>context.S.audits.push(args), commit:fn=>{fn();context.save();}, notify:(...args)=>context.S.notifications.push(args), log:(...args)=>context.S.logs.push(args), toast:(...args)=>context.toasts.push(args),
  rerender:()=>{}, '$':()=>null, sendSms:(...args)=>context.S.sms.push(args), save:()=>{if(context.failSave)return false;context.disk=JSON.stringify(context.S);return true;}, failSave:false, disk:null, toasts:[]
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
// A new record keeps marks and SMS associated with immutable IDs; stale indexes cannot submit.
S=seed(); migrateAttendance(S); UI.att=null; attDraft(); UI.att.marks[0]='A'; ACT.attSubmit();
assert.equal(markOf('S501',day),'A'); assert.deepEqual(records()[day].sms,['S501']);
assert.equal(S.sms.length,1); S.students[0].roll=24; S.students[23].roll=1;
UI.att.marks[0]='P'; ACT.attSubmit(); assert.equal(markOf('S501',day),'A'); assert.equal(S.sms.length,1);
attDraft(); assert.equal(UI.att.marks[23],'A'); S.students[0].leftOn=day; S.students.push(added(day)); ACT.attEdit(); UI.att.reason='Added today'; ACT.attReview(); ACT.attSubmit();
assert.equal(markOf('S501',day),'A'); assert.equal(markOf('S4871',day),'P'); assert.equal(S.sms.length,1);
S.students=S.students.filter(s=>s.id!=='S501'); ACT.attEdit(); UI.att.reason='No change'; ACT.attReview(); ACT.attSubmit(); assert.equal(markOf('S501',day),'A');
// Approve a leave by historical ID after reorder; leave for a not-yet-enrolled child cannot extend history.
S.leaves.push({id:'one',studentId:'S503',from:day,to:day,status:'pending'},{id:'two',studentId:'S4871',from:prior,to:prior,status:'pending'});
ACT.leaveDecide({dataset:{id:'one',v:'approved'}}); ACT.leaveDecide({dataset:{id:'two',v:'approved'}});
assert.equal(markOf('S503',day),'L'); assert.equal(markOf('S4871',prior),null); assert.equal(markOf('S501',day),'A');
// Same-day correction validation, durable history, stable IDs and retry.
S=seed(); migrateAttendance(S); UI.att=null; attDraft(); ACT.attSubmit(); const priorRaw=JSON.stringify(records()[prior]); const original=JSON.stringify(S);
ACT.attEdit(); UI.att.marks[0]='A'; UI.att.marks[1]='L'; ACT.attReview(); ACT.attSubmit(); assert.equal(JSON.stringify(S),original);
UI.att.reason='   '; ACT.attSubmit(); assert.equal(JSON.stringify(S),original);
UI.att.reason='x'.repeat(161); ACT.attSubmit(); assert.equal(JSON.stringify(S),original);
UI.att.reason='   <b>synthetic</b>   '; ACT.attUndo(); ACT.attReview(); assert.equal(UI.att.reason,'   <b>synthetic</b>   ');
failSave=true; ACT.attSubmit(); assert.equal(JSON.stringify(S),original); assert.equal(disk,original); assert.equal(UI.att.step,'review'); assert.equal(UI.att.reason,'<b>synthetic</b>');
failSave=false; ACT.attSubmit(); assert.equal(markOf('S501',day),'A'); assert.equal(markOf('S502',day),'L'); assert.equal(S.sms.length,1); assert.equal(S.audits.length,2);
const correction=records()[day].corrections[0]; assert.equal(correction.by,'T05'); assert.equal(correction.reason,'<b>synthetic</b>'); assert.deepEqual(correction.changes,[['S501','P','A'],['S502','P','L']]); assert.ok(attHistory(records()[day]).includes('&lt;b&gt;synthetic&lt;/b&gt;')); assert.equal(JSON.stringify(records()[prior]),priorRaw);
const corrected=JSON.stringify(S); ACT.attSubmit(); assert.equal(JSON.stringify(S),corrected);
ACT.attEdit(); UI.att.reason='No change'; ACT.attReview(); ACT.attSubmit(); assert.equal(JSON.stringify(S),corrected);
ACT.attEdit(); UI.att.marks[0]='P'; UI.att.reason='Present now'; ACT.attReview(); ACT.attSubmit();
ACT.attEdit(); UI.att.marks[0]='A'; UI.att.reason='Absent again'; ACT.attReview(); ACT.attSubmit(); assert.equal(S.sms.length,1); assert.equal(records()[day].corrections.length,3);
const saved=JSON.stringify(S); S=JSON.parse(disk); assert.equal(JSON.stringify(S),saved);
// Only current-day, review-context, role- and record-bound corrections can commit.
ACT.attEdit(); UI.att.marks[3]='A'; UI.att.reason='Stale'; ACT.attReview(); SES.role='parent'; ACT.attSubmit(); assert.equal(JSON.stringify(S),saved); SES.role='teacher';
currentDay='2026-12-15'; ACT.attSubmit(); assert.equal(JSON.stringify(S),saved); currentDay=day;
ACT.attEdit(); UI.att.marks[3]='A'; UI.att.reason='Stale'; ACT.attReview(); LOCK.locked=true; ACT.attSubmit(); assert.equal(JSON.stringify(S),saved); LOCK.locked=false;
ACT.attEdit(); UI.att.marks[3]='A'; UI.att.reason='Stale'; ACT.attReview(); records()[day].sms.push('S504'); const concurrent=JSON.stringify(S); ACT.attSubmit(); assert.equal(JSON.stringify(S),concurrent);
S.leaves.push({id:'lock',studentId:'S505',status:'approved',from:day,to:day}); ACT.attEdit(); UI.att.marks[4]='A'; UI.att.reason='Lock will apply'; ACT.attReview(); ACT.attSubmit(); assert.equal(markOf('S505',day),'L');
// Isolated stores with matching student IDs but distinct marks; roundtrip cannot share mapping.
const first=S; S=seed(); records()[prior].marks='P'.repeat(24); migrateAttendance(S); assert.equal(markOf('S501',prior),'P');
S=first; assert.equal(markOf('S501',prior),'A');
console.log('Attendance stable identity regression PASS');
`,context);
