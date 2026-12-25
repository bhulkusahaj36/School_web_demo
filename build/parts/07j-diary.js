/* =========================================================
   Teaching diary: plan a lesson for a timetable period, mark it taught or carry it forward.
   S.diary[date|section|period|subject] = { t: topic, n: lesson no., w: work and notes, s: plan/done/carry, fin: lesson finished, by, at, to, from, priv: { teacher id: note } }
   One record per period, so a substitute sees the plan; `priv` is shown only to the teacher who wrote it
   ========================================================= */
const diaKey = (d, r) => [d, r.sec, r.p, r.subject].join('|');
const diaGet = (d, r) => (S.diary || {})[diaKey(d, r)];
const DIA_ST = { plan: ['આયોજન', 'Planned', 'info'], done: ['ભણાવ્યું', 'Taught', 'ok'], carry: ['આગળ લઈ ગયા', 'Carried forward', 'warn'] };
const diaOk = d => /^\d{4}-\d\d-\d\d$/.test(d) && d >= addDays(today(), -60) && d <= addDays(today(), 30) && isSchoolDay(d);
const diaDay = () => { const d = route().q.get('d') || '', T = today(); return diaOk(d) ? d : isSchoolDay(T) ? T : nextSchoolDay(T); };
/* checked again when an action runs: this teacher's own period that day, taught by them and not by someone else */
const diaRow = (d, p) => SES.role === 'teacher' && !LOCK.locked && !RESUME && diaOk(d) ? dayPeriods(ME.teacher, d).find(r => r.p === +p && r.sec && (r.duty || !r.cover)) || null : null;
const diaPut = (d, r, x) => { (S.diary || (S.diary = {}))[diaKey(d, r)] = { ...x, by: ME.teacher, at: nowISO() }; };
/* the next period of the same class and subject that has nothing written yet */
function diaNext(d, r) {
  for (let x = d; x <= addDays(today(), 30); x = nextSchoolDay(x)) {
    const n = dayPeriods(ME.teacher, x).find(y => y.sec === r.sec && y.subject === r.subject && !y.duty && !y.cover && (x > d || y.p > r.p) && !diaGet(x, y));
    if (n) return { d: x, r: n };
  }
  return null;
}
/* school days of this month so far: periods this teacher taught, and what was written about them */
function diaMonth(tid = ME.teacher) {
  const T = today(), out = {};
  for (let d = monthRange(0)[0]; d <= T; d = addDays(d, 1)) if (isSchoolDay(d)) dayPeriods(tid, d).forEach(r => {
    if (!r.sec || r.duty || r.cover) return;
    const o = out[r.sec + '|' + r.subject] || (out[r.sec + '|' + r.subject] = { r, n: 0, done: 0, carry: 0, fin: [] }), e = diaGet(d, r);
    o.n++; if (e && e.s !== 'plan') { o[e.s]++; if (e.fin && !o.fin.includes(e.n)) o.fin.push(e.n); }
  });
  return Object.values(out);
}
const diaTitle = e => (e.n ? L(`પાઠ ${gu(e.n)}`, `Lesson ${e.n}`) + ' · ' : '') + esc(e.t);

