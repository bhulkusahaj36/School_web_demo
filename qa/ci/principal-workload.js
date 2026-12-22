// Read-only weekly workload and dated coverage on the real view logic.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const parts=path.join(__dirname,'../../build/parts'), tt=fs.readFileSync(path.join(parts,'07d-timetable.js'),'utf8'),staff=fs.readFileSync(path.join(parts,'07e-staffatt.js'),'utf8');
const line=(src,start)=>src.split('\n').find(x=>x.startsWith(start));
const src=[line(tt,'const TT_DAYS'),line(tt,'const dayKeyOf'),line(tt,'const schoolDayList'),line(tt,'function busyAt'),line(tt,'function ttCellsOf'),line(tt,'const weekLoad'),line(staff,'const attOf'),line(staff,'function weekRange'),tt.slice(tt.indexOf('function workloadWeek'),tt.indexOf('/* ---------- prints'))].join('\n');
const ctx=vm.createContext({assert,console,lang:'en',L:(gu,en)=>ctx.lang==='en'?en:gu,gu:String,fmtDate:String,esc:String,icon:()=>'',tnm:String,
  today:()=> '2026-12-16',pd:d=>new Date(d+'T12:00:00Z'),addDays:(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);},
  isSchoolDay:d=>['2026-12-14','2026-12-16','2026-12-19'].includes(d),save:()=>{throw Error('read-only view wrote storage')},S:null});
vm.runInContext(src,ctx);
vm.runInContext(`
const mon='2026-12-14',wed=today(),sat='2026-12-19',tue='2026-12-15';
const ts=['T05','T06','T07'].map(id=>({id,name:id,role:'teacher'}));
const grid=Object.fromEntries(['5A','5B'].map((id,i)=>[id,Object.fromEntries(TT_DAYS.map(d=>[d,Array.from({length:d==='sat'?4:6},()=>({teacherId:i?'T07':'T05',subject:'Math'}))]))]));
const r=(date,period,patch={})=>({date,period,sectionId:'5A',subject:'Math',absentId:'T05',subId:'T06',mode:'teacher',status:'assigned',...patch});
S={staff:ts,sections:[{id:'5A'},{id:'5B'}],timetable:{version:1,effectiveFrom:mon,grid,publishedBy:'T00'},ttDraft:{grid:{}},staffLeaves:[
  {id:'leave',staffId:'T05',status:'approved',from:mon,to:mon},
  {id:'half',staffId:'T05',status:'approved',halfDay:true,from:sat,to:sat}
],staffAttendance:{[mon]:{T07:{status:'P',in:'10:30'}},[wed]:{T05:{status:'A'},T07:{status:'P',in:'10:30'}}},substitutions:[
  r(mon,1,{leaveId:'leave'}),r(mon,2,{status:'done'}),r(mon,3,{subId:null,mode:'activity'}),r(mon,4,{subject:'Wrong'}),r(mon,5),r(mon,5),r(mon,6,{leaveId:'stale'}),
  r(wed,1),r(wed,2,{subId:'T07'}),r(wed,4),r(wed,4,{sectionId:'5B',absentId:'T07'}),r(wed,5,{status:'done'}),
  r(sat,1,{status:'done'}),r(sat,2,{leaveId:'half'}),r(sat,3),r(tue,1)
]};
const raw=JSON.stringify(S), w=workloadWeek(), by=id=>w.rows.find(r=>r.t.id===id);
assert.equal(by('T05').b,34);assert.equal(by('T06').b,0);assert.equal(by('T06').a,3);assert.equal(by('T06').d,2);assert.equal(by('T05').u,8);assert.equal(w.gaps,8);assert.equal(w.other,1);assert.equal(w.unknown,0);
assert.equal(JSON.stringify(S),raw);assert.ok(ttPubTab().includes('Template periods/week'));lang='gu';assert.ok(ttPubTab().includes('તાસ/અઠવાડિયું'));assert.equal(JSON.stringify(S),raw);
S.staffAttendance[wed].T05={status:'HD'};const unknown=workloadWeek();assert.equal(unknown.unknown,6);assert.equal(unknown.rows.find(r=>r.t.id==='T06').d,1);
S.timetable.effectiveFrom=wed;const effective=workloadWeek();assert.equal(effective.rows[0].b,34);assert.equal(effective.rows[1].a,1);assert.equal(effective.gaps,1);
S.staffLeaves=[];S.staffAttendance={};S.substitutions=[];const fresh=workloadWeek();assert.equal(fresh.gaps,0);assert.equal(fresh.unknown,12);assert.equal(fresh.rows[1].a,0);
S.timetable.grid['5B'].wed[0]={teacherId:'T05',subject:'Math'};assert.equal(workloadWeek().gaps,2);
console.log('Principal workload and coverage regression PASS');
`,ctx);
