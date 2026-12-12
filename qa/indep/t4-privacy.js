// Area 4 (privacy) + Area 5 (theme rule). Also logs every network request.
const L = require('./lib');
const fs = require('fs');
const { check } = L;
const A = 'privacy';
(async () => {
  const browser = await L.chromium.launch();
  const { ctx, page, log } = await L.fresh(browser, 'd');
  const allReq = log.requests;
  const roles = await page.evaluate(() => Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v.map(x => x[0])])));
  const names5A = await page.evaluate(() => roster('5A').filter(s => s.id !== 'S507').map(s => shortName(s)));
  const allStudentNames = await page.evaluate(() => S.students.map(s => shortName(s)));
  const phoneRe = /(?:^|[^\d])([6-9]\d{4}[\s-]?\d{5})(?!\d)/g;
  const toAscii = t => t.replace(/[૦-૯]/g, d => '૦૧૨૩૪૫૬૭૮૯'.indexOf(d));
  const findPhones = t => [...toAscii(t).matchAll(phoneRe)].map(m => m[1].replace(/\D/g, '')).filter(p => p !== '9000000178' && p !== '9000000199') // v1.1: 9000000199 = grievance officer (public by law);
  const out = { rte: [], phones: [], otherKids: [], trusteeNames: [] };
  const domText = () => page.evaluate(() => document.body.innerText + '\n' + (() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style,dialog:not([open])').forEach(x => x.remove()); return c.textContent; })() + '\n' + [...document.querySelectorAll('[aria-label],[title],[alt],[placeholder]')].map(e => [e.getAttribute('aria-label'), e.getAttribute('title'), e.getAttribute('alt'), e.getAttribute('placeholder')].join(' ')).join(' '));
  const scan = async (role, where) => {
    const t = await domText();
    if (['teacher', 'student', 'parent', 'visitor'].includes(role) && !(role === 'visitor' && /^(#\/)?(enquiry|about)\b/.test(where))) { /* v1.1 (D10): public RTE quota note allowed on enquiry/about */ const i = t.search(/RTE|આરટીઈ|આર\.ટી\.ઈ/); if (i >= 0) out.rte.push(`${role} ${where}: "…${t.slice(Math.max(0, i - 50), i + 40).replace(/\s+/g, ' ')}…"`); }
    const ph = findPhones(t); if (ph.length) out.phones.push(`${role} ${where}: ${[...new Set(ph)].slice(0, 3).join(',')}`);
    if (['parent', 'student', 'visitor'].includes(role)) { const k = names5A.filter(n => t.includes(n)); if (k.length) out.otherKids.push(`${role} ${where}: ${k.slice(0, 3).join(', ')}`); }
    if (role === 'trustee') { const k = allStudentNames.filter(n => t.includes(n)); if (k.length) out.trusteeNames.push(`${where}: ${k.slice(0, 3).join(', ')}`); }
  };
  for (const [r, ps] of Object.entries(roles)) {
    await L.asRole(page, r);
    for (const p of ps) { await L.goto(page, p); await scan(r, '#/' + p); }
    if (r !== 'visitor') { await page.locator('#hdr [data-act="bell"]').click(); await page.waitForTimeout(120); await scan(r, 'bell dialog'); await page.keyboard.press('Escape'); }
    await page.keyboard.press('Control+k'); await page.waitForTimeout(120); await scan(r, 'palette(empty)'); await page.keyboard.press('Escape');
  }
  // parent opens own receipt dialog
  await L.nav(page, 'parent', 'parent/fees');
  await page.locator('[data-act="receipt"]').first().click().catch(() => {}); await page.waitForTimeout(150); await scan('parent', 'receipt dialog'); await page.keyboard.press('Escape');
  await L.nav(page, 'visitor', 'enquiry'); await L.shot(page, 'p-d-visitor-enquiry-rte-note');
  check(A, 'PS-02: "RTE" absent from teacher/student/parent/public DOM text', out.rte.length === 0, out.rte.slice(0, 8).join(' || '));
  check(A, 'PS-03: no unmasked 10-digit mobile in any role view (default state)', out.phones.length === 0, out.phones.slice(0, 8).join(' || '));
  check(A, 'Parent/student/public views show no other 5-અ child names', out.otherKids.length === 0, out.otherKids.slice(0, 8).join(' || '));
  check(A, 'PS-05: trustee sees no student names', out.trusteeNames.length === 0, out.trusteeNames.slice(0, 8).join(' || '));

  // masked phones carry spoken label
  await L.nav(page, 'teacher', 'teacher/register');
  const masked = await page.evaluate(() => [...document.querySelectorAll('#main [aria-label^="છેલ્લા ચાર અંક"]')].length);
  check(A, 'Teacher register: masked numbers with "છેલ્લા ચાર અંક" aria-label', masked > 10, masked + ' labelled');
  await L.shot(page, 'p-d-teacher-register');
  // reveal for clerk is audited and re-masks
  await L.nav(page, 'clerk', 'clerk/register');
  const a0 = await page.evaluate(() => (S.audit || []).length);
  await page.locator('#main [data-act="reveal"]').first().click(); await page.waitForTimeout(120);
  const a1 = await page.evaluate(() => (S.audit || []).length);
  check(A, 'Clerk reveal ("બતાવો") writes an audit entry', a1 === a0 + 1);

  // Ctrl+K as parent: try to reach other children
  await L.nav(page, 'parent', 'parent');
  const palHits = [];
  for (const q of ['ક્રિષ્ના', 'ખુશી', 'પટેલ', 'gr', '45', 'lc', 'roll', 'ચૌધરી', 'register', 'રજિસ્ટર', 'student']) {
    await page.keyboard.press('Control+k'); await page.fill('#palq', q); await page.waitForTimeout(80);
    const items = await page.$$eval('#pallist [role="option"]', els => els.map(e => e.innerText.replace(/\s+/g, ' ')));
    const bad = items.filter(t => names5A.some(n => t.includes(n.split(' ')[0])) || /GR /.test(t) || /વર્ગ રજિસ્ટર|teacher\/register/.test(t));
    if (bad.length) palHits.push(`${q}: ${bad.slice(0, 2).join(' | ')}`);
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  }
  check(A, 'Parent Ctrl+K cannot surface other children or staff registers', palHits.length === 0, palHits.join(' || '));
  await page.keyboard.press('Control+k'); await page.fill('#palq', 'પટેલ'); await page.waitForTimeout(80); await L.shot(page, 'p-d-parent-palette'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  // parent typing a staff URL lands on a gate, not data
  await L.goto(page, 'teacher/register'); const gate = await L.mainText(page);
  check(A, 'Parent deep-link to #/teacher/register shows gate (no roster)', /માટે છે/.test(gate) && !names5A.some(n => gate.includes(n)));
  await L.goto(page, 'principal/sms'); const g2 = await L.mainText(page);
  check(A, 'PS-04: SMS log gated for parent', /માટે છે/.test(g2) && !/આઉટબોક્સ|90000/.test(g2));
  check(A, 'PS-04: footer has no public SMS-outbox link', !(await page.evaluate(() => [...document.querySelectorAll('footer a, footer button')].some(e => /SMS/.test(e.textContent)))));
  // teacher palette only 5-અ students
  await L.nav(page, 'teacher', 'teacher'); await page.keyboard.press('Control+k'); await page.fill('#palq', 'gr'); await page.waitForTimeout(80);
  const tItems = await page.$$eval('#pallist [role="option"]', els => els.map(e => e.innerText));
  check(A, 'Teacher palette lists only own class (5-અ) students', tItems.length > 0 && tItems.every(t => /૫-અ/.test(t) || !/GR/.test(t)), tItems.length + ' items');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');

  // ---- network ----
  const ext = [...new Set(allReq.filter(u => !/^(file|data|blob|about):/.test(u)).map(u => new URL(u).host))];
  const bad = ext.filter(h => !['fonts.googleapis.com', 'fonts.gstatic.com'].includes(h));
  fs.writeFileSync(__dirname + '/network-log.txt', allReq.join('\n'));
  check(A, 'Network: only fonts.googleapis.com / fonts.gstatic.com contacted', bad.length === 0, 'hosts=' + ext.join(',') + ' total requests=' + allReq.length);
  const src = fs.readFileSync(require('path').resolve(__dirname,'..','..','index.html'), 'utf8');
  const apis = ['fetch(', 'XMLHttpRequest', 'navigator.geolocation', 'sendBeacon', 'WebSocket', 'getUserMedia', 'gtag', 'analytics'].filter(k => src.includes(k));
  check(A, 'Source: no fetch/XHR/geolocation/beacon/analytics calls', apis.length === 0, apis.join(','));
  check(A, 'CSP meta present (07 §3.7; scheduled PS v1.1)', /Content-Security-Policy/i.test(src));
  const tel = [...src.matchAll(/href=["']?tel:([^"' >]*)/g)].map(m => m[1]).filter(n => !['1098', '112'].includes(n));
  check(A, 'No tel: links except 1098/112 (D8 + PM)', tel.length === 0, tel.join(','));
  const wa = [...src.matchAll(/wa\.me\/([^?'"`]*)/g)].map(m => m[1]).filter(Boolean);
  check(A, 'wa.me links never carry a phone number', wa.length === 0, wa.join(','));
  const nums = [...new Set([...toAscii(src).matchAll(/\b[6-9]\d{4}\s?\d{5}\b/g)].map(m => m[0].replace(/\s/g, '')))].filter(n => !/^90000\d{5}$/.test(n));
  check(A, 'DoD #15: every phone number in seed matches 90000 00xxx pattern', nums.length === 0, nums.slice(0, 5).join(','));

  // ---- theme rule ----
  const themeHits = [];
  [/prefers-color-scheme/g, /data-theme/g, /dark-?mode|darkMode|theme-?toggle|toggleTheme/gi, /class(List)?[^;\n]{0,30}['"]dark['"]/g].forEach(re => { const m = src.match(re); if (m) themeHits.push(re + ' x' + m.length); });
  const themeWords = (src.match(/theme/gi) || []).length, darkWords = (src.match(/dark/gi) || []).length;
  check('theme', 'No prefers-color-scheme / dark-mode / theme toggle code', themeHits.length === 0, themeHits.join(', ') + ` (raw counts: "theme"=${themeWords} [meta theme-color], "dark"=${darkWords})`);
  const uiToggle = await page.evaluate(() => [...document.querySelectorAll('button,[role=switch],a,input')].filter(e => /theme|dark|ડાર્ક|થીમ|રાત/i.test((e.textContent || '') + (e.getAttribute('aria-label') || '') + (e.title || ''))).map(e => e.outerHTML.slice(0, 80)));
  check('theme', 'No theme/dark toggle control in UI', uiToggle.length === 0, uiToggle.join(' | '));
  const cs = await page.evaluate(() => document.querySelector('meta[name="color-scheme"]').content);
  check('theme', 'color-scheme meta is "light" only', cs === 'light', cs);
  const ctxDark = await browser.newContext({ colorScheme: 'dark', viewport: { width: 360, height: 800 } }); const pd = await ctxDark.newPage(); await pd.goto(L.URL); await pd.waitForTimeout(300);
  const bgDark = await pd.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const pl = await (await browser.newContext({ colorScheme: 'light' })).newPage(); await pl.goto(L.URL); await pl.waitForTimeout(300);
  const bgLight = await pl.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check('theme', 'OS dark mode does not change the page (no auto dark)', bgDark === bgLight, `${bgDark} vs ${bgLight}`);
  await pd.screenshot({ path: L.SHOTS + '/t-m-os-dark.png' });
  check(A, 'No errors during privacy tour', log.errors.length === 0, log.errors.join(' | '));
  L.writeResults('t4-results.json');
  await browser.close();
})().catch(e => { console.error('SCRIPT ERROR', e); L.writeResults('t4-results.json'); process.exit(1); });
