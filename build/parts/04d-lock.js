/* =========================================================
   V11-08 · Staff idle lock (07 §3.10) + shared-phone resume prompt
   ========================================================= */
const STAFF_ROLES = ['teacher', 'principal', 'clerk', 'trustee'];
const isStaff = r => STAFF_ROLES.includes(r || SES.role);
const LOCK = { locked: false, hash: '', last: Date.now(), warnLeft: 0, pinOk: true, staffAt: 0, err: '' };
let RESUME = false;
/* the lock is stored with the session so a reload cannot clear it */
function setLock(on) { LOCK.locked = on; SES.locked = on; saveSession(); }
const staffLocked = () => (LOCK.locked && isStaff()) || RESUME;
const lockMins = () => Math.max(1, +((S && S.privacySettings && S.privacySettings.lockMinutes) || 5));
function touchActive() {
  LOCK.last = Date.now(); if (isStaff()) LOCK.staffAt = LOCK.last;
  if (!SES.lastActiveAt || LOCK.last - new Date(SES.lastActiveAt).getTime() > 15000) { SES.lastActiveAt = new Date(LOCK.last).toISOString(); try { saveSession(); } catch (e) { } }
}
function lockTick() {
  if (!isStaff() || LOCK.locked || RESUME || (SES.tour && SES.tour.active)) { if (LOCK.warnLeft) { LOCK.warnLeft = 0; } return; }
  const idle = Date.now() - LOCK.last;
  if (!LOCK.warnLeft && idle >= lockMins() * 60000) {
    LOCK.warnLeft = 60; LOCK.warnUntil = Date.now() + 60000;
    openDlg(icon('lock') + ' સ્ક્રીન લૉક થશે', `<p>સુરક્ષા માટે <b><span id="lkleft">${gu(60)}</span> સેકન્ડમાં</b> સ્ક્રીન લૉક થશે.</p><p class="small muted mb0" aria-live="polite" id="lklive">કોઈ ક્રિયા નથી થઈ — ${gu(lockMins())} મિનિટ.</p>`, `<button class="btn pri" data-act="lockStay">ચાલુ રાખો</button>`, { onClose: () => { LOCK.warnLeft = 0; LOCK.last = Date.now(); } });
    return;
  }
  if (LOCK.warnLeft) {
    LOCK.warnLeft = Math.max(0, Math.ceil((LOCK.warnUntil - Date.now()) / 1000)); const el = $('#lkleft'); if (el) el.textContent = gu(LOCK.warnLeft);
    if (LOCK.warnLeft % 15 === 0 || LOCK.warnLeft <= 10) { const lv = $('#lklive'); if (lv) lv.textContent = gu(LOCK.warnLeft) + ' સેકન્ડ બાકી'; }
    if (LOCK.warnLeft <= 0) doLock('auto');
  }
}
ACT.lockStay = () => { LOCK.warnLeft = 0; LOCK.last = Date.now(); closeDlg(); };
function doLock(how) {
  principalInvalidate();
  LOCK.warnLeft = 0; setLock(true); LOCK.hash = location.hash || '#/'; LOCK.err = '';
  if ($('#dlg').open) closeDlg(); audit('lock', 'session', ME[SES.role], { note: how === 'manual' ? 'હાથે લૉક' : 'નિષ્ક્રિયતા' }); save(); render();
}
ACT.lockNow = () => doLock('manual');
function lockScreen(resume) {
  const r = ROLES[SES.role]; const staff = isStaff();
  return `<div class="lockov" role="dialog" aria-modal="true" aria-labelledby="lk-h"><div class="lockcard">${emblem(56)}
    <h1 id="lk-h">${resume ? (w => L(`આપ ${w} તરીકે ચાલુ રાખો છો?`, `Continue as ${w}?`))(`${esc(r.who.split(' · ')[0])} (${esc(r.gu)})`) : icon('lock') + L(' સ્ક્રીન લૉક છે', ' Screen locked')}</h1>
    ${resume ? `<p class="small muted">${L('આ ઉપકરણ પર છેલ્લે આ ભૂમિકા વપરાઈ હતી. બીજું કોઈ ફોન વાપરે છે? તો "બીજી ભૂમિકા" કે "બહાર નીકળો" પસંદ કરો.', 'This role was last used on this device. Someone else using it? Choose another role or sign out.')}</p>` : `<p class="small muted">${L(`સુરક્ષા માટે પાનું છુપાવ્યું છે. ${esc(r.gu)} તરીકે ચાલુ રાખવા PIN લખો.`, 'The page is hidden for safety. Enter the PIN to continue.')}</p>`}
    ${staff ? `<form data-form="unlock" novalidate class="mt"><div class="f"><label for="lk-pin">PIN <span class="demo-chip">ડેમો PIN: ૧૨૩૪</span></label><input id="lk-pin" name="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-describedby="lk-err"><div id="lk-err" class="ferr" aria-live="assertive">${esc(LOCK.err)}</div></div><button class="btn pri block" type="submit">${resume ? L('હા, ચાલુ રાખો', 'Yes, continue') : icon('lock') + L(' ખોલો', ' Unlock')}</button></form>`
      : `<button class="btn pri block mt" data-act="resumeYes">${L('હા, ચાલુ રાખો', 'Yes, continue')}</button>`}
    <div class="row mt" style="justify-content:center"><button class="btn ghost" data-act="rolePicker">${L('બીજી ભૂમિકા', 'Another role')}</button>${resume ? `<button class="btn ghost" data-act="logout">${icon('door')} ${L('બહાર નીકળો', 'Sign out')}</button>` : ''}</div></div></div>`;
}
FORMS.unlock = (form, d) => {
  if (toAscii(d.pin || '').replace(/\D/g, '') !== '1234') { LOCK.err = L('PIN ખોટો છે — ફરી પ્રયત્ન કરો.', 'Wrong PIN. Try again.'); const e = $('#lk-err'); if (e) e.textContent = LOCK.err; const i = $('#lk-pin'); i.setAttribute('aria-invalid', 'true'); i.value = ''; i.focus(); return; }
  const wasResume = RESUME; LOCK.err = ''; setLock(false); RESUME = false; LOCK.pinOk = true; touchActive(); LOCK.staffAt = Date.now();
  audit('unlock', 'session', ME[SES.role], { note: wasResume ? 'ફરી ખોલ્યું (resume)' : '' }); save();
  if (LOCK.hash && location.hash !== LOCK.hash && !wasResume) location.hash = LOCK.hash; else render();
  toast(L('ફરી ખોલ્યું', 'Unlocked'), 'ok');
};
ACT.resumeYes = () => { RESUME = false; touchActive(); render(); };
ACT.logout = () => { principalInvalidate(); UI.att = null; RESUME = false; SES.role = 'visitor'; saveSession(); closeDlg(); clearPrint(); go(''); toast(L('બહાર નીકળ્યા — ફોન બીજાને આપી શકો', 'Signed out'), 'ok'); };
/* render guard: locked or resume → no portal data in the DOM */
const renderRaw = render;
render = function () {
  if (staffLocked()) {
    UI.att = null;
    if (typeof clearTimers === 'function') clearTimers();
    document.body.dataset.role = SES.role; renderHeader(); renderNav('', null); $('#main').innerHTML = lockScreen(RESUME && !LOCK.locked);
    const i = $('#lk-pin') || $('#main [data-act=resumeYes]'); if (i) setTimeout(() => i.focus(), 0); return;
  }
  renderRaw();
};
/* search and alerts show pupil names, so they stay shut behind the lock */
const openPaletteRaw = openPalette; openPalette = function () { if (!staffLocked()) openPaletteRaw(); };
const openBellRaw = openBell; openBell = function () { if (!staffLocked()) openBellRaw(); };
/* a locked staff screen stays locked for every staff role until the PIN is entered; switching into a staff role after the staff session went stale (lock or idle > lockMinutes) re-asks the PIN (PS-29) */
const setRoleRaw = ACT.setRole;
ACT.setRole = el => {
  const to = el.dataset.role; const from = SES.role; RESUME = false;
  if (isStaff(to) && (LOCK.locked || (!isStaff(from) && LOCK.staffAt && Date.now() - LOCK.staffAt > lockMins() * 60000))) { setLock(true); LOCK.hash = '#/' + (el.dataset.stay ? route().path : ROLES[to].home); }
  if (isStaff(to)) LOCK.staffAt = Date.now(); setRoleRaw(el); touchActive();
};
function lockBoot() {
  let tab = null; try { tab = sessionStorage.getItem('av.tab'); sessionStorage.setItem('av.tab', '1'); } catch (e) { tab = '1'; }
  const stale = SES.lastActiveAt && Date.now() - new Date(SES.lastActiveAt).getTime() > 30 * 60000;
  if (SES.role !== 'visitor' && (stale || !tab)) { RESUME = true; if (isStaff()) LOCK.hash = location.hash; }
  if (SES.locked) { LOCK.locked = true; LOCK.hash = location.hash; }
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'input'].forEach(ev => document.addEventListener(ev, () => { if (!LOCK.warnLeft) touchActive(); }, { passive: true, capture: true }));
  window.addEventListener('hashchange', () => { if (!LOCK.warnLeft) touchActive(); });
  setInterval(lockTick, 1000);
}
