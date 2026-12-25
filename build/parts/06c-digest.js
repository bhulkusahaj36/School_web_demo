/* =========================================================
   V11-11 · Daily digest "આજનો સારાંશ" (R1-01, PS-34)
   ========================================================= */
const DIGEST_TIMES = ['17:00', '18:00', '19:00', '20:00'];
const DAYEN_S = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function notifPref(uid) { const p = (S.prefs && S.prefs.notify && S.prefs.notify[uid]) || {}; return { mode: p.mode === 'digest' ? 'digest' : 'instant', digestAt: DIGEST_TIMES.includes(p.digestAt) ? p.digestAt : '18:00', seen: p.seen || '' }; }
const digestMode = () => notifPref(ME.parent).mode === 'digest';
const hmNow = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
/* After digestAt the bell carries one synthetic "ready" entry (computed at render, no timers) */
function digestReady(role) { if (role !== 'parent' || !digestMode()) return false; const p = notifPref(ME.parent); return hmNow() >= p.digestAt; }
function bellUnread(role) {
  if (role === 'visitor') return 0;
  const n = S.notifications.filter(x => nfMine(x, role) && !x.read && !x.batched).length;
  return n + (digestReady(role) && notifPref(ME.parent).seen !== today() ? 1 : 0);
}
ACT.openDigest = () => { const p = S.prefs.notify[ME.parent] || (S.prefs.notify[ME.parent] = { mode: 'digest', digestAt: '18:00' }); p.seen = today(); S.notifications.forEach(n => { if (n.role === 'parent' && n.batched) n.read = true; }); save(); closeDlg(); if (route().path === 'parent') rerender(); else go('parent'); setTimeout(() => { const c = $('#digest'); if (c) c.scrollIntoView({ block: 'start' }); }, 0); };

