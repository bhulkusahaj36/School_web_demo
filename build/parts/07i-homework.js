/* =========================================================
   Homework follow-up: who has done it, the teacher's check, a note to do it again, reminders and reuse.
   h.ids = learners it was given to (older records: the whole class); h.rev[id] = the teacher's check
   ========================================================= */
const hwKids = h => roster(h.sectionId).filter(s => !h.ids || h.ids.includes(s.id));
/* left: not done · redo: sent back · done: waiting for the teacher · ok: checked */
const hwSt = (h, sid) => { const r = h.rev && h.rev[sid]; return !h.done[sid] ? 'left' : r && r.s !== 'again' ? r.s : 'done'; };
const hwOpen = (h, sid) => ['left', 'redo'].includes(hwSt(h, sid));
const hwNote = (h, sid) => { const r = h.rev && h.rev[sid]; return r && r.s !== 'ok' && r.note ? `<p class="small mb0"><b>${L('શિક્ષકની નોંધ', 'Teacher\'s note')}:</b> ${esc(r.note)}</p>` : ''; };
const hwCount = h => hwKids(h).reduce((c, s) => { c[hwSt(h, s.id)]++; return c; }, { left: 0, redo: 0, done: 0, ok: 0 });
const HW_ST = { done: ['તપાસવાનું બાકી', 'To check', 'warn'], left: ['બાકી', 'Not done', 'bad'], redo: ['ફરી કરવાનું', 'Do again', 'info'], ok: ['તપાસેલું', 'Checked', 'ok'] };
const hwLbl = k => L(HW_ST[k][0], HW_ST[k][1]);
const hwById = id => { const h = S.homework.find(x => x.id === id); return hwMine(h) ? h : null; };
const hwTell = (h, gu1) => ['student', 'parent'].forEach(r => notify(r, 'homework', h.id, `${gu1}: ${h.subject} — ${h.title}`, `#/${r}/homework`));

