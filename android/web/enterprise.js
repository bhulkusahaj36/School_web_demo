/* Local, fictional Android demo workspaces. Resolve identity before any app
 * code reads storage; the chosen namespace cannot change until a reload.
 * This is not authentication, encryption or real multi-tenancy. */
(() => {
  'use strict';
  const list = Object.freeze([
    { id: 'anandvan', en: 'Anandvan Primary School', gu: 'આનંદવન પ્રાથમિક શાળા', accent: '#2D3B7A', place: 'વિસનગર' },
    { id: 'riverbend', en: 'Riverbend Primary School', gu: 'રિવરબેન્ડ પ્રાથમિક શાળા', accent: '#1F6E78', place: 'નદીકાંઠો' },
    { id: 'sunrise', en: 'Sunrise Primary School', gu: 'સનરાઇઝ પ્રાથમિક શાળા', accent: '#7A4A25', place: 'સૂર્યનગર' },
  ].map(Object.freeze));
  const pointer = 'bhulku.activeSchool';
  const find = id => list.find(school => school.id === id);
  let chosen;
  try { chosen = find(localStorage.getItem(pointer)); } catch (_) {}
  const active = chosen || list[0];
  const keys = new Set(['anandvan.v1', 'anandvan.session', 'anandvan.brand',
    'anandvan.tourSnap', 'bhulku.backup', 'av.tab', 'av.saver', 'anandvan.drawn']);
  function key(base) {
    if (!keys.has(base)) throw new TypeError('Unknown demo storage key');
    return active.id === 'anandvan' ? base : 'bhulku.school.' + active.id + ':' + base;
  }
  function select(id) {
    if (!find(id)) return false;
    if (id === active.id) return true;
    try {
      localStorage.setItem(pointer, id);
      if (localStorage.getItem(pointer) !== id) return false;
    } catch (_) { return false; }
    // Reload all in-memory state. profile.js always opens the role chooser.
    location.reload();
    return true;
  }
  document.documentElement.dataset.school = active.id;
  Object.defineProperty(window, 'BhulkuSchool', {
    value: Object.freeze({ list, active, key, select })
  });
})();
