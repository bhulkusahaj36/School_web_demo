/* =========================================================
   Showcase core (V11-13 brand name, V11-14 presentation names) — used by digest, receipts, tour
   ========================================================= */
const BRAND_KEY = 'anandvan.brand';
const BRAND_DEFAULT = { name: 'આનંદવન પ્રાથમિક શાળા', nameEn: 'Anandvan Primary School', place: 'વિસનગર', accent: '#2D3B7A' };
let BRAND = null;
function loadBrand() { BRAND = null; try { const o = JSON.parse(localStorage.getItem(BRAND_KEY) || 'null'); if (o && o.v === 1 && typeof o.name === 'string' && o.name.trim()) BRAND = { name: String(o.name).slice(0, 40), nameEn: String(o.nameEn || '').slice(0, 40), place: String(o.place || '').slice(0, 30) || BRAND_DEFAULT.place, accent: BRAND_ACCENTS.some(a => a[1] === o.accent) ? o.accent : BRAND_DEFAULT.accent, at: o.at }; } catch (e) { BRAND = null; } return BRAND; }
const BRAND_ACCENTS = [['નીલ', '#2D3B7A'], ['કુમકુમ', '#A3242F'], ['ગલી', '#3E7A4C'], ['મોરપીંછ', '#1F6E78'], ['જાંબલી', '#5B3A8C'], ['કથ્થઈ', '#7A4A25']];
const brandName = () => (BRAND && BRAND.name) || BRAND_DEFAULT.name;
const brandNameEn = () => (BRAND && (BRAND.nameEn || BRAND.name)) || BRAND_DEFAULT.nameEn;
const brandPlace = () => (BRAND && BRAND.place) || BRAND_DEFAULT.place;
/* The demo copy names Anandvan. With another school's name set, swap it wherever text is shown; stored data stays as is. */
const LOCAL_NAMES = [['આનંદવન પ્રાથમિક શાળા', n => n], ['આનંદવન કેળવણી મંડળ', n => n + ' ટ્રસ્ટ'], ['આનંદવન શાળા', n => n], ['આનંદવનમાં', n => n + 'માં'], ['આનંદવન પરિવાર', n => n + ' પરિવાર'], ['સ્ટેશન રોડ, વિસનગર, જિ. મહેસાણા, ગુજરાત', () => brandPlace() + ', ગુજરાત (ડેમો)'],
  ['Anandvan Primary School', () => brandNameEn()], ['Anandvan Kelavani Mandal', () => brandNameEn() + ' Trust'], ['Anandvan School', () => brandNameEn()], ['Anandvan family', () => brandNameEn() + ' family']];
function localName(t, html) { if (!BRAND || !t || !/આનંદવન|વિસનગર|Anandvan/.test(t)) return t; for (const [k, f] of LOCAL_NAMES) if (t.includes(k)) t = t.split(k).join(html ? esc(f(brandName())) : f(brandName())); return t; }
const fileSlug = () => (BRAND && brandNameEn().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || 'anandvan';
function applyBrandToken() { const r = document.documentElement; if (BRAND) r.style.setProperty('--brand', BRAND.accent); else r.style.removeProperty('--brand'); r.toggleAttribute('data-brand', !!BRAND); }

/* Presentation mode: stable aliases by student id, the same across roles */
let ALIAS = null;
function aliasIndex() {
  if (ALIAS) return ALIAS; ALIAS = {};
  const all = [].concat(S.students || [], S.newStudents || [], S.peers || []).filter(s => s && s.id).sort((a, b) => (a.id === 'S507' ? -1 : b.id === 'S507' ? 1 : a.id < b.id ? -1 : 1));
  all.forEach((s, i) => ALIAS[s.id] = i + 1); return ALIAS;
}
const aliasOf = s => gu((aliasIndex()[s.id]) || 0);
function dispName(s, form) { if (!s) return ''; if (SES.present) return 'વિદ્યાર્થી ' + aliasOf(s); return form === 'first' ? s.name : form === 'full' ? fullName(s) : shortName(s); }
/* Render-time scrub: every seeded child / parent name in visible text → alias. Covers screens, dialogs, toasts, print previews. */
let PRESENT_RE = null, PRESENT_MAP = null;
function presentTable() {
  if (PRESENT_RE) return; PRESENT_MAP = new Map(); ALIAS = null; const ix = aliasIndex();
  const add = (k, v) => { k = String(k || '').trim(); if (k.length >= 4 && !PRESENT_MAP.has(k)) PRESENT_MAP.set(k, v); };
  [].concat(S.students || [], S.newStudents || [], S.peers || []).forEach(s => {
    if (!s || !ix[s.id]) return; const st = 'વિદ્યાર્થી ' + gu(ix[s.id]), pa = 'વાલી ' + gu(ix[s.id]);
    add([s.name, s.fatherName, s.surname].filter(Boolean).join(' '), st); add(s.name + ' ' + s.surname, st);
    if (s.motherName) { add(s.motherName + ' ' + s.surname, pa); }
    if (s.fatherName) { add(s.fatherName + ' ' + s.surname, pa); }
  });
  (S.enquiries || []).forEach((e, i) => { add(e.childName, 'અરજદાર બાળક ' + gu(i + 1)); add(e.parentName, 'અરજદાર વાલી ' + gu(i + 1)); });
  const keys = [...PRESENT_MAP.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  PRESENT_RE = keys.length ? new RegExp(keys.join('|'), 'g') : null;
}
const GR_RE = /GR(\s*(?:નં\.?)?\s*)([૦-૯0-9]{2,})/g, MASK_RE = /×××××-×[૦-૯0-9]{4}/g;
function presentText(t) {
  if (!t) return t; presentTable();
  if (PRESENT_RE) t = t.replace(PRESENT_RE, m => PRESENT_MAP.get(m) || m);
  return t.replace(GR_RE, (m, sp, d) => 'GR' + sp + '••' + d.slice(-2)).replace(MASK_RE, 'ફોન છુપો');
}
function presentScrub(root) {
  if (!SES.present || !root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => { const v = n.nodeValue; if (v && v.trim()) { const r = presentText(v); if (r !== v) n.nodeValue = r; } });
  root.querySelectorAll && root.querySelectorAll('[aria-label],[title]').forEach(e => ['aria-label', 'title'].forEach(a => { const v = e.getAttribute(a); if (v) { const r = presentText(v); if (r !== v) e.setAttribute(a, r); } }));
}
function presentInvalidate() { PRESENT_RE = null; PRESENT_MAP = null; ALIAS = null; }