function hwPage(h) {
  const c = hwCount(h), kids = hwKids(h), wait = c.left + c.redo;
  if (!UI.hwF || UI.hwF.h !== h.id) UI.hwF = { h: h.id, k: Object.keys(HW_ST).find(k => c[k]) || 'done' };
  const k = UI.hwF.k, list = kids.filter(s => hwSt(h, s.id) === k), T = today(), cls = MY_SECTION.teacher === h.sectionId;
  const btn = (a, s, t, o = '') => `<button class="btn sm ${o}" data-act="${a}" data-id="${h.id}" data-s="${s.id}" aria-label="${t}: ${esc(fullName(s))}">${t}</button>`;
  return pageHead(secLabel(h.sectionId) + ' · ' + esc(subL(h.subject)), esc(h.title), L('જમા', 'Due') + ' ' + fmtDate(h.due)) +
    `<section class="card" data-testid="hw-follow"><p><a href="#/teacher/homework">← ${L('બધું ગૃહકાર્ય', 'All homework')}</a></p>${h.details ? `<p class="small muted">${esc(h.details)}</p>` : ''}<div class="row" role="group" aria-label="${L('સ્થિતિ પ્રમાણે', 'By status')}" style="gap:8px">${Object.keys(HW_ST).map(x => `<button class="fchip" data-act="hwFilter" data-v="${x}" aria-pressed="${x === k}">${hwLbl(x)} <span class="n">${gu(c[x])}</span></button>`).join('')}</div>
    <div class="row mt">${k === 'done' && list.length > 1 ? `<button class="btn sm pri" data-act="hwOkAll" data-id="${h.id}">${icon('check')} ${L('બધું તપાસેલું', 'Mark all as checked')}</button>` : ''}${wait && ['left', 'redo'].includes(k) ? `<button class="btn sm" data-act="hwRemind" data-id="${h.id}" ${h.nudge === T ? 'disabled' : ''}>${icon('bell')} ${h.nudge === T ? L('આજે યાદ કરાવ્યું', 'Reminded today') : L(`${gu(wait)}ને યાદ કરાવો`, `Remind ${wait}`)}</button>` : ''}</div>
    ${list.length ? `<ul class="list tday">${list.map(s => `<li><span class="rn">${gu(s.roll)}</span><div class="grow"><b>${esc(fullName(s))}</b> ${k !== 'ok' && cls && markOf(s.id, h.assignedOn) === 'A' ? `<span class="chip">${L('તે દિવસે ગેરહાજર', 'Absent that day')}</span>` : ''}${h.done[s.id] && k !== 'left' ? `<div class="small muted">${L('પૂર્ણ', 'Done')} ${fmtDate(h.done[s.id])}</div>` : ''}${hwNote(h, s.id)}</div><div class="row">${k === 'ok' ? btn('hwUndo', s, L('પાછું લો', 'Undo'), 'ghost') : btn('hwOk', s, L('તપાસ્યું', 'Mark checked'), 'ok') + (k === 'done' ? btn('hwRedo', s, L('ફરી કરો', 'Do again')) : '')}</div></li>`).join('')}</ul>` : `<p class="muted mt">${L('આ યાદીમાં કોઈ નથી.', 'Nobody in this list.')}</p>`}
    <p class="xs muted mb0">${L('કાગળ પરનું ગૃહકાર્ય જોઈને પણ “તપાસ્યું” દબાવી શકાય.', 'You can also press “Mark checked” after seeing work done on paper.')}</p></section>`;
}
ACT.hwFilter = el => { if (UI.hwF && HW_ST[el.dataset.v]) { UI.hwF.k = el.dataset.v; rerender(); $(`[data-act=hwFilter][data-v=${el.dataset.v}]`)?.focus(); } };
/* a learner this homework was given to, in this teacher's class */
const hwPick = el => { const h = hwById(el.dataset.id), s = h && hwKids(h).find(x => x.id === el.dataset.s); return s ? { h, sid: s.id, st: hwSt(h, s.id), s } : null; };
const hwNext = i => { const b = document.querySelectorAll('[data-testid=hw-follow] li .row .btn:first-child'); (b[Math.min(i, b.length - 1)] || $('[data-act=hwFilter][aria-pressed=true]'))?.focus({ preventScroll: true }); };
const hwRow = el => { const li = el.closest('li'); return li ? [...li.parentNode.children].indexOf(li) : 0; };
/* remembers the earlier state, so Undo brings back the note or the "not done" */
function hwPass(h, sid) { const o = h.rev || (h.rev = {}), was = o[sid]; o[sid] = { s: 'ok', at: nowISO(), was: was || null, paper: !h.done[sid] }; if (!h.done[sid]) h.done[sid] = nowISO(); }
ACT.hwOk = el => { const p = hwPick(el), i = hwRow(el); if (p && p.st !== 'ok' && commit(() => hwPass(p.h, p.sid))) hwNext(i); };
ACT.hwUndo = el => { const p = hwPick(el), i = hwRow(el); if (p && p.st === 'ok' && commit(() => { const r = p.h.rev[p.sid]; if (r.paper) delete p.h.done[p.sid]; if (r.was) p.h.rev[p.sid] = r.was; else delete p.h.rev[p.sid]; })) hwNext(i); };
ACT.hwOkAll = el => {
  const h = hwById(el.dataset.id), n = h && hwCount(h).done; if (!n) return;
  confirmDlg(L('બધું તપાસેલું ગણવું?', 'Mark all as checked?'), L(`${gu(n)} વિદ્યાર્થીનું ગૃહકાર્ય તપાસેલું ગણાશે.`, `Homework from ${n} learners will be marked as checked.`), L('હા, તપાસેલું', 'Yes, checked'), () => { const x = hwById(h.id); if (x && commit(() => { hwKids(x).filter(s => hwSt(x, s.id) === 'done').forEach(s => hwPass(x, s.id)); log('homework.check', `ગૃહકાર્ય તપાસ્યું: ${x.title}`, x.id); })) toast(L('તપાસેલું નોંધાયું', 'Marked as checked'), 'ok'); });
};
ACT.hwRedo = el => {
  const p = hwPick(el); if (!p || p.st !== 'done') return;
  openDlg(L('ફરી કરવા આપો', 'Ask to do it again'), `<form data-form="hwRedo" novalidate><input type="hidden" name="id" value="${p.h.id}"><input type="hidden" name="s" value="${p.sid}"><p><b>${esc(fullName(p.s))}</b> · ${esc(p.h.title)}</p><div class="f"><label for="hw-n">${L('શું સુધારવું? *', 'What should be improved? *')}</label><textarea id="hw-n" name="note" maxlength="160" required></textarea></div><p class="xs muted">${L('બાળક અને વાલી આ નોંધ જોશે.', 'The learner and parent will see this note.')}</p><button class="btn pri block" type="submit">${L('પાછું આપો', 'Send back')}</button></form>`);
};
FORMS.hwRedo = (form, d) => {
  const p = hwPick({ dataset: { id: d.id, s: d.s } }), note = String(d.note || '').trim().slice(0, 160); if (!p || p.st !== 'done') { closeDlg(); return; }
  clearErrs(form); if (!note) { fieldErr(form, 'note', L('શું સુધારવું તે લખો.', 'Write what should be improved.')); form.note.focus(); return; }
  if (!commit(() => { (p.h.rev || (p.h.rev = {}))[p.sid] = { s: 'redo', note, at: nowISO() }; if (p.sid === 'S507') hwTell(p.h, 'ગૃહકાર્ય ફરી કરો'); log('homework.redo', `ગૃહકાર્ય ફરી કરવા આપ્યું: ${p.h.title}`, p.h.id); })) return;
  closeDlg(); toast(L('ફરી કરવા આપ્યું', 'Sent back to do again'), 'ok');
};
ACT.hwRemind = el => {
  const h = hwById(el.dataset.id), who = h && hwKids(h).filter(s => hwOpen(h, s.id)); if (!who || !who.length || h.nudge === today()) return;
  if (commit(() => { h.nudge = today(); if (who.some(s => s.id === 'S507')) hwTell(h, 'ગૃહકાર્ય બાકી છે'); log('homework.remind', `ગૃહકાર્ય યાદ કરાવ્યું: ${h.title} (${gu(who.length)})`, h.id); })) toast(L('ડેમોમાં નોંધાયું. સાચો સંદેશ મોકલાતો નથી.', 'Recorded in the demo. No real message is sent.'), 'ok');
};
/* text goes to the new-homework form, with today's default date; nothing is published yet */
function hwFill(x) {
  const put = () => { UI.hwDraft = x; if (route().path !== 'teacher/homework' || route().q.get('h')) location.hash = '#/teacher/homework'; else rerender(); setTimeout(() => $('#hw-t')?.focus(), 60); toast(L('ફોર્મ તૈયાર. તારીખ જોઈને પ્રકાશિત કરો.', 'Form ready. Check the date, then publish.'), 'ok'); };
  if (UI.hwDraft && (UI.hwDraft.title || UI.hwDraft.details)) confirmDlg(L('લખેલું બદલવું?', 'Replace what you wrote?'), L('ફોર્મમાં લખેલું પ્રકાશિત થયું નથી.', 'The text in the form is not published yet.'), L('બદલો', 'Replace'), put); else put();
}
ACT.hwCopy = el => { const h = hwById(el.dataset.id); if (h) hwFill({ title: h.title, details: h.details, subject: h.subject }); };