/* the teacher's own page; `ro` is the principal's read-only copy, without private notes or actions */
function diaPage(tid, ro) {
    const d = diaDay(), T = today(), rows = dayPeriods(tid, d).filter(r => r.sec), nx = nextSchoolDay(d); let pv = addDays(d, -1); while (!isSchoolDay(pv)) pv = addDays(pv, -1);
    const go = (x, t) => diaOk(x) ? `<a class="btn sm" href="#/${ro ? 'principal/diary?t=' + tid + '&' : 'teacher/diary?'}d=${x}">${t}</a>` : '';
    const row = r => {
      const e = diaGet(d, r), mine = r.duty || !r.cover, b = (a, t, o = '') => `<button class="btn sm ${o}" data-act="${a}" data-d="${d}" data-p="${r.p}" aria-label="${t}: ${L('તાસ', 'Period')} ${gu(r.p)}">${t}</button>`;
      return `<li><span class="tdt" style="flex-basis:4.8em">${gu(r.p)} · ${gu(hm12(r.start).t)}</span><div class="grow"><b>${secLabel(r.sec)}</b> · ${esc(subL(r.subject))} ${r.duty ? `<span class="chip warn">${L('અવેજી', 'Substitute')}</span>` : ''}${mine ? '' : `<span class="chip">${L('બીજા શિક્ષકે લીધો', 'Taken by another teacher')}</span>`}${e ? ` <span class="chip ${DIA_ST[e.s][2]}">${L(DIA_ST[e.s][0], DIA_ST[e.s][1])}</span>${e.fin ? ` <span class="chip ok">${L('પાઠ પૂરો', 'Lesson finished')}</span>` : ''}<div>${diaTitle(e)}</div>${e.w ? `<div class="small muted" style="white-space:pre-line">${esc(e.w)}</div>` : ''}${e.by !== tid ? `<div class="xs muted">${L('લખનાર', 'Written by')}: ${esc((staffBy(e.by) || {}).name || '')}</div>` : ''}${e.to ? `<div class="xs muted">${L('નવી તારીખ', 'Moved to')}: ${fmtDate(e.to.slice(0, 10))}</div>` : ''}${!ro && (e.priv || {})[tid] ? `<div class="small">${icon('lock')} ${esc(e.priv[tid])}</div>` : ''}` : ro ? `<div class="small muted">${L('હજી કંઈ લખ્યું નથી', 'Nothing written yet')}</div>` : ''}
      ${mine && !ro ? `<div class="row mt">${!e ? b('diaEdit', d > T ? L('આયોજન લખો', 'Plan lesson') : L('ડાયરી લખો', 'Write diary')) : e.s === 'carry' ? b('diaUndo', L('પાછું લો', 'Undo'), 'ghost') : (e.s === 'plan' && d <= T ? b('diaDone', L('ભણાવ્યું', 'Mark taught'), 'ok') : '') + (e.s === 'plan' && !r.duty ? b('diaCarry', L('આગળ લઈ જાઓ', 'Carry forward')) : '') + b('diaEdit', L('સુધારો', 'Edit'), 'ghost')}${e && e.s !== 'carry' && !r.duty && r.sec === mySec() ? b('diaHw', L('ગૃહકાર્ય આપો', 'Give homework'), 'ghost') : ''}</div>` : ''}</div></li>`;
    };
    const m = diaMonth(tid);
    return pageHead(ro ? esc(sName(tid)) : L('શિક્ષક', 'Teacher'), L('શિક્ષણ ડાયરી', 'Teaching diary'), fmtLong(d)) + `<div class="g2" style="align-items:start"><section class="card" data-testid="diary"><div class="row between">${go(pv, '← ' + fmtDate(pv))}${d !== T && diaOk(T) ? go(T, L('આજે', 'Today')) : ''}${go(nx, fmtDate(nx) + ' →')}</div>
    ${rows.length ? `<ul class="list tday">${rows.map(row).join('')}</ul>` : `<p class="muted mt">${L('આ દિવસે કોઈ તાસ નથી.', 'No periods on this day.')}</p>`}</section>
    <section class="card" data-testid="diary-month"><div class="card-h"><h2>${L('આ મહિને', 'This month')}</h2>${ro ? '' : `<button class="btn sm" data-act="diaPrint">${icon('print')} ${L('અઠવાડિયું છાપો', 'Print week')}</button>`}</div>${m.length ? `<ul class="list">${m.map(o => `<li><div class="grow"><b>${secLabel(o.r.sec)}</b> · ${esc(subL(o.r.subject))}<div class="small">${L('ભણાવ્યું', 'Taught')}: <b>${gu(o.done)}/${gu(o.n)}</b> ${L('તાસ', 'periods')} · ${L('આગળ લઈ ગયા', 'Carried forward')}: <b>${gu(o.carry)}</b></div>${o.fin.length ? `<div class="small">${L('પૂરા થયેલા પાઠ', 'Lessons finished')}: <b>${o.fin.sort((a, b) => a - b).map(gu).join(', ')}</b></div>` : ''}${bdots(o.done * 100 / o.n, 'ok')}</div></li>`).join('')}</ul>` : `<p class="muted">${L('આ મહિને હજી કોઈ તાસ નથી.', 'No periods yet this month.')}</p>`}
    <p class="xs muted mb0">${L('ફક્ત સમયપત્રકના તાસ ગણાય છે. ન લખેલા તાસ ભણાવેલા ગણાતા નથી. આચાર્ય ડાયરી જોઈ શકે છે, ખાનગી નોંધ નહીં.', 'Only timetable periods are counted. A period with nothing written is not counted as taught. The principal can see the diary, but not private notes.')}</p></section></div>`;
}
VIEWS['teacher/diary'] = { title: 'શિક્ષણ ડાયરી', en: 'Teaching diary', render: () => diaPage(ME.teacher) };
const diaAt = el => { const { d, p } = el.dataset, r = diaRow(d, p); return r ? { d, r, e: diaGet(d, r) } : null; };
const diaFocus = p => $(`[data-testid=diary] [data-p="${p}"]`)?.focus({ preventScroll: true });
ACT.diaEdit = el => {
  const a = diaAt(el); if (!a || a.e && a.e.s === 'carry') return; const e = a.e || {}, late = a.d <= today();
  openDlg(`${secLabel(a.r.sec)} · ${esc(subL(a.r.subject))}`, `<form data-form="dia" novalidate><input type="hidden" name="d" value="${a.d}"><input type="hidden" name="p" value="${a.r.p}"><p class="small muted">${fmtDate(a.d)} · ${L('તાસ', 'Period')} ${gu(a.r.p)}</p>
  <div class="f"><label for="di-t">${L('શું ભણાવવું? *', 'Topic *')}</label><input id="di-t" name="t" type="text" maxlength="100" required value="${esc(e.t || '')}"></div>
  <div class="f mt"><label for="di-n">${L('પાઠ નંબર', 'Lesson number')}</label><input id="di-n" name="n" type="text" inputmode="numeric" maxlength="2" value="${e.n ? gu(e.n) : ''}"></div>
  <div class="f mt"><label for="di-w">${L('પ્રવૃત્તિ અને નોંધ', 'Activity and notes')}</label><textarea id="di-w" name="w" maxlength="300">${esc(e.w || '')}</textarea></div>
  <div class="f mt"><label for="di-v">${L('ખાનગી નોંધ (ફક્ત આપને દેખાશે)', 'Private note (only you see it)')}</label><textarea id="di-v" name="v" maxlength="300">${esc((e.priv || {})[ME.teacher] || '')}</textarea></div>
  ${late ? `<label class="check"><input type="checkbox" name="done" ${e.s === 'done' ? 'checked' : ''}> ${L('આ તાસ ભણાવ્યો', 'This period was taught')}</label><label class="check"><input type="checkbox" name="fin" ${e.fin ? 'checked' : ''}> ${L('આ પાઠ પૂરો થયો', 'This lesson is finished')}</label>` : ''}<button class="btn pri block mt" type="submit">${L('સાચવો', 'Save')}</button></form>`);
};
FORMS.dia = form => {
  const v = k => form.elements[k].value.trim(), on = k => !!(form.elements[k] || {}).checked, a = diaAt({ dataset: { d: v('d'), p: v('p') } });
  if (!a || a.e && a.e.s === 'carry') { closeDlg(); toast(L('સમયપત્રક બદલાયું છે. ડાયરી સચવાઈ નથી.', 'The timetable has changed. The diary was not saved.'), 'bad'); return; }
  clearErrs(form); const t = v('t').slice(0, 100), raw = v('n').replace(/[૦-૯]/g, c => c.charCodeAt(0) - 0xae6), n = +raw, bad = (k, m) => { fieldErr(form, k, m); form.elements[k].focus(); };
  if (!t) return bad('t', L('વિષયવસ્તુ લખો.', 'Write the topic.'));
  if (raw && (!/^\d+$/.test(raw) || !n) || on('fin') && !n) return bad('n', L('૧થી ૯૯ સુધીનો પાઠ નંબર લખો.', 'Write a lesson number from 1 to 99.'));
  const e = a.e || {}, priv = { ...e.priv }, pv = v('v').slice(0, 300); if (pv) priv[ME.teacher] = pv; else delete priv[ME.teacher];
  if (!commit(() => { diaPut(a.d, a.r, { ...e, t, n: n || 0, w: v('w').slice(0, 300), priv, s: on('done') || on('fin') ? 'done' : 'plan', fin: on('fin') }); log('diary.save', `શિક્ષણ ડાયરી: ${secLabel(a.r.sec)} · ${a.r.subject}`, a.d); })) return;
  closeDlg(); toast(L('ડાયરી સચવાઈ', 'Diary saved'), 'ok'); diaFocus(a.r.p);
};
ACT.diaDone = el => { const a = diaAt(el); if (a && a.e && a.e.s === 'plan' && a.d <= today() && commit(() => diaPut(a.d, a.r, { ...a.e, s: 'done' }))) diaFocus(a.r.p); };
ACT.diaCarry = el => {
  const a = diaAt(el); if (!a || a.r.duty || !a.e || a.e.s !== 'plan') return; const n = diaNext(a.d, a.r);
  if (!n) return toast(L('આગળના ૩૦ દિવસમાં ખાલી તાસ નથી.', 'No free period in the next 30 days.'), 'bad');
  if (commit(() => { diaPut(n.d, n.r, { ...a.e, s: 'plan', from: diaKey(a.d, a.r) }); diaPut(a.d, a.r, { ...a.e, s: 'carry', to: diaKey(n.d, n.r) }); })) { toast(L('આયોજન આ દિવસે ગયું: ', 'Plan moved to ') + fmtDate(n.d), 'ok'); diaFocus(a.r.p); }
};
/* take a carried plan back, unless the new period has already been taught or moved on */
ACT.diaUndo = el => {
  const a = diaAt(el); if (!a || !a.e || a.e.s !== 'carry') return; const key = diaKey(a.d, a.r), t = S.diary[a.e.to];
  if (t && t.from === key && t.s !== 'plan') return toast(L('નવો તાસ નોંધાઈ ગયો છે, તેથી પાછું લઈ શકાશે નહીં.', 'The new period is already recorded, so this cannot be undone.'), 'bad');
  if (commit(() => { const mine = t && t.from === key, e = { ...a.e, ...(mine ? { t: t.t, n: t.n, w: t.w, priv: t.priv } : {}), s: 'plan' }; if (mine) delete S.diary[a.e.to]; delete e.to; diaPut(a.d, a.r, e); })) diaFocus(a.r.p);
};
ACT.diaHw = el => {
  const a = diaAt(el); if (!a || !a.e || a.r.duty || !hwMine({ sectionId: a.r.sec, subject: a.r.subject }) || a.r.sec !== mySec()) return;
  hwFill({ title: (a.e.n ? `પાઠ ${gu(a.e.n)} – ` : '') + a.e.t, details: '', subject: a.r.subject });
};
/* Monday to Saturday of the open day; private notes are never printed */
ACT.diaPrint = () => {
  if (SES.role !== 'teacher' || LOCK.locked || RESUME) return; const d = diaDay(), mon = addDays(d, 1 - pd(d).getDay()); let h = '';
  for (let i = 0; i < 6; i++) { const x = addDays(mon, i); if (isSchoolDay(x)) dayPeriods(ME.teacher, x).filter(r => r.sec && (r.duty || !r.cover)).forEach(r => { const e = diaGet(x, r); h += `<tr><td>${fmtDate(x)}</td><td>${gu(r.p)}</td><td>${secLabel(r.sec)} · ${esc(subL(r.subject))}</td><td>${e ? diaTitle(e) + (e.w ? '<br>' + esc(e.w) : '') : '—'}</td><td>${e ? L(DIA_ST[e.s][0], DIA_ST[e.s][1]) : '—'}</td></tr>`; }); }
  printDoc(`<div class="doc">${wm()}<div class="dh"><b>${esc(brandName())}</b><h3>${L('શિક્ષણ ડાયરી', 'Teaching diary')} — ${esc((staffBy(ME.teacher) || {}).name || '')}</h3></div><table><thead><tr>${[L('તારીખ', 'Date'), L('તાસ', 'Period'), L('વર્ગ અને વિષય', 'Class and subject'), L('પાઠ અને નોંધ', 'Lesson and notes'), L('સ્થિતિ', 'Status')].map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${h}</tbody></table></div>`);
};
