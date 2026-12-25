/* =========================================================
   V11-05 · Privacy notice (07 §3.2 copy), grievance officer (§3.3), data request (§3.4), "મારી માહિતી", clerk queue
   ========================================================= */
function officerHtml() {
  const o = (S.privacySettings && S.privacySettings.officer) || PRIVACY_OFFICER;
  return `<div class="officer"><span class="appr-ic" aria-hidden="true">${icon('shield')}</span><div><b>ફરિયાદ અધિકારી (ગોપનીયતા): ${esc(o.name)}</b>, ${esc(o.role || 'ટ્રસ્ટી, આનંદવન કેળવણી મંડળ')}<br>ફોન: ${gu(esc(o.phone))} (ડેમો) · ઈમેલ: ${esc(o.email)}<br>સમય: ${esc(o.hours)} · રૂબરૂ: ${esc(o.visit || 'શાળા કચેરી, સ્ટેશન રોડ, વિસનગર')}</div></div>`;
}
const RETAIN = [['પ્રવેશ પૂછપરછ (પ્રવેશ ન મળ્યો)', 'પ્રવેશ સત્ર પૂરું થયાના ૬ મહિના પછી કાઢી નાખવી', 'હેતુ પૂરો (શાળા નીતિ)'], ['GR રજિસ્ટર, LCની નકલ', 'કાયમી', 'રાજ્યના શાળા-રેકોર્ડ નિયમ (ચકાસો)'], ['હાજરી, ગુણ, ગૃહકાર્ય', 'ચાલુ વર્ષ + ૩ વર્ષ; પરિણામનો સારાંશ GR સાથે', 'શાળા નીતિ'], ['ફી પાવતી, રોજમેળ, ખાતાં', '૮ વર્ષ', 'ટ્રસ્ટ હિસાબ અને કર કાયદો (ચકાસો)'], ['આરોગ્ય માહિતી', 'મંજૂરી પાછી ખેંચાય ત્યાં સુધી, અથવા બાળક શાળા છોડે + ૩૦ દિવસ', 'મંજૂરી; હેતુ પૂરો'], ['ફોટા', 'મંજૂરી પાછી ખેંચાય ત્યાં સુધી; વેબસાઇટના ફોટા બાળક છોડે પછી ૧ વર્ષે હટાવાય', 'મંજૂરી'], ['ડેમો SMS / સૂચના લોગ', '૧ વર્ષ', 'લોગ માટે ઓછામાં ઓછો સમય (ચકાસો)'], ['ઓડિટ લોગ', 'ઓછામાં ઓછું ૧ વર્ષ (ડેમો: છેલ્લી ૫૦૦ નોંધ)', 'નિયમ ૬/૮ (ચકાસો)'], ['માહિતી વિનંતી અને ફરિયાદ', 'બંધ થયા પછી ૧ વર્ષ', 'શાળા નીતિ'], ['ભરતી — પસંદ ન થયેલ ઉમેદવાર', 'જગ્યા બંધ થયાના ૬ મહિના', 'શાળા નીતિ'], ['ભરતી — જોડાયેલ સ્ટાફ', 'સ્ટાફ રેકોર્ડમાં જાય', 'નોકરીનો રેકોર્ડ'], ['વાનનું સ્થાન', 'કોઈ ઇતિહાસ સચવાતો નથી; ફક્ત રૂટના સમયે લાઇવ', 'ઓછામાં ઓછી માહિતી']];
const UL = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
VIEWS.privacy = {
  title: 'ગોપનીયતા', en: 'Privacy',
  render() {
    const v = (S.privacySettings && S.privacySettings.noticeVersion) || '1.0';
    return `<article class="notice-pg">${pageHead('ગોપનીયતા સૂચના ' + demo(), 'ગોપનીયતા સૂચના', `આવૃત્તિ ${gu(v)} · તા. ${fmtDate(S.meta.seedDay || today())}`)}
    <section class="card"><p>${L('આનંદવન પ્રાથમિક શાળા (આનંદવન કેળવણી મંડળ) આપની અને આપના બાળકની માહિતી સાચવે છે.', 'Anandvan Primary School (Anandvan Kelavani Mandal) keeps your and your child\'s information.')}</p><p class="mb0">${L('આ પાનું સાદી ભાષામાં કહે છે: કઈ માહિતી, શા માટે, કોણ જુએ, કેટલો સમય, અને આપના અધિકારો.', 'This page says in plain language: what information, why, who can see it, how long, and your rights.')}</p></section>
    <section class="card mt"><h2>૧. અમે કઈ માહિતી લઈએ છીએ</h2>${UL(['બાળકનું નામ, જન્મ તારીખ, ધોરણ, GR નંબર', 'વાલીનું નામ, મોબાઇલ નંબર, ગામ/વિસ્તાર', 'હાજરી, ગૃહકાર્ય, ગુણ, ફી અને પાવતી', 'આપ મંજૂરી આપો તો જ: આરોગ્ય માહિતી (એલર્જી, દવા) અને ફોટા', 'આધાર ફરજિયાત નથી. આપો તો અમે ફક્ત છેલ્લા ૪ અંક રાખીએ છીએ.'])}</section>
    <section class="card mt" id="why"><h2>૨. શા માટે</h2>${UL(['પ્રવેશ, ભણતર, હાજરી, પરિણામ, ફી અને પ્રમાણપત્ર માટે', 'બાળકની સલામતી માટે (ગેરહાજરીનો SMS, એલર્જીની જાણ)', 'સરકારી નિયમ મુજબના રિપોર્ટ (જેમ કે UDISE+) માટે – ફક્ત કુલ આંકડા'])}<p class="mb0">${L('અમે આ માહિતી જાહેરાત માટે વાપરતા નથી, કોઈને વેચતા નથી, અને બાળકની ઑનલાઇન પ્રવૃત્તિ પર નજર (ટ્રેકિંગ) રાખતા નથી.', 'We do not use this information for advertising, do not sell it to anyone, and do not track the child\'s online activity.')}</p></section>
    <section class="card mt"><h2>૩. કોણ જોઈ શકે</h2>${UL(['આપ: ફક્ત આપના બાળકની માહિતી', 'વર્ગ શિક્ષક: પોતાના વર્ગની હાજરી, ગુણ અને એલર્જી – ફીની વિગત નહીં', 'કારકુન: પ્રવેશ, ફી અને પ્રમાણપત્ર માટે જરૂરી માહિતી', 'આચાર્ય: શાળા ચલાવવા જરૂરી માહિતી', 'ટ્રસ્ટીઓ: ફક્ત કુલ આંકડા – કોઈ બાળકની આરોગ્ય કે અંગત વિગત નહીં', 'બીજા વાલીઓ: આપના બાળકની કોઈ માહિતી નહીં'])}<p class="mb0">${L('સરકારી યોજના હેઠળ પ્રવેશ પામેલ બાળકની ઓળખ વર્ગમાં કે બીજા વાલીઓ સામે ક્યારેય જાહેર થતી નથી.', 'The identity of a child admitted under a government scheme is never disclosed in class or to other parents.')}</p></section>
    <section class="card mt"><h2>૪. કેટલો સમય રાખીએ</h2><div class="tw"><table class="reg"><thead><tr><th>માહિતી</th><th>${L('રાખવાનો સમય (પ્રસ્તાવ)', 'Retention period (proposed)')}</th><th>આધાર</th></tr></thead><tbody>${RETAIN.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="xs muted mb0">${L('"શાળા નીતિ" વાળા સમય શાળાએ અપનાવવાના પ્રસ્તાવ છે; કાયદાકીય સમય શિક્ષણ વિભાગ અને હિસાબનીશ સાથે ચકાસવા.', 'The "school policy" times are proposals for the school to adopt; verify legal timelines with the Education Department and accountant.')}</p></section>
    <section class="card mt" id="rights"><h2>૫. આપના અધિકારો</h2>${UL(['માહિતી જોવાનો અને નકલ મેળવવાનો', 'ખોટી માહિતી સુધારવાનો', 'જરૂર ન હોય તે માહિતી કાઢી નાખવાનો (કાયદાથી રાખવી પડે તે સિવાય – જેમ કે GR રજિસ્ટર)', 'આપેલી મંજૂરી ગમે ત્યારે પાછી ખેંચવાનો – આપવા જેટલું જ સહેલું', 'ફરિયાદ કરવાનો, અને આપના વતી કોઈને નામાંકિત કરવાનો'])}<div class="row"><a class="btn pri" href="#/privacy/request">${icon('form')} ${L('માહિતી વિનંતી ફોર્મ', 'Information request form')}</a><a class="btn ghost" href="#/parent/consent">${icon('shield')} મારી મંજૂરીઓ</a></div></section>
    <section class="card mt"><h2>૬. માહિતી લીક થાય તો</h2><p class="mb0">${L('અમે વહેલી તકે આપને જાણ કરીશું: શું થયું, કઈ માહિતી, અમે શું કરીએ છીએ અને આપે શું કરવું. ડેટા પ્રોટેક્શન બોર્ડ ઑફ ઇન્ડિયાને પણ જાણ કરીશું.', 'We will inform you at the earliest: what happened, which information, what we are doing and what you should do. The Data Protection Board of India')}</p></section>
    <section class="card mt" id="officer"><h2>૭. ફરિયાદ અધિકારી</h2>${officerHtml()}<p>૭ દિવસમાં ફરિયાદ મળ્યાની જાણ, વધુમાં વધુ ૯૦ દિવસમાં ઉકેલ.</p><p class="mb0">${L('સંતોષ ન થાય તો ડેટા પ્રોટેક્શન બોર્ડ ઑફ ઇન્ડિયા સમક્ષ ફરિયાદ કરી શકો.', 'If not satisfied, you can complain to the Data Protection Board of India.')}</p></section>
    <section class="card mt"><h2>૮. બાળકોની સલામતી</h2><p class="mb0">${L('કોઈ બાળક મુશ્કેલીમાં હોય તો: ચાઇલ્ડલાઇન', 'If a child is in trouble: Childline')} <a href="tel:1098">૧૦૯૮</a> · કટોકટી <a href="tel:112">૧૧૨</a> ${L('· POCSO ઈ-બોક્સ (NCPCR)', '· POCSO e-Box (NCPCR)')}</p></section>
    <section class="card mt"><h2>${L('આ ડેમો વિશે', 'About this demo')}</h2><p class="mb0">${L('ડેમો નોંધ: આ વેબસાઇટ કાલ્પનિક છે. અહીંનો બધો ડેટા ફક્ત આપના બ્રાઉઝરમાં (localStorage) રહે છે, ક્યાંય મોકલાતો નથી. "ડેમો ડેટા રીસેટ" થી બધું ભૂંસાઈ જાય છે. ફોન્ટ Google Fonts પરથી લોડ થાય છે; તે સિવાય કોઈ બહારની સેવા વપરાતી નથી. ("ડેટા બચત" ચાલુ હોય ત્યારે ફોન્ટ પણ લોડ થતા નથી.)', 'Demo note: this website is fictional. All data here stays only in your browser (localStorage) and is not sent anywhere. "Reset demo data" erases everything. Fonts load from Google Fonts; no other outside service is used. (Fonts also do not load when "Data saver" is on.)')}</p></section></article>`;
  }
};
/* ---------- data request form (#/privacy/request) ---------- */
const DPR_TYPES = [['access', 'મારી માહિતી જુઓ / નકલ', 'file'], ['correction', 'સુધારો', 'pen'], ['erasure', 'કાઢી નાખો', 'x'], ['withdraw', 'મંજૂરી પાછી ખેંચો', 'shield'], ['grievance', 'ફરિયાદ', 'flag'], ['nominee', 'નામાંકન', 'users']];
const DPR_FIELDS = [['name', 'નામનો સ્પેલિંગ'], ['dob', 'જન્મ તારીખ'], ['parentPhone', 'મોબાઇલ નંબર'], ['address', 'સરનામું / વિસ્તાર'], ['other', 'બીજું']];
VIEWS['privacy/request'] = {
  title: 'માહિતી વિનંતી', en: 'Data request',
  render() {
    const r = SES.role; const ty = UI.dprType || 'access'; const staff = ['teacher', 'principal', 'clerk', 'trustee'].includes(r);
    const kids = r === 'parent' || r === 'student' ? ((S.users[r] || {}).linkedStudentIds || []).map(stu).filter(Boolean) : [];
    const who = kids.length ? `<div class="f"><label for="dp-who">${L('કોના માટે *', 'For whom *')}</label><select id="dp-who" name="who">${kids.map(s => `<option value="${s.id}">${esc(fullName(s))} (ધો. ${secLabel(s.sectionId)})</option>`).join('')}<option value="self">મારા (વાલી) માટે</option></select></div>`
      : staff ? `<div class="f"><span class="flabel">કોના માટે</span><p class="mb0"><b>${esc(ROLES[r].who.split(' · ')[0])}</b> (${esc(ROLES[r].gu)}) — પોતાની માહિતી</p><input type="hidden" name="who" value="self"></div>`
      : `<div class="fgrid two"><div class="f"><label for="dp-id">પ્રવેશ / ભરતી અરજી નંબર *</label><input id="dp-id" name="refId" type="text" maxlength="20" placeholder="ANV-…" autocomplete="off"></div><div class="f"><label for="dp-l4">મોબાઇલના છેલ્લા ૪ અંક *</label><input id="dp-l4" name="last4" type="text" inputmode="numeric" maxlength="4" autocomplete="off"><div class="hint">ગુજરાતી કે અંગ્રેજી અંક ચાલશે.</div></div></div>`;
    return pageHead('ગોપનીયતા', 'મારી માહિતી – વિનંતી', 'જોવા, સુધારવા, કાઢવા કે ફરિયાદ માટે. જવાબ વધુમાં વધુ ૯૦ દિવસમાં.') + `<div class="g2" style="align-items:start"><form class="card dprform" data-form="dpr" novalidate>
      <fieldset class="f dptypes"><legend class="flabel">${L('વિનંતીનો પ્રકાર *', 'Request type *')}</legend>${DPR_TYPES.map(([k, t, ic]) => `<label class="dpt"><input type="radio" name="type" value="${k}" data-chg="dprType" ${k === ty ? 'checked' : ''}>${icon(ic)}<span>${t}</span></label>`).join('')}</fieldset>
      ${ty === 'withdraw' ? `<div class="note">${L('મંજૂરી પાછી ખેંચવી એક ટૅપમાં થાય છે —', 'Withdrawing consent takes one tap —')} <a href="#/parent/consent">મારી મંજૂરીઓ</a> ${L('પાના પર. અહીંથી વિનંતી પણ મોકલી શકો.', 'page. You can also send a request from here.')}</div>` : ''}
      ${who}
      ${ty === 'correction' ? `<div class="fgrid two"><div class="f"><label for="dp-fl">કઈ માહિતી *</label><select id="dp-fl" name="field">${DPR_FIELDS.map(([k, t]) => `<option value="${k}" ${k === 'parentPhone' ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="f"><label for="dp-nv">સાચી માહિતી *</label><input id="dp-nv" name="newValue" type="text" maxlength="60" autocomplete="off"></div></div>` : ''}
      <div class="f"><label for="dp-d">વિગત <span class="xs muted" id="dp-dc">${gu(0)}/૫૦૦</span></label><textarea id="dp-d" name="details" maxlength="500" data-inp="dprCount"></textarea></div>
      <fieldset class="f"><legend class="flabel">${L('જવાબ ક્યાં', 'Reply by')}</legend><div class="row"><label class="check"><input type="radio" name="contact" value="sms" checked> SMS (ડેમો)</label><label class="check"><input type="radio" name="contact" value="portal"> પોર્ટલમાં</label></div></fieldset>
      <label class="check"><input type="checkbox" name="honest" value="1" data-chg="dprHonest"> ${L('માહિતી સાચી છે; ખોટી કે ખોટા નામે વિનંતી ન કરવી (કાયદાકીય ફરજ) *', 'These details are true; false requests or requests in another name are not allowed (legal duty) *')}</label>
      <button class="btn pri block mt" type="submit" id="dp-go" disabled>${icon('send')} વિનંતી મોકલો</button><p class="xs muted mt mb0">${L('સાચી સિસ્ટમમાં ઓળખ શાળાના રેકોર્ડથી ચકાસાશે.', 'A real system would check identity against school records.')} ${demo()}</p></form>
      <section class="card">${officerHtml()}<p class="small mt mb0">${L('વિનંતી કારકુનની "ગોપનીયતા વિનંતીઓ" યાદીમાં અને આચાર્યની "મંજૂરીઓ"માં જાય છે.', 'The request goes to the clerk\'s "Privacy requests" list and the principal\'s "Approvals".')}</p><p class="small"><a href="#/privacy">${L('ગોપનીયતા સૂચના વાંચો', 'Read the privacy notice')}</a></p></section></div>`;
  }
};
CHG.dprType = el => { UI.dprType = el.value; rerender(); const r = $(`input[name=type][value="${el.value}"]`); if (r) r.focus(); };
CHG.dprHonest = el => { $('#dp-go').disabled = !el.checked; };
INP.dprCount = el => { $('#dp-dc').textContent = gu(el.value.length) + '/૫૦૦'; };
FORMS.dpr = (form, d) => {
  clearErrs(form); if (!d.honest) return; const r = SES.role; let sid = '', by = ME[r] || r, phone = '', forName = '';
  if (d.who) { if (d.who !== 'self') { sid = d.who; const s = stu(sid); phone = s.parentPhone; forName = fullName(s); } else if (r === 'parent') phone = stu('S507').parentPhone; }
  else {
    const id = String(d.refId || '').trim().toUpperCase(); const l4 = toAscii(d.last4 || '').replace(/\D/g, '');
    const rec = S.enquiries.find(e => e.id === id) || S.applications.find(a => a.id === id); const ph = rec ? toAscii(rec.mobile || '').replace(/\D/g, '') : '';
    if (!rec || l4.length !== 4 || !ph.endsWith(l4)) { fieldErr(form, 'refId', 'મળ્યું નથી. નંબર અને અંક ફરી તપાસો.'); $('#dp-id').focus(); return; }
    by = id; phone = rec.mobile; forName = rec.childName || rec.name;
  }
  if (d.type === 'correction' && !String(d.newValue || '').trim()) { fieldErr(form, 'newValue', 'સાચી માહિતી લખો.'); $('#dp-nv').focus(); return; }
  if (d.type === 'correction' && d.field === 'parentPhone' && !validMobile(d.newValue)) { fieldErr(form, 'newValue', L('સાચો ૧૦ અંકનો મોબાઇલ નંબર લખો.', 'Enter a valid 10-digit mobile number.')); $('#dp-nv').focus(); return; }
  const at = nowISO(); const id = 'DPR-' + at.slice(0, 4) + '-' + pad(S.meta.counters.dpr = Math.max(S.meta.counters.dpr || 0, S.dataRequests.length) + 1, 4);
  const req = { id, at, by, role: r, forStudent: sid, forName, type: d.type, field: d.type === 'correction' ? d.field : '', newValue: String(d.newValue || '').trim().slice(0, 60), details: String(d.details || '').trim().slice(0, 500), contact: d.contact || 'sms', status: 'submitted', reason: '', due: addDays(at.slice(0, 10), 90), history: [{ at, status: 'submitted', by: r, note: '' }] };
  if (!commit(() => {
    S.dataRequests.unshift(req);
    if (phone && req.contact === 'sms') sendSms(phone, `આનંદવન શાળા: આપની માહિતી વિનંતી ${gu(id)} મળી. જવાબ ${fmtDate(req.due)} સુધીમાં.`, 'privacy');
    notify('clerk', 'privacy', id, `નવી ગોપનીયતા વિનંતી ${gu(id)} (${DPR_TYPE[req.type]})`, '#/clerk/privacy'); notify('principal', 'privacy', id, `ગોપનીયતા વિનંતી ${gu(id)}`, '#/principal/approvals?k=priv');
    audit('data_request', 'dataRequest', id, { purpose: 'submitted' }); log('dpr.submit', `ગોપનીયતા વિનંતી ${id} — ${DPR_TYPE[req.type]}`, id);
    UI.dprDone = id;
  })) return;
  openDlg(icon('check') + ' વિનંતી મળી', `<p>વિનંતી નંબર: <b>${gu(id)}</b></p><p>જવાબની છેલ્લી તારીખ: <b>${fmtLong(req.due)}</b> (૯૦ દિવસ)</p><p class="small muted mb0">${req.contact === 'sms' ? 'ડેમો SMS મોકલ્યો — કોઈ સાચો SMS નહીં.' : 'જવાબ પોર્ટલમાં દેખાશે.'}</p>`, `<button class="btn pri" data-act="closeDlg">${L('બરાબર', 'OK')}</button>`);
  toast('વિનંતી ' + gu(id) + ' મળી — ૯૦ દિવસમાં જવાબ', 'ok');
};
/* ---------- parent "મારી માહિતી" ---------- */
const CONSENT_GU = { health: 'આરોગ્ય માહિતી (એલર્જી, દવા, તાત્કાલિક સંપર્ક)', photoInternal: 'શાળાની અંદર ફોટા (વર્ગ/શાળાનું બોર્ડ, વાલી પોર્ટલ)', photoWebsite: 'શાળાની વેબસાઇટ ગેલેરી', photoMedia: 'સમાચારપત્ર / સોશિયલ મીડિયા', achievementsPublic: 'જાહેર સિદ્ધિ યાદીમાં પ્રથમ નામ અને ધોરણ', vanLocation: 'સ્કૂલ વાનનું સ્થાન જોવું' };
const consentOn = (sid, k) => !!(S.consents && S.consents[sid] && S.consents[sid].items[k] && S.consents[sid].items[k].granted);
/* The only way to read a health note for display or export: nothing without a current consent. */
const healthOf = sid => consentOn(sid, 'health') ? (S.health || {})[sid] || null : null;
function mydataDoc(sid) {
  const s = stu(sid); const [a] = monthRange(0); const st = attStats(s.id, a); const ds = dueSummary(s.id); const h = healthOf(sid); const ex = S.exams.filter(e => resultOf(sid, e.id).scored > 0).slice(-1)[0]; const res = ex && resultOf(sid, ex.id);
  const seen = (S.audit || []).filter(x => x.recordId === sid && ['view', 'reveal', 'print', 'export'].includes(x.action) && x.role !== 'parent').slice(0, 12);
  const R = (k, v) => `<tr><td style="width:42%">${k}</td><td>${v}</td></tr>`;
  const G = (t, rows) => `<h3>${t}</h3><table><tbody>${rows}</tbody></table>`;
  return `<div class="doc mydata">${wm()}<div class="dh"><b>${esc(brandName())}</b><h3>મારી માહિતી — ${esc(fullName(s))}</h3><div class="small">તા. ${fmtDate(today())} · ફક્ત વાંચવા માટે</div></div>
    ${G('ઓળખ', R('નામ', esc(fullName(s))) + R('જન્મ તારીખ', fmtDate(s.dob)) + R('ધોરણ / રોલ', secLabel(s.sectionId) + ' / ' + gu(s.roll)) + R('GR નં.', gu(s.gr)) + R('માતા / પિતા', esc(s.motherName) + ' / ' + esc(s.fatherName)))}
    ${G('સંપર્ક (ઢાંકેલો)', R('વાલીનો મોબાઇલ', `<span data-mydata-phone>${maskPhone(s.parentPhone)}</span>`) + R('વિસ્તાર', esc(s.area)))}
    ${G('ભણતર', R('આ મહિને હાજરી', gu(Math.round(st.pct)) + '% (' + gu(st.P) + '/' + gu(st.n) + ' દિવસ)') + R('છેલ્લું પરિણામ', res ? esc(ex.label) + ': ' + gu(res.got) + ' · ગ્રેડ ' + res.g : '—'))}
    ${G('ફી', R('બાકી', money(ds.remaining)) + R('છેલ્લી પાવતી', (S.payments.filter(p => p.studentId === sid).slice(-1)[0] || {}).receiptNo ? gu(S.payments.filter(p => p.studentId === sid).slice(-1)[0].receiptNo) : '—'))}
    ${G('આરોગ્ય', R('નોંધ', consentOn(sid, 'health') ? (h ? esc([h.allergy && 'એલર્જી: ' + h.allergy, h.medicine && 'દવા: ' + h.medicine, h.note].filter(Boolean).join(' · ')) || '—' : '—') : 'મંજૂરી નથી — માહિતી રાખી નથી'))}
    ${G('મંજૂરીઓ', CONSENT_KEYS.map(k => R(CONSENT_GU[k], consentOn(sid, k) ? 'હા' : 'ના')).join(''))}
    ${G('કોને મળી', R('સરકાર', 'UDISE+ ફક્ત કુલ આંકડા (ડેમો)') + R('બીજા વાલીઓ / જાહેર', 'કોઈ વ્યક્તિગત માહિતી નહીં'))}
    ${G('કોણે જોયું (છેલ્લી નોંધ)', seen.length ? seen.map(x => R(esc((ROLES[x.role] || {}).gu || x.role), fmtDate(x.at) + ' · ' + esc(AU_ACT[x.action] || x.action))).join('') : R('—', 'કોઈ નોંધ નથી'))}
    <p class="fine">${L('ગોપનીય — વાલી માટે. નમૂનો / ડેમો.', 'Confidential — for parent. Sample / demo.')}</p></div>`;
}
VIEWS['parent/mydata'] = {
  title: 'મારી માહિતી', en: 'My data',
  render() {
    const s = hetvi(); const mine = (S.dataRequests || []).filter(r => r.by === 'P507');
    return pageHead(esc(fullName(s)), 'મારી માહિતી', L('શાળા પાસે હેતવી વિશે શું છે — એક જ જગ્યાએ. સુધારવું હોય તો વિનંતી મોકલો.', 'What the school holds about Hetavi — in one place. Send a request to correct anything.'), `<div class="row"><button class="btn" data-act="mydataPrint">${icon('print')} છાપો</button><button class="btn ghost" data-act="mydataJson">${icon('download')} ${L('JSON ડાઉનલોડ (ડેમો)', 'JSON download (demo)')}</button></div>`) +
      `<div class="g2" style="align-items:start"><section class="card"><div class="preview">${mydataDoc(s.id)}</div></section>
      <section class="card"><h2>${L('મારી વિનંતીઓ', 'My requests')}</h2>${mine.length ? `<ul class="list">${mine.map(r => `<li><div class="grow"><b>${gu(r.id)}</b> · ${esc(DPR_TYPE[r.type] || r.type)} <span class="chip ${r.status === 'completed' ? 'ok' : r.status === 'declined' ? 'bad' : 'warn'}">${esc(DPR_ST[r.status] || r.status)}</span><div class="small muted">મુદત ${fmtDate(r.due)}${r.reason ? ' · ' + esc(r.reason) : ''}</div></div></li>`).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>કોઈ વિનંતી નથી.</p></div>`}
      <div class="row mt"><a class="btn pri" href="#/privacy/request">${icon('form')} ${L('નવી વિનંતી', 'New request')}</a><a class="btn ghost" href="#/parent/consent">${icon('shield')} મારી મંજૂરીઓ</a></div></section></div>`;
  }
};
ACT.mydataPrint = () => guardedExport('મારી માહિતી', () => printDoc(mydataDoc('S507')), { action: 'print', entity: 'mydata', recordId: 'S507' });
ACT.mydataJson = () => { const sid = 'S507'; const s = stu(sid); const o = { demo: true, generatedAt: nowISO(), student: { name: fullName(s), dob: s.dob, class: s.sectionId, gr: s.gr, parentPhone: maskPhone(s.parentPhone) }, health: healthOf(sid), consents: (S.consents || {})[sid] || null, payments: S.payments.filter(p => p.studentId === sid).map(p => ({ receiptNo: p.receiptNo, amount: p.amount, at: p.at })) }; download(`${fileSlug()}-mydata-${today()}-DEMO.json`, JSON.stringify(o, null, 1), 'application/json'); audit('export', 'mydata', sid); save(); };
/* ---------- clerk queue (#/clerk/privacy) ---------- */
VIEWS['clerk/privacy'] = {
  title: 'ગોપનીયતા વિનંતીઓ', en: 'Privacy requests',
  render(q) {
    const f = q.get('s') || 'open'; const all = S.dataRequests || []; const list = all.filter(r => f === 'all' || (f === 'open' ? !['completed', 'declined', 'partly_done'].includes(r.status) : r.status === f));
    return pageHead('ગોપનીયતા', 'ગોપનીયતા વિનંતીઓ', L('મળી → તપાસમાં → પૂર્ણ / અંશતઃ / અસ્વીકાર. અસ્વીકાર કે અંશતઃ માટે કારણ જરૂરી.', 'Received → Under review → Done / Partly / Rejected. A reason is required for rejection or partial.')) +
      `<div class="row chips-f">${[['open', 'ખુલ્લી'], ['completed', 'પૂર્ણ'], ['declined', 'અસ્વીકાર'], ['all', 'બધી']].map(([k, t]) => `<a class="fchip" href="#/clerk/privacy?s=${k}" aria-current="${f === k}">${t}</a>`).join('')}</div>
      <section class="card mt">${list.length ? `<ul class="list">${list.map(r => { const s = r.forStudent && stu(r.forStudent); const open = !['completed', 'declined', 'partly_done'].includes(r.status); return `<li data-dpr="${r.id}"><div class="grow"><div class="row between"><b>${gu(r.id)} · ${esc(DPR_TYPE[r.type] || r.type)}</b><span class="chip ${open ? 'warn' : r.status === 'completed' ? 'ok' : 'bad'}">${esc(DPR_ST[r.status] || r.status)}</span></div>
        <div class="small">${s ? esc(shortName(s)) + ' (GR ' + gu(s.gr) + ')' : esc(r.forName || '—')} · મળી ${fmtDate(r.at)} · મુદત <b>${fmtDate(r.due)}</b></div>${r.field ? `<div class="small">ફેરફાર: ${esc((DPR_FIELDS.find(x => x[0] === r.field) || [0, r.field])[1])}${r.newValue ? ' → ' + (r.field === 'parentPhone' ? phoneHtml(r.newValue, 'dpr', r.id, 'parentPhone') : gu(esc(r.newValue))) : ''}</div>` : ''}${r.details ? `<div class="small muted">"${esc(r.details)}"</div>` : ''}${r.reason ? `<div class="small">કારણ/નોંધ: ${esc(r.reason)}</div>` : ''}
        ${open ? `<div class="f mt"><label class="small" for="dr-${r.id}">${L('કારણ / નોંધ (અસ્વીકાર કે અંશતઃ માટે જરૂરી)', 'Reason / note (required for rejection or partial)')}</label><input id="dr-${r.id}" type="text" maxlength="200"></div><div class="row mt">${r.status === 'submitted' ? `<button class="btn sm" data-act="dprSet" data-id="${r.id}" data-v="in_review">${L('તપાસ શરૂ', 'Review started')}</button>` : ''}${dprNeedsHead(r) ? `<span class="chip warn">${L('આચાર્યની મંજૂરી બાકી', 'Waiting for principal')}</span>` : `<button class="btn sm ok" data-act="dprSet" data-id="${r.id}" data-v="completed">${icon('check')} પૂર્ણ</button><button class="btn sm" data-act="dprSet" data-id="${r.id}" data-v="partly_done">અંશતઃ</button>`}<button class="btn sm danger" data-act="dprSet" data-id="${r.id}" data-v="declined">${icon('x')} અસ્વીકાર</button></div>` : ''}</div></li>`; }).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${L('આ યાદીમાં કોઈ વિનંતી નથી.', 'No requests in this list.')}</p></div>`}<p class="xs muted mb0">વિનંતી બંધ થયા પછી ૧ વર્ષ રાખવી (શાળા નીતિ). દરેક ફેરફાર ઓડિટ લોગમાં.</p></section>`;
  }
};
/* changing or erasing a record needs the principal's approval before the clerk completes it */
const dprNeedsHead = r => ['erasure', 'correction'].includes(r.type) && r.status !== 'approved';
ACT.dprSet = el => {
  const r = S.dataRequests.find(x => x.id === el.dataset.id); const v = el.dataset.v; const inp = $('#dr-' + r.id); const why = inp ? inp.value.trim() : '';
  if (['declined', 'partly_done'].includes(v) && !why) { inp.setAttribute('aria-invalid', 'true'); inp.focus(); toast(L('કારણ લખવું જરૂરી છે', 'A reason is required'), 'bad'); return; }
  if (!['in_review', 'completed', 'partly_done', 'declined'].includes(v)) return;
  if (dprNeedsHead(r) && ['completed', 'partly_done'].includes(v)) { toast(L('પહેલાં આચાર્યની મંજૂરી જરૂરી છે.', 'The principal must approve this first.'), 'bad'); return; }
  if (!commit(() => dprStatus(r, v, why, 'clerk'))) return;
  toast(`${gu(r.id)}: ${DPR_ST[v]}${v !== 'completed' || r.type !== 'correction' ? '' : r.field === 'parentPhone' ? ' — રેકોર્ડ સુધાર્યો' : L(' — રજિસ્ટરમાં હાથે સુધારો કરો', ' — correct the register by hand')}`, 'ok');
};
