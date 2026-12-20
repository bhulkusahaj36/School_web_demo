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
  VIEWS:{}, ACT:{}, CHG:{}, UI:{}, S:null, today:()=> '2026-12-14',
  L:(gu,en)=>en, gu:String, nowISO:()=> '2026-12-14T10:00:00',
  fmtDate:String, audit:()=>{}, commit:fn=>fn(), notify:()=>{}, log:()=>{}, toast:()=>{},
  rerender:()=>{}, '$':()=>null, sendSms:(...args)=>context.sms.push(args), sms:[]
}));
vm.runInContext(`
const day = today(), prior = '2026-12-12';
const seed = () => ({
  students: Array.from({length:24},(_,i)=>({id:'S5'+String(i+1).padStart(2,'0'),roll:i+1,gr:4506+i,sectionId:'5A',admittedOn:'2022-06-08',name:'Learner '+i,parentPhone:'phone'+i})),
  newStudents:[], leaves:[], sections:[{id:'5A',detailed:true}],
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
assert.equal(sms.length,1); S.students[0].roll=24; S.students[23].roll=1;
UI.att.marks[0]='P'; ACT.attSubmit(); assert.equal(markOf('S501',day),'A'); assert.equal(sms.length,1);
attDraft(); assert.equal(UI.att.marks[23],'A'); S.students[0].leftOn=day; S.students.push(added(day)); attDraft(); ACT.attSubmit();
assert.equal(markOf('S501',day),'A'); assert.equal(markOf('S4871',day),'P'); assert.equal(sms.length,1);
S.students=S.students.filter(s=>s.id!=='S501'); attDraft(); ACT.attSubmit(); assert.equal(markOf('S501',day),'A');
// Approve a leave by historical ID after reorder; leave for a not-yet-enrolled child cannot extend history.
S.leaves.push({id:'one',studentId:'S503',from:day,to:day,status:'pending'},{id:'two',studentId:'S4871',from:prior,to:prior,status:'pending'});
ACT.leaveDecide({dataset:{id:'one',v:'approved'}}); ACT.leaveDecide({dataset:{id:'two',v:'approved'}});
assert.equal(markOf('S503',day),'L'); assert.equal(markOf('S4871',prior),null); assert.equal(markOf('S501',day),'A');
// Isolated stores with matching student IDs but distinct marks; roundtrip cannot share mapping.
const first=S; S=seed(); records()[prior].marks='P'.repeat(24); migrateAttendance(S); assert.equal(markOf('S501',prior),'P');
S=first; assert.equal(markOf('S501',prior),'A');
console.log('Attendance stable identity regression PASS');
`,context);
