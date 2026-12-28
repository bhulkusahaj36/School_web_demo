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
  const CAMPUS_LINKS = Object.freeze({
    student: ['student/homework', 'student/results', 'student/notices', 'student/calendar'],
    parent: ['parent/homework', 'parent/results', 'parent/notices', 'parent/fees'],
    teacher: ['teacher/homework', 'teacher/marks', 'teacher/notices', 'teacher/timetable'],
    principal: ['principal/approvals', 'principal/notices', 'principal/staffatt', 'principal/admissions'],
    trustee: ['trustee/forecast', 'trustee/enrolment', 'trustee/defaulters', 'trustee/hiring'],
    clerk: ['clerk/register', 'clerk/fees', 'clerk/certs', 'clerk/receipts'],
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

  // The app shell has no print service and refuses downloads: say so instead of
  // doing nothing or claiming that a file was saved.
  const noFiles = () => toast(L('આ ઍપમાં છાપવાની કે ફાઇલ સાચવવાની સુવિધા હજી નથી. વેબસાઇટ પરથી કરો.', 'Printing and saving files are not available in this app yet. Use the website.'), 'bad');
  printDoc = noFiles; download = noFiles; guardedExport = noFiles; ACT.print = noFiles;

  const school = window.BhulkuSchool;
  const schoolName = item => L(item.gu, item.en);
  const displaySchoolName = () => L(brandName(), brandNameEn());
  const atChooser = () => document.body.dataset.role === 'chooser' && !isMember(SES.role) && !!$('#android-welcome');
  function campusContext(canChange = false) {
    const original = schoolName(school.active);
    const display = displaySchoolName();
    const year = L('શૈક્ષણિક વર્ષ ', 'Academic year ') + L(gu(AYS()), AYS());
    return `<div class="app-campus-context" data-school="${school.active.id}"><span class="app-campus-context-copy"><b>${esc(display)}</b><small>${esc(year)}${display !== original ? ' · ' + esc(original) : ''}</small></span>${canChange ? `<button type="button" class="btn ghost sm app-campus-context-change" data-act="rolePicker">${L('શાળા બદલો', 'Change school')}</button>` : ''}</div>`;
  }
  function campusChooser() {
    return `<section class="app-campus-selector" aria-labelledby="app-campus-title"><h2 id="app-campus-title">${L('૧. શાળા પસંદ કરો', '1. Select school')}</h2><p class="app-campus-choice-meta">${L('કાલ્પનિક શાળાઓ · દરેકનો અલગ સ્થાનિક ડેમો ડેટા', 'Fictional schools · Separate local demo data')}</p><div class="app-campus-choices">${school.list.map(item => `<button type="button" class="app-campus-choice" data-act="appSchoolSelect" data-school="${item.id}" aria-pressed="${school.active.id === item.id}"><span class="app-campus-choice-icon" aria-hidden="true">${icon('gate')}</span><span class="app-campus-choice-copy"><b>${esc(schoolName(item))}</b></span></button>`).join('')}</div><button type="button" class="btn ghost sm" data-act="appBrandEdit">${icon('pen')} ${L('ડેમો નામ બદલો', 'Customize demo name')}</button></section>`;
  }

  // Campus switches always reload the document through the validated campus API.
  // No school records can be moved or copied from this chooser.
  ACT.appSchoolSelect = el => {
    if (!atChooser()) return;
    if (!el?.dataset || !school.list.some(item => item.id === el.dataset.school) || !school.select(el.dataset.school)) {
      toast(L('શાળા બદલી શકાઈ નથી. હાલની શાળા જ ચાલુ છે.', 'Could not change school. The current school is still active.'), 'bad');
    }
  };

  // Optional local demo label only; the canonical campus ID and data stay fixed.
  ACT.appBrandEdit = () => {
    if (!atChooser()) return;
    openDlg(L('ડેમો શાળાનું નામ', 'Demo school name'),
      `<p>${L('માત્ર આ ડેમો શાળાનું દેખાતું નામ બદલો. વાસ્તવિક શાળા કે વિદ્યાર્થીની માહિતી ન આપો.', 'Change only this demo school’s display name. Do not enter real school or student information.')}</p>
      <form class="app-onboarding-form" data-form="appBrand"><label for="app-brand-gu">${L('ગુજરાતી નામ', 'Gujarati name')}</label><input id="app-brand-gu" name="name" maxlength="40" minlength="2" required autocomplete="off" value="${esc(brandName())}"><label for="app-brand-en">${L('અંગ્રેજી નામ', 'English name')}</label><input id="app-brand-en" name="nameEn" maxlength="40" minlength="2" required autocomplete="off" value="${esc(brandNameEn())}"><div class="app-onboarding-actions"><button type="submit" class="btn pri">${L('સાચવો', 'Save')}</button><button type="button" class="btn ghost" data-act="appBrandReset">${L('મૂળ નામ', 'Reset default')}</button><button type="button" class="btn ghost" data-act="closeDlg">${L('રદ કરો','Cancel')}</button></div></form>`, '', {cls: 'app-campus-brand-sheet', focus: '#app-brand-gu'});
  };
  function persistCampusBrand(brand) {
    if (!atChooser() || !$('#dlg').open) return;
    const before = BRAND;
    saveBrand(brand);
    let stored = false;
    try {
      const raw = localStorage.getItem(BRAND_KEY);
      const record = raw && JSON.parse(raw);
      stored = brand ? !!record && record.v === 1 && record.name === brand.name && record.nameEn === brand.nameEn : raw === null;
    } catch (_) { /* storage denied or record missing */ }
    if (!stored) {
      BRAND = before;
      applyBrandToken();
      toast(L('ડેમો નામ સાચવી શકાયું નથી.', 'Could not save the demo name.'), 'bad');
      return;
    }
    showChooser();
    $('#android-welcome [data-act="appBrandEdit"]')?.focus({preventScroll: true});
    toast(L('ડેમો નામ અપડેટ થયું.', 'Demo name updated.'), 'ok');
  }
  FORMS.appBrand = (form, fd) => {
    if (!atChooser() || !$('#dlg').contains(form)) return;
    const name = String(fd.name || '').trim();
    const nameEn = String(fd.nameEn || '').trim();
    const valid = value => value.length >= 2 && value.length <= 40 && !/[<>\x00-\x1f\x7f]/.test(value);
    if (!valid(name) || !valid(nameEn)) {
      toast(L('બંને નામ ૨–૪૦ અક્ષરનાં હોવાં જોઈએ.', 'Both names must be 2–40 characters, without markup or control characters.'), 'bad');
      return;
    }
    persistCampusBrand({v: 1, name, nameEn, place: BRAND?.place || BRAND_DEFAULT.place, accent: BRAND?.accent || BRAND_DEFAULT.accent, at: nowISO()});
  };
  ACT.appBrandReset = () => persistCampusBrand(null);

  // Own-device recovery only. No externally supplied data or session state.
  const backupKey = school.key('bhulku.backup');
  ACT.appBackup = () => {
    if (!atChooser()) return;
    let stamp = '';
    try { stamp = JSON.parse(localStorage.getItem(backupKey))?.at || ''; } catch (_) {}
    openDlg(L('સ્થાનિક ડેમો બેકઅપ', 'Local demo backup'),
      `<p>${L('આ ઉપકરણ અને શાળા માટે એક જ બેકઅપ, અધૂરી હાજરી વગર. એપ ડેટા કાઢવાથી બેકઅપ પણ જશે.', 'One snapshot for this school on this device, excluding unfinished attendance drafts. Clearing app data removes it too.')}</p><p class="small">${esc(stamp || L('બેકઅપ નથી', 'No snapshot'))}</p><div class="row"><button class="btn pri" data-act="appBackupChange" data-op="save">${L('બેકઅપ સાચવો', 'Save snapshot')}</button><button class="btn ghost" data-act="appBackupChange" data-op="restore" ${stamp?'':'disabled'}>${L('પુનઃસ્થાપિત કરો', 'Restore')}</button><button class="btn ghost" data-act="appBackupChange" data-op="delete" ${stamp?'':'disabled'}>${L('કાઢો', 'Delete')}</button></div>`);
  };
  ACT.appBackupChange = el => {
    const op = el?.dataset?.op;
    if (!atChooser() || !$('#dlg').open || !['save','restore','delete'].includes(op)) return;
    const message = op === 'save' ? L('પહેલો બેકઅપ બદલાશે.', 'Replace any previous snapshot?') : op === 'restore' ? L('હાલના ડેમો રેકોર્ડ બદલાશે. મંજૂરી અને ગોપનીયતાના છેલ્લા નિર્ણય યથાવત્ રહેશે.', 'Replace current demo records? The latest consent and privacy decisions are kept.') : L('બેકઅપ કાઢી નાખવો?', 'Delete the snapshot?');
    confirmDlg(L('ખાતરી કરો', 'Confirm'), message, L('ચાલુ રાખો', 'Continue'), () => {
      if (!atChooser()) return;
      try {
        if (op === 'save') {
          const {attendanceDraft: omittedDraft, attendanceDraft5B: omittedDraft5B, ...records}=S; const data = JSON.stringify(records);
          const raw = JSON.stringify({v:1, school:school.active.id, at:nowISO(), data, check:fnv1a32(data)});
          localStorage.setItem(backupKey, raw);
          if (localStorage.getItem(backupKey) !== raw) throw Error();
        } else if (op === 'delete') {
          localStorage.removeItem(backupKey);
          if (localStorage.getItem(backupKey) !== null) throw Error();
        } else {
          const b = JSON.parse(localStorage.getItem(backupKey));
          if (b?.v !== 1 || b.school !== school.active.id || typeof b.data !== 'string' || fnv1a32(b.data) !== b.check) throw Error();
          const d = JSON.parse(b.data);
          if (d?.v !== STORE_V || !d.meta || !Array.isArray(d.students) || !d.students.length || !d.feeLedger) throw Error();
          delete d.attendanceDraft; delete d.attendanceDraft5B; const raw=JSON.stringify(keepPrivacy(d, S));
          localStorage.setItem(KEY, raw);
          if (localStorage.getItem(KEY) !== raw) throw Error();
          location.reload(); return;
        }
        toast(L('થઈ ગયું.', 'Done.'), 'ok');
      } catch (_) { toast(L('બેકઅપ પ્રક્રિયા નિષ્ફળ.', 'Snapshot operation failed.'), 'bad'); }
    }, op !== 'save');
  };

  // Keep scroll-to-focus positioning aligned with changing bilingual header height.
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      const h = $('#hdr').getBoundingClientRect().height;
      document.documentElement.style.setProperty('--app-header-height', Math.ceil(h) + 'px');
    }).observe($('#hdr'));
  }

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
      if (el) { el.textContent = ''; el.hidden = true; }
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

  function campusArt(kind, role) {
    return `<span class="app-campus-${kind}" data-campus-role="${role}" aria-hidden="true"></span>`;
  }

  function campusActions(role) {
    const nav = NAV[role];
    return `<nav class="app-campus-actions" data-campus-role="${role}" aria-label="${L('ઝડપી લિંક્સ', 'Quick links')}">${CAMPUS_LINKS[role].map((path, i) => {
      const item = nav.find(it => it[0] === path);
      if (!item || !belongsTo(path, role)) return '';
      const label = L(item[1], item[2]);
      return `<a class="app-campus-action" data-campus-route="${path}" href="#/${path}"><span class="app-campus-action-icon app-campus-tone-${i % 2}" aria-hidden="true">${icon(item[3])}</span><b>${esc(label)}</b><span class="app-chevron" aria-hidden="true"></span></a>`;
    }).join('')}</nav>`;
  }

  function campusHero(role, title, content) {
    return `<section class="app-campus-hero" data-campus-role="${role}"><div class="app-campus-hero-copy"><h2>${esc(title)}</h2>${content}</div>${campusArt('scene', role)}</section>`;
  }

  function staffGreeting(role) {
    const r = ROLES[role];
    return `<section class="app-campus-greeting" data-campus-role="${role}">${campusArt('portrait', role)}<div class="app-campus-greeting-copy"><b>${esc(L('નમસ્તે, ' + r.gu + '!', 'Hello, ' + r.en + '!'))}</b><p>${esc(L(...ROLE_DETAILS[role]))}</p></div></section>`;
  }

  function syncTeacherCampusCount() {
    const main = $('#main');
    if (!main || main.dataset.campusRole !== 'teacher' || !Array.isArray(UI.att?.marks)) return;
    ['P', 'A', 'L', 'U'].forEach(status => {
      const output = main.querySelector('[data-campus-count="' + status + '"]');
      const count = UI.att.marks.filter(mark => mark === status).length;
      if (output) output.textContent = L(gu(count), String(count));
    });
  }

  function addRosterSearch(main) {
    const list = main.querySelector('.roll:not([hidden])');
    if (!list || UI.att?.step !== 'mark') return;
    list.id = 'app-att-roster';
    list.insertAdjacentHTML('beforebegin', `<div class="f"><label for="app-att-search">${L('રોલ નંબર અથવા નામ શોધો', 'Find roll number or name')}</label><input id="app-att-search" type="search" maxlength="60" autocomplete="off" aria-controls="app-att-roster"><small class="muted" id="app-att-matches" aria-live="polite"></small></div>`);
    const input = $('#app-att-search');
    const rows = [...list.children];
    const norm = text => text.trim().toLowerCase().replace(/[૦-૯]/g, digit => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(digit)));
    function filter() {
      const q = norm(input.value);
      let n = 0;
      rows.forEach(row => {
        const roll = norm(row.querySelector('.rn').textContent);
        const name = norm(row.querySelector('.nm').firstChild?.textContent || '');
        row.hidden = !!q && (/^[0-9]+$/.test(q) ? roll !== q : !name.includes(q));
        if (!row.hidden) n++;
      });
      $('#app-att-matches').textContent = L(`${gu(n)} / ${gu(rows.length)} વિદ્યાર્થીઓ · માત્ર શોધ`, `${n} / ${rows.length} students · Filter only`);
    }
    input.addEventListener('input', filter);
    filter();
  }

  const originalAttCounts = attCounts;
  attCounts = function () {
    originalAttCounts();
    syncTeacherCampusCount();
  };

  // Move and restyle the real role-home content rather than replacing its
  // controls, records, charts, forms, consent prompts or attendance workflow.
  function decorateCampusHome(role, path) {
    const home = path === ROLES[role].home; // attendance keeps its own summary, without the greeting
    const main = $('#main');
    const head = main.querySelector('.ph');
    if (!head) return;
    main.dataset.campusRole = role;
    head.querySelectorAll(':scope > .rb').forEach(el => el.remove());

    function markGreeting(el) {
      el.classList.add('app-campus-greeting');
      el.dataset.campusRole = role;
      const copy = el.querySelector(':scope > div');
      if (copy) copy.classList.add('app-campus-greeting-copy');
      el.insertAdjacentHTML('afterbegin', campusArt('portrait', role));
    }
    function markHero(el) {
      el.classList.add('app-campus-hero');
      el.dataset.campusRole = role;
      const copy = el.querySelector(':scope > div');
      if (copy) copy.classList.add('app-campus-hero-copy');
      el.insertAdjacentHTML('beforeend', campusArt('scene', role));
    }
    function after(el, html) { if (el) el.insertAdjacentHTML('afterend', html); }

    if (role === 'student') {
      markGreeting(head);
      const schedule = timetable(today());
      const snippet = schedule && schedule.length
        ? `<ul class="app-campus-schedule">${schedule.slice(0, 3).map(([from, , subject, brk]) => `<li><time>${esc(fmtTime12(from))}</time><span>${esc(ttLbl(subject, brk))}</span></li>`).join('')}</ul>`
        : `<p>${L('આજે શાળા બંધ છે.', 'No school today.')}</p>`;
      after(head, campusHero(role, L('આજનું સમયપત્રક', 'Today’s timetable'), snippet));
      after(main.querySelector('.app-campus-hero'), campusActions(role));
    } else if (role === 'parent') {
      markGreeting(head);
      const child = hetvi();
      const [status, tone] = todayStatus(child.id);
      const trans = { 'હાજર': 'Present', 'ગેરહાજર': 'Absent', 'રજા': 'Holiday', 'રજા (મંજૂર)': 'Approved leave', 'હાજરી હજી ભરાઈ નથી': 'Attendance not marked' };
      const statusMark = tone === 'ok' ? 'check' : tone === 'bad' ? 'alert' : 'clock';
      const snapshot = `<div class="app-campus-status ${esc(tone || 'pending')}">${icon(statusMark)}<b>${esc(L(status, trans[status] || status))}</b></div><p>${esc(dispName(child, 'first'))} · ${esc(secLabel(child.sectionId))}</p>`;
      after(head, campusHero(role, L('આજની હાજરી', 'Today’s attendance'), snapshot));
      // Keep the original consent prompt before the task shortcuts.
      after(main.querySelector('.cprompt, .creminder') || main.querySelector('.app-campus-hero'), campusActions(role));
    } else {
      // The actual existing heading becomes the illustrated task hero, with
      // its existing action controls still attached.
      markHero(head);
      if (home) main.insertAdjacentHTML('afterbegin', staffGreeting(role));
      const greeting = main.querySelector('.app-campus-greeting');
      if (greeting && head.previousElementSibling !== greeting) greeting.after(head);
      if (role === 'teacher') {
        const bar = $('#tbar');
        if (bar) main.prepend(bar); // who is teaching stays above the greeting
        addRosterSearch(main);
        if (main.querySelector('[role="status"]') && Array.isArray(UI.att?.marks)) {
          head.insertAdjacentHTML('beforeend', `<div class="app-campus-att-stats">${[['P','હાજર','Present','ok','check'], ['A','ગેરહાજર','Absent','bad','alert'], ['L','રજા','Leave','warn','door'], ['U','બાકી','Unmarked','pending','clock']].map(([code, guText, enText, tone, ic]) => `<div class="app-campus-att-stat ${tone}"><span>${icon(ic)} ${L(guText, enText)}</span><strong data-campus-count="${code}"></strong></div>`).join('')}</div>`);
          syncTeacherCampusCount();
        }
        const footer = main.querySelector(':scope > footer');
        if (!home) return;
        if (footer) footer.insertAdjacentHTML('beforebegin', campusActions(role));
        else main.insertAdjacentHTML('beforeend', campusActions(role));
      } else if (role === 'principal') {
        const kpis = main.querySelector('.kpis');
        if (kpis) {
          const top = [['[data-track="pr.att.school"]','users'], ['[data-testid="kpi-teachers"]','chalk'], ['[data-track="pr.approvals"]','check']];
          // Existing KPI nodes and original routes are preserved, only reordered.
          top.slice().reverse().forEach(([query, ic], i) => {
            const card = kpis.querySelector(query)?.closest('.kpi');
            if (card) {
              card.classList.add('app-campus-highlight', 'app-campus-highlight-' + (2 - i));
              card.insertAdjacentHTML('afterbegin', '<span class="app-campus-kpi-icon" aria-hidden="true">' + icon(ic) + '</span>');
              kpis.prepend(card);
            }
          });
        }
        after(kpis || head, campusActions(role));
      } else if (role === 'trustee') {
        const kpis = main.querySelector('.kpis');
        if (kpis) {
          const collected = kpis.querySelector('#t-coll')?.closest('.kpi');
          if (collected) kpis.prepend(collected);
          kpis.classList.add('app-campus-finance');
        }
        after(kpis || head, campusActions(role));
      } else if (role === 'clerk') {
        after(head, campusActions(role));
      }
    }

    // Presentation mode and localization also apply to app-added text.
    presentScrub(main);
    I18N.sync();
  }

  const appLogo = () => '<img class="app-brand-logo" src="art/bhulku-logo.webp" alt="" width="42" height="42">';

  function showChooser() {
    principalInvalidate(); UI.att = null;
    const entering = document.body.dataset.role !== 'chooser' || !$('#android-welcome');
    // Do not leave previous role content, print previews or messages behind.
    if (typeof clearTimers === 'function') clearTimers();
    closeDlg();
    confirmFn = null;
    clearPrint();
    $('#dlg').textContent = '';
    $('#toasts').textContent = '';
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
      <div class="bar app-welcome-bar"><div class="brand">${appLogo()}<span><b>Bhulku</b><small>${L('ઑફલાઇન ડેમો', 'Offline demo')}</small></span></div>${langSeg()}</div>${campusContext()}`;
    clearNavigation();
    delete $('#main').dataset.campusRole;
    $('#main').innerHTML = `<section id="android-welcome" aria-labelledby="android-welcome-title">
      <div class="app-intro">
        <div class="app-intro-copy">
          <span class="app-offline">${icon('wifiOff')} ${L('ઑફલાઇન ડેમો', 'Offline demo')}</span>
          <h1 id="android-welcome-title" tabindex="-1">${L('શાળા અને ભૂમિકા પસંદ કરો', 'Choose school and role')}</h1>
          <p>${L('ખાતાની જરૂર નથી. ડેમો અજમાવો.', 'No account needed. Explore the demo.')}</p>
        </div>
        <img class="app-welcome-art" src="art/school-welcome.webp" width="768" height="512" alt="" decoding="async" fetchpriority="high">
      </div>
      ${campusChooser()}
      <h2 class="app-onboarding">${L('૨. ભૂમિકા પસંદ કરો', '2. Choose role')}</h2>
      <div class="rolecards app-rolecards">${APP_ROLES.map(k => {
        const r = ROLES[k];
        return `<button type="button" class="rcard" data-role="${k}" data-act="setRole">${campusArt('portrait', k)}<span class="app-role-text"><b>${esc(L(r.gu, r.en))}</b><span class="app-role-desc">${esc(L(...ROLE_DETAILS[k]))}</span></span></button>`;
      }).join('')}</div>
      <div class="app-welcome-foot">
        <p class="small muted">${L('વાસ્તવિક વિદ્યાર્થી કે શાળાની માહિતી દાખલ કરશો નહીં.', 'Do not enter real student or school information.')}</p>
        <div class="row"><button class="btn ghost sm" data-act="appBackup">${L('ડેમો બેકઅપ', 'Demo backup')}</button><button class="btn ghost sm" data-act="reset">${icon('refresh')} ${L('ડેમો ડેટા રીસેટ કરો', 'Reset demo data')}</button>${sizeSeg()}</div>
      </div>
    </section>`;
    document.title = 'Bhulku · ' + L('શાળા અને ભૂમિકા પસંદ કરો', 'Choose school and role');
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
    delete $('#main').dataset.campusRole;
    originalRender();
    if (!locked() && (path === SES.role || path === ROLES[SES.role].home)) decorateCampusHome(SES.role, path);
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
      const mark = brand.parentElement.querySelector(':scope > svg');
      if (mark) mark.outerHTML = appLogo();
      brand.querySelector('b').textContent = 'Bhulku';
      brand.querySelector('small').textContent = L('ઑફલાઇન ડેમો', 'Offline demo');
      const link = brand.closest('a');
      if (link) link.setAttribute('aria-label', displaySchoolName() + ' · ' + L('મુખ્ય પૃષ્ઠ', 'Home'));
    }
    const bar = $('#hdr .bar');
    if (bar) {
      bar.classList.add('app-member-bar');
      bar.insertAdjacentHTML('afterend', campusContext(!locked()));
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
    // Accept shared website icon-island markup as well as legacy direct SVGs.
    nav.querySelectorAll(':scope > * > .ni').forEach(el => el.replaceWith(...el.childNodes));
    nav.querySelectorAll(':scope > * > .nl').forEach(el => el.classList.remove('nl'));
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
    openDlg(L('મેનુ', 'Menu'), `<div class="app-menu-role"><span class="app-menu-role-icon">${icon(role.ic)}</span><div class="app-menu-role-copy"><b>${esc(L(role.gu, role.en))}</b><small>${L('ઑફલાઇન ડેમો', 'Offline demo')}</small></div><button class="btn ghost sm app-menu-switch" data-act="rolePicker">${L('બદલો', 'Switch role')}</button></div>${campusContext(true)}<nav class="moresheet app-menu-list" aria-label="${L('બધાં પાનાં', 'All pages')}">${navGrouped(NAV[SES.role], ([q,g,e,ic]) => `<a class="navlink" href="#/${q}" data-act="navClose" ${q === path ? 'aria-current="page"' : ''}><span class="app-menu-icon" aria-hidden="true">${icon(ic)}</span><span class="app-menu-label">${esc(L(g,e))}</span>${navBadge(q)}<span class="app-chevron" aria-hidden="true"></span></a>`)}</nav>`, '', { cls: 'app-menu-sheet', focus: '.app-menu-list [aria-current="page"], .app-menu-list a' });
  };

  const originalHdrMore = ACT.hdrMore;
  ACT.hdrMore = function (el) {
    if (!isMember(SES.role) || locked()) return;
    originalHdrMore(el);
    $('#dlg').classList.add('app-settings-sheet');
    $('#dlg .hsheet')?.insertAdjacentHTML('afterbegin', campusContext(true));
    // Remove the entire showcase-tour setting row, not just its link.
    $('#dlg').querySelectorAll('.hrow').forEach(row => {
      if (row.querySelector('a[href="#/tour"]') || !row.querySelector('button,a,input')) row.remove();
    });
    $('#dlg .hsheet')?.insertAdjacentHTML('beforeend', '<p class="xs muted mb0" data-testid="app-version">Bhulku __APP_VERSION__</p>');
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
      <div class="row between"><div class="row">${emblem(28)}<b class="display">${esc(displaySchoolName())}</b></div>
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
