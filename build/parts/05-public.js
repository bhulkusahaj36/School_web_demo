
/* =========================================================
   ART (line drawings, all aria-hidden)
   ========================================================= */
/* Round 3 · §4.8.1 secular season engine (date driven, no faith symbols) */
const SEASONS = [
  { id: 'pravesh', from: '06-01', to: '06-30', name: 'પ્રવેશોત્સવ', line: 'નવું વર્ષ, નવી પાટી. આનંદવનમાં સ્વાગત!', care: 'પહેલા દિવસે વાલી સાથે આવે', m: '<rect x="96" y="20" width="34" height="26" rx="3" fill="var(--paper-2)" stroke="var(--ink-2)" stroke-width="1.4"/><path d="M136 18l10 28" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/>' },
  { id: 'varsha', from: '07-01', to: '09-15', name: 'વર્ષા', line: 'વરસાદની મોસમ: કાગળની હોડી અને નવી વાર્તાઓ.', care: 'છત્રી/રેઇનકોટ સાથે મોકલશો', m: '<g stroke="var(--gali)" stroke-width="1.6" stroke-linecap="round"><path d="M100 14v8M120 24v8M140 12v8M160 26v8M112 40v8"/></g><path d="M118 58h30l-6 8h-18z M133 58V44l10 12" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>' },
  { id: 'sharad', from: '09-16', to: '10-31', name: 'શરદ', line: 'સ્વચ્છ આકાશ, તારા ગણવાની મોસમ.', care: '', m: '<g fill="var(--haldi)"><circle cx="110" cy="24" r="2"/><circle cx="140" cy="16" r="1.6"/><circle cx="160" cy="34" r="2"/><circle cx="124" cy="44" r="1.4"/></g>' },
  { id: 'vacation', from: '11-01', to: '11-22', name: 'વેકેશન', line: 'સૌને આનંદમય રજાઓ! ઘરે રોજ ૧૦ મિનિટ વાંચીએ.', care: '', m: '<g fill="var(--ink-2)"><circle cx="110" cy="20" r="1.6"/><circle cx="130" cy="20" r="1.6"/><circle cx="110" cy="40" r="1.6"/><circle cx="130" cy="40" r="1.6"/></g><path d="M110 30c0-10 20-10 20 0s-20 10-20 0" fill="none" stroke="var(--accent)" stroke-width="1.4"/>' },
  { id: 'hemant', from: '11-23', to: '01-10', name: 'હેમંત / શિયાળો', line: 'સોનેરી તડકો, તાજું મન.', care: 'સવારે ગરમ કપડાં', m: '<path d="M316 98c10-4 22-4 32 0M326 106c8-3 16-3 24 0" fill="none" stroke="var(--ink-2)" stroke-width="1.2" stroke-linecap="round"/>' },
  { id: 'uttarayan', from: '01-11', to: '01-17', name: 'ઉત્તરાયણ', line: 'આકાશ રંગીન, મન મોકળું.', care: 'ધાબે સાવધાન; ઘાયલ પક્ષી દેખાય તો મોટાને કહો.', kites: true, m: '' },
  { id: 'vasant', from: '01-18', to: '03-15', name: 'વસંત', line: 'વાર્ષિકોત્સવ અને વિજ્ઞાન મેળાની મોસમ.', care: '', m: '<g fill="var(--neem-wash)" stroke="var(--neem)" stroke-width="1.2"><ellipse cx="118" cy="30" rx="6" ry="3"/><ellipse cx="132" cy="22" rx="6" ry="3"/><ellipse cx="146" cy="32" rx="6" ry="3"/></g>' },
  { id: 'pariksha', from: '03-16', to: '05-02', name: 'પરીક્ષા / ગ્રીષ્મ', line: 'શાંત મન, પૂરી ઊંઘ, પૂરતું પાણી.', care: 'લૂ: પાણી પીતા રહો, બપોરે તડકો ટાળો', m: '<path d="M110 50c-8 0-10-14 0-18h12c10 4 8 18 0 18z" fill="var(--geru-wash)" stroke="var(--geru)" stroke-width="1.4"/><path d="M140 16l12 34" stroke="var(--ink-2)" stroke-width="2" stroke-linecap="round"/>' },
  { id: 'summer', from: '05-03', to: '05-31', name: 'ઉનાળુ વેકેશન', line: 'રજાની મજા, વાર્તાની સજા નહીં!', care: '', m: '<path d="M120 22c12-2 18 10 10 22-8 4-18-2-16-12 1-6 3-9 6-10z" fill="var(--haldi-wash)" stroke="var(--haldi-ink)" stroke-width="1.4"/>' }
];
function seasonFor(date) { const md = date.slice(5, 10); return SEASONS.find(x => x.from <= x.to ? (md >= x.from && md <= x.to) : (md >= x.from || md <= x.to)) || SEASONS[4]; }
const GALLERY = [
  ['વાર્ષિકોત્સવ', 'વાર્ષિકોત્સવમાં બાળકોનું સમૂહગીત', 'geru', 'M20 110V40h120v70M20 40c20 14 40 14 60 0c20 14 40 14 60 0M50 110v-24M80 110v-30M110 110v-24M44 80a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M74 74a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M104 80a6 6 0 1 0 12 0a6 6 0 1 0 -12 0'],
  ['ઉત્તરાયણ — પતંગ', 'ઉત્તરાયણ પહેલાં શાળામાં પતંગ બનાવવાની પ્રવૃત્તિ', 'haldi', 'M40 30l18-20 18 20-18 20zM58 50c-6 14 6 24-2 40M100 46l14-16 14 16-14 16zM114 62c-4 10 4 18-2 30M20 110h120'],
  ['વિજ્ઞાન પ્રદર્શન', 'ધો. ૭ના બાળકોનું પવનચક્કી મોડેલ', 'gali', 'M30 110h100M60 110V60l-14-30h28L60 60M90 110V70M90 70l-16-10M90 70l16-10M90 70l0-18M110 110V84h16v26'],
  ['રમતોત્સવ', 'ખો-ખો અને દોડ સ્પર્ધા', 'neem', 'M10 100c40-30 100-30 140 0M10 110c40-30 100-30 140 0M60 40a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M66 46l-6 18 10 10M60 64l-12 4M66 52l14 4'],
  ['વૃક્ષારોપણ', 'શાળાના પ્રાંગણમાં લીમડાના રોપા', 'neem', 'M20 110h120M80 110V70M80 80c-14-2-20-12-18-24c12 0 18 10 18 24M80 74c12-2 18-12 16-24c-12 0-16 10-16 24M50 110c0-10 8-14 14-14M110 110c0-10-8-14-14-14'],
  ['પુસ્તકાલય', 'વાચન સપ્તાહ — પુસ્તકાલયમાં વાર્તાનો કલાક', 'kumkum', 'M20 110h120M30 110V40h14v70M48 110V50h12v60M64 110V36h16v74M86 110l10-66 14 2-10 66M116 110V56h14v54'],
  ['પ્રાર્થના સભા', 'સવારની પ્રાર્થના સભા', 'gali', 'M20 30h120M40 60h80M30 80h100M24 100h112M52 58v4M68 58v4M84 58v4M100 58v4M40 78v4M60 78v4M80 78v4M100 78v4M120 78v4'],
  ['સાંસ્કૃતિક કાર્યક્રમ: લોકનૃત્ય', 'વાર્ષિક સાંસ્કૃતિક કાર્યક્રમમાં લોકનૃત્ય', 'haldi', 'M80 70a34 34 0 1 0 0.1 0M80 56v-6M80 90v-6M66 70h-6M100 70h-6M80 36a4 4 0 1 0 0.1 0M80 104a4 4 0 1 0 0.1 0M46 70a4 4 0 1 0 0.1 0M114 70a4 4 0 1 0 0.1 0'],
  ['રંગોળી સ્પર્ધા', 'ટપકાંની રંગોળી — ધો. ૬ની ટીમ', 'kumkum', 'M80 30l40 40-40 40-40-40zM80 50l20 20-20 20-20-20zM40 70h80M80 30v80'],
];
function galSvg(g, big) {
  const col = `var(--${g[2]})`; const dots = [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${12 + i * 20}" cy="114" r="1.6" fill="${col}" opacity=".5"/>`).join('');
  return `<svg viewBox="0 0 160 120" aria-hidden="true"${big ? ' style="width:100%;height:auto;max-height:60vh"' : ''}><rect width="160" height="120" fill="var(--${g[2]}-wash, var(--paper-2))"/><rect x="4" y="4" width="152" height="112" fill="none" stroke="${col}" stroke-opacity=".25" stroke-dasharray="2 3"/><path d="${g[3]}" fill="none" stroke="var(--ink-2)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>`;
}
function mapArt() {
  return `<svg viewBox="0 0 360 220" role="img" aria-label="${L('નકશાનું રેખાચિત્ર: બસ સ્ટેશનથી સ્ટેશન રોડ થઈ શાળા સુધી', 'Map sketch: from the bus stand along Station Road to the school')}"><rect width="360" height="220" rx="14" fill="var(--paper-2)"/><g fill="none" stroke-linecap="round"><path d="M10 150C90 140 150 150 210 120S320 70 350 60" stroke="var(--surface)" stroke-width="14"/><path d="M10 150C90 140 150 150 210 120S320 70 350 60" stroke="var(--rule-strong)" stroke-width="1.2" stroke-dasharray="4 5"/><path d="M120 10C125 70 118 150 130 210" stroke="var(--surface)" stroke-width="10"/><path d="M40 40l40 60" stroke="var(--rule-strong)" stroke-width="1.2"/><path d="M60 150c20 -40 60-40 70-50s40-10 80-30" stroke="var(--gali)" stroke-width="2.4" stroke-dasharray="1 6"/></g>
  <g font-family="Anek Gujarati" font-size="12" fill="var(--ink-2)"><rect x="40" y="148" width="40" height="22" rx="4" fill="var(--surface)" stroke="var(--ink-2)"/><text x="44" y="186">બસ સ્ટેશન</text><text x="230" y="140" transform="rotate(-20 230 140)">સ્ટેશન રોડ</text><text x="128" y="30">${L('કાંસા રોડ', 'Kansa Road')}</text><path d="M296 60h40v34h-40z M290 62l26-16 26 16" fill="var(--surface)" stroke="var(--kumkum)" stroke-width="1.6"/><text x="270" y="112" fill="var(--kumkum)" font-weight="700">આનંદવન શાળા</text><circle cx="214" cy="66" r="8" fill="var(--neem-wash)" stroke="var(--neem)"/><text x="186" y="52">${L('બગીચો', 'Garden')}</text></g></svg>`;
}
function avatar(st, size = 56) {
  const cols = [['#2D3B7A', '#E1E4F3'], ['#A9532B', '#F5E1D4'], ['#3E7A4C', '#DFEEDC'], ['#B42A30', '#F7DEDB'], ['#5B2C5F', '#EDE0EE'], ['#2E6B6E', '#DCECEC'], ['#8A5D00', '#FBEBC6']];
  const k = sum(Array.from(st.id).map(c => c.charCodeAt(0))) % cols.length; const [fg, bg] = cols[k];
  let first = st.name.split(' ')[0]; let ch = first;
  try { ch = Array.from(new Intl.Segmenter('gu', { granularity: 'grapheme' }).segment(first))[0].segment; } catch (e) { ch = Array.from(first).slice(0, 2).join(''); }
  const dots = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<circle cx="${50 + Math.cos(a) * 45}" cy="${50 + Math.sin(a) * 45}" r="2.4" fill="${fg}" opacity="${i % 2 ? .35 : .8}"/>`; }).join('');
  return `<span class="av" style="width:${size}px;height:${size}px;background:${bg};color:${fg};font-size:${size * .42}px" aria-hidden="true"><svg viewBox="0 0 100 100">${dots}</svg><span>${esc(ch)}</span></span>`;
}

/* =========================================================
   PUBLIC VIEWS
   ========================================================= */
function pageHead(kick, title, sub, right = '') { return `<div class="ph">${roleBanner()}<div><div class="kick">${kick}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${right}</div>`; }
function todayStrip() {
  const T = today(); const k = dayKind(T); const next = pubEvents().filter(e => (e.endDate || e.date) >= T).sort((a, b) => a.date < b.date ? -1 : 1)[0];
  return `<div class="today ${k.k === 'sun' || k.k === 'hol' ? 'off' : k.k === 'sat' ? 'sat' : ''}" role="status"><span class="dot" aria-hidden="true"></span><div class="grow"><b>આજે ${fmtLong(T)}</b><div class="small muted">${esc(k.t)}</div><div class="small" data-season="${seasonFor(T).id}"><b>${esc(seasonFor(T).name)}:</b> ${esc(seasonFor(T).line)}${seasonFor(T).care ? ` <span class="muted">· ${esc(seasonFor(T).care)}</span>` : ''}</div></div>${next ? `<div class="small"><span class="muted">આગામી:</span> <b>${esc(next.title)}</b> · ${fmtDM(next.date)}</div>` : ''}</div>`;
}
function isNew(n) { return daysBetween(n.publishedAt.slice(0, 10), today()) <= 7; }
function noticeItem(n, opts = {}) {
  const d = pd(n.publishedAt);
  const ack = opts.role ? myAck(n, opts.role) : null;
  return `<li class="rv"><div class="datebox ${n.category === 'holiday' ? 'hol' : ''}"><b>${gu(d.getDate())}</b><span>${MON_S[d.getMonth()]}</span></div><div class="grow"><div class="row" style="gap:6px">${n.pinned ? '<span class="chip acc">' + icon('pin') + ' પિન</span>' : ''}<span class="chip">${esc(NOTICE_CAT[n.category] || n.category)}</span>${isNew(n) ? '<span class="chip new">નવું</span>' : ''}</div>
    <div class="ttl mt" style="margin-top:4px">${esc(n.title)}</div><p class="small muted mb0">${esc(n.body)}</p>
    <div class="meta">${fmtDate(n.publishedAt)} · ${esc((staffBy(n.by) || {}).name || 'આચાર્યશ્રી')}</div>
    ${opts.role && n.ackRequired !== undefined ? (ack ? `<p class="small" style="color:var(--neem-ink);margin:6px 0 0">${icon('check')} આપે ${fmtDate(ack.at)}એ વાંચ્યું</p>` : `<button class="btn sm ok mt" data-act="ack" data-id="${n.id}">${icon('check')} વાંચ્યું</button>`) : ''}
  </div></li>`;
}
/* one events source: S.calendar.events (public audience); the public Events page is an upcoming/past view of the same data */
const pubEvents = () => ((S.calendar && S.calendar.events) || []).filter(e => (e.audience || []).includes('public'));
function eventItem(e) {
  const d = pd(e.date); const cat = e.cat || 'event'; const hol = cat === 'holiday' || cat === 'vacation'; const c = CAL_CAT[cat] || CAL_CAT.event;
  const chip = hol ? 'bad' : cat === 'exam' ? 'warn' : cat === 'ptm' ? 'info' : 'ok';
  return `<li class="rv"><div class="datebox ${hol ? 'hol' : ''}"><b>${gu(d.getDate())}</b><span>${MON_S[d.getMonth()]}</span></div><div class="grow"><div class="ttl">${esc(evTitle(e))} <span class="chip ${chip}">${esc(L(c[0], c[1]))}</span></div><div class="meta">${fmtLong(e.date)}${e.endDate && e.endDate !== e.date ? L(' થી ', ' to ') + fmtLong(e.endDate) : ''}</div>${e.note ? `<p class="small muted mb0">${esc(e.note)}</p>` : ''}</div></li>`;
}

VIEWS[''] = {
  title: 'મુખ્ય પૃષ્ઠ', en: 'Home',
  render() {
    const T = today(); const pub = sortNotices(S.notices.filter(n => n.audience.includes('public'))).slice(0, 3);
    const evs = pubEvents().filter(e => (e.endDate || e.date) >= T).sort((a, b) => a.date < b.date ? -1 : 1).slice(0, 4);
    return `<section class="hero welcome" data-tour="hero">
      <img class="welcome-art" src="art/school-welcome.webp" alt="" width="768" height="512" decoding="async" fetchpriority="high">
      <div class="welcome-copy"><span class="eyebrow">${icon('leaf')} આનંદવન કેળવણી મંડળ સંચાલિત · સ્થાપના ${gu(1978)}</span>
        <h1>${esc(brandName())}</h1>
        <p class="lead">${L('માતૃભાષામાં મજબૂત પાયો, દુનિયા માટે ખુલ્લી બારી.', 'A strong foundation in the mother tongue, an open window to the world.')}</p><p class="small muted">ગુજરાતી માધ્યમ · ધોરણ ૧–૮ · વિસનગર · સ્થાપના ૧૯૭૮</p>
        <div class="facts"><div><b>${gu(totalStudents())}</b>વિદ્યાર્થીઓ</div><div><b>${gu(S.staff.length)}</b>શિક્ષકો (આચાર્ય સહિત)</div><div><b>ધો. ${gu(1)}–${gu(8)}</b>ગુજરાતી માધ્યમ</div><div><b>${gu(new Date().getFullYear() - 1978)}</b>${L('વર્ષની સફર', 'A year\'s journey')}</div></div>
        <div class="row"><a class="btn pri" href="#/enquiry">${icon('form')} પ્રવેશ પૂછપરછ</a><a class="btn" href="#/track">${icon('search')} ${L('અરજી સ્થિતિ જુઓ', 'View application status')}</a><a class="btn ghost" href="#/contact">${icon('phone')} સંપર્ક</a></div>
      </div>
    </section>
    <section class="mt card" data-tour="role-tiles"><div class="card-h"><h2>${L('ડેમો: કોઈ પણ ભૂમિકા તરીકે જુઓ', 'Demo: view as any role')} ${demo()}</h2></div><p class="small muted">${L('એક જ ડેટા, સાત નજર. વાલીની રજા અરજી → શિક્ષકની મંજૂરી → હાજરીમાં "ર" — ભૂમિકા બદલીને આખી કડી જુઓ.', 'One data, seven views. Parent\'s leave application → teacher\'s approval → "L" in attendance — change roles to see the whole chain.')}</p>
      <div class="rolecards">${Object.entries(ROLES).filter(([k]) => k !== 'visitor').map(([k, r]) => `<button class="rcard" data-role="${k}" data-act="setRole" style="--accent:var(--x)">${campusArt('cp', k)}<span class="rt"><b>${esc(L(r.gu, r.en))}</b><span>${esc(r.who)}</span></span></button>`).join('')}</div></section>
    <div class="mt" data-tour="today-strip">${todayStrip()}</div>
    <div class="g2 mt">${suvicharCard()}${bellStrip()}</div>
    <div class="rule-d" aria-hidden="true"></div>
    <div class="g2">
      <section class="card board rv"><span class="pin" aria-hidden="true"></span><div class="card-h"><h2>${L('તાજી સૂચનાઓ', 'Latest notices')}</h2><a href="#/notices" class="small">${L('બધી જુઓ →', 'See all →')}</a></div><ul class="list">${pub.map(n => noticeItem(n)).join('')}</ul></section>
      <section class="card nb rv"><div class="card-h"><h2>${L('આગામી કાર્યક્રમો', 'Upcoming events')}</h2><a href="#/calendar" class="small">${L('કેલેન્ડર →', 'Calendar →')}</a></div><ul class="list">${evs.map(eventItem).join('')}</ul></section>
    </div>
    <section class="mt2 rv"><div class="card-h"><h2>${doodle('abacus')} ${L('અમારી પ્રવૃત્તિઓ', 'Our activities')}</h2></div>${actTiles()}</section>
    <section class="mt2 rv"><div class="card-h"><h2>${doodle('globe')} અમારા શિક્ષકો</h2><a href="#/teachers" class="small">બધા ${gu(S.staff.length)} શિક્ષકો →</a></div>
      <div class="row" style="gap:-6px">${S.staff.slice(0, 9).map(st => `<a href="#/teachers" title="${esc(st.name)}" style="margin-right:-8px">${avatar(st, 48)}</a>`).join('')}<span class="small muted" style="margin-left:18px">${L('અનુભવી, TET/TAT પાસ, ગુજરાતી માધ્યમમાં ભણાવવાનો પ્રેમ.', 'Experienced, TET/TAT passed, loves teaching in Gujarati medium.')}</span></div></section>
    <section class="mt2"><div class="card-h"><h2>ઝલક</h2><a href="#/gallery" class="small">${L('આખી ઝલક →', 'Full highlights →')}</a></div><div class="gal">${GALLERY.slice(0, 3).map((g, i) => `<button class="tile rv" data-act="lightbox" data-i="${i}">${galSvg(g)}<span>${esc(g[0])}</span></button>`).join('')}</div></section>`;
  },
  after() { $$('.rolecards .rcard').forEach(b => { b.dataset.roleAccent = b.dataset.role; b.setAttribute('data-role', b.dataset.role); }); }
};

VIEWS.about = {
  title: 'અમારા વિશે', en: 'About',
  render() {
    const f5 = feeFor(5), f6 = feeFor(6);
    const faq = [
      ['ફી કેટલી છે?', `ધો. ૧–૫: વાર્ષિક કુલ ${money(f5.tuition + f5.activity + f5.exam)} (શિક્ષણ, પ્રવૃત્તિ, પરીક્ષા ફી). ધો. ૬–૮: ${money(f6.tuition + f6.activity + f6.exam)}. ત્રણ હપ્તામાં ભરી શકાય. પ્રવેશ ફી ${money(500)} એક વાર.`],
      ['ધોરણ ૧ માટે ઉંમર કેટલી જોઈએ?', '૧ જૂન સુધીમાં બાળકને ૬ વર્ષ પૂરાં થયેલાં હોવાં જોઈએ. અમારી શાળામાં બાલવાટિકા નથી; પ્રવેશ ધોરણ ૧ થી છે.'],
      ['પ્રવેશ માટે કયા દસ્તાવેજ જોઈએ?', DOCS.map(d => d[1]).join(', ') + '. જન્મનો દાખલો ન હોય તો પણ પ્રવેશ અટકતો નથી.'],
      ['પ્રવેશ કસોટી કે ઇન્ટરવ્યૂ છે?', 'ના. બાળક કે વાલીની કોઈ કસોટી કે ઇન્ટરવ્યૂ લેવાતાં નથી.'],
      ['RTE ૨૫% બેઠકો વિશે?', RTE_NOTE + ' શાળા પોતે RTE પ્રવેશ નક્કી કરતી નથી.'],
      ['શાળાનો સમય?', 'સોમ–શુક્ર સવારે ૧૦:૩૦ થી સાંજે ૫:૦૦; શનિવારે સવારની શાળા ૭:૩૦ થી ૧૧:૩૦; રવિવારે રજા.'],
      ['સ્કૂલ વાન છે?', `હા, વૈકલ્પિક. ઝોન A (૩ કિમી સુધી) વાર્ષિક ${money(3000)}, ઝોન B (૩–૮ કિમી) ${money(4500)}.`],
      ['નાસ્તો / જમવાનું?', 'બાળકો ઘરેથી ટિફિન લાવે છે; શાળામાં RO પીવાનું પાણી ઉપલબ્ધ છે. ખાનગી બિન-અનુદાનિત શાળા હોવાથી મધ્યાહ્ન ભોજન યોજના લાગુ પડતી નથી.'],
      ['ગણવેશ?', 'સોમ–ગુરુ: સફેદ શર્ટ, વાદળી પેન્ટ/સ્કર્ટ. શુક્ર–શનિ: રમતગમતનો ગણવેશ.'],
    ];
    return pageHead('અમારા વિશે', 'વડની છાયામાં ' + gu(new Date().getFullYear() - 1978) + ' વર્ષ', 'ખાનગી બિન-અનુદાનિત (સ્વનિર્ભર) · ગુજરાત રાજ્યનો અભ્યાસક્રમ (GCERT / પાઠ્યપુસ્તક મંડળ) · ધો. ૧–૮') + `
    <div class="g2">
      <section class="card rv"><h2>${L('અમારી વાત', 'Our story')}</h2><p>૧૯૭૮માં વિસનગરના થોડા શિક્ષણપ્રેમી પરિવારોએ સ્ટેશન રોડ પરના બે ઓરડામાં આ શાળા શરૂ કરી. આજે ${gu(totalStudents())} બાળકો, ${gu(S.staff.length)} શિક્ષકો અને એક જ ધ્યેય — દરેક બાળક આનંદથી, સમજીને શીખે.</p><p>શાળા <b>આનંદવન કેળવણી મંડળ</b> ${L('(ટ્રસ્ટ) દ્વારા ચાલે છે.', '(Trust) runs it.')} <i>${L('(કાલ્પનિક ઇતિહાસ)', '(fictional history)')}</i></p><p class="display" style="font-size:1.15rem;color:var(--accent-text)">${L('"ભાર વગરનું ભણતર, મૂલ્યો સાથેનું જીવન."', '"Learning without burden, life with values."')}</p></section>
      <section class="card rv"><h2>${L('આચાર્યશ્રીનો સંદેશ', 'Principal\'s message')}</h2><div class="row" style="align-items:flex-start;flex-wrap:nowrap">${avatar(S.staff[0], 56)}<p class="mb0">${L('"બાળક શાળામાં ભણવા આવે છે, પણ સાથે જીવતાં શીખે છે. વાલી અને શાળા સાથે ચાલે ત્યારે જ આ શક્ય બને. આપના સહકાર માટે આભાર."', '"A child comes to school to study, but also to learn to live. This is possible only when parents and school walk together. Thank you for your cooperation."')}<br><b>— ${esc(S.staff[0].name)}</b>, આચાર્ય</p></div></section>
      <section class="card rv"><h2>${L('સુવિધાઓ', 'Facilities')}</h2><ul class="small">${['પુસ્તકાલય (૩,૦૦૦+ પુસ્તકો)', 'કમ્પ્યુટર ખંડ', 'રમતનું મેદાન', 'RO પીવાનું પાણી', 'CCTV (માત્ર પ્રવેશદ્વાર અને પરિસર)', 'છોકરાઓ અને છોકરીઓ માટે અલગ શૌચાલય', 'વૈકલ્પિક સ્કૂલ વાન'].map(x => `<li>${x}</li>`).join('')}</ul></section>
      <section class="card rv span2"><h2>${L('ચાર ગૃહ — ગુજરાતનાં પક્ષીઓ', 'Four houses — birds of Gujarat')}</h2><p class="small muted">${L('દરેક બાળક એક ગૃહમાં (ભાઈ-બહેન એક જ ગૃહમાં). ગુણ માત્ર', 'Each child in one house (siblings in the same house). Marks only')} <b>જૂથ</b>${L('ની સહકારી પ્રવૃત્તિ માટે — કોઈ બાળકના વ્યક્તિગત ગુણ કે ક્રમ (રેન્કિંગ) બતાવાતા નથી.', 'For co-curricular activity — no child\'s individual marks or ranking are shown.')}</p><div class="houses">${HOUSE_KEYS.map(k => `<div class="house">${houseCrest(k, 44)}<div><b>${HOUSES[k].gu}</b><div class="xs muted">${esc(HOUSES[k].note)}</div></div></div>`).join('')}</div></section>
      <section class="card rv"><h2>ફી માળખું ${esc(AYS() ? gu(AYS()) : '')}</h2>
        <div class="tw"><table class="reg"><thead><tr><th>ફી</th><th class="num">ધો. ૧–૫</th><th class="num">ધો. ૬–૮</th></tr></thead><tbody>
        <tr><td>${L('પ્રવેશ ફી (એક વાર)', 'Admission fee (one time)')}</td><td class="num">${money(500)}</td><td class="num">${money(500)}</td></tr>
        <tr><td>શિક્ષણ ફી (વાર્ષિક, ૩ હપ્તા)</td><td class="num">${money(f5.tuition)}</td><td class="num">${money(f6.tuition)}</td></tr>
        <tr><td>પ્રવૃત્તિ ફી</td><td class="num">${money(f5.activity)}</td><td class="num">${money(f6.activity)}</td></tr>
        <tr><td>પરીક્ષા ફી</td><td class="num">${money(f5.exam)}</td><td class="num">${money(f6.exam)}</td></tr>
        <tr><td>${L('વાન (વૈકલ્પિક) A / B', 'Van (optional) A / B')}</td><td class="num" colspan="2">${money(3000)} / ${money(4500)}</td></tr></tbody></table></div>
        <p class="xs muted mt">હપ્તા: ૪૦% (૧૫ જૂન), ૩૦% (૧૫ ઓક્ટો), ૩૦% (૧૫ જાન્યુ). ${demo('FRC ડેમો')} ${esc(FRC_NOTE)}</p>
        <div class="note info">${esc(RTE_NOTE)}</div></section>
    </div>
    <section class="card mt2 rv"><h2>${L('વારંવાર પૂછાતા પ્રશ્નો', 'Frequently asked questions')}</h2>${faq.map(([q, a]) => `<details style="border-bottom:1px dashed var(--rule-strong);padding:10px 0"><summary style="cursor:pointer;font-weight:600;min-height:32px">${esc(q)}</summary><p class="small muted mb0" style="margin-top:6px">${esc(a)}</p></details>`).join('')}</section>`;
  }
};

VIEWS.notices = {
  title: 'સૂચનાઓ', en: 'Notices',
  render() {
    const f = UI.notFilter; const list = sortNotices(S.notices.filter(n => n.audience.includes('public') && (f === 'all' || n.category === f)));
    return pageHead(L('જાહેર સૂચના બોર્ડ', 'Public notice board'), 'સૂચનાઓ', L('શાળાની જાહેર સૂચનાઓ — પિન કરેલી ઉપર.', 'School\'s public notices — pinned on top.')) +
      `<div class="row" role="group" aria-label="ફિલ્ટર">${[['all', 'બધી'], ['holiday', 'રજા'], ['admission', 'પ્રવેશ'], ['exam', 'પરીક્ષા']].map(([k, t]) => `<button class="btn sm ${f === k ? 'pri' : 'ghost'}" data-act="notFilter" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>
      <section class="card mt">${list.length ? `<ul class="list">${list.map(n => noticeItem(n)).join('')}</ul>` : `<div class="empty">${kolamEmpty()}<p>${L('આ પ્રકારની કોઈ સૂચના નથી.', 'No notices of this type.')}</p></div>`}</section>`;
  }
};
ACT.notFilter = el => { UI.notFilter = el.dataset.v; rerender(); };

VIEWS.events = {
  title: 'કાર્યક્રમો', en: 'Events',
  render() {
    const T = today(); const up = UI.evWhen === 'up';
    const list = pubEvents().filter(e => up ? (e.endDate || e.date) >= T : (e.endDate || e.date) < T).sort((a, b) => up ? (a.date < b.date ? -1 : 1) : (a.date > b.date ? -1 : 1));
    const byM = {}; list.forEach(e => { const k = e.date.slice(0, 7); (byM[k] = byM[k] || []).push(e); });
    return pageHead('શાળા કેલેન્ડર ' + gu(AYS()), 'કાર્યક્રમો', L('રજાઓ લાલ રંગ અને "રજા" શબ્દથી દર્શાવી છે.', 'Holidays are shown in red with the word "Leave".')) +
      `<div class="row">${[['up', 'આગામી'], ['past', 'વીતેલા']].map(([k, t]) => `<button class="btn sm ${UI.evWhen === k ? 'pri' : 'ghost'}" data-act="evWhen" data-v="${k}" aria-pressed="${UI.evWhen === k}">${t}</button>`).join('')}</div>
      ${Object.entries(byM).map(([m, es]) => `<section class="card mt rv"><h2 style="font-size:var(--fs-l)">${MONTHS[+m.slice(5) - 1]} ${gu(m.slice(0, 4))}</h2><ul class="list">${es.map(eventItem).join('')}</ul></section>`).join('') || `<div class="card mt empty">${kolamEmpty()}<p>કોઈ કાર્યક્રમ નથી.</p></div>`}<p class="mt"><a class="btn sm" href="#/calendar">${L('આખું કેલેન્ડર (મહિના પ્રમાણે)', 'Full calendar (month view)')}</a></p>`;
  }
};
ACT.evWhen = el => { UI.evWhen = el.dataset.v; rerender(); };

VIEWS.gallery = {
  title: 'ઝલક', en: 'Gallery',
  render() { return pageHead(L('શાળાની ઝલક', 'School highlights'), 'ઝલક', L('ફોટાને બદલે રેખાચિત્રો — ઝડપી લોડ અને બાળકોની ગોપનીયતા માટે. બાળકનો સાચો ફોટો ફક્ત વાલીની "વેબસાઇટ ગેલેરી" મંજૂરી હોય તો જ, અને નામ વગર.', 'Sketches instead of photos — for fast loading and children\'s privacy. A child\'s real photo only if the parent\'s "website gallery" consent exists, and without a name.')) + `<div class="gal">${GALLERY.map((g, i) => `<button class="tile rv" data-act="lightbox" data-i="${i}" aria-label="${esc(g[0])} — મોટું જુઓ">${galSvg(g)}<span>${esc(g[0])}</span></button>`).join('')}</div>`; }
};
ACT.lightbox = el => { const g = GALLERY[+el.dataset.i]; openDlg(esc(g[0]), galSvg(g, true) + `<p class="mt mb0">${esc(g[1])}</p>`); };

/* ---------- Our teachers ---------- */
VIEWS.teachers = {
  title: 'અમારા શિક્ષકો', en: 'Our teachers',
  render() {
    const subs = [...new Set(S.staff.flatMap(s => s.subjects))].sort((a, b) => a.localeCompare(b, 'gu'));
    const f = UI.tFilter; const list = S.staff.filter(s => (!f.sub || s.subjects.includes(f.sub)) && (!f.cls || s.classes.includes(gu(f.cls))));
    return pageHead(L('અમારી ટીમ', 'Our team'), 'અમારા શિક્ષકો', `${gu(S.staff.length)} શિક્ષકો · સરેરાશ અનુભવ ${gu(Math.round(sum(S.staff.map(s => s.exp)) / S.staff.length))} વર્ષ. કાર્ડ પર ટૅપ કરી પરિચય વાંચો.`) +
      `<div class="card flat" style="padding:0"><div class="fgrid two"><div class="f"><label for="tsub">વિષય</label><select id="tsub" data-chg="tsub"><option value="">બધા વિષય</option>${subs.map(s => `<option ${f.sub === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
      <div class="f"><label for="tcls">ધોરણ</label><select id="tcls" data-chg="tcls"><option value="">${L('બધાં ધોરણ', 'All standards')}</option>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${String(f.cls) === String(n) ? 'selected' : ''}>ધોરણ ${gu(n)}</option>`).join('')}</select></div></div></div>
      <p class="small muted mt" role="status">${gu(list.length)} શિક્ષક મળ્યા</p>
      <div class="tgrid">${list.map(st => `<button class="pcard rv" data-act="profile" data-id="${st.id}">${avatar(st, 56)}<span class="grow"><b>${esc(st.name)}</b><span class="small muted" style="display:block;line-height:1.4">${esc(st.designation)}</span><span class="row mt" style="gap:4px;margin-top:6px">${st.subjects.slice(0, 3).map(x => `<span class="chip">${esc(x)}</span>`).join('')}<span class="chip acc">${gu(st.exp)} વર્ષ</span>${st.isNew ? '<span class="chip new">નવા</span>' : ''}</span></span></button>`).join('') || `<div class="empty">${kolamEmpty()}<p>આ પસંદગીમાં કોઈ શિક્ષક નથી.</p></div>`}</div>`;
  }
};
CHG.tsub = el => { UI.tFilter.sub = el.value; rerender(); };
CHG.tcls = el => { UI.tFilter.cls = el.value; rerender(); };
ACT.profile = el => {
  const st = staffBy(el.dataset.id); if (!st) return;
  const row = (k, v) => `<tr><th style="width:38%">${k}</th><td style="white-space:normal">${v}</td></tr>`;
  openDlg(esc(st.name), `<div class="row" style="flex-wrap:nowrap;align-items:center">${avatar(st, 76)}<div><div class="display" style="font-size:1.2rem">${esc(st.name)}</div><div class="small muted">${esc(st.designation)}</div></div></div>
  <p class="mt">${esc(st.bio)}</p>
  <div class="tw"><table class="reg wrap"><tbody>${row('લાયકાત', esc(st.qualification))}${row('પાત્રતા કસોટી', esc(st.tet))}${row('વિષય', esc(st.subjects.join(', ')))}${row('ધોરણ', esc(st.classes.join(', ')))}${row('અનુભવ', gu(st.exp) + ' વર્ષ')}${row('જોડાયા', gu(st.joined))}${row('ભાષાઓ', esc(st.languages.join(', ')))}${row('રસ / વિશેષતા', esc(st.strengths))}${row('સિદ્ધિ', esc(st.achievement))}</tbody></table></div>
  <p class="xs muted mt mb0">${L('જાહેર પરિચયમાં ફોન, સરનામું કે પગાર બતાવાતા નથી.', 'Phone, address or salary are not shown in the public introduction.')} ${demo('કાલ્પનિક')}</p>`);
};

/* ---------- admission enquiry (PUB-05) ---------- */
VIEWS.enquiry = {
  title: 'પ્રવેશ પૂછપરછ', en: 'Admission enquiry',
  render() {
    const NY = S.meta.nextAdmissionYear;
    if (UI.enqDone) { const e = S.enquiries.find(x => x.id === UI.enqDone); if (e) return enquiryDone(e); }
    return pageHead('પ્રવેશ ' + gu(NY), 'પ્રવેશ પૂછપરછ', 'બે નાનાં પગલાં, ૨ મિનિટ. કોઈ કસોટી કે ઇન્ટરવ્યૂ નથી.') + `
    <div class="g2" style="align-items:start">
    <form class="card" data-form="enquiry" novalidate>
      <ol class="row" style="list-style:none;padding:0;margin:0 0 12px;gap:6px" aria-label="પગલાં"><li class="chip acc" id="st1" aria-current="step">૧ · બાળક</li><li class="chip" id="st2">૨ · વાલી અને સંમતિ</li></ol>
      <fieldset id="eqs1" style="border:0;padding:0;margin:0"><legend class="sr">પગલું ૧: બાળકની માહિતી</legend>
      <div class="fgrid two">
        <div class="f span2"><label for="eq-child">${L('બાળકનું પૂરું નામ *', 'Child\'s full name *')}</label><input id="eq-child" name="childName" type="text" autocomplete="off" required maxlength="60" placeholder="${L('દા.ત. હેત રમેશભાઈ ચૌધરી', 'e.g. Het Rameshbhai Chaudhary')}"></div>
        <div class="f"><label for="eq-g">લિંગ *</label><select id="eq-g" name="gender" required><option value="">પસંદ કરો</option><option value="F">છોકરી</option><option value="M">છોકરો</option></select></div>
        <div class="f"><label for="eq-dob">જન્મ તારીખ *</label><input id="eq-dob" name="dob" type="date" required data-inp="ageHint" max="${today()}"></div>
        <div class="f span2"><div class="note info" id="agehint" aria-live="polite">જન્મ તારીખ લખતાં જ યોગ્ય ધોરણ અહીં દેખાશે.</div></div>
        <div class="f"><label for="eq-std">ધોરણ *</label><select id="eq-std" name="stdSought" required data-chg="ageHint"><option value="">પસંદ કરો</option>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}">ધોરણ ${gu(n)}</option>`).join('')}</select><div class="hint" id="stdwarn" aria-live="polite"></div></div>
        <div class="f"><label for="eq-prev">અગાઉની શાળા <span class="muted">(ધો. ૨ થી જરૂરી)</span></label><input id="eq-prev" name="prevSchool" type="text" maxlength="80"></div>
      </div>
      <button class="btn pri block mt" type="button" data-act="enqNext">${L('આગળ — વાલીની માહિતી →', 'Next — parent details →')}</button></fieldset>
      <fieldset id="eqs2" hidden style="border:0;padding:0;margin:0"><legend class="sr">પગલું ૨: વાલીનો સંપર્ક અને સંમતિ</legend>
      <div class="fgrid two">
        <div class="f"><label for="eq-p">${L('વાલીનું નામ *', 'Parent\'s name *')}</label><input id="eq-p" name="parentName" type="text" required maxlength="60"></div>
        <div class="f"><label for="eq-m">${L('મોબાઇલ નંબર *', 'Mobile number *')}</label><input id="eq-m" name="mobile" type="tel" inputmode="numeric" required maxlength="14" placeholder="૧૦ અંક, ૬–૯ થી શરૂ"><div class="hint">ગુજરાતી કે અંગ્રેજી અંક ચાલશે.</div></div>
        <div class="f span2"><label for="eq-v">ગામ / વિસ્તાર *</label><input id="eq-v" name="village" type="text" required maxlength="60"></div>
        <div class="f span2"><label for="eq-msg">${L('સંદેશ (વૈકલ્પિક)', 'Message (optional)')}</label><textarea id="eq-msg" name="message" maxlength="300" placeholder="દા.ત. વાન વિશે પૂછવું છે"></textarea></div>
        <div class="f span2"><label class="check" style="font-weight:400"><input type="checkbox" name="consent" value="1" id="eq-c"> ${L('શાળા આ માહિતી માત્ર પ્રવેશ માટે વાપરે — તે માટે મારી સંમતિ છે.', 'The school uses this information only for admission — I consent to that.')}</label></div>
      </div>
      <div class="note info mt">${esc(RTE_NOTE)}</div>
      <div class="row mt"><button class="btn ghost" type="button" data-act="enqBack">← પાછળ</button><button class="btn pri" type="submit" style="flex:1">${icon('send')} ${L('પૂછપરછ મોકલો', 'Send enquiry')}</button></div><p class="xs muted mt mb0">${L('આપની માહિતી ફક્ત પ્રવેશ માટે વપરાશે —', 'Your information will be used only for admission —')} <a href="#/privacy">ગોપનીયતા સૂચના</a>.</p>
      <p class="xs muted mt mb0">${L('આ ફોર્મમાં આધાર નંબર માગવામાં આવતો નથી.', 'This form does not ask for an Aadhaar number.')} ${demo()}</p></fieldset>
    </form>
    <aside class="stack"><section class="card"><h2>${L('ઉંમરનો નિયમ', 'Age rule')}</h2><p class="small">ધોરણ ૧ માટે <b>૧ જૂન ${gu(S.meta.ay + 1)} સુધીમાં ૬ વર્ષ પૂરાં</b> હોવાં જોઈએ. ધોરણ N માટે (૫ + N) વર્ષ. અમારી શાળામાં બાલવાટિકા નથી.</p><p class="small muted mb0">ઉદા.: જન્મ ૧/૬/${gu(S.meta.ay - 5)} → ધોરણ ૧ · જન્મ ૨/૬/${gu(S.meta.ay - 5)} → આવતા વર્ષે ધોરણ ૧.</p></section>
    <section class="card"><h2>${L('સાથે લાવવાના દસ્તાવેજ', 'Documents to bring')}</h2><ul class="small">${DOCS.map(d => `<li>${esc(d[1])}${d[2] ? ` <span class="muted">— ${esc(d[2])}</span>` : ''}</li>`).join('')}</ul></section></aside></div>`;
  }
};
/* a pupil's date of birth: in the past, age 3 to 20 today */
function childDobOK(dob) { const y = +today().slice(0, 4), md = today().slice(4); return /^\d{4}-\d{2}-\d{2}$/.test(dob) && dob <= (y - 3) + md && dob >= (y - 20) + md; }
function enqStep1Errors(form) {
  const d = formData(form); let bad = null; const err = (n, m) => { fieldErr(form, n, m); bad = bad || n; };
  if (!String(d.childName || '').trim()) err('childName', L('બાળકનું નામ લખો.', 'Enter child\'s name.'));
  if (!d.gender) err('gender', 'પસંદ કરો.');
  if (!d.dob) err('dob', L('જન્મ તારીખ લખો.', 'Enter date of birth.')); else if (!childDobOK(d.dob)) err('dob', L('જન્મ તારીખ તપાસો (ઉંમર ૩ થી ૨૦ વર્ષ).', 'Check the date of birth (age 3 to 20).'));
  if (!d.stdSought) err('stdSought', 'ધોરણ પસંદ કરો.');
  if (+d.stdSought >= 2 && !String(d.prevSchool || '').trim()) err('prevSchool', 'ધોરણ ૨ કે ઉપર માટે અગાઉની શાળાનું નામ લખો.');
  return bad;
}
function enqShow(step) { $('#eqs1').hidden = step !== 1; $('#eqs2').hidden = step !== 2; $('#st1').className = 'chip' + (step === 1 ? ' acc' : ' ok'); $('#st2').className = 'chip' + (step === 2 ? ' acc' : ''); $('#st1').toggleAttribute('aria-current', step === 1); $('#st2').toggleAttribute('aria-current', step === 2); }
ACT.enqNext = el => { const form = el.closest('form'); clearErrs(form); const bad = enqStep1Errors(form); if (bad) { form.querySelector(`[name="${bad}"]`).focus(); return; } enqShow(2); $('#eq-p').focus(); };
ACT.enqBack = () => { enqShow(1); $('#eq-child').focus(); };
function ageHintText() {
  const dob = $('#eq-dob') && $('#eq-dob').value; const std = $('#eq-std') && $('#eq-std').value; const h = $('#agehint'), w = $('#stdwarn'); if (!h) return;
  if (!dob) { h.textContent = 'જન્મ તારીખ લખતાં જ યોગ્ય ધોરણ અહીં દેખાશે.'; w.textContent = ''; return; }
  const r = stdForDob(dob, S.meta.ay + 1);
  if (r.msg === 'young') h.textContent = `બાળક ૧ જૂને ${gu(r.age)} વર્ષનું થશે — ધોરણ ૧ માટે હજી નાનું છે (અમારી શાળામાં બાલવાટિકા નથી).`;
  else if (r.msg === 'old') h.textContent = 'ઉંમર પ્રમાણે ધોરણ ૮થી ઉપર — કૃપા કરી કચેરીનો સંપર્ક કરો.';
  else { h.textContent = `ઉંમર પ્રમાણે ધોરણ ${gu(r.std)} યોગ્ય છે (${S.meta.nextAdmissionYear ? gu(S.meta.nextAdmissionYear) : ''}).`; if (!std) $('#eq-std').value = String(r.std); }
  const s2 = $('#eq-std').value; w.textContent = (s2 && r.msg === 'ok' && +s2 !== r.std) ? `ધ્યાન આપો: ઉંમર પ્રમાણે ધોરણ ${gu(r.std)} યોગ્ય છે. (આ માત્ર સૂચના છે; અરજી અટકતી નથી.)` : '';
  w.style.color = w.textContent ? 'var(--haldi-ink)' : '';
}
INP.ageHint = ageHintText; CHG.ageHint = ageHintText;
const validMobile = m => /^[6-9]\d{9}$/.test(toAscii(m).replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, ''));
const normMobile = m => { const d = toAscii(m).replace(/\D/g, '').slice(-10); return d.slice(0, 5) + ' ' + d.slice(5); };
FORMS.enquiry = (form, d) => {
  clearErrs(form); const b1 = enqStep1Errors(form); if (b1) { enqShow(1); form.querySelector(`[name="${b1}"]`).focus(); return; }
  let bad = null; const err = (n, m) => { fieldErr(form, n, m); bad = bad || n; };
  if (!String(d.parentName || '').trim()) err('parentName', 'વાલીનું નામ લખો.');
  if (!validMobile(d.mobile || '')) err('mobile', L('સાચો ૧૦ અંકનો મોબાઇલ નંબર લખો.', 'Enter a valid 10-digit mobile number.'));
  if (!String(d.village || '').trim()) err('village', 'ગામ / વિસ્તાર લખો.');
  if (!d.consent) err('consent', 'આગળ વધવા સંમતિ જરૂરી છે.');
  if (bad) { const el = form.querySelector(`[name="${bad}"]`); el && el.focus(); return; }
  const twin = S.enquiries.find(x => x.childName === d.childName.trim().slice(0, 60) && x.dob === d.dob && normMobile(x.mobile) === normMobile(d.mobile) && x.status !== 'rejected');
  if (twin) { fieldErr(form, 'mobile', L('આ બાળકની પૂછપરછ પહેલેથી મળી છે. "અરજી સ્થિતિ" પાને જુઓ.', 'An enquiry for this child is already received. See the application status page.')); form.querySelector('[name=mobile]').focus(); return; }
  const no = S.meta.counters.enquiry + 1; const id = 'ANV-' + (S.meta.ay + 1) + '-' + pad(no, 4);
  const docs = {}; DOCS.forEach(([k]) => docs[k] = 'pending');
  const e = { id, childName: d.childName.trim().slice(0, 60), gender: d.gender, dob: d.dob, stdSought: +d.stdSought, parentName: d.parentName.trim().slice(0, 60), mobile: normMobile(d.mobile), village: d.village.trim().slice(0, 60), prevSchool: (d.prevSchool || '').trim().slice(0, 80), message: (d.message || '').trim().slice(0, 300), status: 'submitted', docs, clerkNote: '', decisionNote: '', gr: null, rte: false, createdAt: nowISO(), history: [{ status: 'submitted', at: nowISO(), by: 'visitor', note: '' }] };
  if (!localWrite(() => {
  S.meta.counters.enquiry = no; S.enquiries.push(e);
  sendSms(e.mobile, `આનંદવન શાળા: આપની પ્રવેશ પૂછપરછ નં. ${gu(id)} મળી છે. દસ્તાવેજો સાથે કચેરીમાં આવો (સોમ–શનિ ૧૧–૧).`, 'enquiry');
  notify('clerk', 'enquiry', id, `નવી પ્રવેશ પૂછપરછ: ${e.childName} (ધો. ${gu(e.stdSought)})`, '#/clerk');
  log('enquiry.submit', `પ્રવેશ પૂછપરછ ${id}`, id, 'visitor');
  })) return;
  UI.enqDone = id; rerender(); toast('પૂછપરછ મળી ગઈ — નંબર સાચવી રાખો', 'ok');
};
function enquiryDone(e) {
  const msg = `આનંદવન શાળા — પ્રવેશ પૂછપરછ નં. ${e.id}. સ્થિતિ જોવા: અરજી સ્થિતિ પાનું, નંબર + મોબાઇલના છેલ્લા ૪ અંક.`;
  return pageHead('પ્રવેશ પૂછપરછ', 'આભાર! પૂછપરછ મળી ગઈ', '') + `<section class="card" style="text-align:center;max-width:640px"><p class="muted">આપનો પૂછપરછ નંબર</p><p class="display" style="font-size:clamp(1.6rem,6vw,2.6rem);letter-spacing:0;margin:.2em 0;color:var(--accent-text)">${gu(esc(e.id))}</p>
    <div class="row" style="justify-content:center"><button class="btn" data-act="copy" data-v="${esc(e.id)}">${icon('copy')} ${L('નંબર કૉપી કરો', 'Copy number')}</button>${waPair(msg)}<a class="btn pri" href="#/track?id=${encodeURIComponent(e.id)}">${icon('search')} સ્થિતિ જુઓ</a></div>
    <div class="note ok mt" style="text-align:left">ડેમો SMS ${demo()}: "આનંદવન શાળા: આપની પ્રવેશ પૂછપરછ નં. ${gu(esc(e.id))} મળી છે. દસ્તાવેજો સાથે કચેરીમાં આવો (સોમ–શનિ ૧૧–૧)."</div>
    <h2 class="mt2" style="text-align:left">${L('સાથે લાવવાના દસ્તાવેજ', 'Documents to bring')}</h2><ul class="small" style="text-align:left">${DOCS.map(d => `<li>${esc(d[1])}</li>`).join('')}</ul>
    <button class="linkbtn" data-act="enqAgain">બીજી પૂછપરછ ભરો</button></section>`;
}
ACT.enqAgain = () => { UI.enqDone = null; rerender(); };
ACT.copy = el => copyText(el.dataset.v);

/* ---------- tracking (PUB-06) ---------- */
VIEWS.track = {
  title: 'અરજી સ્થિતિ', en: 'Track application',
  render(q) {
    const pre = q.get('id') || UI.trackId || '';
    return pageHead('પ્રવેશ', 'અરજી સ્થિતિ', 'પૂછપરછ નંબર અને મોબાઇલના છેલ્લા ૪ અંક લખો.') + `<div class="g2" style="align-items:start"><form class="card" data-form="track" novalidate>
      <div class="f"><label for="tr-id">પૂછપરછ નંબર</label><input id="tr-id" name="id" type="text" value="${esc(pre)}" placeholder="ANV-${S.meta.ay + 1}-0013" autocomplete="off" required></div>
      <div class="f mt"><label for="tr-m">મોબાઇલના છેલ્લા ૪ અંક</label><input id="tr-m" name="last4" type="text" inputmode="numeric" maxlength="4" required></div>
      <button class="btn pri block mt" type="submit">${icon('search')} સ્થિતિ જુઓ</button><p class="xs muted mt mb0">ડેમો માટે: ANV-${S.meta.ay + 1}-0005 + ૦૬૧૫</p></form>
      <div id="trackOut">${UI.trackRes || ''}</div></div>`;
  },
  after() { coolBox('track', 'form[data-form=track]'); }
};
FORMS.track = (form, d) => {
  const cd = coolDown('track'); if (cd.left() > 0) return coolBox('track', 'form[data-form=track]');
  const id = toAscii(d.id || '').trim().toUpperCase().replace(/\s+/g, ''); const l4 = toAscii(d.last4 || '').replace(/\D/g, '');
  const e = S.enquiries.find(x => x.id === id && x.mobile.replace(/\D/g, '').slice(-4) === l4);
  if (e) cd.ok(); else cd.fail(); UI.trackId = d.id; UI.trackRes = e ? trackCard(Object.assign({ __own: true }, e)) : `<div class="card note bad" role="alert">અરજી મળી નથી. નંબર અને છેલ્લા ૪ અંક ફરી તપાસો.</div>`;
  $('#trackOut').innerHTML = UI.trackRes; UI.trackRes = ''; $('#trackOut').firstElementChild && $('#trackOut').firstElementChild.setAttribute('tabindex', '-1'); $('#trackOut').firstElementChild.focus(); coolBox('track', 'form[data-form=track]');
};
function enqStep(e) { return { submitted: 0, doc_check: 1, principal_review: 2, approved: 3, waitlisted: 3, rejected: 3, admitted: 3 }[e.status]; }
function trackCard(e) {
  if (!can('visitor', 'enquiry', e) && !canMe('enquiry', e)) return '';
  const cur = enqStep(e); const when = st => { const h = e.history.filter(x => x.status === st).pop(); return h ? fmtDate(h.at) : ''; };
  const final = e.status === 'admitted' ? `પ્રવેશ નિશ્ચિત · GR નં. ${gu(e.gr)}` : e.status === 'approved' ? 'મંજૂર — ફી ભરી પ્રવેશ નિશ્ચિત કરો' : e.status === 'waitlisted' ? 'રાહ યાદી' : e.status === 'rejected' ? 'અસ્વીકાર' : 'પ્રવેશ નિશ્ચિત / પ્રતીક્ષા યાદી / નામંજૂર';
  const steps = [['અરજી મળી', when('submitted')], ['દસ્તાવેજ ચકાસણી', when('doc_check')], ['આચાર્ય મંજૂરી', when('principal_review')], [final, ['approved', 'admitted', 'waitlisted', 'rejected'].includes(e.status) ? when(e.status) : '']];
  return `<section class="card" aria-live="polite"><div class="card-h"><h2>${esc(e.childName)}</h2><span class="chip ${ENQ_CHIP[e.status]}">${ENQ_LABEL[e.status]}</span></div><p class="small muted">નં. ${gu(esc(e.id))} · ધોરણ ${gu(e.stdSought)} · ${gu(S.meta.nextAdmissionYear)}</p>
  <ol class="stepper">${steps.map(([t, d], i) => `<li class="${i < cur || (i === 3 && ['admitted', 'approved'].includes(e.status)) ? 'done' : i === cur ? (['rejected'].includes(e.status) && i === 3 ? 'stop' : 'cur') : ''}"><span class="sd">${i < cur || (i === 3 && e.status === 'admitted') ? icon('check') : gu(i + 1)}</span><b>${esc(t)}</b>${d ? `<div class="meta">${d}</div>` : ''}${i === cur && i < 3 ? '<div class="meta">હાલ અહીં</div>' : ''}</li>`).join('')}</ol>
  ${e.clerkNote ? `<div class="note">કચેરીની નોંધ: ${esc(e.clerkNote)}</div>` : ''}${e.decisionNote && ['waitlisted', 'rejected'].includes(e.status) ? `<div class="note bad mt">કારણ: ${esc(e.decisionNote)}</div>` : ''}</section>`;
}

/* ---------- contact ---------- */
VIEWS.contact = {
  title: 'સંપર્ક', en: 'Contact',
  render() {
    return pageHead(L('અમને મળો', 'Meet us'), 'સંપર્ક', '') + `<div class="g2"><section class="card rv"><h2>કચેરી</h2><p>${esc(S.school.address)}</p>
    <p><button class="btn pri" style="min-height:56px;font-size:1.1rem;padding:10px 26px" data-act="callSheet">${icon('phone')} ફોન કરો</button></p><p class="small muted">ફોન: ${gu('90000 00178')} (ડેમો)</p>
    <p class="small">ઈમેલ: <a class="contact-link" href="mailto:office@anandvan.example">office@anandvan.example</a></p>
    <p class="small"><b>કચેરી સમય:</b> સોમ–શનિ ૧૧:૦૦–૧:૦૦ (પ્રવેશ અને ફી), રવિવારે બંધ.</p>
    <p class="small"><b>${L('રસ્તો:', 'Route:')}</b> બસ સ્ટેશનથી ૫ મિનિટ ચાલતાં — સ્ટેશન રોડ પર સીધા, બગીચા પછી ડાબી બાજુ.</p><div class="rule-d"></div>${officerHtml()}</section>
    <section class="card rv"><h2>નકશો ${demo('રેખાચિત્ર')}</h2>${mapArt()}<p class="xs muted mt mb0">${L('કોઈ બાહ્ય નકશો લોડ થતો નથી.', 'No external map is loaded.')}</p></section></div>`;
  }
};

/* ---------- careers / recruitment (WF-8 a) ---------- */
VIEWS.careers = {
  title: 'કારકિર્દી / ભરતી', en: 'Careers',
  render(q) {
    const open = S.vacancies.filter(v => v.status === 'open' && (!v.lastDate || v.lastDate >= today()));
    if (UI.jobDone) { const a = S.applications.find(x => x.id === UI.jobDone); if (a) return jobDone(a); }
    const sel = q.get('v') || UI.jobVac || (open[0] || {}).id || '';
    return pageHead(L('અમારી સાથે ભણાવો', 'Teach with us'), 'કારકિર્દી / ભરતી', L('આનંદવન પરિવારમાં જોડાવા માટે ખુલ્લી જગ્યાઓ.', 'Open positions to join the Anandvan family.')) + `<div class="note">${esc(HIRE_NOTE)} ${demo()}</div>
    <div class="g2 mt">${open.map(v => `<section class="card rv"><div class="card-h"><h2>${esc(v.title)}</h2><span class="chip ok">ખુલ્લી</span></div>
      <table class="reg wrap" style="font-stretch:100%"><tbody><tr><th>વિષય</th><td>${esc(v.subject)}</td></tr><tr><th>ધોરણ</th><td>${esc(v.stds)}</td></tr><tr><th>પાત્રતા</th><td>${esc(v.eligibility)}</td></tr><tr><th>પગાર</th><td>${esc(v.salary)}</td></tr><tr><th>જગ્યા</th><td>${gu(v.posts)}</td></tr><tr><th>છેલ્લી તારીખ</th><td>${fmtDate(v.lastDate)}</td></tr></tbody></table>
      <a class="btn pri mt" href="#/careers?v=${v.id}" data-act="jobPick" data-v="${v.id}">${icon('pen')} અરજી કરો</a></section>`).join('') || `<div class="card empty">${kolamEmpty()}<p>હાલ કોઈ જગ્યા ખુલ્લી નથી.</p></div>`}</div>
    <div class="g2 mt2" style="align-items:start">
    ${open.length ? `<form class="card" id="jobform" data-form="job" novalidate><h2>${L('અરજી ફોર્મ', 'Application form')}</h2><div class="fgrid two">
      <div class="f span2"><label for="jb-v">જગ્યા *</label><select id="jb-v" name="vacancyId">${open.map(v => `<option value="${v.id}" ${v.id === sel ? 'selected' : ''}>${esc(v.title)}</option>`).join('')}</select></div>
      <div class="f span2"><label for="jb-n">પૂરું નામ *</label><input id="jb-n" name="name" type="text" maxlength="60" required></div>
      <div class="f"><label for="jb-g">લિંગ</label><select id="jb-g" name="gender"><option value="F">${L('સ્ત્રી', 'Female')}</option><option value="M">${L('પુરુષ', 'Male')}</option><option value="O">${L('અન્ય / કહેવું નથી', 'Other / prefer not to say')}</option></select></div>
      <div class="f"><label for="jb-q">લાયકાત *</label><input id="jb-q" name="qualification" type="text" maxlength="60" placeholder="${L('દા.ત. D.El.Ed., B.A.', 'e.g. D.El.Ed., B.A.')}" required></div>
      <div class="f"><label for="jb-t">${L('TET / TAT સ્થિતિ *', 'TET / TAT status *')}</label><select id="jb-t" name="tet" required><option value="">પસંદ કરો</option><option>TET-1 પાસ</option><option>TET-2 પાસ</option><option>TAT પાસ</option><option>TET-2 પરિણામ બાકી</option><option>${L('હજી આપી નથી', 'Not given yet')}</option></select></div>
      <div class="f"><label for="jb-e">${L('અનુભવ (વર્ષ) *', 'Experience (years) *')}</label><input id="jb-e" name="exp" type="text" inputmode="numeric" maxlength="2" required></div>
      <div class="f"><label for="jb-s">વિષય *</label><input id="jb-s" name="subject" type="text" maxlength="40" required></div>
      <div class="f"><label for="jb-m">મોબાઇલ *</label><input id="jb-m" name="mobile" type="tel" inputmode="numeric" maxlength="14" required><div class="hint">સ્થિતિ જોવા છેલ્લા ૪ અંક જોઈશે.</div></div>
      <div class="f span2"><label for="jb-note">${L('ટૂંકી નોંધ', 'Short note')}</label><textarea id="jb-note" name="note" maxlength="300" placeholder="આપ શા માટે ભણાવવા માગો છો?"></textarea></div>
      <div class="f span2"><label for="jb-r">${L('રિઝ્યુમે (ડેમો — લખાણ જ, ફાઇલ નહીં) *', 'Résumé (demo — text only, no file) *')}</label><textarea id="jb-r" name="resume" maxlength="800" required placeholder="અભ્યાસ, અનુભવ, વિશેષ આવડત…"></textarea></div></div>
      <button class="btn pri block mt" type="submit">${icon('send')} અરજી મોકલો</button><p class="xs muted mt mb0">${L('આધાર કે પ્રમાણપત્ર નંબર ન લખશો.', 'Do not write Aadhaar or certificate numbers.')} <a href="#/privacy">ગોપનીયતા સૂચના</a>. ${demo()}</p></form>` : '<div></div>'}
    <section class="card"><h2>${L('અરજીની સ્થિતિ', 'Application status')}</h2><form data-form="jobTrack" novalidate><div class="f"><label for="jt-id">અરજી નંબર</label><input id="jt-id" name="id" type="text" value="${esc(UI.jtId || '')}" placeholder="ANV-JOB-0004" required></div><div class="f mt"><label for="jt-m">મોબાઇલના છેલ્લા ૪ અંક</label><input id="jt-m" name="last4" type="text" inputmode="numeric" maxlength="4" required></div><button class="btn block mt" type="submit">${icon('search')} સ્થિતિ જુઓ</button></form><p class="xs muted mt">ડેમો માટે: ANV-JOB-0003 + ૦૭૦૩</p><div id="jobOut"></div></section></div>`;
  }
};
ACT.jobPick = el => { UI.jobVac = el.dataset.v; const s = $('#jb-v'); if (s) { s.value = el.dataset.v; $('#jobform').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); $('#jb-n').focus({ preventScroll: true }); } };
FORMS.job = (form, d) => {
  clearErrs(form); let bad = null; const err = (n, m) => { fieldErr(form, n, m); bad = bad || n; };
  ['name', 'qualification', 'subject', 'resume'].forEach(k => { if (!String(d[k] || '').trim()) err(k, L('આ માહિતી જરૂરી છે.', 'This is required.')); });
  if (!d.tet) err('tet', 'પસંદ કરો.');
  const ex = toAscii(d.exp || '').trim(); if (!/^\d{1,2}$/.test(ex)) err('exp', L('અનુભવ વર્ષમાં લખો (૦ ચાલશે).', 'Enter years of experience (0 is fine).'));
  if (!validMobile(d.mobile || '')) err('mobile', L('સાચો ૧૦ અંકનો મોબાઇલ નંબર લખો.', 'Enter a valid 10-digit mobile number.'));
  if (bad) { form.querySelector(`[name="${bad}"]`).focus(); return; }
  if (S.applications.some(a => a.vacancyId === d.vacancyId && normMobile(a.mobile) === normMobile(d.mobile) && a.status !== 'rejected')) { fieldErr(form, 'mobile', L('આ જગ્યા માટે આ મોબાઇલથી અરજી મળી ગઈ છે.', 'An application for this post from this mobile is already received.')); form.querySelector('[name=mobile]').focus(); return; }
  const jno = S.meta.counters.job + 1; const id = 'ANV-JOB-' + pad(jno, 4);
  const a = { id, vacancyId: d.vacancyId, name: d.name.trim().slice(0, 60), gender: d.gender, qualification: d.qualification.trim().slice(0, 60), tet: d.tet, exp: +ex, subject: d.subject.trim().slice(0, 40), note: (d.note || '').trim().slice(0, 300), resume: d.resume.trim().slice(0, 800), mobile: normMobile(d.mobile), status: 'new', createdAt: nowISO(), docs: { degree: 'pending', tet: 'pending', exp: 'pending', id: 'pending' }, slot: null, rubric: null, salary: null, decisionNote: '', history: [{ status: 'new', at: nowISO(), by: 'visitor', note: '' }], staffId: null, conduct: false };
  if (!localWrite(() => {
  S.meta.counters.job = jno; S.applications.push(a);
  notify('clerk', 'job', id, `નવી ભરતી અરજી: ${a.name}`, '#/clerk/hiring');
  notify('principal', 'job', id, `નવી ભરતી અરજી: ${a.name} (${(vacBy(a.vacancyId) || {}).title || ''})`, '#/principal/staff');
  sendSms(a.mobile, `આનંદવન શાળા: આપની અરજી નં. ${gu(id)} મળી છે. આભાર.`, 'job');
  log('job.apply', `ભરતી અરજી ${id}`, id, 'visitor');
  })) return;
  UI.jobDone = id; rerender(); toast('અરજી મળી ગઈ', 'ok');
};
function jobDone(a) { return pageHead('કારકિર્દી / ભરતી', 'આભાર! અરજી મળી ગઈ', '') + `<section class="card" style="text-align:center;max-width:620px"><p class="muted">આપનો અરજી નંબર</p><p class="display" style="font-size:clamp(1.6rem,6vw,2.4rem);color:var(--accent-text);margin:.2em 0">${gu(esc(a.id))}</p><div class="row" style="justify-content:center"><button class="btn" data-act="copy" data-v="${esc(a.id)}">${icon('copy')} કૉપી કરો</button><button class="btn pri" data-act="jobAgain">સ્થિતિ જુઓ / બીજી અરજી</button></div><p class="small muted mt mb0">${esc(HIRE_NOTE)}</p></section>`; }
ACT.jobAgain = () => { UI.jtId = UI.jobDone; UI.jobDone = null; rerender(); const f = $('#jt-m'); if (f) f.focus(); };
FORMS.jobTrack = (form, d) => {
  const id = toAscii(d.id || '').trim().toUpperCase().replace(/\s+/g, ''); const l4 = toAscii(d.last4 || '').replace(/\D/g, '');
  const a = S.applications.find(x => x.id === id && x.mobile.replace(/\D/g, '').slice(-4) === l4);
  const out = $('#jobOut');
  if (!a) { out.innerHTML = '<div class="note bad mt" role="alert">અરજી મળી નથી. નંબર અને છેલ્લા ૪ અંક ફરી તપાસો.</div>'; return; }
  const order = JOB_STEPS.map(x => x[0]); const cur = a.status === 'rejected' ? order.indexOf(a.history[a.history.length - 2].status) : order.indexOf(a.status);
  out.innerHTML = `<div class="mt" aria-live="polite"><p><b>${esc(a.name)}</b> · ${esc((vacBy(a.vacancyId) || {}).title || '')}</p><ol class="stepper">${JOB_STEPS.map(([k, t], i) => `<li class="${i < cur || (a.status === 'joined' && i === cur) ? 'done' : i === cur ? (a.status === 'rejected' ? 'stop' : 'cur') : ''}"><span class="sd">${i < cur ? icon('check') : gu(i + 1)}</span><b>${esc(t)}</b>${i === cur && a.status === 'interview' && a.slot ? `<div class="meta">ડેમો લેસન: ${fmtDate(a.slot)} · ${fmtTime12(a.slot)}</div>` : ''}${i === cur && a.status === 'rejected' ? '<div class="meta">આ વખતે પસંદગી થઈ નથી. આભાર.</div>' : ''}</li>`).join('')}</ol><p class="xs muted">ગુણ કે આંતરિક નોંધ અહીં બતાવાતી નથી.</p></div>`;
};