/* Lines in fixed order: attendance → homework due tomorrow → new notices → fee ≤ 7 days → leave decision → teacher reply */
function digestLines(sid, T) {
  const s = stu(sid); const out = []; const k = dayKind(T).k;
  if (k !== 'sun' && k !== 'hol') { const [ts] = todayStatus(sid); out.push({ kind: 'att', text: ts.startsWith('હાજરી') ? ts : 'હાજરી: ' + ts }); }
  const tm = nextSchoolDay(T, 1); const hw = hwFor(s.sectionId).filter(h => h.due === tm && hwOpen(h, sid));
  if (hw.length) out.push({ kind: 'hw', text: `કાલે આપવાનું ગૃહકાર્ય: ${hw.map(h => h.subject + ' — ' + h.title).slice(0, 2).join('; ')}${hw.length > 2 ? ' +' + gu(hw.length - 2) + ' વધુ' : ''}` });
  const nn = noticesFor('parent').filter(n => String(n.publishedAt || '').slice(0, 10) === T || (n.ackRequired && !myAck(n, 'parent')));
  if (nn.length) out.push({ kind: 'notice', text: `નવી સૂચના: ${nn.slice(0, 3).map(n => n.title).join(' · ')}${nn.length > 3 ? ' +' + gu(nn.length - 3) + ' વધુ' : ''}` });
  const l = ledger(sid); const due = l ? l.installments.filter(i => !i.free && i.amount - i.paid > 0 && i.due >= T && i.due <= addDays(T, 7)) : [];
  if (due.length) out.push({ kind: 'fee', text: `ફી: ${money(sum(due.map(i => i.amount - i.paid)))} — મુદત ${fmtDate(due[0].due)}` });
  const lv = S.leaves.filter(x => x.studentId === sid && x.decidedAt && String(x.decidedAt).slice(0, 10) === T);
  lv.forEach(x => out.push({ kind: 'leave', text: `રજા અરજી (${fmtDate(x.from)}): ${x.status === 'approved' ? 'મંજૂર' : 'નામંજૂર'}` }));
  lv.filter(x => x.comment).forEach(x => out.push({ kind: 'reply', text: 'શિક્ષકનો જવાબ: ' + x.comment.slice(0, 80) }));
  return out.slice(0, 6);
}
function digestText(sid, lines, T) {
  const s = stu(sid); const head = `${brandName()} — ${fmtDate(T)}\n${dispName(s, 'first')}નો આજનો સારાંશ:`;
  const body = lines.length ? lines.map(x => '• ' + x.text).join('\n') : 'આજે કોઈ નવી વાત નથી.';
  let t = head + '\n' + body + '\n(ડેમો)'; if (t.length > 600) t = t.slice(0, 597) + '…'; return t;
}
const waHref = t => 'https://wa.me/?text=' + encodeURIComponent(t);
/* One digest per user · student · day; viewing again updates it in place */
function recordDigest(sid, T, lines, text) {
  if (!Array.isArray(S.digests)) S.digests = [];
  const ex = S.digests.find(d => d.userId === ME.parent && d.studentId === sid && d.date === T);
  if (ex) { if (ex.text !== text) { ex.lines = lines; ex.text = text; save(); } return ex; }
  const d = { id: 'DG-' + pad(++S.meta.counters.digest, 4), userId: ME.parent, studentId: sid, date: T, lines, text, sharedVia: null, sharedAt: null };
  S.digests.unshift(d); if (S.digests.length > 60) S.digests.length = 60; save(); return d;
}
function digestCard(sid) {
  const T = today(); const lines = digestLines(sid, T); const text = digestText(sid, lines, T); const p = notifPref(ME.parent);
  return `<section class="card digest" id="digest" data-tour="digest" aria-labelledby="dg-h"><div class="card-h"><h2 id="dg-h">${icon('sparkle')} આજનો સારાંશ</h2><span class="xs muted">${p.mode === 'digest' ? 'રોજ ' + gu(p.digestAt) + ' વાગ્યે' : 'તરત સૂચના'} · <button class="linkbtn" data-act="notifPrefs">બદલો</button></span></div>
    ${lines.length ? `<ul class="dglist">${lines.map(x => `<li data-k="${x.kind}">${esc(x.text)}</li>`).join('')}</ul>` : '<p class="muted mb0">આજે કોઈ નવી વાત નથી.</p>'}
    <div class="row mt"><a class="btn sm" href="${esc(waHref(text))}" target="_blank" rel="noopener" data-act="digestShare" data-via="whatsapp">${icon('send')} ${L('WhatsApp પર મોકલો', 'Send on WhatsApp')}</a><button class="btn sm ghost" data-act="digestShare" data-via="copy">${icon('copy')} ${L('કોપી કરો', 'Copy')}</button></div>
    <p class="xs muted mb0 mt">${L('WhatsApp: ગ્રુપમાં નહીં, પોતાના માટે.', 'WhatsApp: not in a group, just for yourself.')} ${demo()}</p></section>`;
}
ACT.digestShare = el => {
  const sid = hetvi().id; const T = today(); const lines = digestLines(sid, T); const d = recordDigest(sid, T, lines, digestText(sid, lines, T));
  d.sharedVia = el.dataset.via; d.sharedAt = nowISO(); save();
  if (el.dataset.via === 'copy') copyText(d.text);
};
ACT.notifPrefs = () => {
  const p = notifPref(ME.parent);
  openDlg('સૂચના પસંદગી', `<form data-form="notifPrefs" class="fgrid"><fieldset class="f" style="border:0;padding:0;margin:0"><legend class="flabel">${L('કેવી રીતે જાણ કરવી?', 'How to report?')}</legend>
    <label class="check"><input type="radio" name="mode" value="digest" ${p.mode === 'digest' ? 'checked' : ''}> ${L('દિવસમાં એક વાર સારાંશ', 'Summary once a day')} <span class="xs muted">${L('(ગેરહાજરી અને તાકીદની વાત તો તરત જ)', '(absences and urgent matters immediately)')}</span></label>
    <label class="check"><input type="radio" name="mode" value="instant" ${p.mode === 'instant' ? 'checked' : ''}> ${L('દરેક વાત તરત', 'Every update instantly')}</label></fieldset>
    <div class="f"><label for="np-t">${L('સારાંશનો સમય', 'Summary time')}</label><select id="np-t" name="at">${DIGEST_TIMES.map(t => `<option value="${t}" ${t === p.digestAt ? 'selected' : ''}>${gu(t)}</option>`).join('')}</select></div>
    <button class="btn pri" type="submit">${icon('check')} સાચવો</button></form>`, '', { cls: 'sheet' });
};
FORMS.notifPrefs = (form, d) => { if (!commit(() => { const cur = S.prefs.notify[ME.parent] || {}; S.prefs.notify[ME.parent] = Object.assign(cur, { mode: d.mode === 'instant' ? 'instant' : 'digest', digestAt: DIGEST_TIMES.includes(d.at) ? d.at : '18:00' }); log('prefs.notify', 'સૂચના પસંદગી: ' + (d.mode === 'instant' ? 'તરત' : 'સારાંશ ' + d.at)); })) return; closeDlg(); toast('સાચવ્યું', 'ok'); };

