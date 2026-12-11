/* V12 school vibe: hero scene, doodles, activity tiles, role banners (SVG only, no external images) */
function kid(x, y, c, h, f = 1) {
  return `<g transform="translate(${x} ${y}) scale(${f} 1)"><ellipse cx="0" cy="30" rx="9" ry="2.2" fill="#000" opacity=".14"/><path d="M-3 18v11M3 18v11" stroke="#2b3a67" stroke-width="3.4" stroke-linecap="round"/><rect x="-7" y="4" width="14" height="17" rx="5" fill="${c}"/><rect x="-12" y="6" width="7" height="12" rx="2.4" fill="${h}"/><circle cx="0" cy="-2" r="6" fill="#C98B5E"/><path d="M-6.4 -3a6.4 6.4 0 0 1 12.8 0c-3-2-9-2-12.8 0z" fill="#2a1a12"/></g>`;
}
function schoolArt() {
  return `<svg class="school-art" id="schoolArt" viewBox="0 0 480 310" role="img" aria-label="શાળાનું રંગીન ચિત્ર: ઘંટડી અને ઘડિયાળવાળું મકાન, ધ્વજ, લીમડાનાં ઝાડ, પીળી સ્કૂલ વાન, દફતર સાથે ચાલતાં બાળકો, હીંચકો, કાળું પાટિયું અને આકાશમાં પતંગો">
<defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED6F2"/><stop offset="1" stop-color="#E9F6FB"/></linearGradient><filter id="sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#2a2019" flood-opacity=".22"/></filter></defs>
<rect width="480" height="310" rx="18" fill="url(#skyg)"/>
<circle cx="420" cy="48" r="22" fill="#F6BE2C"/><circle cx="420" cy="48" r="30" fill="#F6BE2C" opacity=".25"/>
<g fill="#fff" opacity=".95"><ellipse cx="86" cy="52" rx="30" ry="10"/><ellipse cx="108" cy="44" rx="20" ry="10"/><ellipse cx="330" cy="72" rx="26" ry="8"/><ellipse cx="348" cy="65" rx="16" ry="8"/></g>
<g class="kite"><path d="M52 98l14-18 14 18-14 20z" fill="#C8402F"/><path d="M66 80v38M52 98h28" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M66 118c-6 14 8 22 0 38" fill="none" stroke="#5a4b3e" stroke-width="1.2"/></g>
<g class="kite k2"><path d="M168 30l11-14 11 14-11 17z" fill="#F6BE2C"/><path d="M179 16v31M168 30h22" stroke="#8A5D00" stroke-width="1" opacity=".6"/><path d="M179 47c-5 12 6 18 0 32" fill="none" stroke="#5a4b3e" stroke-width="1.2"/></g>
<g class="kite k3"><path d="M392 108l12-15 12 15-12 18z" fill="#2E86C1"/><path d="M404 93v33M392 108h24" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M404 126c-6 12 6 20 0 34" fill="none" stroke="#5a4b3e" stroke-width="1.2"/></g>
<path d="M0 232c60-26 120-30 190-18s170 18 290-6v102H0z" fill="#8CC477"/>
<path d="M0 252c90-14 200-10 480-22v80H0z" fill="#6FAE5E"/>
<path d="M150 310l50-70h80l60 70z" fill="#E8D5A8"/>
<g filter="url(#sh)"><rect x="110" y="150" width="270" height="92" rx="4" fill="#F7E7C6"/><rect x="110" y="150" width="270" height="10" fill="#C8402F"/><rect x="110" y="232" width="270" height="10" fill="#B9A276"/>
<rect x="206" y="104" width="78" height="138" rx="3" fill="#FBEFD3"/><path d="M196 106l49-38 49 38z" fill="#C8402F"/><path d="M196 106h98" stroke="#8E2A20" stroke-width="4"/></g>
<rect x="150" y="116" width="190" height="30" rx="5" fill="#2F5D50" stroke="#B9854A" stroke-width="4"/><text x="245" y="137" text-anchor="middle" font-family="Anek Gujarati,Noto Serif Gujarati,serif" font-weight="700" font-size="17" fill="#F7F3E4">આનંદવન પ્રાથમિક શાળા</text>
<circle cx="245" cy="92" r="13" fill="#fff" stroke="#8E2A20" stroke-width="3"/><path d="M245 92v-8M245 92l6 3" stroke="#2a2019" stroke-width="2" stroke-linecap="round"/>
<path d="M238 66h14l-2-9h-10z" fill="#E3A72F"/><circle cx="245" cy="68" r="2.4" fill="#8A5D00"/>
<path d="M245 56V30" stroke="#5a4b3e" stroke-width="2.4"/><path d="M246 30h26v6h-26z" fill="#F08A24"/><path d="M246 36h26v6h-26z" fill="#fff"/><path d="M246 42h26v6h-26z" fill="#2F9E5B"/><circle cx="259" cy="39" r="2" fill="#2E4A9A"/>
<g fill="#7FC4E8" stroke="#fff" stroke-width="2"><rect x="124" y="176" width="24" height="26" rx="2"/><rect x="156" y="176" width="24" height="26" rx="2"/><rect x="310" y="176" width="24" height="26" rx="2"/><rect x="342" y="176" width="24" height="26" rx="2"/><rect x="215" y="162" width="18" height="20" rx="2"/><rect x="257" y="162" width="18" height="20" rx="2"/></g>
<path d="M229 242v-34a16 16 0 0 1 32 0v34z" fill="#8B5A2B"/><path d="M245 192v50" stroke="#5E3B1B" stroke-width="2"/><circle cx="240" cy="222" r="1.8" fill="#F6BE2C"/>
<g filter="url(#sh)"><rect x="24" y="194" width="62" height="46" rx="4" fill="#2F5D50" stroke="#B9854A" stroke-width="4"/><path d="M34 208h20M34 218h30M34 228h14" stroke="#F4F1E6" stroke-width="2.2" stroke-linecap="round" opacity=".9"/><path d="M40 240l-6 14M70 240l6 14" stroke="#B9854A" stroke-width="3"/></g>
<g filter="url(#sh)"><rect x="380" y="150" width="8" height="90" fill="#8B5A2B"/><circle cx="384" cy="132" r="30" fill="#4C9A5B"/><circle cx="364" cy="148" r="20" fill="#3E7A4C"/><circle cx="406" cy="146" r="22" fill="#5BAA68"/></g>
<g filter="url(#sh)"><rect x="92" y="170" width="8" height="70" fill="#8B5A2B"/><circle cx="96" cy="154" r="24" fill="#4C9A5B"/><circle cx="80" cy="168" r="16" fill="#3E7A4C"/></g>
<g><path d="M410 252v-66M456 252v-66M404 186h58" stroke="#B9501C" stroke-width="4" stroke-linecap="round"/><path d="M424 188v34M442 188v34" stroke="#5a4b3e" stroke-width="1.6"/><rect x="418" y="222" width="30" height="5" rx="2" fill="#F6BE2C"/></g>
<g filter="url(#sh)"><rect x="36" y="262" width="92" height="34" rx="8" fill="#F6BE2C"/><path d="M96 262l12-16h-48l-6 16z" fill="#F6BE2C"/><rect x="66" y="248" width="30" height="12" rx="2" fill="#CFE9F7"/><rect x="104" y="252" width="14" height="10" rx="2" fill="#CFE9F7"/><rect x="36" y="276" width="92" height="5" fill="#C8402F"/><circle cx="58" cy="298" r="9" fill="#2a2019"/><circle cx="58" cy="298" r="3.6" fill="#ddd"/><circle cx="108" cy="298" r="9" fill="#2a2019"/><circle cx="108" cy="298" r="3.6" fill="#ddd"/></g>
${kid(176, 268, '#E4572E', '#2E86C1')}${kid(204, 274, '#2E86C1', '#F6BE2C', -1)}${kid(300, 270, '#2F9E5B', '#C8402F')}${kid(330, 276, '#F6BE2C', '#2F5D50', -1)}${kid(362, 270, '#8E44AD', '#F6BE2C')}
</svg>`;
}
const DOODLES = {
  pencil: '<path d="M4 20l1.5-5L16 4.5l3.5 3.5L9 18.5z"/><path d="M14 6.5l3.5 3.5M4 20l4-1"/>',
  book: '<path d="M4 5.5c3-1.5 5-1.5 8 .5 3-2 5-2 8-.5V19c-3-1.5-5-1.5-8 .5C9 17.5 7 17.5 4 19z"/><path d="M12 6v13.5"/>',
  abacus: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14.5h16M8 5v14M16 5v14"/><circle cx="6" cy="7.5" r="1" /><circle cx="12" cy="12.2" r="1"/><circle cx="14" cy="16.7" r="1"/>',
  globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c-3 3-3 13 0 16M12 4c3 3 3 13 0 16"/>',
  bell: '<path d="M6 17v-5a6 6 0 0 1 12 0v5l1.5 1.5h-15zM10 20.5a2 2 0 0 0 4 0M12 4V2.5"/>',
};
const doodle = k => `<svg class="doodle" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${DOODLES[k]}</svg>`;
const SUVICHAR = ['સવારે વહેલા ઊઠવું અને રોજ થોડું નવું શીખવું.', 'સાચું બોલવું એ સૌથી મોટી હિંમત છે.', 'વાંચેલું પુસ્તક સાચો મિત્ર બને છે.', 'ટીપે ટીપે સરોવર ભરાય.', 'સ્વચ્છ વર્ગ, સ્વચ્છ મન.', 'મદદ કરતો હાથ સૌથી સુંદર હાથ.', 'પ્રયત્ન કરતાં રહો, સફળતા મળશે જ.'];
function suvicharCard() {
  const d = pd(today()); const i = (d.getDate() + d.getMonth()) % SUVICHAR.length;
  return `<section class="chalk rv" aria-label="આજનો સુવિચાર"><div class="chalk-k">${doodle('pencil')} આજનો સુવિચાર</div><p class="chalk-q">“${SUVICHAR[i]}”</p><div class="chalk-f"><span></span>${doodle('book')}</div></section>`;
}
function bellStrip() {
  const R = [['૧૦:૩૦', 'પ્રાર્થના સભા', 'a'], ['૧૧:૦૦', 'તાસ ૧', ''], ['૧૧:૪૫', 'તાસ ૨', ''], ['૧૨:૩૦', 'ટિફિન ઘંટડી', 'b'], ['૧:૦૦', 'તાસ ૩', ''], ['૧:૪૫', 'તાસ ૪', ''], ['૨:૩૦', 'રમત · પ્રવૃત્તિ', 'b'], ['૩:૩૦', 'તાસ ૫', ''], ['૫:૦૦', 'છૂટીની ઘંટડી', 'a']];
  return `<section class="card nb rv" aria-label="આજની ઘંટડી"><div class="card-h"><h2>${doodle('bell')} આજની ઘંટડી</h2><span class="small muted">સોમ–શુક્ર (ડેમો સમય)</span></div>
  <ol class="bells">${R.map(r => `<li class="${r[2]}"><b>${r[0]}</b><span>${r[1]}</span></li>`).join('')}</ol>
  <p class="small mb0 mt"><b>પ્રાર્થના સભા:</b> સમૂહગીત, પ્રતિજ્ઞા, સમાચાર વાચન, સુવિચાર અને શિસ્ત-ગૃહની જાહેરાતો — દરરોજ સવારે ૧૦:૩૦, મેદાનમાં.</p></section>`;
}
const ACTS = [
  ['ચિત્રકલા', 'art', '<path d="M12 40c0-14 10-26 24-26s20 8 20 18-8 8-12 8-6 6-2 10c-4 4-12 4-20 0S12 48 12 40z" fill="#F7E7C6" stroke="#8A5D00" stroke-width="2"/><circle cx="26" cy="30" r="3.6" fill="#C8402F"/><circle cx="36" cy="24" r="3.6" fill="#2E86C1"/><circle cx="47" cy="30" r="3.6" fill="#2F9E5B"/><circle cx="24" cy="42" r="3.6" fill="#F6BE2C"/><path d="M52 8l8 8-18 18-8 0 0-8z" fill="#C8402F"/>'],
  ['રમતગમત', 'sport', '<circle cx="34" cy="30" r="17" fill="#F6BE2C" stroke="#8A5D00" stroke-width="2"/><path d="M34 13v34M17 30h34M22 18c8 6 8 18 0 24M46 18c-8 6-8 18 0 24" fill="none" stroke="#8A5D00" stroke-width="1.8"/><path d="M8 52h56" stroke="#3E7A4C" stroke-width="3" stroke-linecap="round"/>'],
  ['વિજ્ઞાન', 'sci', '<path d="M28 8h16M32 8v16L18 48a4 4 0 0 0 4 6h28a4 4 0 0 0 4-6L40 24V8" fill="#DCEEF9" stroke="#2D3B7A" stroke-width="2.2" stroke-linejoin="round"/><path d="M23 42h26l5 8a3 3 0 0 1-3 4H21a3 3 0 0 1-3-4z" fill="#2F9E5B"/><circle cx="34" cy="34" r="2.4" fill="#fff"/><circle cx="42" cy="28" r="1.8" fill="#fff"/>'],
  ['સંગીત', 'music', '<path d="M26 44V14l26-6v30" fill="none" stroke="#2D3B7A" stroke-width="3" stroke-linejoin="round"/><ellipse cx="21" cy="46" rx="8" ry="6" fill="#C8402F"/><ellipse cx="47" cy="40" rx="8" ry="6" fill="#C8402F"/><path d="M26 22l26-6" stroke="#2D3B7A" stroke-width="5"/>'],
  ['પુસ્તકાલય', 'lib', '<rect x="10" y="12" width="12" height="40" rx="2" fill="#2E86C1"/><rect x="24" y="16" width="12" height="36" rx="2" fill="#C8402F"/><rect x="38" y="10" width="12" height="42" rx="2" fill="#F6BE2C"/><path d="M52 52l6-30 10 2-6 30z" fill="#2F9E5B"/><path d="M6 54h62" stroke="#8B5A2B" stroke-width="3"/>'],
  ['યોગ', 'yoga', '<circle cx="36" cy="14" r="6" fill="#C98B5E"/><path d="M36 22v14M36 26L20 18M36 26l16-8M36 36L22 48M36 36l14 12" fill="none" stroke="#2F5D50" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 54h56" stroke="#F6BE2C" stroke-width="4" stroke-linecap="round"/>'],
];
function actTiles() {
  return `<div class="acts">${ACTS.map(a => `<div class="act rv a-${a[1]}"><svg viewBox="0 0 72 60" aria-hidden="true">${a[2]}</svg><b>${a[0]}</b></div>`).join('')}</div>`;
}
const RB = {
  student: '<rect x="14" y="44" width="112" height="9" rx="3" fill="#8B5A2B"/><path d="M24 53v22M116 53v22" stroke="#8B5A2B" stroke-width="5"/><rect x="34" y="30" width="26" height="14" rx="2" fill="#2E86C1"/><rect x="38" y="22" width="28" height="9" rx="2" fill="#C8402F"/><rect x="72" y="28" width="34" height="16" rx="2" fill="#F6BE2C" transform="rotate(-6 89 36)"/><path d="M90 10l8 8-14 14-6 1 1-6z" fill="#2F9E5B"/>',
  parent: '<path d="M8 74c30-8 50 6 80-6s40-4 56-14" fill="none" stroke="#E8D5A8" stroke-width="9" stroke-linecap="round"/><path d="M12 40l16-14 16 14v22H12z" fill="#F7E7C6" stroke="#A9532B" stroke-width="2"/><path d="M8 41l20-17 20 17" fill="none" stroke="#C8402F" stroke-width="4"/><rect x="24" y="48" width="9" height="14" fill="#8B5A2B"/><rect x="96" y="30" width="38" height="28" rx="2" fill="#F7E7C6" stroke="#2D3B7A" stroke-width="2"/><path d="M92 31l23-16 23 16z" fill="#2D3B7A"/><circle cx="115" cy="40" r="4" fill="#F6BE2C"/>',
  teacher: '<rect x="14" y="10" width="112" height="58" rx="4" fill="#2F5D50" stroke="#B9854A" stroke-width="5"/><path d="M28 28h40M28 40h60M28 52h30" stroke="#F4F1E6" stroke-width="3" stroke-linecap="round" opacity=".9"/><path d="M96 26l14 0M103 19v14" stroke="#F6BE2C" stroke-width="3" stroke-linecap="round"/><rect x="40" y="68" width="28" height="5" rx="2" fill="#F4F1E6"/>',
  principal: '<rect x="10" y="44" width="76" height="12" rx="3" fill="#8B5A2B"/><path d="M18 56v20M78 56v20" stroke="#8B5A2B" stroke-width="5"/><rect x="26" y="30" width="26" height="14" rx="2" fill="#F7E7C6" stroke="#B42A30" stroke-width="2"/><path d="M114 56a14 14 0 0 1 28 0v10h-28z" fill="#E3A72F" stroke="#8A5D00" stroke-width="2"/><path d="M128 36v-6" stroke="#8A5D00" stroke-width="3"/><circle cx="128" cy="70" r="3" fill="#8A5D00"/><path d="M60 14h20v14H60z" fill="#C8402F"/><path d="M60 14V6" stroke="#5a4b3e" stroke-width="2"/>',
  trustee: '<rect x="30" y="34" width="84" height="42" fill="#F7E7C6" stroke="#5B2C5F" stroke-width="2"/><path d="M22 36l50-24 50 24z" fill="#5B2C5F"/><path d="M42 40v32M58 40v32M86 40v32M102 40v32" stroke="#DCC8DD" stroke-width="6"/><rect x="64" y="52" width="16" height="24" fill="#8B5A2B"/><path d="M72 12V2" stroke="#5a4b3e" stroke-width="2"/><path d="M72 2h14v6H72z" fill="#E3A72F"/>',
  clerk: '<rect x="14" y="14" width="64" height="58" rx="3" fill="#2E6B6E"/><rect x="20" y="20" width="52" height="46" fill="#F7E7C6"/><path d="M26 30h40M26 40h40M26 50h40M38 20v46" stroke="#2E6B6E" stroke-width="1.6" opacity=".7"/><rect x="96" y="48" width="30" height="8" rx="2" fill="#B42A30"/><path d="M104 48v-12h14v12" fill="#8B5A2B"/><circle cx="111" cy="68" r="12" fill="none" stroke="#B42A30" stroke-width="3" stroke-dasharray="4 3"/>',
};
function roleBanner() {
  const m = (location.hash || '').match(/^#\/([a-z]+)/); const r = m && m[1] !== 'visitor' && RB[m[1]] ? m[1] : null;
  return r ? `<svg class="rb" viewBox="0 0 150 84" aria-hidden="true">${RB[r]}</svg>` : '';
}
