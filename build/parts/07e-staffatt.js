/* =========================================================
   v1.2 BATCH 1 (07e): staff attendance (F1) + teacher leave and substitution (F2)
   ========================================================= */
const allStaff = (D = S) => D.staff.concat(D.staffExtra || []);
const sName = (id, D = S) => { const t = allStaff(D).find(x => x.id === id); return t ? t.name : (id || ''); };
const isSatD = d => dayKeyOf(d) === 'sat';
const attOf = (date, id, D = S) => (D.staffAttendance[date] || {})[id] || null;
const attCfg = (D = S) => D.payrollSettings.attendance;
const approvedStaffLeave = (id, date, D = S) => D.staffLeaves.find(l => l.staffId === id && l.status === 'approved' && date >= l.from && date <= l.to) || null;
const hm12g = t => t ? fmtTime12(t) : '—';
const SAT_STATUS = { P: ['હાજર', 'Present'], A: ['ગેરહાજર', 'Absent'], HD: ['અડધો દિવસ', 'Half day'], OD: ['ફરજ પર બહાર', 'On duty'], L: ['રજા', 'Leave'] };
const satL = k => L(SAT_STATUS[k][0], SAT_STATUS[k][1]);
const SLV_TYPES = { CL: ['આકસ્મિક રજા (CL)', 'Casual leave (CL)'], SL: ['માંદગી રજા (SL)', 'Sick leave (SL)'], LWP: ['પગાર વગર (LWP)', 'Leave without pay (LWP)'], OD: ['ફરજ પર બહાર (OD)', 'On duty outside (OD)'], OT: ['અન્ય', 'Other'] };
const slvType = k => L(SLV_TYPES[k][0], SLV_TYPES[k][1]);
const slvId = n => 'SLV-2026-' + pad(n, 4);

/* ---------- seed ---------- */
function seedStaffV12(d) {
  const T = d.meta.seedDay || today(); const D0 = isSchoolDay(T) ? T : prevSchoolDay(T); const D1 = nextSchoolDay(D0); const c = d.meta.counters;
  if (!d.leaveBal) { d.leaveBal = {}; d.staff.forEach(t => d.leaveBal[t.id] = { CL: 12, SL: 10 }); }
  if (!d.staffLeaves) {
    const at = D0 + 'T10:20:00';
    d.staffLeaves = [
      { id: slvId(5), staffId: 'T05', type: 'LWP', from: '2026-11-27', to: '2026-11-27', halfDay: false, days: 1, reason: 'ઘરની અનિવાર્ય જરૂરિયાત (ડેમો)', status: 'approved', lwpDays: 1, decidedBy: 'T00', decidedAt: '2026-11-28T11:00:00', note: 'પછીથી નોંધ્યું', history: [{ status: 'approved', at: '2026-11-28T11:00:00', by: 'principal', note: 'પછીથી નોંધ્યું' }] },
      { id: slvId(6), staffId: 'T03', type: 'SL', from: D0, to: D0, halfDay: false, days: 1, reason: 'તાવ (ડેમો)', status: 'approved', lwpDays: 0, decidedBy: 'T00', decidedAt: D0 + 'T09:40:00', note: '', history: [{ status: 'pending', at: D0 + 'T08:50:00', by: 'teacher', note: '' }, { status: 'approved', at: D0 + 'T09:40:00', by: 'principal', note: '' }] },
      { id: slvId(7), staffId: 'T08', type: 'CL', from: D1, to: D1, halfDay: false, days: 1, reason: 'કૌટુંબિક પ્રસંગ (ડેમો)', status: 'pending', lwpDays: 0, decidedBy: null, decidedAt: null, note: '', history: [{ status: 'pending', at, by: 'teacher', note: '' }] },
    ];
    d.leaveBal.T03.SL = 9; c.staffLeave = Math.max(c.staffLeave || 0, 7);
  }
  if (!d.staffAttendance) {
    const R = rng(1227); const days = []; let x = D0; for (let i = 0; i < 20; i++) { x = prevSchoolDay(x); days.unshift(x); }
    const sat = k => isSatD(k); const out = {}; const lateDays = days.filter((k, i) => i === 3 || i === 9 || i === 15);
    days.forEach(k => {
      out[k] = {};
      allStaff(d).forEach(t => {
        const s = sat(k); let st = 'P', late = false, inT = s ? '07:' + pad(18 + Math.floor(R() * 20)) : '10:' + pad(15 + Math.floor(R() * 24)), outT = s ? '11:' + pad(30 + Math.floor(R() * 8)) : '16:' + pad(50 + Math.floor(R() * 9));
        if (t.id === 'T08' && lateDays.includes(k)) { inT = s ? '07:46' : '10:52'; late = true; }
        if (t.role !== 'principal' && !['T05', 'T08'].includes(t.id) && R() < .03) st = 'A';
        out[k][t.id] = st === 'A' ? { in: null, out: null, status: 'A', late: false, early: false, by: 'T00', edited: false, history: [] } : { in: inT, out: outT, status: 'P', late, early: false, by: t.id, edited: false, history: [] };
      });
    });
    out['2026-11-27'] = out['2026-11-27'] || {}; out['2026-11-27'].T05 = { in: null, out: null, status: 'A', late: false, early: false, by: 'T00', edited: false, history: [] };
    out[D0] = {}; out[D0].T00 = { in: '10:05', out: null, status: 'P', late: false, early: false, by: 'T00', edited: false, history: [] }; out[D0].C01 = { in: '10:12', out: null, status: 'P', late: false, early: false, by: 'C01', edited: false, history: [] };
    d.staff.filter(t => t.role === 'teacher' && !['T03', 'T05', 'T08'].includes(t.id)).forEach((t, i) => { out[D0][t.id] = { in: '10:' + pad(18 + Math.min(21, Math.round(i * 1.3))), out: null, status: 'P', late: false, early: false, by: t.id, edited: false, history: [] }; });
    out[D0].T03 = { in: null, out: null, status: 'L', late: false, early: false, by: 'T00', edited: false, history: [], leaveId: slvId(6) };
    d.staffAttendance = out;
  }
  if (!d.substitutions) {
    d.substitutions = []; const cells = ttCellsOf(d.timetable.grid, 'T03', dayKeyOf(D0)); const taken = {};
    cells.slice(0, Math.max(0, cells.length - 1)).forEach(cl => {
      const cs = subCands(D0, cl.p, cl.sec, d); const pick = cs[0]; if (!pick) return;
      d.substitutions.push({ id: 'SUB-' + pad(++d.meta.counters.sub, 4), date: D0, period: cl.p, sectionId: cl.sec, subject: cl.subject, absentId: 'T03', leaveId: slvId(6), subId: pick.t.id, mode: 'teacher', status: 'assigned', by: 'T00', at: D0 + 'T09:50:00' });
    });
  }
}

