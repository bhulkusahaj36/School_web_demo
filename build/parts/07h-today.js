/* =========================================================
   Teacher "Today": the day's periods and what is waiting. Every number is read from the saved records.
   ========================================================= */
/* one teacher's periods on a date, with substitute duties and periods covered by somebody else */
function dayPeriods(tid, d) {
  const wd = pd(d).getDay() || 1, T = S.timetable, day = ['', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][wd];
  const grid = T.previous && T.effectiveFrom && d < T.effectiveFrom ? T.previous.grid || T.grid : T.grid;
  const mine = ttCellsOf(grid, tid, day), subs = S.substitutions.filter(s => s.date === d);
  return (wd === 6 ? S.periods.sat : S.periods.wk).map(({ start, end }, i) => {
    const p = i + 1, c = mine.find(x => x.p === p), duty = subs.find(s => s.subId === tid && s.period === p), cover = c && subs.find(s => s.absentId === tid && s.period === p && s.sectionId === c.sec);
    return { p, start, end, sec: (duty || {}).sectionId || (c || {}).sec, subject: (duty || c || {}).subject, duty, cover };
  });
}
/* work that is waiting for this teacher; `ok` rows only report and need no action */
function todayTasks() {
  const T = today(), sec = mySec(), out = [], own = MY_SECTION.teacher, open = isSchoolDay(T);
  const add = (ic, t, s, href, act, k) => out.push({ ic, t, s, href, act, k });
  if (own && open) {
    const rec = attRec(), n = roster(own).length, d = S[attKey()], c = m => (rec.marks.match(m) || []).length;
    if (d) add('check', L('હાજરી અધૂરી છે', 'Attendance not finished'), L(`${gu((d.marks.match(/U/g) || []).length)} વિદ્યાર્થી બાકી`, `${(d.marks.match(/U/g) || []).length} learners left`), 'teacher', L('ચાલુ રાખો', 'Continue'), 'pri');
    else if (rec) add('check', L('હાજરી પૂરી', 'Attendance done'), L(`હાજર ${gu(c(/P/g))} · ગેરહાજર ${gu(c(/A/g))} · રજા ${gu(c(/L/g))}`, `Present ${c(/P/g)} · Absent ${c(/A/g)} · Leave ${c(/L/g)}`), 'teacher', L('જુઓ', 'View'), 'ok');
    else add('check', L('હાજરી પૂરો', 'Take attendance'), `${secLabel(own)} · ${L(gu(n) + ' વિદ્યાર્થી', n + ' learners')}`, 'teacher', L('શરૂ કરો', 'Start'), 'pri');
  }
  const lv = own ? S.leaves.filter(l => l.status === 'pending' && can('teacher', 'leaveReason', l)) : [];
  if (lv.length) add('door', L('રજા અરજી', 'Leave requests') + ' · ' + gu(lv.length), lv.slice(0, 2).map(l => esc(shortName(stu(l.studentId)))).join(', ') + (lv.length > 2 ? ' +' + gu(lv.length - 2) : ''), 'teacher/leaves', L('નિર્ણય લો', 'Decide'));
  if (sec) {
    hwFor(sec).filter(hwMine).map(h => ({ h, c: hwCount(h) })).filter(({ c }) => c.left + c.redo + c.done).slice(0, 3).forEach(({ h, c }) => { const n = c.left + c.redo; add('book', `${esc(subL(h.subject))}: ${esc(h.title)}`, `${h.due < T ? L('મુદત વીતી', 'Overdue') : h.due === T ? L('આજે આપવાનું', 'Due today') : L('મુદત', 'Due') + ' ' + fmtDate(h.due)} · ${[n && L(`${gu(n)} બાકી`, `${n} not done`), c.done && L(`${gu(c.done)} તપાસવાનાં`, `${c.done} to check`)].filter(Boolean).join(' · ')}`, 'teacher/homework?h=' + h.id, L('જુઓ', 'View'), n && h.due < T ? 'late' : ''); });
    S.exams.filter(e => asExam(e.id)).forEach(e => {
      const id = asKey(sec, e.id), r = asRec(id), d = r?.draft; if (!d) return;
      const cur = asCurrent(id, r), miss = cur ? asMissing(d, asSubs(id)) : 0, at = L('ગુણ', 'Marks') + ' · ' + esc(e.label), go = (s, k) => add('grade', at, s, 'teacher/marks', L('ખોલો', 'Open'), k);
      if (!cur) go(L('ડ્રાફ્ટ ફરી શરૂ કરવો પડશે', 'Draft must be started again'), 'late');
      else if (d.phase === 'review') asOwn(id) && go(L('આચાર્યની સમીક્ષા બાકી', 'Waiting for the principal'), 'ok');
      else if (d.phase === 'returned') go(L('સુધારવા પાછું આવ્યું', 'Returned for revision'), 'late');
      else if (miss) go(L(`${gu(miss)} ગુણ બાકી`, `Marks missing: ${miss}`));
      else if (asOwn(id)) go(L('સમીક્ષા માટે મોકલવા તૈયાર', 'Ready to send for review'));
    });
  }
  const nn = noticesFor('teacher').filter(n => n.ackRequired && !myAck(n, 'teacher'));
  if (nn.length) add('bell', L('વાંચવાની સૂચના', 'Notices to read') + ' · ' + gu(nn.length), esc(nn[0].title), 'teacher/notices', L('વાંચો', 'Read'));
  return out;
}
function taskCard(tasks, more = '') {
  const wait = tasks.filter(t => t.k !== 'ok').length;
  return `<section class="card" data-testid="today-tasks"><div class="card-h"><h2>${L('કરવાનાં કામ', 'To do')}</h2><span class="chip ${wait ? 'warn' : 'ok'}">${gu(wait)}</span></div>${tasks.length ? `<ul class="list tday">${tasks.map(t => `<li>${icon(t.k === 'ok' ? 'check' : t.ic)}<div class="grow"><b>${t.t}</b><div class="small ${t.k === 'late' ? 'late' : 'muted'}">${t.s}</div></div><a class="btn sm ${t.k === 'pri' ? 'pri' : ''}" href="#/${t.href}" aria-label="${t.act}: ${t.t}">${t.act}</a></li>`).join('')}</ul>` : ''}${wait ? '' : `<p class="muted mb0">${L('હમણાં કંઈ બાકી નથી.', 'Nothing is waiting for you.')}</p>`}${more}</section>`;
}
const nowPeriod = rows => { const h = hmNow(), i = rows.findIndex(r => r.end > h); return i < 0 ? null : { i, on: rows[i].start <= h }; };
function periodRow(r, i, np, d) {
  const e = r.sec && diaGet(d, r);
  const st = !np ? '' : i < np.i ? 'past' : i === np.i ? (np.on ? 'now' : 'next') : '';
  const chip = r.duty ? `<span class="chip warn">${L('અવેજી', 'Substitute')}</span>` : r.cover ? `<span class="chip">${r.cover.subId ? L('અવેજી: ', 'Covered by ') + esc((staffBy(r.cover.subId) || {}).name || '') : L('બીજી વ્યવસ્થા', 'Other arrangement')}</span>` : '';
  return `<li class="${st}"${st === 'now' ? ' aria-current="time"' : ''}><span class="tdt">${gu(hm12(r.start).t)}–${gu(hm12(r.end).t)}</span><span class="grow">${r.sec ? `<b>${secLabel(r.sec)}</b> · ${esc(subL(r.subject))}` : `<span class="muted">${L('ફ્રી તાસ', 'Free period')}</span>`} ${chip}${e ? `<span class="small muted" style="display:block">${diaTitle(e)}</span>` : ''}</span>${st === 'now' ? `<span class="chip ok">${L('હમણાં', 'Now')}</span>` : st === 'next' ? `<span class="chip acc">${L('હવે પછી', 'Next')}</span>` : ''}</li>`;
}
VIEWS['teacher/today'] = {
  title: 'આજે', en: 'Today',
  render() {
    const T = today(), open = isSchoolDay(T), d = open ? T : nextSchoolDay(T), rows = dayPeriods(ME.teacher, d), np = open ? nowPeriod(rows) : null;
    const tasks = todayTasks(), sat = satState(ME.teacher), off = open && sat && sat.status === 'L';
    const at = np ? rows[np.i] : {}, left = np ? rows.slice(np.i).filter(r => r.sec && !r.cover).length : 0;
    const sub = !open ? esc(dayKind(T).t) : off ? L('આજે આપની મંજૂર રજા છે.', 'You are on approved leave today.') : left ? `${at.sec ? `<b>${np.on ? L('હમણાં', 'Now') : L('હવે પછી', 'Next')}: ${secLabel(at.sec)} · ${esc(subL(at.subject))}</b> · ` : ''}${L(`હજી ${gu(left)} તાસ બાકી`, `${left} ${left === 1 ? 'period' : 'periods'} left today`)}` : L('આજના તાસ પૂરા.', 'No more periods today.');
    return pageHead(fmtLong(T), L('આજે', 'Today'), sub) + (open ? checkinBar() : '') +
      `<div class="g2 mt" style="align-items:start">${taskCard(tasks)}
      <section class="card" data-testid="today-periods"><div class="card-h"><h2>${open ? L('આજના તાસ', 'Periods today') : L('હવે પછીનો શાળા દિવસ', 'Next school day') + ' · ' + fmtDate(d)}</h2><span class="row small"><a href="#/teacher/diary?d=${d}">${L('ડાયરી', 'Diary')}</a><a href="#/teacher/timetable">${L('અઠવાડિયું', 'Full week')}</a></span></div>${off ? `<p class="note">${L('રજા મંજૂર છે; તાસની વ્યવસ્થા આચાર્ય કરે છે.', 'Your leave is approved; the principal arranges cover.')}</p>` : ''}<ul class="list tday">${rows.map((r, i) => periodRow(r, i, np, d)).join('')}</ul></section></div>`;
  },
  /* move "now" and "next" on while the page stays open */
  after() {
    const key = () => today() + JSON.stringify(nowPeriod(dayPeriods(ME.teacher, today()))), was = key();
    TIMERS.push(setInterval(() => { if (document.visibilityState === 'visible' && !$('#dlg').open && key() !== was) rerender(); }, 20000));
  }
};
