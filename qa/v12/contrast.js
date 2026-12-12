// WCAG AA contrast audit of the V12 school-look colours. Run: node qa/v12/contrast.js  (exit 1 on any failure)
const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; const [r, g, b] = c.map(f); return .2126 * r + .7152 * g + .0722 * b; };
const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t)); // t of b over a
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const T = { paper: '#FBF6EC', paper2: '#F4ECDC', surface: '#FFFDF8', ink: '#2A2019', ink2: '#5A4B3E', ink3: '#8A7A69', haldiInk: '#8A5D00', haldiWash: '#FBEBC6', kumkumWash: '#F7DEDB', kumkum: '#B42A30', accentWash: '#E1E4F3', chalk: '#244A3F', chalkInk: '#F4F1E6', crayon: '#C8402F', sky: '#2E86C1', sun: '#F6BE2C', board: '#E7C791', cork: '#C79A63' };
const C = n => hex(T[n] || n);
const chalkHi = mix(C('chalk'), [255, 255, 255], .09); // radial highlight on .chalk, worst case (lightest) background
// [label, fg, bg, min]  (4.5 normal text, 3 large text / UI / graphics)
const rows = [
  ['.chalk text / chalk', 'chalkInk', 'chalk', 4.5], ['.chalk text / chalk highlight', 'chalkInk', chalkHi, 4.5],
  ['.chalk-k / chalk', '#F6D77B', 'chalk', 4.5], ['.chalk-k / chalk highlight', '#F6D77B', chalkHi, 4.5], ['.chalk-q large / chalk highlight', 'chalkInk', chalkHi, 3],
  ['.facts div / chalk', process.env.FACTS || '#DCE8DF', 'chalk', 4.5], ['.facts b / chalk', 'chalkInk', 'chalk', 4.5],
  ['.board ink / board', 'ink', 'board', 4.5], ['.board ink-2 / board', 'ink2', 'board', 4.5], ['.board h2 + li ink / surface', 'ink', 'surface', 4.5], ['.board li ink-2 / surface', 'ink2', 'surface', 4.5],
  ['.board link accent-text (visitor #2D3B7A) / board', '#2D3B7A', 'board', 4.5],
  ['.bells span ink-2 / surface', 'ink2', 'surface', 4.5], ['.mcal .mk.holiday', '#8E1F24', 'kumkumWash', 4.5], ['.mcal .mk.exam', 'haldiInk', 'haldiWash', 4.5], ['.mcal .h ink-2 / surface', 'ink2', 'surface', 4.5],
  ['.hero .eyebrow ink / haldi-wash', 'ink', 'haldiWash', 4.5],
  ['.act b ink / a-art', 'ink', '#FDE9E5', 4.5], ['.act b ink / a-sport', 'ink', '#FFF3CC', 4.5], ['.act b ink / a-sci', 'ink', '#E1E4F3', 4.5], ['.act b ink / a-music', 'ink', '#EEE0F0', 4.5], ['.act b ink / a-lib', 'ink', '#DFEEDC', 4.5], ['.act b ink / a-yoga', 'ink', '#DCECEC', 4.5],
  ['.doodle crayon / surface (graphic)', process.env.CRAYON || 'crayon', 'surface', 3], ['.doodle crayon / paper (graphic)', process.env.CRAYON || 'crayon', 'paper', 3], ['.doodle crayon / accent-wash', process.env.CRAYON || 'crayon', 'accentWash', 3],
  ['.chalk .doodle #F6D77B / chalk (graphic)', '#F6D77B', 'chalk', 3], ['board frame #A9743A / paper (UI)', '#A9743A', 'paper', 3], ['chalk/facts frame #A9743A / paper (UI)', '#A9743A', 'paper', 3], ['chalk/facts frame #A9743A / surface (UI)', '#A9743A', 'surface', 3],
  ['.bells top border sky / surface (UI)', process.env.SKY || 'sky', 'surface', 3],
];
let bad = 0;
rows.forEach(([n, f, b, min]) => { const fg = Array.isArray(f) ? f : C(f), bg = Array.isArray(b) ? b : C(b); const r = ratio(fg, bg); const ok = r >= min; if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + r.toFixed(2).padStart(5) + ' (min ' + min + ')  ' + n); });
console.log(bad ? bad + ' failing' : 'all pass'); process.exit(bad ? 1 : 0);
