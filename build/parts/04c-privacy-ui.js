/* =========================================================
   V11-07 · Audit log v2 view (#/principal/audit) — Gujarati sentences, filters, highlights. Append-only: no edit/delete UI.
   ========================================================= */
const AU_ACT = { view: 'જોયું', edit: 'ફેરફાર', reveal: 'નંબર જોયો', export: 'ડાઉનલોડ', print: 'છાપ્યું', consent_change: 'મંજૂરી બદલી', data_request: 'વિનંતી', delete: 'કાઢ્યું', lock: 'લૉક', unlock: 'અનલૉક' };
const AU_DOC = { bonafide: 'બોનાફાઇડ પ્રમાણપત્ર', lc: 'શાળા છોડ્યાનું પ્રમાણપત્ર', receipt: 'ફી પાવતી', classRegister: 'વર્ગ રજિસ્ટર', register: 'વિદ્યાર્થી રજિસ્ટર', reportCard: 'પ્રગતિ પત્રક', offerLetter: 'નિમણૂક પત્ર', udise: 'UDISE+ સારાંશ', mydata: '"મારી માહિતી" સારાંશ', document: 'દસ્તાવેજ', rteRegister: 'RTE રજિસ્ટર' };
const AU_FIELD = { parentPhone: 'મોબાઇલ નંબર', mobile: 'મોબાઇલ નંબર', penApaar: 'PEN/APAAR નંબર', allergy: 'આરોગ્ય નોંધ', fees: 'ફી ખાતું', photoInternal: 'ફોટો (શાળાની અંદર)', photoWebsite: 'ફોટો (વેબસાઇટ)', health: 'આરોગ્ય નોંધ', vanLocation: 'વાન સ્થાન' };
/* Gujarati ergative ending: "પંચાલ" → "પંચાલે", "દેસાઈ" → "દેસાઈએ" */
function erg(n) { n = String(n || '').trim(); const c = n.charCodeAt(n.length - 1); return n + (c >= 0x0A95 && c <= 0x0AB9 ? 'ે' : 'એ'); }
function auActor(a) { const r = ROLES[a.role] || { gu: a.role, who: '' }; const st = staffBy(a.userId); const nm = (a.userId === ME[a.role] ? r.who : st && st.name || '').split(' · ')[0]; return a.role === 'system' ? 'સિસ્ટમે' : r.gu + (nm ? ' ' + erg(nm) : 'એ'); }
function auSubj(a) {
  const s = a.recordId && stu(a.recordId); if (s) return `${esc(shortName(s))} (GR ${gu(s.gr)})`;
  if (a.entity === 'enquiry') return 'પ્રવેશ અરજી ' + gu(esc(a.recordId)); if (a.entity === 'inspection') { const x = INS.find(i => i[0] === a.recordId) || []; return L('તપાસની તૈયારી: ', 'Inspection readiness: ') + L(x[1], x[2]) + ' '; } if (a.entity === 'dpr') return 'ગોપનીયતા વિનંતી ' + gu(esc(a.recordId)); return '';
}
function auSentence(a) {
  const who = auActor(a), sub = auSubj(a), f = (a.fields || [])[0]; const fl = AU_FIELD[f] || AU_FIELD[a.entity] || ''; const pur = a.purpose ? ` <span class="muted">(હેતુ: ${esc(a.purpose)})</span>` : '';
  let t;
  switch (a.action) {
    case 'reveal': t = `${sub}નો ${fl || 'નંબર'} જોયો`; break;
    case 'view': t = a.entity === 'rteRegister' ? 'RTE રજિસ્ટર જોયું' : `${sub || esc(a.recordId)}${a.entity === 'feeLedger' ? 'નું ફી ખાતું જોયું' : a.entity === 'health' ? 'ની આરોગ્ય નોંધ જોઈ' : a.entity === 'mydata' ? 'ની "મારી માહિતી" જોઈ' : ' — ' + esc(a.entity) + ' જોયું'}`; break;
    case 'print': t = `${sub ? sub + 'નું ' : ''}${AU_DOC[a.entity] || esc(a.entity)} છાપ્યું`; break;
    case 'export': t = `${AU_DOC[a.entity] || esc(a.entity)} ${a.recordId === 'copy' ? 'કૉપી' : 'ડાઉનલોડ'} કર્યું${a.fields && a.fields.length ? ` <span class="muted">· ${gu(a.fields.length)} કૉલમ</span>` : ''}`; break;
    case 'consent_change': t = `${sub}ની મંજૂરી બદલી${fl ? ': ' + fl : ''}${a.note ? ' — ' + esc(a.note) : ''}`; break;
    case 'data_request': t = `ગોપનીયતા વિનંતી ${gu(esc(a.recordId))}ની સ્થિતિ બદલી${a.purpose ? ': ' + esc(DPR_ST[a.purpose] || a.purpose) : a.note ? ': ' + esc(a.note.replace(/[a-z_]+/g, w => DPR_ST[w] || w)) : ''}`; return `${who} ${t}`;
    case 'edit': if (a.entity === 'attendance' && a.note) return `${who} ${sub || esc(a.recordId)} · ${L('હાજરી સુધારો','Attendance correction')} · ${esc(a.note)}`; t = `${sub || esc(a.entity) + ' ' + gu(esc(a.recordId))}માં ફેરફાર કર્યો${a.purpose ? ' → ' + esc(ENQ_LABEL[a.purpose] || DPR_ST[a.purpose] || a.purpose) : ''}`; return `${who} ${t}`;
    case 'lock': t = 'સ્ક્રીન લૉક કરી'; break;
    case 'unlock': t = 'સ્ક્રીન ફરી ખોલી (PIN)'; break;
    case 'delete': t = `${sub || esc(a.recordId)}ની ${fl || 'માહિતી'} કાઢી નાખી`; break;
    default: t = esc(a.action) + ' ' + esc(a.entity);
  }
  return `${who} ${t}${pur}`;
}
function auFlags(list) {
  /* > 20 record views by one user within 10 minutes; any export/print outside 10:00–17:00 */
  const fl = {}; const views = list.filter(a => a.action === 'view' || a.action === 'reveal').slice().sort((a, b) => a.at < b.at ? -1 : 1);
  views.forEach((a, i) => { const t0 = new Date(a.at).getTime(); const win = views.filter(b => b.userId === a.userId && new Date(b.at).getTime() - t0 >= 0 && new Date(b.at).getTime() - t0 <= 600000); if (win.length > 20) win.forEach(b => { fl[b.id] = 'burst'; }); });
  list.forEach(a => { if (['export', 'print'].includes(a.action)) { const h = +a.at.slice(11, 13) + +a.at.slice(14, 16) / 60; if (h < 10 || h > 17) fl[a.id] = 'hours'; } });
  return fl;
}
VIEWS['principal/audit'] = {
  title: 'ઓડિટ લોગ', en: 'Audit log',
  render() {
    const f = UI.auf || (UI.auf = { from: addDays(today(), -7), to: today(), role: '', action: '', sid: '' });
    const all = S.audit || []; const list = all.filter(a => a.at.slice(0, 10) >= f.from && a.at.slice(0, 10) <= f.to && (!f.role || a.role === f.role) && (!f.action || a.action === f.action) && (!f.sid || a.recordId === f.sid));
    const flags = auFlags(all); const nf = list.filter(a => flags[a.id]).length;
    const kids = roster('5A');
    return pageHead('ગોપનીયતા', 'ઓડિટ લોગ', L('કોણે, ક્યારે, કઈ અંગત માહિતી જોઈ, છાપી કે બદલી. નોંધ ફક્ત ઉમેરાય છે — કાઢી કે બદલી શકાતી નથી.', 'Who viewed, printed or changed which personal information, and when. The log is append-only — it cannot be deleted or edited.')) +
      `<form class="card aufilter" data-form="auf" onsubmit="return false" aria-label="ફિલ્ટર"><div class="fgrid au-grid">
        <div class="f"><label for="au-f">તારીખથી</label><input id="au-f" type="date" value="${f.from}" data-chg="auf" data-k="from"></div>
        <div class="f"><label for="au-t">સુધી</label><input id="au-t" type="date" value="${f.to}" data-chg="auf" data-k="to"></div>
        <div class="f"><label for="au-r">ભૂમિકા</label><select id="au-r" data-chg="auf" data-k="role"><option value="">બધી</option>${['clerk', 'teacher', 'principal', 'trustee', 'parent'].map(r => `<option value="${r}" ${f.role === r ? 'selected' : ''}>${ROLES[r].gu}</option>`).join('')}</select></div>
        <div class="f"><label for="au-a">ક્રિયા</label><select id="au-a" data-chg="auf" data-k="action"><option value="">બધી</option>${Object.entries(AU_ACT).map(([k, t]) => `<option value="${k}" ${f.action === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="f"><label for="au-s">વિદ્યાર્થી</label><select id="au-s" data-chg="auf" data-k="sid"><option value="">બધા</option>${kids.map(s => `<option value="${s.id}" ${f.sid === s.id ? 'selected' : ''}>${esc(shortName(s))}</option>`).join('')}</select></div>
      </div></form>
      <section class="card mt"><div class="card-h"><h2>${gu(list.length)} નોંધ</h2>${nf ? `<span class="chip warn">${icon('alert')} ${gu(nf)} ધ્યાન માગે છે</span>` : ''}</div>
      ${list.length ? `<ol class="aulist" data-tour="audit-rows">${list.slice(0, 120).map(a => `<li data-role="${a.role}" data-action="${a.action}" class="${flags[a.id] ? 'flag' : ''}"><span class="au-ic" aria-hidden="true">${icon({ reveal: 'eyeOff', print: 'print', export: 'download', lock: 'lock', unlock: 'lock', consent_change: 'shield', data_request: 'shield', edit: 'pen', view: 'search' }[a.action] || 'info')}</span><div class="grow"><div class="xs muted">${gu(a.at.slice(8, 10) + '/' + a.at.slice(5, 7))} ${fmtTime(a.at)} · ${gu(a.id)}</div><div>${auSentence(a)}</div>${flags[a.id] ? `<span class="chip warn xs">${flags[a.id] === 'hours' ? 'શાળા સમય (૧૦–૫) બહાર' : '૧૦ મિનિટમાં ૨૦થી વધુ રેકોર્ડ'}</span>` : ''}</div></li>`).join('')}</ol>` : `<div class="empty">${kolamEmpty()}<p>આ ફિલ્ટરમાં કોઈ નોંધ નથી.</p></div>`}
      <p class="xs muted mb0">વધુમાં વધુ ${gu(AUDIT_CAP)} નોંધ (જૂની આપમેળે નીકળે). સાચી સિસ્ટમમાં ઓછામાં ઓછું ૧ વર્ષ રાખવી.</p></section>`;
  }
};
CHG.auf = el => { UI.auf[el.dataset.k] = el.value; rerender(); };
/* register CSV: minimal columns by default (07 §3.11) */
const CSV_OPT = [['mob', 'વાલીનો મોબાઇલ (ઢાંકેલો)', 0], ['full', 'પૂરો મોબાઇલ નંબર', 1], ['rte', 'RTE', 1], ['cat', 'સામાજિક વર્ગ', 1], ['rel', 'ધર્મ', 1], ['health', 'આરોગ્ય', 1], ['aadhaar', 'આધાર (ઢાંકેલો)', 1], ['fees', 'ફી બાકી', 1]];