/* ---------- substitution candidates (SLV-03) ---------- */
const onLeaveOn = (id, date, D = S) => !!approvedStaffLeave(id, date, D) || D.substitutions.some(s => s.date === date && s.absentId === id && !s.leaveId) || (attOf(date, id, D) || {}).status === 'A';
function weekRange(date) { const wd = (pd(date).getDay() + 6) % 7; const a = addDays(date, -wd); return [a, addDays(a, 6)]; }
function subCands(date, p, sec, D = S, extraTaken) {
  const day = dayKeyOf(date); const grid = D.timetable.grid; const busy = busyAt(grid, day, p); const cell = (grid[sec][day] || [])[p - 1] || {}; const [wa, wb] = weekRange(date);
  const taken = new Set(D.substitutions.filter(s => s.date === date && s.period === p && s.subId).map(s => s.subId)); (extraTaken || []).forEach(t => taken.add(t));
  const isToday = date === today();
  const list = D.staff.filter(t => t.role === 'teacher' && !busy[t.id] && !taken.has(t.id) && !onLeaveOn(t.id, date, D) && (!isToday || !!(attOf(date, t.id, D) || {}).in)).map(t => {
    const teachesSec = TT_DAYS.some(dk => (grid[sec][dk] || []).some(c => c && c.teacherId === t.id)); const subj = (t.ttSubjects || []).includes(cell.subject);
    const wk = D.substitutions.filter(s => s.subId === t.id && s.date >= wa && s.date <= wb).length; const dayLoad = ttCellsOf(grid, t.id, day).length;
    const reasons = []; if (teachesSec) reasons.push(['આ વર્ગ ભણાવે છે', 'Teaches this section']); if (subj) reasons.push(['વિષય મેળ', 'Subject match']); reasons.push(['આ અઠવાડિયે ' + gu(wk) + ' અવેજી', wk + ' substitutions this week']); reasons.push(['આજે ' + gu(dayLoad) + ' તાસ', dayLoad + ' periods that day']);
    return { t, reasons, key: [teachesSec ? 0 : 1, subj ? 0 : 1, wk, dayLoad, t.id] };
  });
  return list.sort((a, b) => { for (let i = 0; i < 5; i++) { if (a.key[i] < b.key[i]) return -1; if (a.key[i] > b.key[i]) return 1; } return 0; });
}
/* periods of absent teachers on a date: [{key,p,sec,subject,absentId,leaveId,rec}] */
function subRows(date, D = S) {
  const day = dayKeyOf(date); const grid = D.timetable.grid; const rows = []; const absent = {};
  D.staffLeaves.filter(l => l.status === 'approved' && date >= l.from && date <= l.to).forEach(l => { absent[l.staffId] = { leaveId: l.id, half: l.halfDay && l.from === l.to }; });
  D.substitutions.filter(s => s.date === date && !s.leaveId).forEach(s => { if (!absent[s.absentId]) absent[s.absentId] = { leaveId: null }; });
  ((UI.sub && UI.sub.unpl) || []).forEach(id => { if (!absent[id]) absent[id] = { leaveId: null }; });
  Object.keys(absent).forEach(id => ttCellsOf(grid, id, day).forEach(c => { if (absent[id].half && c.p > (day === 'sat' ? 2 : 3)) return; rows.push({ key: date + '|' + c.p + '|' + c.sec, date, p: c.p, sec: c.sec, subject: c.subject, absentId: id, leaveId: absent[id].leaveId, rec: D.substitutions.find(s => s.date === date && s.period === c.p && s.sectionId === c.sec) || null }); }));
  return rows.sort((a, b) => a.p - b.p || (a.sec < b.sec ? -1 : 1));
}
const impactPeriods = l => { let n = 0; schoolDayList(l.from, l.to).forEach(k => { const c = ttCellsOf(S.timetable.grid, l.staffId, dayKeyOf(k)).length; n += l.halfDay && l.from === l.to ? Math.min(c, 3) : c; }); return n; };
const pendingLeaves = () => S.staffLeaves.filter(l => l.status === 'pending');
const subPendingToday = () => { const T = today(); const rows = subRows(T); return rows.filter(r => !r.rec).length; };
NAV_BADGE['principal/leaveq'] = () => pendingLeaves().length;

/* navigation: all items (and groups) are defined once in NAV (04-shell.js) */

ACCESS.staffAtt = { teacher: 'M', principal: 'F', clerk: 'F', trustee: 'A' };
ACCESS.staffLeaveReason = { teacher: 'M', principal: 'F' };

/* ---------- check-in / out ---------- */
const meStaff = () => ME[SES.role];
function satState(id, T = today()) { const r = attOf(T, id); return r ? r : null; }
function doCheckIn(id) {
  const T = today(); if (!isSchoolDay(T)) { toast(L('આજે શાળા બંધ છે', 'School is closed today'), 'bad'); return; }
  const day = S.staffAttendance[T] = S.staffAttendance[T] || {}; const r = day[id]; if (r && r.in) { toast(L('આજે પહેલેથી નોંધાયું', 'Already recorded today'), ''); return; }
  if (r && r.status === 'L') { toast(L('આજે આપની આખા દિવસની રજા મંજૂર છે. બદલવા આચાર્યને મળો.', 'You have approved full-day leave today. Ask the principal to change it.'), 'bad'); return; }
  const t = hmNow(); const late = t > attCfg().lateAfter[isSatD(T) ? 'sat' : 'wk'];
  if (commit(() => { day[id] = Object.assign(r || {}, { in: t, out: null, status: r && r.leaveId && r.status === 'HD' ? 'HD' : 'P', late, early: false, by: id, edited: false, history: (r && r.history) || [] }); log('staff.in', `${sName(id)} હાજર ${t}`, id); })) toast(L('હાજરી નોંધાઈ — ', 'Checked in — ') + fmtTime12(t) + (late ? ' · ' + L('મોડું', 'Late') : ''), 'ok');
}
function doCheckOut(id) {
  const T = today(); const r = attOf(T, id); if (!r || !r.in) { toast(L('પહેલા "આવ્યા" નોંધો', 'Check in first'), 'bad'); return; } if (r.out) { toast(L('આજે પહેલેથી નોંધાયું', 'Already recorded today'), ''); return; }
  const t = hmNow(); const early = t < attCfg().earlyBefore[isSatD(T) ? 'sat' : 'wk'];
  if (commit(() => { r.out = t; r.early = early; })) toast(L('ગયા — ', 'Checked out — ') + fmtTime12(t) + (early ? ' · ' + L('વહેલા', 'Early') : ''), 'ok');
}
ACT.satIn = () => doCheckIn(meStaff()); ACT.satOut = () => doCheckOut(meStaff());
function checkCard(id) {
  const T = today(); const open = isSchoolDay(T); const r = satState(id); const inn = r && r.in; const outt = r && r.out;
  return `<section class="card" aria-labelledby="ci-h"><h2 id="ci-h">${icon('clock')} ${L('આજની હાજરી', 'Today')} · ${fmtLong(T)}</h2>${open ? '' : `<p class="note">${L('આજે શાળા બંધ છે.', 'School is closed today.')}</p>`}
  <div class="row" style="flex-wrap:wrap;gap:10px"><button class="btn pri" data-act="satIn" ${!open || inn || (r && r.status === 'L') ? 'disabled' : ''}>${icon('check')} ${L('હાજરી પૂરો – આવ્યા', 'Check in')}${inn ? ' · ' + hm12g(r.in) : ''}</button><button class="btn" data-act="satOut" ${!open || !inn || outt ? 'disabled' : ''}>${icon('door')} ${L('ગયા', 'Check out')}${outt ? ' · ' + hm12g(r.out) : ''}</button></div>
  <p class="mt mb0">${r && r.status === 'L' ? `<span class="chip">${L('આજે મંજૂર રજા', 'Approved leave today')}</span> ` : ''}${inn && r.late ? `<span class="chip warn">${L('મોડું', 'Late')}</span> ` : ''}${outt && r.early ? `<span class="chip warn">${L('વહેલા', 'Early')}</span> ` : ''}<span class="demo-chip">${L('ડેમો – સ્થાન/બાયોમેટ્રિક ચકાસણી નથી', 'Demo — no location/biometric check')}</span></p></section>`;
}
const recentList = id => { const ks = Object.keys(S.staffAttendance).sort().reverse().filter(k => (S.staffAttendance[k] || {})[id]).slice(0, 7); return `<div class="tw"><table class="reg"><thead><tr><th>${L('તારીખ', 'Date')}</th><th>${L('સ્થિતિ', 'Status')}</th><th>${L('આવ્યા', 'In')}</th><th>${L('ગયા', 'Out')}</th></tr></thead><tbody>${ks.map(k => { const r = S.staffAttendance[k][id]; return `<tr><td>${fmtDate(k)}</td><td>${satL(r.status)}${r.late ? ` <span class="chip warn">${L('મોડું', 'Late')}</span>` : ''}${r.edited ? ` <span class="chip">${L('સુધારેલ', 'Edited')}</span>` : ''}</td><td>${hm12g(r.in)}</td><td>${hm12g(r.out)}</td></tr>`; }).join('')}</tbody></table></div>`; };
VIEWS['teacher/myatt'] = { title: 'મારી હાજરી', en: 'My attendance', render() { return pageHead(L('કર્મચારી હાજરી', 'Staff attendance'), L('મારી હાજરી', 'My attendance'), L('આવતી વખતે અને જતી વખતે એક ટૅપ.', 'One tap on arrival and departure.')) + checkCard(ME.teacher) + `<section class="card mt"><h2>${L('છેલ્લા ૭ દિવસ', 'Last 7 days')}</h2>${recentList(ME.teacher)}</section>`; } };