/* Teacher "આજનો વર્ગ સંદેશ": class level only — no child names, absences, fees or health (PS-34) */
function classMsg(secId, T) {
  const tm = nextSchoolDay(T, 1); const hw = hwFor(secId).filter(h => h.assignedOn === T || h.due === tm);
  const nn = S.notices.filter(n => String(n.publishedAt || '').slice(0, 10) === T && (n.audience || []).includes('parent'));
  const lines = [];
  hw.forEach(h => lines.push(`ગૃહકાર્ય (${h.subject}): ${h.title} — ${fmtDM(h.due)} સુધી`));
  nn.slice(0, 3).forEach(n => lines.push('સૂચના: ' + n.title));
  const tt = timetable(tm); lines.push(tt ? (tm !== addDays(T, 1)) ? L(`કાલે રજા છે. ${fmtDM(tm)} (${DAY_S[pd(tm).getDay()]}) શાળા ${fmtTime12(tt[0][0])}થી.`, `Tomorrow is a holiday. School reopens ${fmtDM(tm)} (${DAYEN_S[pd(tm).getDay()]}) at ${fmtTime12(tt[0][0])}.`) : L(`કાલે (${DAY_S[pd(tm).getDay()]}) શાળા ${fmtTime12(tt[0][0])}થી.`, `Tomorrow (${DAYEN_S[pd(tm).getDay()]}) school from ${fmtTime12(tt[0][0])}.`) : L('કાલે રજા છે.', 'Tomorrow is a holiday.'));
  return `${brandName()} · ધો. ${secLabel(secId)} — ${fmtDate(T)}\n` + lines.map(x => '• ' + x).join('\n') + '\n— વર્ગશિક્ષક (ડેમો)';
}
const smsSegments = t => { const n = Array.from(t).length; return n <= 70 ? 1 : Math.ceil(n / 67); }; /* Unicode SMS: 70 / 67 per part */
function classMsgCard() {
  if (!MY_SECTION.teacher) return ''; const t = classMsg(MY_SECTION.teacher, today());
  return `<section class="card mt" id="classmsg" aria-labelledby="cm-h"><div class="card-h"><h2 id="cm-h">${icon('msg')} આજનો વર્ગ સંદેશ</h2><span class="chip">${gu(smsSegments(t))} SMS ભાગ</span></div>
    <pre class="cmsg">${esc(t)}</pre><p class="xs muted">${L('ફક્ત વર્ગની વાત — કોઈ બાળકનું નામ, ગેરહાજરી, ફી કે આરોગ્ય નહીં.', 'Class matters only — no child\'s name, absence, fees or health.')}</p>
    <div class="row"><a class="btn sm" href="${esc(waHref(t))}" target="_blank" rel="noopener">${icon('send')} ${L('WhatsApp પર મોકલો', 'Send on WhatsApp')}</a><button class="btn sm ghost" data-act="classMsgCopy">${icon('copy')} ${L('કોપી કરો', 'Copy')}</button></div></section>`;
}
ACT.classMsgCopy = () => MY_SECTION.teacher && copyText(classMsg(MY_SECTION.teacher, today()));
