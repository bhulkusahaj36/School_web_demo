/* =========================================================
   V11-06 · Consent "મારી મંજૂરીઓ" (07 §3.1) + health note + live effects (teacher roll, van, student line)
   ========================================================= */
const CONSENT_TXT = {
  health: ['બાળકની શાળામાં સલામતી', 'વર્ગશિક્ષક અને આચાર્ય', 'મંજૂરી પાછી ખેંચાય કે બાળક છોડે + ૩૦ દિવસ', 'વર્ગશિક્ષક અને આચાર્ય એલર્જી અને દવાની નોંધ જોઈ શકશે. નીચે "આરોગ્ય નોંધ" ફોર્મ ખૂલશે.', 'આરોગ્ય નોંધ શિક્ષકને નહીં દેખાય ("માહિતી આપેલ નથી") અને ૩૦ દિવસમાં કાઢી નખાશે.'],
  photoInternal: ['વર્ગ/શાળાનું બોર્ડ અને વાલી પોર્ટલ', 'વર્ગના વાલીઓ અને સ્ટાફ', 'મંજૂરી પાછી ખેંચાય ત્યાં સુધી', 'શાળાની અંદરના ફોટામાં બાળક દેખાશે — ફક્ત વર્ગના વાલીઓ અને સ્ટાફને.', 'ફોટામાં બાળકનો ચહેરો ઝાંખો કે રેખાચિત્રથી બદલાશે.'],
  photoWebsite: ['શાળાની વેબસાઇટ ગેલેરી', 'જાહેર — નામ ક્યારેય નહીં', 'બાળક છોડે પછી ૧ વર્ષ', 'ફોટો જાહેર ગેલેરીમાં મુકાઈ શકશે, નામ વગર.', 'ફોટા ૭ દિવસમાં વેબસાઇટ પરથી હટાવાશે.'],
  photoMedia: ['સમાચારપત્ર / સોશિયલ મીડિયા', 'જાહેર — નામ ક્યારેય નહીં', 'મંજૂરી પાછી ખેંચાય ત્યાં સુધી', 'શાળાના કાર્યક્રમના ફોટા અખબાર કે સોશિયલ મીડિયામાં જઈ શકશે, નામ વગર.', 'નવા ફોટા નહીં જાય. પહેલેથી છપાયેલ સામયિકમાંથી નહીં હટે.'],
  achievementsPublic: ['જાહેર સિદ્ધિ યાદી', 'જાહેર', 'શૈક્ષણિક વર્ષ પૂરું થયા સુધી', 'સિદ્ધિ યાદીમાં પ્રથમ નામ અને ધોરણ દેખાશે (દા.ત. "હેતવી, ધો. ૫").', 'સિદ્ધિ "ધોરણ ૫ની એક વિદ્યાર્થિની" તરીકે દેખાશે.'],
  vanLocation: ['વાનનું અંદાજિત સ્થાન (બાળકનું નહીં)', 'ફક્ત આપ, આપના રૂટ પર', 'કોઈ ઇતિહાસ સચવાતો નથી', 'રૂટના સમયે વાનનું અંદાજિત સ્થાન દેખાશે — બાળકનું નહીં.', 'વાન ટ્રેકર છુપાશે.'],
};
const REQUIRED_USES = ['પ્રવેશ અને GR રજિસ્ટર', 'હાજરી અને ગેરહાજરીનો SMS', 'ગૃહકાર્ય અને ગુણ', 'ફી અને પાવતી', 'પ્રમાણપત્ર (LC, બોનાફાઇડ)'];
function consentOf(sid) { if (!S.consents) S.consents = {}; return S.consents[sid] || (S.consents[sid] = blankConsent()); }
function setConsent(sid, k, on, by) {
  const c = consentOf(sid); const at = nowISO(); c.items[k] = { granted: on, at, by: by || ME[SES.role], method: 'demo-otp' }; c.history.unshift({ at, key: k, granted: on, by: by || ME[SES.role] });
  if (on) c.verified = true;
  audit('consent_change', 'consent', sid, { fields: [k], note: on ? 'મંજૂરી આપી' : 'મંજૂરી પાછી ખેંચી' });
  log('consent.' + (on ? 'grant' : 'withdraw'), `${shortName(stu(sid))}: ${CONSENT_GU[k]} — ${on ? 'મંજૂર' : 'પાછી ખેંચી'}`, sid);
}
const isVerified = sid => { const c = consentOf(sid); return c.verified || CONSENT_KEYS.some(k => c.items[k].method); };
VIEWS['parent/consent'] = {
  title: 'મારી મંજૂરીઓ', en: 'My consents',
  render() {
    const s = hetvi(); const c = consentOf(s.id); const h = (S.health || {})[s.id] || {}; const any = CONSENT_KEYS.some(k => c.items[k].granted);
    if (SES.consentPrompted.P507 !== 'seen') { SES.consentPrompted.P507 = 'seen'; saveSession(); }
    return pageHead('ગોપનીયતા', `${esc(s.name)}ની માહિતી માટે આપની મંજૂરી`, L('આપ ગમે ત્યારે મંજૂરી બદલી કે પાછી ખેંચી શકો છો.', 'You can change or withdraw your consent at any time.')) +
      `<section class="card"><div class="card-h"><h2>${icon('lock')} ${L('શિક્ષણ અને સલામતી માટે જરૂરી', 'Needed for education and safety')}</h2><a class="small" href="#/privacy#why">${L('વધુ જાણો', 'Learn more')}</a></div><p class="small mb0">${L('આ માટે અલગ મંજૂરી નથી — શાળા ચલાવવા અને કાયદાકીય રેકોર્ડ માટે જરૂરી છે:', 'No separate consent for this — needed to run the school and for legal records:')}</p><ul class="small" style="padding-left:18px;margin:6px 0 0">${REQUIRED_USES.map(x => `<li>${x}</li>`).join('')}</ul></section>
      <section class="card mt"><div class="card-h"><h2>${icon('shield')} ${L('વૈકલ્પિક મંજૂરીઓ', 'Optional consents')}</h2><span class="xs muted">${L('મૂળ સ્થિતિ: બધી બંધ', 'Default: all off')}</span></div>
      <ul class="clist">${CONSENT_KEYS.map(k => { const on = c.items[k].granted; const t = CONSENT_TXT[k]; return `<li><div class="grow"><b id="cl-${k}">${CONSENT_GU[k]}</b><div class="xs muted">હેતુ: ${t[0]} · કોણ જુએ: ${t[1]} · સમય: ${t[2]}</div>${on && c.items[k].at ? `<div class="xs">મંજૂર: ${fmtDate(c.items[k].at)}</div>` : ''}</div><button class="sw" role="switch" aria-checked="${on}" aria-labelledby="cl-${k}" data-act="cToggle" data-k="${k}"><span class="sw-t" aria-hidden="true"></span><span class="sw-l">${on ? 'હા' : 'ના'}</span></button></li>
        ${k === 'health' && on ? `<li class="hform"><form data-form="health" novalidate class="grow"><h3 class="mt0">આરોગ્ય નોંધ</h3><div class="fgrid two"><div class="f"><label for="hl-a">એલર્જી</label><input id="hl-a" name="allergy" maxlength="60" value="${esc(h.allergy || '')}" placeholder="${L('દા.ત. મગફળી', 'e.g. peanuts')}"></div><div class="f"><label for="hl-m">દવા</label><input id="hl-m" name="medicine" maxlength="60" value="${esc(h.medicine || '')}"></div><div class="f span2"><label for="hl-n">${L('નોંધ (શિક્ષક માટે)', 'Note (for teacher)')}</label><input id="hl-n" name="note" maxlength="120" value="${esc(h.note || '')}"></div></div><button class="btn pri mt" type="submit">${icon('check')} ${L('આરોગ્ય નોંધ સાચવો', 'Save health note')}</button></form></li>` : ''}`; }).join('')}</ul>
      ${any ? `<button class="btn ghost mt" data-act="cWithdrawAll">${icon('undo')} ${L('બધી વૈકલ્પિક મંજૂરી પાછી ખેંચો', 'Withdraw all optional consents')}</button>` : ''}
      <p class="xs muted mt mb0">${L('સાચી સિસ્ટમમાં વાલીની ઓળખ શાળાના રેકોર્ડ / DigiLocker જેવા માધ્યમથી ચકાસાશે.', 'In a real system, the parent\'s identity would be verified through school records / DigiLocker.')} ${demo()}</p></section>
      <section class="card mt"><h2>ઇતિહાસ</h2>${c.history.length ? `<ol class="tl">${c.history.slice(0, 20).map(x => `<li class="${x.granted ? 'ok' : 'wait'}"><time>${fmtDT(x.at)}</time>${CONSENT_GU[x.key] || esc(x.key)} — ${x.granted ? 'મંજૂરી આપી' : 'પાછી ખેંચી'}</li>`).join('')}</ol>` : `<div class="empty">${kolamEmpty()}<p>હજી કોઈ ફેરફાર નથી.</p></div>`}</section>`;
  }
};
ACT.cToggle = el => {
  const s = hetvi(); const k = el.dataset.k; const on = !consentOf(s.id).items[k].granted; const t = CONSENT_TXT[k]; const ver = on && !isVerified(s.id);
  openDlg(on ? 'મંજૂરી આપવી છે?' : 'મંજૂરી પાછી ખેંચવી છે?', `<p><b>${CONSENT_GU[k]}</b></p><p>${on ? t[3] : t[4]}</p>${ver ? `<div class="note"><b>વાલી ચકાસણી (ડેમો):</b> GR નં. અને મોબાઇલના છેલ્લા ૪ અંક + OTP (સિમ્યુલેટેડ ૧૨૩૪)</div><div class="fgrid two mt"><div class="f"><label for="cv-gr">GR નં.</label><input id="cv-gr" inputmode="numeric" autocomplete="off"></div><div class="f"><label for="cv-l4">મોબાઇલના છેલ્લા ૪</label><input id="cv-l4" inputmode="numeric" maxlength="4" autocomplete="off"></div><div class="f"><label for="cv-otp">OTP</label><input id="cv-otp" inputmode="numeric" maxlength="4" autocomplete="one-time-code"></div></div>` : ''}`,
    `<button class="btn ghost" data-act="closeDlg">રદ કરો</button><button class="btn pri" data-act="cConfirm" data-k="${k}" data-v="${on ? 1 : 0}">${on ? icon('check') + ' હા, મંજૂરી આપો' : icon('undo') + ' હા, પાછી ખેંચો'}</button>`);
};
ACT.cConfirm = el => {
  const s = hetvi(); const k = el.dataset.k; const on = el.dataset.v === '1';
  if ($('#cv-gr')) { const d = id => toAscii($(id).value).replace(/\D/g, ''); const bad = d('#cv-gr') !== String(s.gr) ? '#cv-gr' : !toAscii(s.parentPhone).replace(/\D/g, '').endsWith(d('#cv-l4')) || d('#cv-l4').length !== 4 ? '#cv-l4' : d('#cv-otp') !== '1234' ? '#cv-otp' : ''; if (bad) { $(bad).setAttribute('aria-invalid', 'true'); $(bad).focus(); toast('ચકાસણી મેળ ખાતી નથી — ફરી જુઓ', 'bad'); return; } }
  closeDlg(); if (commit(() => setConsent(s.id, k, on))) toast(on ? 'મંજૂરી સચવાઈ' : 'મંજૂરી પાછી ખેંચી — તરત લાગુ', 'ok');
};
ACT.cWithdrawAll = () => {
  const s = hetvi(); const c = consentOf(s.id); const on = CONSENT_KEYS.filter(k => c.items[k].granted); if (!on.length) return;
  openDlg(L('બધી વૈકલ્પિક મંજૂરી પાછી ખેંચવી છે?', 'Withdraw all optional consents?'), `<ul>${on.map(k => `<li>${CONSENT_GU[k]} — ${CONSENT_TXT[k][4]}</li>`).join('')}</ul><p class="small muted mb0">${L('શિક્ષણ માટે જરૂરી માહિતી પર અસર નહીં.', 'No effect on information needed for education.')}</p>`, `<button class="btn ghost" data-act="closeDlg">રદ કરો</button><button class="btn pri" data-act="cWithdrawGo">${icon('undo')} ${L('બધી પાછી ખેંચો', 'Withdraw all')}</button>`);
};
ACT.cWithdrawGo = () => { const s = hetvi(); const c = consentOf(s.id); closeDlg(); if (commit(() => CONSENT_KEYS.filter(k => c.items[k].granted).forEach(k => setConsent(s.id, k, false)))) toast('બધી વૈકલ્પિક મંજૂરી પાછી ખેંચી', 'ok'); };
FORMS.health = (form, d) => {
  const sid = hetvi().id; if (!consentOn(sid, 'health')) return;
  if (!commit(() => { if (!S.health) S.health = {}; S.health[sid] = { allergy: String(d.allergy || '').trim().slice(0, 60), medicine: String(d.medicine || '').trim().slice(0, 60), note: String(d.note || '').trim().slice(0, 120), updatedAt: nowISO(), by: 'P507', ackBy: null }; audit('edit', 'health', sid, { fields: ['allergy', 'medicine', 'note'] }); notify('teacher', 'health', sid, `${stu(sid).name}ની આરોગ્ય નોંધ બદલાઈ — જુઓ`, '#/teacher', undefined, ctOf(stu(sid).sectionId)); })) return;
  toast(L('આરોગ્ય નોંધ સચવાઈ — વર્ગશિક્ષકને "નવું" તરીકે દેખાશે', 'Health note saved. The class teacher will see it as new'), 'ok');
};
/* teacher roll chip (D7: "નવું" until the teacher taps "જોયું") */
function healthChip(s, full) {
  const h = healthOf(s.id);
  if (!h || !(h.allergy || h.medicine || h.note)) return full ? '<span class="xs muted">માહિતી આપેલ નથી</span>' : '';
  const txt = [h.allergy && 'એલર્જી: ' + h.allergy, h.medicine && 'દવા: ' + h.medicine].filter(Boolean).join(' · ') || h.note;
  return `<span class="hchip" data-health="${s.id}">${icon('alert')} ${esc(txt)}${h.ackBy ? '' : ` <span class="chip new">નવું</span> <button class="linkbtn xs" data-act="healthSeen" data-id="${s.id}">જોયું</button>`}</span>`;
}
ACT.healthSeen = el => { const h = healthOf(el.dataset.id); if (!h) return; commit(() => { h.ackBy = ME[SES.role]; h.ackAt = nowISO(); audit('view', 'health', el.dataset.id, { fields: ['allergy'] }); }); };
/* parent home interstitial + reminder chip */
function consentPrompt() {
  const p = SES.consentPrompted.P507; const s = hetvi();
  if (!p) return `<section class="card cprompt" role="region" aria-labelledby="cp-h"><h2 id="cp-h">${icon('shield')} ${esc(s.name)}ની માહિતી — આપની પસંદગી</h2><p class="small">${L('ફોટા, આરોગ્ય નોંધ અને વાનના સ્થાન માટે આપની મંજૂરી જોઈએ. બધી મૂળથી બંધ છે; આપ ગમે ત્યારે બદલી શકો.', 'We need your consent for photos, health notes and van location. All are off by default; you can change them any time.')}</p><div class="row"><a class="btn pri" href="#/parent/consent">${icon('shield')} ${L('મંજૂરીઓ જુઓ', 'View approvals')}</a><button class="btn ghost" data-act="cLater">પછી</button></div></section>`;
  if (p === 'later') return `<a class="chip warn creminder" href="#/parent/consent">${icon('shield')} ${L('મંજૂરીઓ જોવાની બાકી', 'Approvals yet to be viewed')}</a>`;
  return '';
}
ACT.cLater = () => { SES.consentPrompted.P507 = 'later'; saveSession(); rerender(); };
