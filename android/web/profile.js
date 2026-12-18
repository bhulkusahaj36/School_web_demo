/* Android-only portal profile. Injected into the standalone app asset before boot.
 * The shared site's visitor views and seven-role behavior remain untouched. */
(() => {
  'use strict';
  const APP_ROLES = Object.freeze(['student', 'parent', 'teacher', 'principal', 'trustee', 'clerk']);
  const ROLE_DETAILS = Object.freeze({
    student: ['પાઠ, ગૃહકાર્ય અને પરિણામ', 'Lessons, homework & results'],
    parent: ['હાજરી, સૂચનાઓ અને ફી', 'Attendance, notices & fees'],
    teacher: ['હાજરી, ગૃહકાર્ય અને ગુણ', 'Attendance, homework & marks'],
    principal: ['શાળા સંચાલન અને મંજૂરીઓ', 'School oversight & approvals'],
    trustee: ['નાણાકીય ઝલક અને આયોજન', 'Finances & planning'],
    clerk: ['પ્રવેશ, રજિસ્ટર અને ફી', 'Admissions, records & fees'],
  });
  const SHARED = new Set(['privacy', 'privacy/request', 'verify']);
  const WELCOME = 'app-welcome';
  const WELCOME_HASH = '#/' + WELCOME;
  const isMember = role => APP_ROLES.includes(role);
  const ownView = path => Object.prototype.hasOwnProperty.call(VIEWS, path);
  const belongsTo = (path, role) => isMember(role) && ownView(path) &&
    (SHARED.has(path) || path === role || path.startsWith(role + '/'));
  const currentPath = () => { try { return route().path; } catch (_) { return null; } };
  const locked = () => RESUME || (LOCK.locked && isStaff());
  const setHash = hash => { if (location.hash !== hash) history.replaceState(null, '', hash); };

  document.documentElement.dataset.androidPortal = 'true';

  // A cold start or reload always asks for the role, even if the demo data and
  // preferences were previously saved. The initial role is never inferred from a URL.
  const originalLoadSession = loadSession;
  loadSession = function () {
    originalLoadSession();
    SES.role = 'visitor'; // internal unselected sentinel, not offered in the UI
    SES.tour = { active: false, step: 0, startedAt: null };
    saveSession();
    setHash(WELCOME_HASH);
  };

  function clearNavigation() {
    ['side', 'bnav', 'pubnav'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.replaceChildren(); el.hidden = true; }
    });
    $('#shell').classList.remove('portal');
  }

  // Keep member utilities (privacy and receipt verification) but remove links
  // to the marketing website, showcase and external sharing destinations.
  // The original copy-message actions remain available for offline use.
  function sanitizeLinks(root) {
    if (!root) return;
    root.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href') || '';
      if (href.startsWith('tel:')) {
        // Preserve the safety/help phone numbers as readable text.
        a.replaceWith(document.createTextNode(a.textContent));
        return;
      }
      if (href.startsWith('#/')) {
        let p;
        try { p = decodeURIComponent(href.slice(2)).split(/[?#]/)[0].replace(/\/$/, ''); }
        catch (_) { a.remove(); return; }
        if (!belongsTo(p, SES.role) && p !== WELCOME) {
          if (a.classList.contains('kpi')) {
            // A read-only KPI (e.g. the time-saved estimate) must remain
            // visible even when its showcase-tour destination is removed.
            const value = document.createElement('div');
            value.className = a.className;
            value.append(...a.childNodes);
            a.replaceWith(value);
          } else a.remove();
        }
      } else if (/^(?:https?:|\/\/|mailto:)/i.test(href)) {
        a.remove();
      }
    });
  }

  function showChooser() {
    const entering = document.body.dataset.role !== 'chooser' || !$('#android-welcome');
    // Do not leave previous role content, print previews or messages behind.
    if (typeof clearTimers === 'function') clearTimers();
    closeDlg();
    confirmFn = null;
    clearPrint();
    $('#dlg').replaceChildren();
    $('#toasts').replaceChildren();
    if (SES.role !== 'visitor') {
      SES.role = 'visitor';
      saveSession();
    }
    RESUME = false;
    SES.tour = { active: false, step: 0, startedAt: null };
    document.documentElement.removeAttribute('data-touring');
    document.documentElement.removeAttribute('data-phone');
    document.documentElement.removeAttribute('data-present');
    const rail = $('#tourRail'); if (rail) rail.remove();
    setHash(WELCOME_HASH);
    document.body.dataset.role = 'chooser';
    document.documentElement.dataset.scale = SES.textScale;
    document.documentElement.lang = SES.lang === 'en' ? 'en' : 'gu';
    $('#hdr').innerHTML = `<div class="toran" aria-hidden="true"></div>
      <div class="bar app-welcome-bar"><div class="brand">${emblem(42)}<span><b>${esc(L(brandName(), brandNameEn()))}</b><small>${L('શાળા પોર્ટલ', 'School portal')}</small></span></div>${langSeg()}</div>`;
    clearNavigation();
    $('#main').innerHTML = `<section id="android-welcome" aria-labelledby="android-welcome-title">
      <div class="app-intro">
        <div class="app-intro-copy">
          <span class="app-offline">${icon('wifiOff')} ${L('ઑફલાઇન ડેમો', 'Offline demo')}</span>
          <h1 id="android-welcome-title" tabindex="-1">${L('આપની ભૂમિકા પસંદ કરો', 'Choose your role')}</h1>
          <p>${L('ખાતાની જરૂર નથી. ડેમો અજમાવો.', 'No account needed. Explore the demo.')}</p>
        </div>
        <img class="app-welcome-art" src="art/school-welcome.webp" width="768" height="512" alt="" decoding="async" fetchpriority="high">
      </div>
      <div class="rolecards app-rolecards">${APP_ROLES.map(k => {
        const r = ROLES[k];
        return `<button type="button" class="rcard" data-role="${k}" data-act="setRole"><span class="app-tile-top"><span class="rg">${icon(r.ic)}</span><span class="app-chevron" aria-hidden="true"></span></span><span class="app-role-text"><b>${esc(L(r.gu, r.en))}</b><span class="app-role-desc">${esc(L(...ROLE_DETAILS[k]))}</span></span></button>`;
      }).join('')}</div>
      <div class="app-welcome-foot">
        <p class="small muted">${L('વાસ્તવિક વિદ્યાર્થી કે શાળાની માહિતી દાખલ કરશો નહીં.', 'Do not enter real student or school information.')}</p>
        <div class="row"><button class="btn ghost sm" data-act="reset">${icon('refresh')} ${L('ડેમો ડેટા રીસેટ કરો', 'Reset demo data')}</button>${sizeSeg()}</div>
      </div>
    </section>`;
    document.title = L('ભૂમિકા પસંદ કરો · ડેમો', 'Choose your role · demo');
    presentScrub($('#hdr'));
    I18N.sync();
    if (entering) {
      window.scrollTo(0, 0);
      $('#android-welcome-title').focus({ preventScroll: true });
    }
  }

  // Shared render hooks are already installed (including lock + presentation).
  const originalRender = render;
  render = function () {
    const path = currentPath();
    if (!isMember(SES.role) || !belongsTo(path, SES.role)) {
      showChooser();
      return;
    }
    originalRender();
    if (!locked() && path === SES.role) {
      const heading = $('#main .ph');
      if (heading && heading.querySelector('.rb')) {
        heading.classList.add('app-home-head');
        const copy = heading.querySelector(':scope > div');
        if (copy) copy.classList.add('app-head-copy');
      }
    }
    sanitizeLinks($('#hdr'));
    sanitizeLinks($('#side'));
    sanitizeLinks($('#bnav'));
    sanitizeLinks($('#main'));
  };

  // Locked screens must not expose a member navigation bar or command search.
  const originalHeader = renderHeader;
  renderHeader = function () {
    originalHeader();
    const role = ROLES[SES.role];
    const brand = $('#hdr .bname');
    if (brand && role) {
      brand.querySelector('b').textContent = L(brandName(), brandNameEn());
      brand.querySelector('small').textContent = L('ઑફલાઇન ડેમો', 'Offline demo');
    }
    const bar = $('#hdr .bar');
    if (bar) {
      bar.classList.add('app-member-bar');
      const tools = bar.querySelector('.tools');
      const picker = tools?.querySelector('.rolechip');
      if (picker) {
        tools.prepend(picker);
        picker.insertAdjacentHTML('beforeend', '<span class="app-chevron" aria-hidden="true"></span>');
      }
      const settings = tools?.querySelector('[data-act="hdrMore"]');
      if (settings) {
        settings.innerHTML = icon('gear');
        settings.setAttribute('aria-label', L('સેટિંગ્સ: ભાષા, અક્ષર કદ અને ડેમો', 'Settings: language, text size and demo'));
        settings.setAttribute('aria-haspopup', 'dialog');
      }
      const search = tools?.querySelector('[data-act="palette"]');
      if (search) search.setAttribute('aria-label', L('શોધો', 'Search'));
    }
    if (locked()) {
      $('#hdr').querySelectorAll('[data-act="palette"],[data-act="bell"],[data-act="hdrMore"],[data-act="lockNow"]').forEach(e => e.remove());
    }
    sanitizeLinks($('#hdr'));
  };

  const originalNav = renderNav;
  renderNav = function (path, prole) {
    if (!isMember(SES.role) || locked()) { clearNavigation(); return; }
    ['side', 'bnav', 'pubnav'].forEach(id => {
      const el = document.getElementById(id); if (el) el.hidden = false;
    });
    originalNav(path, prole || SES.role);
    const nav = $('#bnav');
    if (nav.children.length) nav.style.gridTemplateColumns = 'repeat(' + nav.children.length + ', minmax(0,1fr))';
    // Compact mobile labels avoid lonely trailing letters at 320–360px.
    // Keep the full destination name available to assistive technologies.
    if (SES.lang === 'en') {
      const shortLabels = { 'Attendance': 'Attend.', 'Today at a glance': 'Today',
        'Marks & results': 'Marks', 'Finance overview': 'Finance',
        'Forecast (demo)': 'Forecast', 'Fees overdue': 'Overdue', 'Fee counter': 'Fees',
        'Admissions': 'Admit' };
      nav.querySelectorAll('a > span:first-of-type').forEach(label => {
        const full = label.textContent.trim();
        if (!Object.prototype.hasOwnProperty.call(shortLabels, full)) return;
        const link = label.parentElement;
        const badge = link.querySelector('.nbadge');
        link.setAttribute('aria-label', full + (badge ? ' · ' + badge.textContent.trim() : ''));
        label.textContent = shortLabels[full];
      });
    }
    // An icon island separates the active destination from the text label.
    // The full accessible name and badge remain on the actual control.
    nav.setAttribute('aria-label', L('મુખ્ય મેનુ', 'Main navigation'));
    [...nav.children].forEach(item => {
      const svg = item.querySelector(':scope > svg');
      const text = item.querySelector(':scope > span:not(.nbadge)');
      if (svg) {
        const island = document.createElement('span');
        island.className = 'app-nav-icon';
        island.setAttribute('aria-hidden', 'true');
        item.insertBefore(island, svg);
        island.append(svg);
      }
      if (text) text.classList.add('app-nav-label');
      if (item.dataset.act === 'moreNav') {
        item.setAttribute('aria-haspopup', 'dialog');
        item.setAttribute('aria-controls', 'dlg');
      }
    });
    $('#side').querySelectorAll('.rule-d').forEach(e => e.remove());
    sanitizeLinks($('#side'));
    sanitizeLinks($('#bnav'));
  };

  rolePicker = showChooser;
  ACT.rolePicker = showChooser;
  ACT.logout = showChooser;
  const originalSetRole = ACT.setRole;
  ACT.setRole = function (el) {
    if (!el || !el.dataset || !isMember(el.dataset.role)) { showChooser(); return; }
    if (el.dataset.stay) delete el.dataset.stay;
    document.body.dataset.role = el.dataset.role;
    const earlier = new Set($('#toasts').children);
    originalSetRole(el);
    // The website's welcome toast contains Gujarati demo names even in EN.
    // Keep the status announcement, but make it brief and bilingual.
    [...$('#toasts').children].filter(t => !earlier.has(t) && t.classList.contains('ok')).forEach(t => {
      const text = t.querySelector('span');
      if (text) text.textContent = L(ROLES[el.dataset.role].gu + ' ડેમો', 'Viewing ' + ROLES[el.dataset.role].en + ' demo');
    });
  };

  const originalPalItems = palItems;
  palItems = function () {
    if (!isMember(SES.role) || locked()) return [];
    return originalPalItems().filter(it => {
      if (!it.href) return true;
      try { return belongsTo(decodeURIComponent(it.href.slice(2)).split(/[?#]/)[0], SES.role); }
      catch (_) { return false; }
    });
  };
  const originalOpenPalette = openPalette;
  openPalette = function () {
    if (isMember(SES.role) && !locked()) originalOpenPalette();
  };

  // Construct role navigation directly rather than appending visitor routes.
  ACT.moreNav = function () {
    if (!isMember(SES.role) || locked()) return;
    const { path } = route();
    const role = ROLES[SES.role];
    openDlg(L('મેનુ', 'Menu'), `<div class="app-menu-role"><span class="app-menu-role-icon">${icon(role.ic)}</span><div class="app-menu-role-copy"><b>${esc(L(role.gu, role.en))}</b><small>${L('ઑફલાઇન ડેમો', 'Offline demo')}</small></div><button class="btn ghost sm app-menu-switch" data-act="rolePicker">${L('બદલો', 'Switch role')}</button></div><nav class="moresheet app-menu-list" aria-label="${L('બધાં પાનાં', 'All pages')}">${navGrouped(NAV[SES.role], ([q,g,e,ic]) => `<a class="navlink" href="#/${q}" data-act="navClose" ${q === path ? 'aria-current="page"' : ''}><span class="app-menu-icon" aria-hidden="true">${icon(ic)}</span><span class="app-menu-label">${esc(L(g,e))}</span>${navBadge(q)}<span class="app-chevron" aria-hidden="true"></span></a>`)}</nav>`, '', { cls: 'app-menu-sheet', focus: '.app-menu-list [aria-current="page"], .app-menu-list a' });
  };

  const originalHdrMore = ACT.hdrMore;
  ACT.hdrMore = function (el) {
    if (!isMember(SES.role) || locked()) return;
    originalHdrMore(el);
    $('#dlg').classList.add('app-settings-sheet');
    // Remove the entire showcase-tour setting row, not just its link.
    $('#dlg').querySelectorAll('.hrow').forEach(row => {
      if (row.querySelector('a[href="#/tour"]') || !row.querySelector('button,a,input')) row.remove();
    });
  };
  const originalDialog = openDlg;
  openDlg = function () {
    const result = originalDialog.apply(this, arguments);
    sanitizeLinks($('#dlg'));
    const close = $('#dlg [data-act="closeDlg"]');
    if (close) close.setAttribute('aria-label', L('બંધ કરો', 'Close'));
    return result;
  };

  footerHtml = function () {
    return `<footer class="ft"><div class="in">
      <div class="row between"><div class="row">${emblem(28)}<b class="display">${esc(brandName())}</b></div>
      <button class="linkbtn" data-act="rolePicker">${L('ભૂમિકા બદલો','Switch role')}</button></div>
      <div class="row small"><a href="#/privacy">${L('ગોપનીયતા · ફરિયાદ','Privacy · Grievance')}</a><a href="#/verify">${L('પાવતી ચકાસો','Verify receipt')}</a><button class="linkbtn" data-act="reset">${L('ડેમો ડેટા રીસેટ કરો','Reset demo data')}</button></div>
      <p class="small mb0">${L('આ કાલ્પનિક, ઑફલાઇન ડેમો પોર્ટલ છે. સાચી શાળાનો ડેટા દાખલ ન કરો.', 'This is a fictional, offline demo portal. Do not enter real school data.')}</p>
    </div></footer>`;
  };

  // The existing skip link uses a hash, which the app router reserves for
  // routes. Keep it functional without changing the route.
  const skip = document.querySelector('.skip');
  if (skip) skip.addEventListener('click', e => {
    e.preventDefault();
    $('#main').focus({ preventScroll: true });
    $('#main').scrollIntoView({ block: 'start' });
  });

  // Native Android Back may leave the Activity when this returns false.
  window.AnandvanAndroidBack = function () {
    if ($('#dlg').open) { closeDlg(); return true; }
    if (document.body.dataset.role === 'chooser') return false;
    if (locked() || !isMember(SES.role)) { showChooser(); return true; }
    if (currentPath() !== ROLES[SES.role].home) {
      go(ROLES[SES.role].home);
      return true;
    }
    showChooser();
    return true;
  };
})();