/* ---------- principal board (SAT-02/03/05) ---------- */
UI.sa = { tab: 'today', month: null };
function boardStatus(t, T, D = S) {
  const r = attOf(T, t.id, D); const cut = attCfg(D).cutoff[isSatD(T) ? 'sat' : 'wk'];
  if (r && r.status === 'L') return { k: 'L', r }; if (r && r.status === 'A') return { k: 'A', r }; if (r && r.in) return { k: r.late ? 'late' : 'in', r }; if (r && ['HD', 'OD'].includes(r.status)) return { k: 'in', r };
  if (approvedStaffLeave(t.id, T, D)) return { k: 'L', r };
  return { k: 'none', r, over: T < today() || hmNow() >= cut };
}
function staffBoard(T) {
  const list = allStaff().map(t => ({ t, s: boardStatus(t, T) })); const cnt = k => list.filter(x => x.s.k === k).length;
  const tiles = [['in', 'હાજર', 'Present', 'ok', cnt('in') + cnt('late')], ['late', 'મોડું', 'Late', 'warn', cnt('late')], ['L', 'રજા પર', 'On leave', 'info', cnt('L')], ['none', 'હજી આવ્યા નથી', 'Not in yet', 'bad', cnt('none')], ['A', 'ગેરહાજર', 'Absent', 'bad', cnt('A')]];
  const teach = list.filter(x => x.t.role === 'teacher' || x.t.role === 'principal'); const onL = teach.filter(x => x.s.k === 'L').length; const here = teach.filter(x => ['in', 'late'].includes(x.s.k)).length;
  const kp = `<div class="kpis" data-testid="staff-tiles">${tiles.map(([k, g, e, c, n]) => `<div class="kpi ${c}"><div class="k">${L(g, e)}</div><div class="v" data-k="${k}">${gu(n)}</div></div>`).join('')}</div>`;
  const rows = list.map(({ t, s }) => {
    const r = s.r || {}; const chip = { in: `<span class="chip ok">${satL('P')}</span>`, late: `<span class="chip warn">${L('મોડું', 'Late')}</span>`, L: `<span class="chip info">${L('રજા પર', 'On leave')}</span>`, A: `<span class="chip bad">${satL('A')}</span>`, none: s.over && (t.role === 'teacher') ? `<span class="chip bad">${L('હજી આવ્યા નથી', 'Not in yet')}</span>` : `<span class="chip">${L('હજી આવ્યા નથી', 'Not in yet')}</span>` }[s.k];
    const act = s.k === 'none' && t.role === 'teacher' && T === today() ? `<a class="btn sm" href="#/principal/leaveq?unpl=${t.id}">${L('અવેજી ગોઠવો', 'Arrange substitute')}</a>` : '';
    return `<tr data-sid="${t.id}"><td>${esc(t.name)}</td><td>${chip}${r.edited ? ` <span class="chip">${L('સુધારેલ', 'Edited')}</span>` : ''}</td><td>${hm12g(r.in)}</td><td>${hm12g(r.out)}</td><td>${act} <button class="btn sm ghost" data-act="satFix" data-id="${t.id}" aria-label="${L('સુધારો', 'Correct')} ${esc(t.name)}">${icon('pen')}</button></td></tr>`;
  }).join('');
  return `${kp}<p class="small mt" data-testid="teacher-count">${L('શિક્ષકો હાજર', 'Teachers present')} <b>${gu(here)}/${gu(teach.length - onL)}</b></p><div class="tw"><table class="reg" data-testid="staff-board"><thead><tr><th>${L('નામ', 'Name')}</th><th>${L('સ્થિતિ', 'Status')}</th><th>${L('આવ્યા', 'In')}</th><th>${L('ગયા', 'Out')}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function staffMonth(m) {
  const [y, mo] = m.split('-').map(Number); const a = m + '-01', b = m + '-' + pad(new Date(y, mo, 0).getDate()); const T = today(); const days = schoolDayList(a, b);
  const rows = allStaff().map(t => { let p = 0, ab = 0, lt = 0, lwp = 0; const cells = days.map(k => { if (k > T) return '<td></td>'; const r = attOf(k, t.id); if (!r) return '<td>·</td>'; if (r.status === 'P') p++; if (r.late) lt++; if (r.status === 'A') { const lv = S.staffLeaves.find(l => l.staffId === t.id && l.type === 'LWP' && k >= l.from && k <= l.to); ab++; lwp++; } if (r.status === 'L') { const lv = S.staffLeaves.find(l => l.staffId === t.id && k >= l.from && k <= l.to); if (lv && lv.type === 'LWP') lwp++; } return `<td title="${esc(satL(r.status))}">${r.status}${r.late ? '·' + L('મો', 'La') : ''}</td>`; }).join(''); return `<tr><th scope="row">${esc(t.name)}</th>${cells}<td>${gu(p)}</td><td>${gu(lt)}</td><td>${gu(lwp)}</td></tr>`; }).join('');
  return `<div class="tw mt"><table class="reg" data-testid="staff-month"><thead><tr><th scope="col">${L('નામ', 'Name')}</th>${days.map(k => `<th scope="col">${gu(pd(k).getDate())}</th>`).join('')}<th>${L('હાજર', 'P')}</th><th>${L('મોડું', 'Late')}</th><th>LWP</th></tr></thead><tbody>${rows}</tbody></table></div><p class="xs muted">${L('P હાજર · A ગેરહાજર · L રજા · HD અડધો દિવસ · OD ફરજ પર · મો મોડું. રજા વગર ગેરહાજર = LWP ઉમેદવાર (પગાર માટે ફ્લેગ).', 'P present · A absent · L leave · HD half day · OD on duty · La late. Absent without leave = LWP candidate (flag only).')}</p>`;
}
VIEWS['principal/staffatt'] = {
  title: 'કર્મચારી હાજરી', en: 'Staff attendance',
  render() {
    const T = today(); const u = UI.sa; if (!u.month) u.month = T.slice(0, 7); auditView('staffAttendance', u.tab, ['attendance']);
    const tabs = ttTabs(u.tab, [['today', 'આજની હાજરી', "Today's board"], ['month', 'માસિક રજિસ્ટર', 'Monthly register']], 'saTab');
    let body = u.tab === 'month' ? `<div class="row between mt" style="flex-wrap:wrap;gap:8px"><div class="row"><button class="btn sm" data-act="saMonth" data-d="-1" aria-label="${L('પાછલો', 'Previous')}">‹</button><b>${monthLabel(u.month)}</b><button class="btn sm" data-act="saMonth" data-d="1" aria-label="${L('આવતો', 'Next')}">›</button></div><button class="btn sm" data-act="saPrint">${icon('print')} ${L('છાપો', 'Print')}</button></div>` + staffMonth(u.month) : `<div class="mt">${isSchoolDay(T) ? '' : `<p class="note">${L('આજે શાળા બંધ છે.', 'School is closed today.')}</p>`}${staffBoard(T)}</div>`;
    return pageHead(fmtLong(T), L('કર્મચારી હાજરી', 'Staff attendance'), L('શિક્ષકો અને કર્મચારીઓની આજની સ્થિતિ.', 'Who is in today.'), `<span class="demo-chip">${L('ડેમો', 'Demo')}</span>`) + tabs + body;
  }
};
ACT.saTab = el => { UI.sa.tab = el.dataset.v; rerender(); };
ACT.saMonth = el => { const [y, m] = UI.sa.month.split('-').map(Number); const d = new Date(y, m - 1 + (+el.dataset.d), 1); UI.sa.month = d.getFullYear() + '-' + pad(d.getMonth() + 1); rerender(); };
ACT.saPrint = () => { audit('print', 'staffRegister', UI.sa.month, { purpose: 'માસિક રજિસ્ટર' }); save(); printDoc(`<div class="pdoc">${wm()}<h1>${L('માસિક કર્મચારી હાજરી રજિસ્ટર', 'Monthly staff attendance register')} · ${monthLabel(UI.sa.month)}</h1>${staffMonth(UI.sa.month)}<p class="xs">${L('ગોપનીય · છાપનાર', 'Confidential · printed by')} ${esc(ROLES[SES.role].gu)} · ${L('કમ્પ્યુટર જનરેટેડ ડેમો – કાલ્પનિક શાળા', 'Computer generated demo — fictional school')}</p></div>`); };
ACT.satFix = el => {
  const t = allStaff().find(x => x.id === el.dataset.id); const T = today(); const r = attOf(T, t.id) || { status: 'P', in: '', out: '' };
  openDlg(`${L('હાજરી સુધારો', 'Correct attendance')} · ${esc(t.name)}`, `<form data-form="satFix" id="sff" novalidate><input type="hidden" name="id" value="${t.id}"><div class="f"><label for="sf-s">${L('સ્થિતિ', 'Status')}</label><select id="sf-s" name="status">${Object.keys(SAT_STATUS).map(k => `<option value="${k}" ${r.status === k ? 'selected' : ''}>${satL(k)}</option>`).join('')}</select></div><div class="fgrid two mt"><div class="f"><label for="sf-i">${L('આવ્યા (સમય)', 'In time')}</label><input id="sf-i" name="in" type="time" value="${r.in || ''}"></div><div class="f"><label for="sf-o">${L('ગયા (સમય)', 'Out time')}</label><input id="sf-o" name="out" type="time" value="${r.out || ''}"></div></div><div class="f mt"><label for="sf-r">${L('કારણ *', 'Reason *')}</label><input id="sf-r" name="reason" type="text" maxlength="120" required></div></form>`, `<button class="btn ghost" data-act="closeDlg">${L('રદ કરો', 'Cancel')}</button><button class="btn pri" type="submit" form="sff">${L('સાચવો', 'Save')}</button>`);
};
FORMS.satFix = (form, d) => {
  clearErrs(form); if (!String(d.reason || '').trim()) { fieldErr(form, 'reason', L('કારણ લખો.', 'Enter a reason.')); return; }
  if (d.in && d.out && d.out <= d.in) { fieldErr(form, 'out', L('બહાર જવાનો સમય આવવાના સમય પછીનો હોવો જોઈએ.', 'Time out must be after time in.')); return; }
  const T = today(); const day = S.staffAttendance[T] = S.staffAttendance[T] || {}; const r = day[d.id] || { in: null, out: null, status: 'P', late: false, early: false, by: SES.role, history: [] };
  if (!commit(() => { r.history = (r.history || []).concat([{ at: nowISO(), by: ME[SES.role], from: { status: r.status, in: r.in, out: r.out }, reason: String(d.reason).trim().slice(0, 120) }]); r.status = d.status; r.in = d.in || null; r.out = d.out || null; r.edited = true; r.late = !!(r.in && r.in > attCfg().lateAfter[isSatD(T) ? 'sat' : 'wk']); day[d.id] = r; audit('correct', 'staffAttendance', d.id, { fields: ['attendance'], purpose: String(d.reason).slice(0, 60) }); log('staff.fix', `${sName(d.id)} હાજરી સુધારી`, d.id); })) return;
  closeDlg(); toast(L('સુધારો નોંધાયો', 'Correction saved'), 'ok');
};

/* ---------- clerk: non-login staff (SAT-04) ---------- */
VIEWS['clerk/staffatt'] = {
  title: 'કર્મચારી હાજરી', en: 'Staff attendance',
  render() {
    const T = today(); const open = isSchoolDay(T);
    const rows = (S.staffExtra || []).filter(t => !t.canCheckIn).map(t => { const r = attOf(T, t.id); return `<li><div class="grow"><b>${esc(t.name)}</b><div class="xs muted">${esc(L(t.designation, t.dEn))}</div></div><span class="seg" role="group" aria-label="${esc(t.name)}">${['P', 'A', 'HD'].map(k => `<button data-act="satMark" data-id="${t.id}" data-v="${k}" aria-pressed="${!!r && r.status === k}" ${open ? '' : 'disabled'}>${k}</button>`).join('')}</span></li>`; }).join('');
    return pageHead(fmtLong(T), L('કર્મચારી હાજરી', 'Staff attendance'), L('સેવક, ડ્રાઇવર અને સહાયકની હાજરી.', 'Peon, drivers and attendants.')) + checkCard(ME.clerk) + `<section class="card mt"><h2>${L('લૉગિન વગરના કર્મચારી', 'Staff without login')}</h2><ul class="list">${rows}</ul><p class="xs muted mb0">P ${L('હાજર', 'present')} · A ${L('ગેરહાજર', 'absent')} · HD ${L('અડધો દિવસ', 'half day')}</p></section>`;
  }
};
ACT.satMark = el => { const T = today(); const day = S.staffAttendance[T] = S.staffAttendance[T] || {}; commit(() => { day[el.dataset.id] = { in: el.dataset.v === 'A' ? null : hmNow(), out: null, status: el.dataset.v, late: false, early: false, by: ME.clerk, edited: false, history: [] }; log('staff.mark', `${sName(el.dataset.id)} ${el.dataset.v}`, el.dataset.id); }); };

/* ---------- leave: teacher side (SLV-01) ---------- */
function leaveCalc(id, type, from, to, half) {
  const days = from && to && to >= from ? schoolDayList(from, to).length : 0; const d = (half && from === to && days === 1) ? .5 : days; const bal = S.leaveBal[id] || { CL: 0, SL: 0 };
  let lwp = 0; if (type === 'LWP') lwp = d; else if (type === 'CL') lwp = Math.max(0, d - bal.CL); else if (type === 'SL') lwp = Math.max(0, d - bal.SL);
  return { days: d, lwp };
}
const dayTxt = n => gu(n % 1 ? n.toFixed(1) : n);
VIEWS['teacher/staffleave'] = {
  title: 'રજા અને અવેજી', en: 'Leave & substitution',
  render() {
    const me = ME.teacher; const T = today(); const bal = S.leaveBal[me] || { CL: 0, SL: 0 }; const mine = S.staffLeaves.filter(l => l.staffId === me).sort((a, b) => a.from < b.from ? 1 : -1);
    const duties = S.substitutions.filter(s => s.subId === me && s.date >= T).sort((a, b) => a.date < b.date ? -1 : a.period - b.period);
    const form = `<form class="card" data-form="slvApply" novalidate><h2>${L('રજા માટે અરજી', 'Apply for leave')}</h2><p class="small">${L('બાકી', 'Balance')}: CL <b>${gu(bal.CL)}</b> · SL <b>${gu(bal.SL)}</b></p><div class="fgrid two"><div class="f span2"><label for="sl-t">${L('પ્રકાર', 'Type')}</label><select id="sl-t" name="type" data-chg="slvCalc">${Object.keys(SLV_TYPES).map(k => `<option value="${k}">${slvType(k)}</option>`).join('')}</select></div><div class="f"><label for="sl-f">${L('તારીખથી *', 'From *')}</label><input id="sl-f" name="from" type="date" min="${T}" value="${isSchoolDay(T) ? T : nextSchoolDay(T)}" required data-chg="slvCalc"></div><div class="f"><label for="sl-e">${L('તારીખ સુધી *', 'To *')}</label><input id="sl-e" name="to" type="date" min="${T}" value="${isSchoolDay(T) ? T : nextSchoolDay(T)}" required data-chg="slvCalc"></div><div class="f span2"><label><input type="checkbox" name="half" value="1" data-chg="slvCalc"> ${L('અડધો દિવસ (એક જ દિવસ માટે)', 'Half day (single day only)')}</label></div><div class="f span2"><label for="sl-r">${L('કારણ * (૨૦૦ અક્ષર સુધી)', 'Reason * (max 200 characters)')}</label><textarea id="sl-r" name="reason" rows="2" maxlength="200" required></textarea></div></div><p class="small mt" id="slv-prev" aria-live="polite"></p><button class="btn pri" type="submit">${icon('send')} ${L('અરજી મોકલો', 'Submit')}</button></form>`;
    const reqs = mine.length ? `<ul class="list">${mine.map(l => `<li><div class="grow"><div class="row between"><b>${esc(l.id)}</b><span class="chip ${{ pending: 'warn', approved: 'ok', rejected: 'bad', cancelled: '' }[l.status]}">${esc(slvStat(l.status))}</span></div><div class="small">${slvType(l.type)} · ${fmtDate(l.from)}${l.to !== l.from ? ' – ' + fmtDate(l.to) : ''} · ${dayTxt(l.days)} ${L('દિવસ', 'day(s)')}${l.lwpDays ? ` · <span class="chip warn">LWP ${dayTxt(l.lwpDays)}</span>` : ''}</div>${l.note ? `<div class="xs muted">${esc(l.note)}</div>` : ''}<button class="btn sm mt0" data-act="slvPrint" data-id="${l.id}">${icon('print')} ${L('છાપો', 'Print')}</button> ${l.status === 'pending' ? `<button class="btn sm mt0" data-act="slvCancel" data-id="${l.id}">${L('રદ કરો', 'Cancel')}</button>` : ''}</div></li>`).join('')}</ul>` : `<p class="muted mb0">${L('હજી કોઈ અરજી નથી.', 'No requests yet.')}</p>`;
    const dut = duties.length ? `<ul class="list">${duties.map(s => `<li><div class="grow"><b>${fmtDate(s.date)} · ${L('તાસ', 'Period')} ${gu(s.period)} · ${secLabel(s.sectionId)}</b><div class="small">${esc(subL(s.subject))} · ${L('અવેજી માટે', 'covering')} ${esc(sName(s.absentId))}</div></div>${s.status === 'done' ? `<span class="chip ok">${L('લીધો', 'Taken')}</span>` : `<button class="btn sm" data-act="subDone" data-id="${s.id}">${L('લીધો', 'Taken')}</button>`}</li>`).join('')}</ul>` : `<p class="muted mb0">${L('કોઈ અવેજી ફરજ નથી.', 'No substitution duties.')}</p>`;
    return pageHead(L('રજા', 'Leave'), L('રજા અને અવેજી', 'Leave & substitution'), L('અરજી કરો, સ્થિતિ જુઓ અને તમારી અવેજી ફરજો.', 'Apply, track, and see your substitution duties.')) + `<div class="g2" style="align-items:start">${form}<div><section class="card"><h2>${L('મારી અરજીઓ', 'My requests')}</h2>${reqs}</section><section class="card mt" id="duties"><h2>${L('મારી અવેજી ફરજો', 'My substitution duties')}</h2>${dut}</section></div></div>`;
  },
  after() { CHG.slvCalc(); }
};
const slvStat = k => ({ pending: L('બાકી', 'Pending'), approved: L('મંજૂર', 'Approved'), rejected: L('નામંજૂર', 'Rejected'), cancelled: L('રદ', 'Cancelled') }[k] || k);
CHG.slvCalc = () => { const f = document.querySelector('form[data-form="slvApply"]'); const out = document.getElementById('slv-prev'); if (!f || !out) return; const x = formData(f); const r = leaveCalc(ME.teacher, x.type, x.from, x.to, !!x.half); out.textContent = r.days ? `${L('ગણાતા દિવસ', 'Counted days')}: ${dayTxt(r.days)}${r.lwp ? ' — ' + L(`${dayTxt(r.lwp)} દિવસ પગાર વગર (LWP) ગણાશે`, `${r.lwp} day(s) will be treated as leave without pay (LWP)`) : ''}` : L('આ તારીખોમાં શાળા ચાલુ દિવસ નથી.', 'No school days in this range.'); };
/* another live request by the same person on any of these days */
const slvClash = (sid, from, to, not, sts = ['pending', 'approved']) => S.staffLeaves.some(l => l.id !== not && l.staffId === sid && sts.includes(l.status) && l.from <= to && l.to >= from);
FORMS.slvApply = (form, d) => {
  clearErrs(form); const T = today(); const reason = String(d.reason || '').trim().slice(0, 200);
  if (!d.from || d.from < T) { fieldErr(form, 'from', L('આજની કે ભવિષ્યની તારીખ લો.', 'Pick today or a future date.')); return; }
  if (!d.to || d.to < d.from || (pd(d.to) - pd(d.from)) / 864e5 > 14) { fieldErr(form, 'to', L('૧૫ દિવસ સુધીની સાચી તારીખ લો.', 'Pick a valid range of up to 15 days.')); return; }
  if (!reason) { fieldErr(form, 'reason', L('કારણ લખો.', 'Enter a reason.')); return; }
  if (slvClash(ME.teacher, d.from, d.to)) { fieldErr(form, 'from', L('આ તારીખો માટે આપની અરજી પહેલેથી છે.', 'You already have a request for these dates.')); return; }
  const r = leaveCalc(ME.teacher, d.type, d.from, d.to, !!d.half); if (!r.days) { fieldErr(form, 'to', L('આ તારીખોમાં શાળા ચાલુ દિવસ નથી.', 'No school days in this range.')); return; }
  let id; if (commit(() => { id = slvId(++S.meta.counters.staffLeave); S.staffLeaves.unshift({ id, staffId: ME.teacher, type: d.type, from: d.from, to: d.to, halfDay: !!d.half && d.from === d.to, days: r.days, reason, status: 'pending', lwpDays: r.lwp, decidedBy: null, decidedAt: null, note: '', history: [{ status: 'pending', at: nowISO(), by: 'teacher', note: '' }] }); notify('principal', 'staffleave', id, `${sName(ME.teacher)} — ${slvType(d.type)} ${fmtDate(d.from)}`, '#/principal/leaveq'); log('slv.apply', `રજા અરજી ${id}`, id); })) toast(L('અરજી મોકલાઈ — ', 'Request sent — ') + id, 'ok');
};
ACT.slvPrint = el => {
  const l = S.staffLeaves.find(x => x.id === el.dataset.id); if (!l || (SES.role === 'teacher' && l.staffId !== ME.teacher)) return;
  audit('print', 'staffLeave', l.id, { purpose: 'રજા અરજી' }); save();
  const dt = ((S.staff || []).find(x => x.id === l.staffId) || {}).designation || '';
  printDoc(`<div class="pdoc">${wm()}<h1>${L('કર્મચારી રજા અરજી', 'Staff leave application')} · ${esc(l.id)}</h1><p>${L('પ્રતિ, આચાર્યશ્રી, ', 'To, The Principal, ')}${esc(brandName())}</p><table class="reg"><tbody><tr><th scope="row">${L('કર્મચારી', 'Employee')}</th><td>${esc(sName(l.staffId))}${dt ? ' · ' + esc(dt) : ''}</td></tr><tr><th scope="row">${L('રજાનો પ્રકાર', 'Leave type')}</th><td>${slvType(l.type)}${l.halfDay ? ' (' + L('અડધો દિવસ', 'half day') + ')' : ''}</td></tr><tr><th scope="row">${L('તારીખ', 'Dates')}</th><td>${fmtDate(l.from)}${l.to !== l.from ? ' – ' + fmtDate(l.to) : ''} · ${dayTxt(l.days)} ${L('દિવસ', 'day(s)')}</td></tr><tr><th scope="row">${L('કારણ', 'Reason')}</th><td>${esc(l.reason)}</td></tr><tr><th scope="row">${L('સ્થિતિ', 'Status')}</th><td>${esc(slvStat(l.status))}${l.lwpDays ? ' · LWP ' + dayTxt(l.lwpDays) : ''}${l.note ? ' · ' + esc(l.note) : ''}</td></tr></tbody></table><div class="row between" style="margin-top:48px"><span>${L('અરજદારની સહી', 'Applicant signature')}: ________</span><span>${L('આચાર્યની સહી', 'Principal signature')}: ________</span></div><p class="xs">${L('કમ્પ્યુટર જનરેટેડ ડેમો – કાલ્પનિક શાળા', 'Computer generated demo — fictional school')}</p></div>`);
};
ACT.slvCancel = el => commit(() => { const l = S.staffLeaves.find(x => x.id === el.dataset.id); if (l && l.status === 'pending') { l.status = 'cancelled'; l.history.push({ status: 'cancelled', at: nowISO(), by: SES.role, note: '' }); } });
ACT.subDone = el => commit(() => { const s = S.substitutions.find(x => x.id === el.dataset.id); if (s) { s.status = 'done'; log('sub.done', 'અવેજી તાસ લીધો', s.id); } });

/* ---------- principal: queue, builder, fairness (SLV-02..06) ---------- */
UI.sub = { date: null, sel: {}, unpl: [] };
function slvApprove(l) {
  const bal = S.leaveBal[l.staffId] = S.leaveBal[l.staffId] || { CL: 12, SL: 10 };
  if (l.type === 'CL' || l.type === 'SL') { const used = Math.min(l.days, bal[l.type]); bal[l.type] -= used; l.lwpDays = l.days - used; } else if (l.type === 'LWP') l.lwpDays = l.days; else l.lwpDays = 0;
  schoolDayList(l.from, l.to).forEach(k => { const day = S.staffAttendance[k] = S.staffAttendance[k] || {}; const was = day[l.staffId];
    /* leave changes the status only: recorded in/out times stay, and the old status is kept for history and undo */
    day[l.staffId] = Object.assign({ in: null, out: null, late: false, early: false, edited: false }, was, { status: l.halfDay ? 'HD' : 'L', by: ME.principal, leaveId: l.id, history: (was && was.history || []).concat(was ? [{ at: nowISO(), by: ME.principal, from: { status: was.status, in: was.in, out: was.out }, reason: l.id }] : []) }, was ? { leaveFrom: was.leaveId ? was.leaveFrom || 'P' : was.status } : {}); });
}
ACT.slvOk = el => { const l = S.staffLeaves.find(x => x.id === el.dataset.id); if (!l || l.status !== 'pending') return; if (slvClash(l.staffId, l.from, l.to, l.id, ['approved'])) { toast(L('આ દિવસની રજા પહેલેથી મંજૂર છે. આ અરજી નામંજૂર કરો.', 'Leave for this day is already approved. Reject this request.'), 'bad'); return; } const go = () => { if (commit(() => { l.status = 'approved'; l.decidedBy = ME.principal; l.decidedAt = nowISO(); slvApprove(l); l.history.push({ status: 'approved', at: nowISO(), by: 'principal', note: '' }); notify('teacher', 'staffleave', l.id, `${l.id}: ${L('રજા મંજૂર', 'leave approved')}`, '#/teacher/staffleave', undefined, l.staffId); audit('approve', 'staffLeave', l.id, { fields: ['leaveReason'] }); log('slv.ok', `રજા મંજૂર ${l.id}`, l.id); UI.sub.date = l.from < today() ? today() : l.from; })) toast(L('મંજૂર — હવે અવેજી ગોઠવો', 'Approved — now arrange substitutes'), 'ok'); };
  const inAt = !l.halfDay && l.from <= today() && today() <= l.to && (attOf(today(), l.staffId) || {}).in;
  if (inAt) confirmDlg(L('આજે હાજરી નોંધાયેલી છે', 'Already checked in today'), esc(`${sName(l.staffId)} · ${fmtTime12(inAt)}. `) + L('રજા મંજૂર થશે; આવ્યાનો સમય રેકોર્ડમાં રહેશે.', 'Leave will be approved; the check-in time stays on record.'), L('રજા મંજૂર કરો', 'Approve leave'), go); else go(); };
ACT.slvNo = el => { const l = S.staffLeaves.find(x => x.id === el.dataset.id); if (!l) return; openDlg(L('રજા નામંજૂર', 'Reject leave') + ' · ' + esc(l.id), `<form data-form="slvNo" id="slnf" novalidate><input type="hidden" name="id" value="${l.id}"><div class="f"><label for="sn-n">${L('કારણ * (શિક્ષકને દેખાશે)', 'Reason * (shown to the teacher)')}</label><input id="sn-n" name="note" type="text" maxlength="120" required></div></form>`, `<button class="btn ghost" data-act="closeDlg">${L('રદ કરો', 'Cancel')}</button><button class="btn danger" type="submit" form="slnf">${L('નામંજૂર કરો', 'Reject')}</button>`); };
FORMS.slvNo = (form, d) => { clearErrs(form); const note = String(d.note || '').trim(); if (!note) { fieldErr(form, 'note', L('કારણ લખો.', 'Enter a reason.')); return; } const l = S.staffLeaves.find(x => x.id === d.id); if (commit(() => { l.status = 'rejected'; l.note = note.slice(0, 120); l.decidedBy = ME.principal; l.decidedAt = nowISO(); l.history.push({ status: 'rejected', at: nowISO(), by: 'principal', note: l.note }); notify('teacher', 'staffleave', l.id, `${l.id}: ${L('રજા નામંજૂર', 'leave rejected')} — ${l.note}`, '#/teacher/staffleave', undefined, l.staffId); audit('reject', 'staffLeave', l.id); })) closeDlg(); };
ACT.slvVoid = el => { const l = S.staffLeaves.find(x => x.id === el.dataset.id); if (!l || l.status !== 'approved') return; confirmDlg(L('મંજૂર રજા રદ કરવી?', 'Cancel approved leave?'), L('બાકી રજા પાછી મળશે અને અવેજી હટશે.', 'Balance is restored and substitutions removed.'), L('રદ કરો', 'Cancel leave'), () => commit(() => { const bal = S.leaveBal[l.staffId]; if (bal && (l.type === 'CL' || l.type === 'SL')) bal[l.type] += l.days - l.lwpDays; l.status = 'cancelled'; l.history.push({ status: 'cancelled', at: nowISO(), by: 'principal', note: '' }); schoolDayList(l.from, l.to).forEach(k => { const r = (S.staffAttendance[k] || {})[l.staffId]; if (!r || r.leaveId !== l.id) return; if (r.in || r.leaveFrom) { r.status = r.leaveFrom || 'P'; delete r.leaveId; delete r.leaveFrom; } else delete S.staffAttendance[k][l.staffId]; }); S.substitutions = S.substitutions.filter(s => s.leaveId !== l.id); audit('cancel', 'staffLeave', l.id); }), true); };
function subSelOf(r) { const k = r.key; if (UI.sub.sel[k] !== undefined) return UI.sub.sel[k]; if (r.rec) return r.rec.mode === 'teacher' ? 't:' + r.rec.subId : r.rec.mode; return ''; }
function builderHtml(date) {
  const rows = subRows(date); const chosen = {};
  rows.forEach(r => { const v = subSelOf(r); if (v.startsWith('t:')) (chosen[r.p] = chosen[r.p] || []).push(v.slice(2)); });
  if (!rows.length) return `<p class="muted mb0">${L('આ તારીખે કોઈ અવેજી જરૂરી નથી.', 'No substitutions needed on this date.')}</p>`;
  const body = rows.map(r => {
    const v = subSelOf(r); const others = chosen[r.p] ? chosen[r.p].filter(x => x !== v.slice(2)) : []; const cs = subCands(date, r.p, r.sec, S, others); const top = cs.slice(0, 3);
    const opt = (val, label) => `<option value="${val}" ${v === val ? 'selected' : ''}>${label}</option>`;
    const sug = top.map((c, i) => opt('t:' + c.t.id, `${i + 1}. ${esc(c.t.name)} — ${c.reasons.slice(0, 2).map(x => L(x[0], x[1])).join(', ')}`)).join('');
    const rest = cs.slice(3).map(c => opt('t:' + c.t.id, esc(c.t.name))).join('');
    const sel = r.rec && r.rec.subId && !cs.some(c => c.t.id === r.rec.subId) ? opt('t:' + r.rec.subId, esc(sName(r.rec.subId))) : '';
    const none = !cs.length ? `<div class="xs muted mt0">${L('કોઈ ફ્રી શિક્ષક નથી — નીચેના વિકલ્પો', 'No free teacher — use the options below')}</div>` : '';
    return `<tr data-key="${r.key}"><td>${gu(r.p)}</td><td>${secLabel(r.sec)}</td><td>${esc(subL(r.subject))}</td><td>${esc(sName(r.absentId))}</td><td><select data-chg="subSel" data-key="${r.key}" aria-label="${L('અવેજી', 'Substitute')} ${gu(r.p)} · ${secLabel(r.sec)}">${opt('', L('— પસંદ કરો —', '— choose —'))}${sug}${sel}${rest ? `<optgroup label="${L('અન્ય ફ્રી શિક્ષક', 'Other free teachers')}">${rest}</optgroup>` : ''}<optgroup label="${L('વિકલ્પો', 'Options')}">${opt('merge', L('વર્ગ જોડો (merge)', 'Merge classes'))}${opt('principal', L('આચાર્ય લેશે', 'Principal takes it'))}${opt('activity', L('PT / પુસ્તકાલય તાસ', 'PT / library period'))}</optgroup></select>${none}</td><td>${r.rec ? `<span class="chip ${r.rec.status === 'done' ? 'ok' : 'info'}">${r.rec.status === 'done' ? L('લીધો', 'Taken') : L('ગોઠવ્યું', 'Assigned')}</span>` : `<span class="chip warn">${L('બાકી', 'Open')}</span>`}</td></tr>`;
  }).join('');
  return `<div class="tw"><table class="reg" data-testid="sub-table"><thead><tr><th>${L('તાસ', 'Period')}</th><th>${L('વર્ગ', 'Section')}</th><th>${L('વિષય', 'Subject')}</th><th>${L('ગેરહાજર', 'Absent')}</th><th>${L('અવેજી', 'Substitute')}</th><th></th></tr></thead><tbody>${body}</tbody></table></div><div class="row mt" style="flex-wrap:wrap;gap:8px"><button class="btn" data-act="subAll">${icon('sparkle')} ${L('બધા સૂચન સ્વીકારો', 'Accept all suggestions')}</button><button class="btn pri" data-act="subSave">${icon('check')} ${L('પત્રક સાચવો', 'Save sheet')}</button><button class="btn ghost" data-act="subPrint">${icon('print')} ${L('છાપો', 'Print')}</button></div>`;
}
function fairness() {
  const T = today(); const [wa, wb] = weekRange(T); const mo = T.slice(0, 7);
  const rows = S.staff.filter(t => t.role === 'teacher').map(t => ({ t, w: S.substitutions.filter(s => s.subId === t.id && s.date >= wa && s.date <= wb).length, m: S.substitutions.filter(s => s.subId === t.id && s.date.slice(0, 7) === mo).length })).filter(x => x.m || x.w);
  return rows.length ? `<div class="tw"><table class="reg"><thead><tr><th>${L('શિક્ષક', 'Teacher')}</th><th>${L('આ અઠવાડિયે', 'This week')}</th><th>${L('આ મહિને', 'This month')}</th></tr></thead><tbody>${rows.map(x => `<tr><td>${esc(x.t.name)}</td><td>${gu(x.w)} ${x.w > 4 ? `<span class="chip warn">&gt; ૪</span>` : ''}</td><td>${gu(x.m)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted mb0">${L('હજી કોઈ અવેજી નથી.', 'No substitutions yet.')}</p>`;
}
VIEWS['principal/leaveq'] = {
  title: 'રજા અને અવેજી', en: 'Leave & substitution',
  render() {
    const T = today(); const q = route().q; if (q.get('unpl') && !UI.sub.unpl.includes(q.get('unpl'))) { UI.sub.unpl.push(q.get('unpl')); UI.sub.date = T; }
    const date = UI.sub.date || T; const pend = pendingLeaves();
    const queue = pend.length ? `<ul class="list">${pend.map(l => { const bal = S.leaveBal[l.staffId] || { CL: 0, SL: 0 }; return `<li data-id="${l.id}"><div class="grow"><div class="row between"><b>${esc(sName(l.staffId))}</b><span class="chip warn">${L('અસર', 'Impact')}: ${gu(impactPeriods(l))} ${L('તાસ', 'periods')}</span></div><div class="small">${esc(l.id)} · ${slvType(l.type)} · ${fmtDate(l.from)}${l.to !== l.from ? ' – ' + fmtDate(l.to) : ''} · ${dayTxt(l.days)} ${L('દિવસ', 'day(s)')} · CL ${gu(bal.CL)} / SL ${gu(bal.SL)}${l.lwpDays ? ` · <span class="chip warn">LWP ${dayTxt(l.lwpDays)}</span>` : ''}</div><div class="xs muted">${esc(l.reason)}</div><div class="row mt0" style="gap:8px"><button class="btn sm pri" data-act="slvOk" data-id="${l.id}">${icon('check')} ${L('મંજૂર', 'Approve')}</button><button class="btn sm" data-act="slvNo" data-id="${l.id}">${L('નામંજૂર', 'Reject')}</button></div></div></li>`; }).join('')}</ul>` : `<p class="muted mb0">${L('કોઈ અરજી બાકી નથી.', 'No pending requests.')}</p>`;
    const appr = S.staffLeaves.filter(l => l.status === 'approved' && l.to >= T).map(l => `<li><div class="grow"><b>${esc(sName(l.staffId))}</b> <span class="small">${slvType(l.type)} · ${fmtDate(l.from)}${l.to !== l.from ? ' – ' + fmtDate(l.to) : ''}</span></div><button class="btn sm ghost" data-act="slvVoid" data-id="${l.id}">${L('રદ', 'Cancel')}</button></li>`).join('');
    const unpl = UI.sub.unpl.length ? `<p class="note">${L('અચાનક ગેરહાજર', 'Unplanned absence')}: ${UI.sub.unpl.map(id => esc(sName(id))).join(', ')}</p>` : '';
    return pageHead(L('રજા અને અવેજી', 'Leave & substitution'), L('રજા મંજૂરી અને અવેજી પત્રક', 'Leave approval and substitution sheet'), L('અરજી મંજૂર કરો, પછી ફ્રી શિક્ષકોમાંથી અવેજી ગોઠવો.', 'Approve a request, then arrange substitutes from free teachers.')) +
      `<section class="card" id="queue"><h2>${L('રજા મંજૂરી', 'Leave approvals')} <span class="chip ${pend.length ? 'warn' : 'ok'}">${gu(pend.length)}</span></h2>${queue}${appr ? `<h3 class="mt">${L('મંજૂર (આવનારી)', 'Approved (upcoming)')}</h3><ul class="list">${appr}</ul>` : ''}</section>
      <section class="card mt" id="sheet"><div class="card-h"><h2>${L('અવેજી પત્રક', 'Substitution sheet')}</h2><div class="f" style="margin:0"><label class="sr" for="sub-d">${L('તારીખ', 'Date')}</label><input id="sub-d" type="date" value="${date}" data-chg="subDate"></div></div>${unpl}<div id="sub-body">${builderHtml(date)}</div></section>
      <section class="card mt"><h2>${L('અવેજી વહેંચણી', 'Substitution fairness')}</h2>${fairness()}</section>`;
  }
};
CHG.subDate = el => { UI.sub.date = el.value || today(); UI.sub.sel = {}; rerender(); };
CHG.subSel = el => { UI.sub.sel[el.dataset.key] = el.value; rerender(); };
function subSave(date, all) {
  const rows = subRows(date); const used = {}; let bad = null; const picks = [];
  rows.forEach(r => { let v = subSelOf(r); if (all && !v) { const c = subCands(date, r.p, r.sec, S, used[r.p] || [])[0]; if (c) v = 't:' + c.t.id; } if (v.startsWith('t:')) { const id = v.slice(2); used[r.p] = used[r.p] || []; if (used[r.p].includes(id)) bad = r; used[r.p].push(id); const busy = busyAt(S.timetable.grid, dayKeyOf(date), r.p); if (busy[id]) bad = r; } picks.push([r, v]); });
  if (bad) { toast(L('એક શિક્ષક એક તાસમાં બે વર્ગમાં ન હોઈ શકે', 'A teacher cannot take two classes in one period'), 'bad'); return; }
  if (!commit(() => {
    let n = 0;
    picks.forEach(([r, v]) => {
      const ex = S.substitutions.find(s => s.date === date && s.period === r.p && s.sectionId === r.sec);
      if (!v) { if (ex) S.substitutions = S.substitutions.filter(s => s !== ex); return; }
      const mode = v.startsWith('t:') ? 'teacher' : v; const subId = mode === 'teacher' ? v.slice(2) : null;
      if (ex) { if (ex.subId !== subId || ex.mode !== mode) { ex.subId = subId; ex.mode = mode; ex.status = 'assigned'; ex.by = ME.principal; ex.at = nowISO(); if (subId) { notify('teacher', 'substitution', ex.id, `${L('અવેજી', 'Substitute')}: ${fmtDate(date)} · ${L('તાસ', 'period')} ${gu(r.p)} · ${secLabel(r.sec)}`, '#/teacher/staffleave', undefined, subId); n++; } } return; }
      const id = 'SUB-' + pad(++S.meta.counters.sub, 4); S.substitutions.push({ id, date, period: r.p, sectionId: r.sec, subject: r.subject, absentId: r.absentId, leaveId: r.leaveId, subId, mode, status: 'assigned', by: ME.principal, at: nowISO() });
      if (subId) { notify('teacher', 'substitution', id, `${L('અવેજી', 'Substitute')}: ${fmtDate(date)} · ${L('તાસ', 'period')} ${gu(r.p)} · ${secLabel(r.sec)} · ${subL(r.subject)}`, '#/teacher/staffleave', undefined, subId); n++; }
      if (!r.leaveId) { const day = S.staffAttendance[date] = S.staffAttendance[date] || {}; if (!day[r.absentId] || !day[r.absentId].in) day[r.absentId] = { in: null, out: null, status: 'A', late: false, early: false, by: ME.principal, edited: false, history: [], note: 'LWP-candidate' }; }
    });
    audit('save', 'substitution', date); log('sub.save', `અવેજી પત્રક ${date}`, date);
  })) return;
  UI.sub.sel = {}; rerender(); toast(L('પત્રક સાચવ્યું', 'Sheet saved'), 'ok');
}
ACT.subSave = () => subSave(UI.sub.date || today(), false);
ACT.subAll = () => subSave(UI.sub.date || today(), true);
ACT.subPrint = () => { const date = UI.sub.date || today(); audit('print', 'substitutionSheet', date); save(); const rows = subRows(date); printDoc(`<div class="pdoc">${wm()}<h1>${L('અવેજી પત્રક', 'Substitution sheet')} · ${fmtDate(date)}</h1><table class="reg"><thead><tr><th>${L('તાસ', 'Period')}</th><th>${L('વર્ગ', 'Section')}</th><th>${L('ગેરહાજર', 'Absent')}</th><th>${L('અવેજી', 'Substitute')}</th><th>${L('સહી', 'Signature')}</th></tr></thead><tbody>${rows.map(r => `<tr><td>${gu(r.p)}</td><td>${secLabel(r.sec)}</td><td>${esc(sName(r.absentId))}</td><td>${r.rec ? esc(r.rec.subId ? sName(r.rec.subId) : r.rec.mode) : '—'}</td><td></td></tr>`).join('')}</tbody></table><p class="xs">${L('કમ્પ્યુટર જનરેટેડ ડેમો – કાલ્પનિક શાળા', 'Computer generated demo — fictional school')}</p></div>`); };

/* ---------- hooks: teacher home + principal dashboard ---------- */
(() => {
  const rt = VIEWS.teacher.render; VIEWS.teacher.render = q => {
    const T = today(); const r = satState(ME.teacher); const duty = S.substitutions.filter(s => s.subId === ME.teacher && s.date === T && s.status !== 'done');
    const bar = `<div class="note ok row between" style="flex-wrap:wrap;gap:8px" data-testid="home-checkin"><span>${icon('clock')} ${r && r.in ? `${icon('check')} <b>${L('આવ્યા', 'Checked in')} ${hm12g(r.in)}</b>` : r && r.status === 'L' ? L('આજે મંજૂર રજા', 'Approved leave today') : L('આજે હજી હાજરી પૂરી નથી', 'Not checked in yet')}${duty.length ? ` · ${L('આજે અવેજી', 'Substitute today')}: ${duty.map(s => gu(s.period) + ' · ' + secLabel(s.sectionId)).join(', ')}` : ''}</span>${r && r.in ? `<a class="btn sm" href="#/teacher/myatt">${L('મારી હાજરી', 'My attendance')}</a>` : `<button class="btn sm pri" data-act="satIn" ${isSchoolDay(T) && !(r && r.status === 'L') ? '' : 'disabled'}>${icon('check')} ${L('આવ્યા', 'Check in')}</button>`}</div>`;
    return bar + rt.call(VIEWS.teacher, q);
  };
  const rp = VIEWS.principal.render; VIEWS.principal.render = q => {
    const html = rp.call(VIEWS.principal, q); const T = today(); const list = S.staff.filter(t => t.role === 'teacher'); const here = list.filter(t => { const s = boardStatus(t, T); return ['in', 'late'].includes(s.k); }).length; const away = list.filter(t => boardStatus(t, T).k === 'L').length; const open = isSchoolDay(T);
    const tiles = `<a class="kpi ok" href="#/principal/staffatt"><div class="k">${L('શિક્ષકો હાજર', 'Teachers present')}</div><div class="v" data-testid="kpi-teachers">${open ? gu(here) + '/' + gu(list.length - away) : '—'}</div><div class="s">${L('કર્મચારી હાજરી', 'Staff attendance')}</div></a><a class="kpi ${open && subPendingToday() ? 'warn' : 'ok'}" href="#/principal/leaveq"><div class="k">${L('આજે અવેજી બાકી', 'Substitutions open today')}</div><div class="v">${open ? gu(subPendingToday()) : '—'}</div><div class="s">${L('રજા અરજી', 'Leave requests')}: ${gu(pendingLeaves().length)}</div></a>`;
    return html.replace('<div class="kpis">', '<div class="kpis">' + tiles);
  };
})();
