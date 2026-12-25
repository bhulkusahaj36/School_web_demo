/* App-styled pickers for every drop-down, date and time field in the Android
   portal. The real <select> or <input> stays in the page and keeps the value,
   so forms, validation and saved data work exactly as before. If anything
   opens a native picker directly (for example a screen reader), that still works. */
(function () {
  'use strict';
  const FIELD = 'select,input[type="date"],input[type="time"]';
  const pick = document.createElement('dialog');
  pick.id = 'app-pick';
  pick.setAttribute('aria-labelledby', 'app-pick-title');
  document.body.appendChild(pick);
  let field = null;
  let view = null; // date: { mode, month, value }, time: { h, m, pm }

  const locked = () => RESUME || (LOCK.locked && isStaff());
  const usable = el => el && el.matches && el.matches(FIELD) && !el.disabled && !el.readOnly && !el.multiple;
  const pad = n => String(n).padStart(2, '0');
  const digits = text => String(text).toLowerCase().replace(/[૦-૯]/g, d => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d))).trim();
  const num = n => L(gu(n), String(n));
  const clock = (h, m, pm) => `${num(h)}:${num(pad(m))} ${pm ? 'PM' : 'AM'}`;
  const monthName = m => monthLabel('2026-' + pad(m)).split(' ')[0];
  const dayLong = d => L(fmtLong(d), `${+d.slice(8)} ${monthLabel(d.slice(0, 7))}, ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][pd(d).getDay()]}`);
  const inRange = d => (!field.min || d >= field.min) && (!field.max || d <= field.max);

  function title() {
    const label = field.labels && field.labels[0];
    const text = label ? [...label.childNodes].filter(n => n.nodeType === 3 || !/hint|err/.test(n.className)).map(n => n.textContent).join('') : field.getAttribute('aria-label');
    return (text || '').replace(/[*:]\s*$/, '').trim() || L('પસંદ કરો', 'Choose');
  }

  function shell(body, foot) {
    pick.innerHTML = `<div class="dlg-h"><h2 id="app-pick-title">${esc(title())}</h2><button type="button" class="ibtn" data-pick="close" aria-label="${L('બંધ કરો', 'Close')}">${icon('x')}</button></div><div class="dlg-b">${body}</div>${foot ? `<div class="dlg-f">${foot}</div>` : ''}`;
  }

  /* Drop-down */
  function drawList() {
    const options = [...field.options].filter(o => !o.hidden);
    const search = options.length > 12;
    shell(`${search ? `<div class="pk-find">${icon('search')}<input id="pk-q" type="search" maxlength="60" autocomplete="off" aria-label="${L('યાદીમાં શોધો', 'Search this list')}" placeholder="${L('શોધો…', 'Search…')}"></div>` : ''}<div class="pk-list" role="radiogroup" aria-labelledby="app-pick-title">${options.map(o => `<button type="button" role="radio" class="pk-opt${o.value === '' ? ' pk-blank' : ''}" aria-checked="${o.selected}" data-pick="option" data-i="${o.index}" ${o.disabled ? 'disabled' : ''}><span>${esc(o.textContent.trim())}</span>${icon('check')}</button>`).join('')}</div>${search ? `<p class="small muted pk-none" role="status" hidden>${L('કંઈ મળ્યું નહીં.', 'Nothing found.')}</p>` : ''}`);
  }

  function filterList(text) {
    const q = digits(text);
    let n = 0;
    pick.querySelectorAll('.pk-opt').forEach(b => { b.hidden = !!q && !digits(b.textContent).includes(q); if (!b.hidden) n++; });
    pick.querySelector('.pk-none').hidden = n > 0;
  }

  /* Date */
  function years() {
    const now = +today().slice(0, 4);
    const from = field.min ? +field.min.slice(0, 4) : now - (field.max ? 30 : 10);
    const to = field.max ? +field.max.slice(0, 4) : Math.max(from, now) + 5;
    const shown = +view.month.slice(0, 4);
    const list = [];
    for (let y = Math.min(from, shown); y <= Math.max(to, shown); y++) list.push(y);
    return list;
  }

  const monthOpen = m => (!field.min || m >= field.min.slice(0, 7)) && (!field.max || m <= field.max.slice(0, 7));
  const shift = (m, by) => { const [y, mo] = m.split('-').map(Number); const t = y * 12 + mo - 1 + by; return Math.floor(t / 12) + '-' + pad(t % 12 + 1); };

  function drawDate() {
    const y = view.month.slice(0, 4);
    const T = today();
    let body;
    if (view.mode === 'year') {
      body = `<p class="pk-step">${L('વર્ષ પસંદ કરો', 'Choose the year')}</p><div class="pk-grid pk-years">${years().map(n => `<button type="button" class="pk-cell" data-pick="year" data-v="${n}" aria-pressed="${String(n) === y}">${num(n)}</button>`).join('')}</div>`;
    } else if (view.mode === 'month') {
      body = `<div class="pk-nav"><button type="button" class="pk-title" data-pick="years">${num(y)} <span aria-hidden="true">▾</span></button></div><p class="pk-step">${L('મહિનો પસંદ કરો', 'Choose the month')}</p><div class="pk-grid">${MONTHS.map((_, i) => { const m = y + '-' + pad(i + 1); return `<button type="button" class="pk-cell" data-pick="month" data-v="${m}" aria-pressed="${m === view.month}" ${monthOpen(m) ? '' : 'disabled'}>${monthName(i + 1)}</button>`; }).join('')}</div>`;
    } else {
      const first = view.month + '-01';
      const days = new Date(+y, +view.month.slice(5), 0).getDate();
      let holiday = false;
      const cells = Array.from({ length: (pd(first).getDay() + 6) % 7 }, () => '<span></span>');
      for (let i = 1; i <= days; i++) {
        const d = view.month + '-' + pad(i);
        const off = !field.hasAttribute('required') || !field.max ? !isSchoolDay(d) : false;
        holiday = holiday || off;
        cells.push(`<button type="button" class="pk-day${off ? ' pk-off' : ''}" data-pick="day" data-v="${d}" aria-label="${dayLong(d)}${off ? L(', રજા', ', holiday') : ''}" aria-pressed="${d === view.value}" ${d === T ? 'aria-current="date"' : ''} ${inRange(d) ? '' : 'disabled'}>${num(i)}</button>`);
      }
      const names = L(DAY_S.slice(1).concat(DAY_S[0]), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
      body = `<div class="pk-nav"><button type="button" class="pk-arrow" data-pick="step" data-v="-1" aria-label="${L('પાછલો મહિનો', 'Previous month')}" ${monthOpen(shift(view.month, -1)) ? '' : 'disabled'}>‹</button><button type="button" class="pk-title" data-pick="years" aria-live="polite">${monthLabel(view.month)} <span aria-hidden="true">▾</span></button><button type="button" class="pk-arrow" data-pick="step" data-v="1" aria-label="${L('આગલો મહિનો', 'Next month')}" ${monthOpen(shift(view.month, 1)) ? '' : 'disabled'}>›</button></div><div class="pk-cal">${names.map(n => `<span class="pk-dow" aria-hidden="true">${n}</span>`).join('')}${cells.join('')}</div>${holiday ? `<p class="xs muted pk-key"><i></i>${L('શાળામાં રજા', 'School holiday')}</p>` : ''}`;
    }
    const clear = !field.required && field.value ? `<button type="button" class="btn ghost" data-pick="clear">${L('કાઢી નાખો', 'Clear')}</button>` : '';
    shell(body, clear + (inRange(T) ? `<button type="button" class="btn" data-pick="day" data-v="${T}">${L('આજે', 'Today')}</button>` : ''));
  }

  /* Time */
  function drawTime() {
    const cell = (kind, n, on, text) => `<button type="button" class="pk-cell" data-pick="${kind}" data-v="${n}" aria-pressed="${on}">${text}</button>`;
    shell(`<p class="pk-time" aria-live="polite">${clock(view.h, view.m, view.pm)}</p>
      <p class="pk-step">${L('કલાક', 'Hour')}</p><div class="pk-grid pk-six">${[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => cell('hour', n, n === view.h, num(n))).join('')}</div>
      <div class="pk-grid pk-two">${cell('pm', 0, !view.pm, L('AM · સવાર', 'AM'))}${cell('pm', 1, view.pm, L('PM · બપોર પછી', 'PM'))}</div>
      <p class="pk-step">${L('મિનિટ', 'Minute')}</p><div class="pk-grid pk-six">${Array.from({ length: 12 }, (_, i) => cell('minute', i * 5, i * 5 === view.m, num(pad(i * 5)))).join('')}</div>
      <div class="pk-grid pk-two">${cell('nudge', -1, false, L('−૧ મિનિટ', '−1 minute'))}${cell('nudge', 1, false, L('+૧ મિનિટ', '+1 minute'))}</div>`,
    (field.value && !field.required ? `<button type="button" class="btn ghost" data-pick="clear">${L('કાઢી નાખો', 'Clear')}</button>` : '') + `<button type="button" class="btn pri" data-pick="time">${L('બરાબર', 'Done')}</button>`);
  }

  const draw = () => (field.type === 'date' ? drawDate : field.type === 'time' ? drawTime : drawList)();

  function redraw(focus) {
    draw();
    const b = focus && pick.querySelector(focus);
    if (b && !b.disabled) b.focus(); else pick.querySelector('[data-pick="close"]').focus();
  }

  function open(el) {
    if (pick.open || locked()) return;
    field = el;
    if (el.type === 'date') {
      const T = today();
      const near = el.max && T > el.max ? el.max : el.min && T < el.min ? el.min : T;
      const birth = !el.value && el.required && el.max && !el.min;
      view = { mode: birth ? 'year' : 'day', month: (el.value || near).slice(0, 7), value: el.value };
    } else if (el.type === 'time') {
      const [h, m] = (el.value || '10:30').split(':').map(Number);
      view = { h: h % 12 || 12, m, pm: h >= 12 };
    }
    pick.className = 'sheet';
    draw();
    pick.showModal();
    pick.scrollTop = 0;
    const on = pick.querySelector('[aria-checked="true"],[aria-pressed="true"]') || pick.querySelector('[aria-current="date"]:not([disabled])') || pick.querySelector('.pk-opt,.pk-day:not([disabled])');
    if (on) { on.focus({ preventScroll: true }); on.scrollIntoView({ block: 'center' }); }
  }

  // Tidy up at once: the dialog's own close event arrives later, and by then
  // another picker may already be open.
  function close() {
    if (pick.open) pick.close();
    const el = field;
    field = null;
    view = null;
    if (!el) return;
    pick.innerHTML = '';
    if (el.isConnected && !locked()) el.focus({ preventScroll: true });
  }

  function put(value) {
    const el = field;
    close();
    if (!el || !el.isConnected || el.value === value) return;
    const again = el.id ? '#' + CSS.escape(el.id) : '';
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    // Some choices redraw the page: return focus to the same field afterwards.
    if (again && !el.isConnected) { const now = document.querySelector(again); if (now) now.focus({ preventScroll: true }); }
  }

  const ACTIONS = {
    close: () => close(),
    clear: () => put(''),
    option: b => { const o = field.options[+b.dataset.i]; if (o) put(o.value); },
    day: b => { if (inRange(b.dataset.v)) put(b.dataset.v); },
    step: b => { view.month = shift(view.month, +b.dataset.v); redraw(`[data-pick="step"][data-v="${b.dataset.v}"]`); },
    years: () => { view.mode = 'year'; redraw('[aria-pressed="true"]'); const on = pick.querySelector('[aria-pressed="true"]'); if (on) on.scrollIntoView({ block: 'center' }); },
    year: b => { let m = b.dataset.v + view.month.slice(4); if (!monthOpen(m)) m = b.dataset.v === (field.min || '').slice(0, 4) ? field.min.slice(0, 7) : (field.max || m).slice(0, 7); view.month = m; view.mode = 'month'; redraw('[aria-pressed="true"]'); },
    month: b => { view.month = b.dataset.v; view.mode = 'day'; redraw('.pk-day:not([disabled])'); },
    hour: b => { view.h = +b.dataset.v; redraw(`[data-pick="hour"][data-v="${view.h}"]`); },
    minute: b => { view.m = +b.dataset.v; redraw(`[data-pick="minute"][data-v="${view.m}"]`); },
    pm: b => { view.pm = b.dataset.v === '1'; redraw(`[data-pick="pm"][data-v="${b.dataset.v}"]`); },
    nudge: b => {
      const t = ((view.h % 12 + (view.pm ? 12 : 0)) * 60 + view.m + +b.dataset.v + 1440) % 1440;
      view = { h: Math.floor(t / 60) % 12 || 12, m: t % 60, pm: t >= 720 };
      redraw(`[data-pick="nudge"][data-v="${b.dataset.v}"]`);
    },
    time: () => put(pad(view.h % 12 + (view.pm ? 12 : 0)) + ':' + pad(view.m))
  };

  pick.addEventListener('click', e => {
    if (e.target === pick) { close(); return; }
    const b = e.target.closest('[data-pick]');
    if (b && !b.disabled) ACTIONS[b.dataset.pick](b);
  });
  pick.addEventListener('input', e => { if (e.target.id === 'pk-q') filterList(e.target.value); });
  pick.addEventListener('keydown', e => {
    const by = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || e.target.id === 'pk-q' && e.key !== 'ArrowDown') return;
    const all = [...pick.querySelectorAll('.pk-opt:not([hidden]):not([disabled]),.pk-day:not([disabled]),.pk-cell:not([disabled])')];
    if (!all.length) return;
    e.preventDefault();
    const row = e.target.classList.contains('pk-day') && /Up|Down/.test(e.key) ? 7 : 1;
    const i = all.indexOf(e.target);
    all[i < 0 ? 0 : Math.max(0, Math.min(all.length - 1, i + by * row))].focus();
  });
  pick.addEventListener('close', () => { if (!pick.open) close(); });

  // Android writes dates in the phone's own order (12/18/2026 on many phones).
  // Show them the way the rest of the app does. Only the look changes.
  function label(el) {
    const v = el.value;
    let text = el.type === 'date' ? L('તારીખ પસંદ કરો', 'Choose a date') : L('સમય પસંદ કરો', 'Choose a time');
    if (v && el.type === 'date') text = num(v.split('-').reverse().join('/'));
    else if (v) { const [h, m] = v.split(':').map(Number); text = clock(h % 12 || 12, m, h >= 12); }
    if (el.dataset.show !== text) el.dataset.show = text;
    el.classList.toggle('pk-empty', !v);
  }
  const labels = () => document.querySelectorAll('input[type="date"],input[type="time"]').forEach(label);
  new MutationObserver(labels).observe(document.body, { childList: true, subtree: true });
  ['input', 'change'].forEach(n => document.addEventListener(n, e => { if (usable(e.target) && e.target.type !== 'select-one') label(e.target); }, true));
  document.addEventListener('reset', () => setTimeout(labels), true);

  // Stop only the native pop-up of a usable field, then open ours.
  document.addEventListener('mousedown', e => {
    if (e.button || !usable(e.target)) return;
    e.preventDefault();
    e.target.focus({ preventScroll: true });
  }, true);
  document.addEventListener('click', e => {
    if (!usable(e.target)) return;
    e.preventDefault();
    open(e.target);
  }, true);
  document.addEventListener('keydown', e => {
    if (!usable(e.target) || !(e.key === ' ' || e.key === 'Enter' || e.altKey && e.key === 'ArrowDown')) return;
    e.preventDefault();
    open(e.target);
  }, true);

  // Never leave a picker over a screen it does not belong to.
  const shownRender = render;
  render = function () {
    const out = shownRender.apply(this, arguments);
    if (pick.open && (locked() || !field || !field.isConnected)) close();
    return out;
  };
  $('#dlg').addEventListener('close', () => { if (field && $('#dlg').contains(field)) close(); });
  window.addEventListener('hashchange', close);
  const pageBack = window.AnandvanAndroidBack;
  window.AnandvanAndroidBack = function () {
    if (pick.open) { close(); return true; }
    return pageBack();
  };
})();
