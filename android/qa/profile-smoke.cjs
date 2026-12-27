// Chromium approximation of the Android WebView asset/role profile, not a native device test.
// Usage: node android/qa/profile-smoke.cjs <generated Android index.html> [--preview]
// The generated HTML's parent directory is the local asset root (including any bundled fonts).
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const previewOnly = args.includes('--preview');
const input = args.find(arg => !arg.startsWith('--'));
if (!input || args.filter(arg => !arg.startsWith('--')).length !== 1 || args.some(arg => arg.startsWith('--') && arg !== '--preview')) throw new Error('Usage: node android/qa/profile-smoke.cjs <generated Android index.html> [--preview]');
const html = path.resolve(input);
const assetRoot = path.dirname(html);
assert.ok(fs.statSync(html).isFile(), 'Android HTML artifact must exist');
const origin = 'https://appassets.androidplatform.net';
const assetPrefix = '/assets/';
const appUrl = origin + assetPrefix + 'index.html';
const roleAtlas = 'art/campus-roles.webp';
const sceneAtlas = 'art/campus-scenes.webp';
const profileStylesheet = 'profile.css';
const allowedAssets = new Set(['index.html', profileStylesheet, 'fonts/NotoSansGujarati.woff2', 'art/school-welcome.webp', 'art/bhulku-logo.webp', roleAtlas, sceneAtlas]);
const roles = ['parent', 'student', 'teacher', 'principal', 'trustee', 'clerk'];
const allowed = [...roles].sort();
const schoolNames = {
  anandvan: 'Anandvan Primary School', riverbend: 'Riverbend Primary School', sunrise: 'Sunrise Primary School',
};
const schoolIds = Object.keys(schoolNames);
const actionRoutes = {
  parent: ['homework', 'results', 'notices', 'fees'],
  student: ['homework', 'results', 'notices', 'calendar'],
  teacher: ['homework', 'marks', 'notices', 'timetable'],
  principal: ['approvals', 'notices', 'staffatt', 'admissions'],
  trustee: ['forecast', 'enrolment', 'defaulters', 'hiring'],
  clerk: ['register', 'fees', 'certs', 'receipts'],
};
const spritePosition = {
  student: '0% 0%', parent: '50% 0%', teacher: '100% 0%',
  principal: '0% 100%', trustee: '50% 100%', clerk: '100% 100%',
};
const publicPaths = ['', 'visitor', 'enquiry', 'track', 'teachers', 'about', 'gallery',
  'careers', 'contact', 'events', 'calendar', 'notices', 'tour', 'brand'];
const invalidPaths = ['not-a-route', '%', '%E0%A4%A', '%76isitor', '%65nquiry',
  'enquiry/?q=example', 'visitor/home', 'parent/does-not-exist'];
const forbiddenHref = publicPaths.map(p => '#/' + p);
const shotDir = process.env.SCHOOL_SMOKE_SCREENSHOTS;
if (previewOnly && !shotDir) throw new Error('--preview requires SCHOOL_SMOKE_SCREENSHOTS output directory');
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
};
const failures = [];
let visited = 0, trusteeChecked = 0, negatives = 0, narrowChecked = 0, actionHomes = 0, schoolFlows = 0;

function verifyAssetBudget() {
  const htmlBytes = fs.statSync(html).size;
  const gzipBytes = zlib.gzipSync(fs.readFileSync(html), { level: 9 }).length;
  const css = fs.readFileSync(path.join(assetRoot, profileStylesheet));
  const cssBytes = css.length;
  const cssGzipBytes = zlib.gzipSync(css, { level: 9 }).length;
  const fontBytes = fs.statSync(path.join(assetRoot, 'fonts', 'NotoSansGujarati.woff2')).size;
  const artBytes = fs.statSync(path.join(assetRoot, 'art', 'school-welcome.webp')).size;
  const roleArtBytes = fs.statSync(path.join(assetRoot, roleAtlas)).size;
  const sceneArtBytes = fs.statSync(path.join(assetRoot, sceneAtlas)).size;
  const logoBytes = fs.statSync(path.join(assetRoot, 'art/bhulku-logo.webp')).size;
  assert.ok(logoBytes > 0 && logoBytes <= 20000, 'Bhulku logo must fit 20 KB');
  const bundledBytes = (function treeSize(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).reduce((total, entry) => {
      const file = path.join(dir, entry.name);
      return total + (entry.isDirectory() ? treeSize(file) : fs.statSync(file).size);
    }, 0);
  })(assetRoot);
  assert.ok(htmlBytes <= 1000000, 'Android HTML exceeds 1,000,000-byte budget');
  assert.ok(gzipBytes <= 300 * 1024, 'Android HTML exceeds 300 KiB gzip-9 budget');
  assert.ok(cssBytes > 0 && cssBytes <= 50000, 'Android profile CSS exceeds 50 KB budget or is empty');
  assert.ok(gzipBytes + cssGzipBytes <= 300 * 1024, 'Combined HTML and profile CSS exceed 300 KiB gzip-9 budget');
  assert.ok(fontBytes <= 300000, 'Gujarati WOFF2 font exceeds 300,000-byte budget');
  assert.ok(artBytes > 0 && artBytes <= 85000, 'School welcome WebP exceeds 85 KB budget or is empty');
  assert.ok(roleArtBytes > 0 && roleArtBytes <= 100000 && sceneArtBytes > 0 && sceneArtBytes <= 100000, 'Campus sprite atlases must be present and each fit 100 KB');
  assert.ok(artBytes + roleArtBytes + sceneArtBytes + logoBytes <= 250000, 'Total bundled artwork exceeds 250 KB');
  assert.ok(bundledBytes <= 2 * 1024 * 1024, 'Bundle exceeds 2 MiB raw asset budget');
  console.log('Android asset budget PASS: ' + htmlBytes + ' HTML bytes, ' + cssBytes + ' CSS bytes, ' + (gzipBytes + cssGzipBytes) + ' combined gzip-9 text bytes, ' + fontBytes + ' local font bytes, ' + (artBytes + roleArtBytes + sceneArtBytes + logoBytes) + ' local WebP bytes, ' + bundledBytes + ' total asset bytes');
}

async function fresh(browser, width, seededSession = null) {
  const context = await browser.newContext({
    viewport: { width, height: 900 }, timezoneId: 'Asia/Kolkata',
    reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  const unexpected = [];
  const localRequests = new Set();
  await context.route(/^https?:\/\//, async route => {
    const request = route.request();
    const u = new URL(request.url());
    // Serve only the same local assets that would be packaged in the APK.
    if (u.origin !== origin || !u.pathname.startsWith(assetPrefix) || request.method() !== 'GET' || u.search ||
        !allowedAssets.has(u.pathname.slice(assetPrefix.length)) ||
        (request.isNavigationRequest() && u.pathname !== assetPrefix + 'index.html')) {
      unexpected.push(u.origin + u.pathname);
      return route.abort();
    }
    let file;
    try {
      const relative = decodeURIComponent(u.pathname.slice(assetPrefix.length));
      file = relative === 'index.html' ? html : path.resolve(assetRoot, relative);
      assert.ok(file.startsWith(assetRoot + path.sep), 'asset path outside root');
      assert.ok(fs.statSync(file).isFile(), 'asset missing');
    } catch (_) {
      unexpected.push('Missing or unsafe local asset: ' + u.pathname);
      return route.abort();
    }
    localRequests.add(u.pathname.slice(assetPrefix.length));
    return route.fulfill({ path: file, contentType: contentTypes[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(12000);
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00+05:30'));
  await page.addInitScript(session => {
    document.addEventListener('securitypolicyviolation', () => { window.__profileCsp = true; });
    // Inject initial stale-session fixtures only once per browser context, not on reload.
    if (!sessionStorage.getItem('__profileTestSeeded')) {
      sessionStorage.setItem('__profileTestSeeded', '1');
      if (session) localStorage.setItem('anandvan.session', JSON.stringify(session));
    }
  }, seededSession);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warning') errors.push(msg.text());
  });
  return {
    page, context, unexpected, errors,
    async verifyClean(memberRendered = false) {
      assert.deepEqual(unexpected, [], 'profile requested unexpected network or missing assets');
      assert.ok(localRequests.has(profileStylesheet), 'profile did not request the bundled stylesheet');
      const sheetApplied = await page.evaluate(url => {
        const link = document.querySelector('link[rel="stylesheet"][href="profile.css"]');
        const shared = document.querySelector('head > style')?.sheet;
        const sheets = [...document.styleSheets];
        return !!link?.sheet && !!shared && link.sheet.href === url
          && link.sheet.cssRules.length > 0 && sheets.indexOf(link.sheet) > sheets.indexOf(shared)
          && getComputedStyle(document.documentElement).getPropertyValue('--font-ui').includes('Anandvan Gujarati');
      }, origin + assetPrefix + profileStylesheet);
      assert.ok(sheetApplied, 'bundled profile stylesheet must load after shared CSS and apply its overrides');
      assert.ok(localRequests.has('fonts/NotoSansGujarati.woff2'), 'profile did not request bundled Gujarati WOFF2 font');
      assert.ok(localRequests.has('art/school-welcome.webp'), 'profile did not request bundled welcome graphic');
      assert.ok(localRequests.has(roleAtlas), 'profile did not request bundled role atlas');
      if (memberRendered) assert.ok(localRequests.has(sceneAtlas), 'profile did not request bundled scene atlas');
      assert.deepEqual(errors, [], 'browser console or page errors');
      assert.equal(await page.evaluate(() => !!window.__profileCsp), false, 'CSP violation');
      assert.equal(new URL(page.url()).origin, origin, 'profile navigated away from local asset origin');
    },
  };
}

async function settled(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function fontsReady(page) {
  const result = await page.evaluate(async () => {
    const family = '400 16px "Anandvan Gujarati"';
    const sample = 'ગુજરાતી શાળા';
    const fonts = await document.fonts.load(family, sample);
    await document.fonts.ready;
    return fonts.length > 0 && fonts.every(font => font.status === 'loaded') && document.fonts.check(family, sample);
  });
  assert.equal(result, true, 'bundled Gujarati font did not load');
  await settled(page);
}

async function preview(page, name) {
  if (!shotDir) return;
  await fontsReady(page);
  // Capture stable dashboards, not temporary role-selection notifications.
  await page.locator('#toasts .toast').first().waitFor({ state: 'hidden', timeout: 7000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await settled(page);
  await page.screenshot({ path: path.join(shotDir, 'preview-' + name + '.png'), fullPage: false, animations: 'disabled' });
}

// CSS sprites are images too: verify the computed URL, a non-zero painted
// decorative element, and that the actual bundled atlas decodes successfully.
async function verifyDecorativeSprite(scope, asset) {
  const source = origin + assetPrefix + asset;
  const result = await scope.evaluate(async (root, source) => {
    const elements = [root, ...root.querySelectorAll('*')];
    const matching = [];
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      const painted = !el.checkVisibility || el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      if (!rect.width || !rect.height || !painted || getComputedStyle(el).visibility === 'hidden') continue;
      for (const pseudo of [null, '::before', '::after']) {
        const style = getComputedStyle(el, pseudo);
        if (!(style.backgroundImage === 'url("' + source + '")' || style.backgroundImage === 'url(' + source + ')')) continue;
        if ((pseudo && style.content === 'none') || Number(style.opacity) === 0) continue;
        matching.push({ position: style.backgroundPosition, size: style.backgroundSize, repeat: style.backgroundRepeat,
          decorative: !!el.closest('[aria-hidden="true"]') || (!!pseudo && style.content === '""'),
          contained: rect.left >= -1 && rect.right <= innerWidth + 1 });
      }
    }
    const img = new Image();
    img.src = source;
    await img.decode();
    return { matching, decoded: img.complete && img.naturalWidth > 0 && img.naturalHeight > 0 && img.naturalWidth * 2 === img.naturalHeight * 3 };
  }, source);
  assert.ok(result.decoded, asset + ' does not decode');
  assert.ok(result.matching.length > 0, asset + ' is not used as visible CSS artwork');
  assert.ok(result.matching.every(sprite => sprite.decorative && sprite.contained && sprite.size === '300% 200%' && sprite.repeat === 'no-repeat'), asset + ' sprite is not decorative, fitted or sliced');
  return result.matching[0].position;
}

async function verifySchoolContext(page, expectedSchool = null, scope = '#hdr') {
  const school = await page.evaluate(() => {
    const api = window.BhulkuSchool;
    if (!api) return null;
    return { id: api.active.id, root: document.documentElement.dataset.school,
      lang: document.documentElement.lang,
      en: api.active.en, gu: api.active.gu, year: S.meta.academicYear,
      all: api.list.map(s => ({ id: s.id, en: s.en, gu: s.gu })) };
  });
  assert.ok(school && schoolNames[school.id], 'missing or invalid active school context');
  assert.equal(school.id, school.root, 'active school context does not match document school');
  if (expectedSchool) assert.equal(school.id, expectedSchool, 'wrong active campus');
  assert.deepEqual(school.all.map(item => item.id).sort(), [...schoolIds].sort(), 'expected exactly three fictional schools');
  assert.ok(school.all.every(item => item.en === schoolNames[item.id] && /[\u0a80-\u0aff]/.test(item.gu)), 'school catalog must have bilingual school names');
  const context = page.locator(scope + ' .app-campus-context[data-school="' + school.id + '"]');
  assert.equal(await context.count(), 1, 'active campus identity missing or duplicated in ' + scope);
  await context.waitFor({ state: 'visible' });
  const data = await context.evaluate(element => {
    const rect = element.getBoundingClientRect();
    return { text: element.querySelector('.app-campus-context-copy')?.innerText || '',
      fit: rect.left >= -1 && rect.right <= innerWidth + 1 && rect.width > 0 && rect.height > 0 };
  });
  assert.ok(data.text.includes(school.lang === 'en' ? school.en : school.gu), 'campus identity not localized');
  const digits = value => String(value).replace(/[૦-૯]/g, d => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d))).replace(/[^0-9]/g, '');
  assert.ok(digits(school.year).length > 0 && digits(data.text).includes(digits(school.year)), 'academic year missing from campus identity');
  assert.ok(data.fit, 'campus context overflows viewport');
  return school;
}

async function verifySchoolSelector(page, expectedSchool = null) {
  const school = await verifySchoolContext(page, expectedSchool);
  const selector = page.locator('#android-welcome .app-campus-selector');
  assert.equal(await selector.count(), 1, 'school selector missing or duplicated');
  const choices = await selector.locator('button.app-campus-choice[data-act="appSchoolSelect"][data-school]').evaluateAll(nodes => nodes.map(el => {
    const rect = el.getBoundingClientRect();
    return { id: el.dataset.school, pressed: el.getAttribute('aria-pressed'), label: el.innerText.trim(),
      fit: rect.left >= -1 && rect.right <= innerWidth + 1 && rect.width >= 47 && rect.height >= 47,
      focusable: el.tabIndex >= 0 && !el.disabled };
  }));
  assert.deepEqual(choices.map(choice => choice.id).sort(), [...schoolIds].sort(), 'school selector must offer exactly the three campuses');
  assert.deepEqual(choices.filter(choice => choice.pressed === 'true').map(choice => choice.id), [school.id], 'exactly the active school must be selected');
  assert.ok(choices.every(choice => (choice.pressed === 'true' || choice.pressed === 'false') && choice.fit && choice.focusable &&
    choice.label.includes(school.all.find(item => item.id === choice.id)[school.lang])), 'school choices need localized readable 48px targets');
  return school;
}

// The same approved brand is applied to every Android role; the website remains separate.
async function verifyBhulkuTheme(page) {
  const actual = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const root = getComputedStyle(document.documentElement);
    return {
      surface: body.backgroundColor, header: getComputedStyle(document.querySelector('#hdr')).backgroundColor,
      accent: body.getPropertyValue('--accent').trim().toLowerCase(),
      tint: body.getPropertyValue('--accent-wash').trim().toLowerCase(),
      ink: body.getPropertyValue('--ink').trim().toLowerCase(),
      fieldBorder: body.getPropertyValue('--input-border').trim().toLowerCase(),
      font: root.getPropertyValue('--font-ui'),
    };
  });
  assert.equal(actual.surface, 'rgb(255, 255, 255)', 'Android background must remain white');
  assert.equal(actual.header, 'rgb(255, 255, 255)', 'Android header must remain white');
  assert.ok(['#225d60','var(--app-forest)'].includes(actual.accent), 'shared mineral teal role accent');
  assert.equal(actual.tint, '#e8ecfa', 'shared cornflower role tint');
  assert.equal(actual.ink, '#202e30', 'approved text color');
  assert.equal(actual.fieldBorder, '#718589', 'visible field boundary');
  assert.match(actual.font, /Anandvan Gujarati/, 'offline Gujarati font must remain available');
}

async function verifyBrandLogo(page) {
  const logo = page.locator('#hdr .brand img.app-brand-logo');
  assert.equal(await logo.count(), 1, 'expected one Bhulku brand mark');
  assert.equal(await logo.getAttribute('alt'), '', 'decorative mark must not repeat the brand name');
  const info = await logo.evaluate(async img => {
    await img.decode();
    return { source: img.currentSrc, size: img.naturalWidth, width: img.getBoundingClientRect().width };
  });
  assert.equal(info.source, origin + assetPrefix + 'art/bhulku-logo.webp', 'logo must load from the packaged origin');
  assert.equal(info.size, 432, 'logo must preserve source resolution');
  assert.ok(info.width >= 32 && info.width <= 42, 'logo must fit the app header');
}

async function verifyChooser(page) {
  await page.waitForFunction(() => location.hash === '#/app-welcome' && document.body.dataset.role === 'chooser' &&
    !!document.querySelector('#android-welcome'));
  await page.locator('#android-welcome').waitFor({ state: 'visible' });
  await fontsReady(page);
  assert.equal((await page.locator('#hdr .brand b').innerText()).trim(), 'Bhulku', 'Bhulku app brand missing from chooser');
  await verifyBrandLogo(page);
  await verifySchoolSelector(page);
  const hero = page.locator('#android-welcome img[src="art/school-welcome.webp"]');
  assert.equal(await hero.count(), 1, 'chooser must contain one dedicated local welcome image');
  await hero.waitFor({ state: 'visible' });
  await hero.evaluate(image => image.decode());
  await settled(page);
  const art = await hero.evaluate(image => {
    const rect = image.getBoundingClientRect();
    return { source: image.currentSrc, complete: image.complete, naturalWidth: image.naturalWidth,
      decorative: image.getAttribute('alt') === '', fits: rect.left >= -1 && rect.right <= innerWidth + 1 && rect.width > 0 && rect.height > 0 };
  });
  assert.equal(art.source, origin + assetPrefix + 'art/school-welcome.webp', 'welcome graphic must load from the packaged asset origin');
  assert.ok(art.complete && art.naturalWidth > 0 && art.decorative && art.fits, 'welcome graphic failed decoding/decorative-label/layout checks');
  const data = await page.evaluate(() => {
    const chooser = document.querySelector('#android-welcome');
    return {
      roles: [...chooser.querySelectorAll('[data-act="setRole"][data-role]')].map(el => el.dataset.role).sort(),
      visitorCards: document.querySelectorAll('[data-act="setRole"][data-role="visitor"]').length,
      text: chooser.innerText,
      width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
    };
  });
  assert.deepEqual(data.roles, allowed, 'chooser contains exactly six internal role controls');
  assert.equal(data.visitorCards, 0, 'visitor role rendered');
  assert.equal(await page.locator('#main[data-campus-role], #main .app-campus-greeting, #main .app-campus-hero, #main .app-campus-actions').count(), 0, 'chooser retained old member dashboard markers');
  assert.match(data.text, /ડેમો|demo/i, 'chooser does not identify demo');
  assert.equal(await page.locator('#android-welcome form, #android-welcome input[type=password], #android-welcome input[type=tel]').count(), 0, 'demo gateway must not collect accounts or credentials');
  assert.equal(await page.locator('#android-welcome .app-intro-copy').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(34, 93, 96)', 'gateway mineral teal surface missing');
  assert.equal(await page.locator('#android-welcome h1').evaluate(el => getComputedStyle(el).color), 'rgb(255, 255, 255)', 'gateway heading must retain contrast');
  assert.ok(data.scrollWidth <= data.width + 1, 'chooser horizontal page overflow');
  const rolePositions = [];
  for (const role of roles) {
    const portrait = page.locator('#android-welcome [data-act="setRole"][data-role="' + role + '"] .app-campus-portrait[data-campus-role="' + role + '"][aria-hidden="true"]');
    assert.equal(await portrait.count(), 1, 'chooser role portrait missing or duplicated: ' + role);
    const position = await verifyDecorativeSprite(portrait, roleAtlas);
    assert.equal(position, spritePosition[role], 'chooser uses wrong portrait tile for ' + role);
    rolePositions.push(position);
  }
  assert.equal(new Set(rolePositions).size, 6, 'each role chooser card must select its own sprite');
  await verifyNoPublicLinks(page);
}

async function verifyNoPublicLinks(page) {
  const bad = await page.locator('a[href^="#/"]').evaluateAll(nodes => {
    const role = document.body.dataset.role;
    const shared = ['privacy', 'privacy/request', 'verify'];
    return nodes.map(a => a.getAttribute('href')).filter(href => {
      let route;
      try { route = decodeURIComponent(href.slice(2)).split(/[?#]/)[0].replace(/\/$/, ''); }
      catch (_) { return true; }
      return route !== 'app-welcome' && (role === 'chooser' || !(route === role || route.startsWith(role + '/') || shared.includes(route)));
    });
  });
  assert.deepEqual(bad, [], 'public, malformed or cross-role route link rendered in Android DOM');
}

// The teacher starts on Today; attendance stays at #/teacher.
const homeOf = role => role === 'teacher' ? 'teacher/today' : role;
async function openAttendance(page) {
  await page.locator('#bnav a[href="#/teacher"]:visible, #main a[href="#/teacher"]:visible').first().click();
  await page.waitForFunction(() => location.hash === '#/teacher' && !!document.querySelector('#main .app-campus-hero'));
  await settled(page);
}

async function select(page, role) {
  await verifyChooser(page);
  await page.locator('#android-welcome [data-act="setRole"][data-role="' + role + '"]').click();
  await page.waitForFunction(({ role, home }) => document.body.dataset.role === role && location.hash === '#/' + home, { role, home: homeOf(role) });
  await settled(page);
}

async function changeLang(page, lang) {
  const control = page.locator('[data-act="lang"][data-v="' + lang + '"]:visible').first();
  assert.ok(await control.count(), 'Android profile needs a visible language switch');
  await control.click();
  await page.waitForFunction(lang => document.documentElement.lang === lang, lang);
  await settled(page);
}

async function verifyMobileChrome(page, role) {
  const chrome = await page.evaluate(() => {
    const header = document.querySelector('#hdr .app-member-bar');
    const tools = header?.querySelector('.tools');
    const nav = document.querySelector('#bnav');
    const rect = el => { const b = el.getBoundingClientRect(); return { width: b.width, height: b.height, contained: b.left >= -1 && b.right <= innerWidth + 1 }; };
    const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    return {
      roleFirst: tools?.firstElementChild?.dataset.act === 'rolePicker',
      targets: [...(tools?.children || [])].filter(visible).map(el => ({ ...rect(el), label: el.getAttribute('aria-label') || el.innerText.trim() })),
      navVisible: !!nav && visible(nav),
      nav: [...(nav?.children || [])].map(el => ({ ...rect(el), icon: !!el.querySelector('.app-nav-icon > svg'), label: !!el.querySelector('.app-nav-label')?.textContent.trim(), current: el.getAttribute('aria-current') === 'page' })),
    };
  });
  assert.ok(chrome.roleFirst, 'role switch must be the first utility');
  assert.ok(chrome.targets.every(t => t.width >= 47 && t.height >= 47 && t.contained && t.label), 'header touch controls need 48px size and readable names');
  if (chrome.navVisible) {
    assert.equal(chrome.nav.length, 5, 'mobile nav should have four destinations and More');
    assert.equal(chrome.nav.filter(n => n.current).length, 1, 'exactly one active destination');
    assert.ok(chrome.nav.every(n => n.icon && n.label && n.contained && n.width >= 47 && n.height >= 47), 'accessible mobile tab layout');
  }
}

async function verifyMenu(page, role) {
  await page.locator('#bnav [data-act="moreNav"]').click();
  const sheet = page.locator('#dlg.app-menu-sheet[open]');
  await sheet.waitFor();
  const result = await sheet.evaluate((el, role) => {
    const b = el.getBoundingClientRect();
    const links = [...el.querySelectorAll('.app-menu-list a')];
    return { links: links.length, allowed: links.every(a => a.hash === '#/' + role || a.hash.startsWith('#/' + role + '/')), current: links.filter(a => a.getAttribute('aria-current') === 'page').length,
      hasSwitcher: !!el.querySelector('[data-act="rolePicker"]'), bottom: b.bottom, height: b.height, viewport: innerHeight, noOverflow: el.scrollWidth <= el.clientWidth + 1 };
  }, role);
  assert.ok(result.links >= 4 && result.allowed && result.hasSwitcher && result.current === 1, 'role-scoped menu needs valid destinations, active state and role switch');
  assert.ok(Math.abs(result.bottom - result.viewport) <= 2 && result.height <= result.viewport && result.noOverflow, 'menu bottom sheet layout overflow');
  await verifySchoolContext(page, null, '#dlg');
  assert.equal(await sheet.locator('.app-campus-context-change[data-act="rolePicker"]').count(), 1, 'menu school switch missing');
  await verifyNoPublicLinks(page);
}

async function verifyCampusHome(page, role, lang) {
  const main = page.locator('#main[data-campus-role="' + role + '"]');
  await main.waitFor({ state: 'visible' });
  assert.equal((await page.locator('#hdr .brand b').innerText()).trim(), 'Bhulku', 'Bhulku app brand missing from member header');
  await verifyBrandLogo(page);
  await verifySchoolContext(page);
  assert.equal(await page.locator('#hdr .app-campus-context-change[data-act="rolePicker"]').count(), 1, 'member school switch missing');
  for (const section of ['greeting', 'hero', 'actions']) {
    const element = main.locator('.app-campus-' + section + '[data-campus-role="' + role + '"]');
    assert.equal(await element.count(), 1, 'campus ' + section + ' missing or duplicated for ' + role);
    await element.waitFor({ state: 'visible' });
  }
  const portrait = main.locator('.app-campus-greeting .app-campus-portrait[data-campus-role="' + role + '"][aria-hidden="true"]');
  const scene = main.locator('.app-campus-hero .app-campus-scene[data-campus-role="' + role + '"][aria-hidden="true"]');
  assert.equal(await portrait.count(), 1, 'role greeting portrait missing or duplicated');
  assert.equal(await scene.count(), 1, 'role hero scene missing or duplicated');
  assert.equal(await verifyDecorativeSprite(portrait, roleAtlas), spritePosition[role], 'member greeting uses wrong portrait tile');
  assert.equal(await verifyDecorativeSprite(scene, sceneAtlas), spritePosition[role], 'member hero uses wrong scene tile');
  const actions = main.locator('.app-campus-actions a.app-campus-action');
  const data = await actions.evaluateAll(nodes => {
    const rects = nodes.map(el => el.getBoundingClientRect());
    return {
      routes: nodes.map(el => el.dataset.campusRoute),
      hrefs: nodes.map(el => el.getAttribute('href')),
      labels: nodes.map(el => (el.getAttribute('aria-label') || el.innerText).trim()),
      fitted: rects.every(rect => rect.width >= 47 && rect.height >= 47 && rect.left >= -1 && rect.right <= innerWidth + 1),
      nonOverlapping: rects.every((a, i) => rects.every((b, j) => i === j || a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1)),
    };
  });
  const expected = actionRoutes[role].map(sub => role + '/' + sub);
  assert.deepEqual(data.routes.sort(), [...expected].sort(), 'each role must have four unique real destinations');
  assert.deepEqual(data.hrefs.sort(), expected.map(route => '#/' + route).sort(), 'campus action route metadata and hrefs must match active role destinations');
  assert.ok(data.labels.every(label => lang === 'gu' ? /[\u0a80-\u0aff]/.test(label) : /[A-Za-z]/.test(label) && !/[\u0a80-\u0aff]/.test(label)), 'action labels must use selected language');
  assert.ok(data.fitted && data.nonOverlapping, 'campus action targets overlap, overflow or are smaller than 48px');
  // Added campus layers must leave the original, data-backed home features intact.
  const legacy = {
    student: '.stars', parent: '.kpis .kpi', teacher: '[data-testid="today-tasks"]',
    principal: '[data-act="regCsv"]', trustee: '#t-coll', clerk: '#eqq',
  };
  assert.ok(await main.locator(legacy[role]).count(), 'existing ' + role + ' home feature was lost');
  if (role === 'student') {
    assert.ok(await main.locator('.app-campus-schedule li').evaluateAll(nodes => nodes.every(el => parseFloat(getComputedStyle(el).borderBottomWidth) >= 1)), 'student schedule needs readable row separators');
  }
  if (role === 'parent') {
    assert.ok(await main.locator('.app-campus-status').evaluate(el => parseFloat(getComputedStyle(el).borderBottomWidth) >= 1), 'parent attendance status divider missing');
  }
  if (role === 'clerk') {
    assert.ok(await main.locator('#eqq').evaluate(el => el.getBoundingClientRect().height >= 47), 'office search should meet touch-target size');
  }
  if (role === 'principal' || role === 'parent' || role === 'trustee') {
    const metric = role === 'principal' ? '.app-campus-highlight' : role === 'parent' ? '.kpi[href="#/parent/fees"]' : '.app-campus-finance .kpi:first-child';
    const metrics = main.locator(metric);
    assert.ok(await metrics.count(), role + ' priority metric missing');
    assert.ok(await metrics.evaluateAll(nodes => nodes.every(el => {
      const css = getComputedStyle(el); return css.backgroundColor === 'rgb(255, 255, 255)' && parseFloat(css.borderInlineStartWidth) >= 3;
    })), role + ' priority metric must have white surface and visible accent');
  }
  if (role === 'teacher') {
    assert.equal(await main.locator('.app-campus-hero [aria-live]').count(), 0, 'teacher hero must not duplicate live attendance announcements');
  }
}

async function verifyTeacherRosterLayout(page, lang, width, suffix = '') {
  const result = await page.evaluate(() => {
    const visible = el => !!el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
    const rows = [...document.querySelectorAll('#main .roll li')].filter(visible);
    const quick = [...document.querySelectorAll('#main .rollgrid button')].filter(visible);
    const buttons = rows.length ? rows.flatMap(row => [...row.querySelectorAll('.seg button')].filter(visible)) : quick;
    const rects = buttons.map(el => el.getBoundingClientRect());
    return {
      rows: rows.length, buttons: buttons.length,
      labelled: buttons.every(el => !!el.getAttribute('aria-label')),
      marks: rows.every(row => ['P','A','L','U'].includes(row.dataset.status)
        && !!row.querySelector('[data-att-status]')?.textContent.trim()),
      fitted: rects.every(r => r.width >= 47 && r.height >= 47 && r.left >= -1 && r.right <= innerWidth + 1),
      viewport: innerWidth, role: document.body.dataset.role, campusRole: document.querySelector('#main')?.dataset.campusRole,
      badRects: rects.flatMap((r, i) => {
        if (r.width >= 47 && r.height >= 47 && r.left >= -1 && r.right <= innerWidth + 1) return [];
        const el = buttons[i], css = getComputedStyle(el), row = el.closest('li');
        return [{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,minWidth:css.minWidth,minHeight:css.minHeight,rowWidth:row?.clientWidth,rowScroll:row?.scrollWidth}];
      }).slice(0, 3),
      nonOverlapping: rects.every((a,i) => rects.every((b,j) => i === j || a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1)),
      summary: [...document.querySelectorAll('.app-campus-att-stat')].map(el => ({
        text: el.innerText.trim(), background: getComputedStyle(el).backgroundColor,
        edge: parseFloat(getComputedStyle(el).borderInlineStartWidth)
      })),
    };
  });
  assert.ok(result.buttons > 0 && result.labelled && result.marks && result.fitted && result.nonOverlapping,
    'attendance targets and labels must remain readable, 48px, and non-overlapping: ' + JSON.stringify(result));
  assert.equal(result.summary.length, 4, 'attendance tally must retain four labelled statuses');
  assert.ok(result.summary.every(x => x.text && x.background === 'rgb(255, 255, 255)' && x.edge >= 3),
    'daybook tally must use white surfaces with semantic edge accents');
  await preview(page, 'teacher-attendance-' + lang + '-' + width + suffix);
}

async function verifyCampusActions(page, role, lang) {
  // Click the new controls rather than synthesizing navigation. All four links
  // must retain the underlying role portal and return via Android Back.
  for (const sub of actionRoutes[role]) {
    const route = role + '/' + sub;
    await page.locator('.app-campus-actions .app-campus-action[data-campus-route="' + route + '"]').click();
    await page.waitForFunction(route => location.hash === '#/' + route && !document.querySelector('#main[data-campus-role], #main .app-campus-actions'), route);
    await settled(page);
    const valid = await page.evaluate(role => document.body.dataset.role === role && !document.querySelector('#android-welcome, #main .gate, #main .lockov') && document.querySelector('#main').innerText.trim().length >= 40 && !/આ પાનું બતાવવામાં તકલીફ આવી|આ પાનું મળ્યું નથી/.test(document.querySelector('#main').innerText), role);
    assert.equal(valid, true, 'campus action did not render its member route: ' + route);
    await verifyNoPublicLinks(page);
    assert.equal(await page.evaluate(() => window.AnandvanAndroidBack()), true, 'Android Back did not accept member subroute');
    await page.waitForFunction(home => location.hash === '#/' + home && !!document.querySelector('#main .app-campus-actions'), homeOf(role));
    await settled(page);
  }
  await verifyCampusHome(page, role, lang); // repeated render must not append duplicate home controls
  if (role === 'teacher') {
    await openAttendance(page);
    await verifyTeacherRosterLayout(page, lang, 360);
    assert.equal(await page.locator('.app-campus-hero [aria-live]').count(), 0, 'teacher hero must not duplicate live attendance announcements');
    assert.equal(await page.locator('.app-campus-hero [data-campus-count]').count(), 4, 'teacher attendance count summary missing');
    const summary = () => page.evaluate(() => {
      const digits = value => Number(String(value).replace(/[૦-૯]/g, d => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d))).replace(/[^0-9]/g, ''));
      return ['P', 'A', 'L', 'U'].map(status => ({ ui: UI.att.marks.filter(x => x === status).length, display: digits(document.querySelector('[data-campus-count="' + status + '"]').textContent) }));
    });
    const before = await summary();
    const filter = page.locator('#app-att-search');
    if (await filter.isVisible()) {
      const rows = page.locator('#app-att-roster li');
      const total = await rows.count();
      assert.ok(total > 1, 'attendance roster is missing');
      const roll = (await rows.first().locator('.rn').innerText()).trim();
      await filter.fill(roll);
      assert.equal(await page.locator('#app-att-roster li:visible').count(), 1);
      await filter.fill('no-match-QA-903');
      assert.equal(await page.locator('#app-att-roster li:visible').count(), 0);
      await filter.fill('');
      assert.equal(await page.locator('#app-att-roster li:visible').count(), total);
      assert.deepEqual(await summary(), before, 'filter altered attendance marks');
    }
    assert.ok(before.every(count => count.ui === count.display), 'teacher summary does not match original attendance draft');
    assert.equal(before[0].ui,0,'untouched attendance must not count as present');
    assert.ok(before[3].ui>0,'fresh class should have unmarked learners');
    await page.locator('[data-act="attReview"]').click();
    assert.equal(await page.evaluate(() => UI.att.step),'mark');
    assert.equal(await page.locator('[data-act="attSubmit"]').count(),0);
    // Quick mode must mark only the tapped unmarked learner, not the rest.
    await page.locator('[data-chg="attQuick"]').check();
    const present = page.locator('#main .roll li[data-status="U"] button[data-act="attSet"][data-v="A"]:enabled:visible').first();
    const quick = page.locator('#main .rollgrid button[data-status="U"]:enabled:visible').first();
    const target = await present.count() ? present : quick;
    assert.ok(await target.count(), 'no enabled attendance target for teacher integration check');
    const index = await target.getAttribute('data-i');
    await target.click();
    await page.waitForFunction(index => UI.att.marks[+index] === 'A', index);
    const after = await summary();
    assert.ok(after.every(count => count.ui === count.display) && after[0].ui === before[0].ui && after[1].ui === before[1].ui + 1 && after[3].ui === before[3].ui - 1, 'teacher attendance count was not updated by real control');
    // A real leave approval rebases the durable draft while retaining a different learner's absence.
    const leaveIndex = await page.evaluate(() => {
      const i = UI.att.marks.indexOf('U');
      S.leaves.push({id:'QA-leave-rebase',studentId:UI.att.ids[i],from:today(),to:today(),type:'બીમારી',status:'pending',createdAt:nowISO()});
      save(); rerender(); return i;
    });
    assert.ok(leaveIndex>=0);
    await page.locator('[data-act="leaveDecide"][data-id="QA-leave-rebase"][data-v="approved"]').click();
    await page.waitForFunction(({index,leaveIndex}) => UI.att.marks[+index]==='A' && UI.att.marks[leaveIndex]==='L', {index,leaveIndex});
    assert.equal(await page.evaluate(() => S.attendanceDraft.phase==='mark' && !attDraftIssue(S.attendanceDraft)),true);
    // Cold reload must show a resume prompt; unfinished marks are never official attendance.
    assert.equal(await page.evaluate(() => !!S.attendanceDraft && !S.attendance['5A'][today()]),true);
    await page.reload(); await select(page,'teacher'); await openAttendance(page);
    await page.locator('[data-att-draft-prompt] [data-act="attResume"]').click();
    await page.waitForFunction(({index,leaveIndex}) => UI.att.marks[+index]==='A' && UI.att.marks[leaveIndex]==='L', {index,leaveIndex});
    const restore = page.locator('#main .rollgrid button[data-i="' + index + '"]:visible');
    const original = page.locator('#main .roll button[data-act="attSet"][data-i="' + index + '"][data-v="P"]:visible');
    if (await original.count()) await original.click();
    else if (await restore.count()) await restore.click();
    else throw new Error('attendance restoration target missing');
    await page.waitForFunction(index => UI.att.marks[+index] === 'P', index);
    const restored=await summary();
    assert.equal(restored[0].ui,before[0].ui+1); assert.equal(restored[3].ui,before[3].ui-2); assert.equal(restored[1].ui,before[1].ui); assert.equal(restored[2].ui,before[2].ui+1);
    // Bulk present needs explicit confirmation; cancel preserves every mark.
    await page.locator('[data-act="attAllP"]').click();
    await page.locator('#dlg[open] .dlg-f [data-act="closeDlg"]').click();
    assert.deepEqual(await summary(),restored);
    await page.locator('[data-act="attAllP"]').click();
    await page.locator('#dlg[open] [data-act="confirmOk"]').click();
    const complete=await summary(); assert.equal(complete[3].ui,0); assert.equal(complete[1].ui,restored[1].ui); assert.equal(complete[2].ui,restored[2].ui);

    // Real first submit and same-day correction, both Gujarati and English.
    await page.locator('[data-act="attReview"]').click();
    assert.equal(await page.locator('#att-correction-reason').count(), 0);
    assert.equal(await page.evaluate(() => S.attendanceDraft.phase),'review');
    await page.reload(); await select(page,'teacher'); await openAttendance(page);
    await page.locator('[data-att-draft-prompt] [data-act="attResume"]').click();
    assert.equal(await page.evaluate(() => UI.att.step),'review');
    await page.locator('[data-act="attSubmit"]').click();
    await page.locator('[data-act="attEdit"]').waitFor();
    const state = () => page.evaluate(() => JSON.stringify({rec:S.attendance['5A'][today()],audit:S.audit,sms:S.sms,notices:S.notifications,log:S.log}));
    const initial = await state();
    await page.locator('[data-act="attEdit"]').click();
    const sid = await page.evaluate(index => UI.att.ids[+index], index);
    const mark = page.locator('#main .roll button[data-act="attSet"][data-i="' + index + '"][data-v="A"]:visible');
    const quickMark = page.locator('#main .rollgrid button[data-i="' + index + '"]:visible');
    if (await mark.count()) await mark.click(); else await quickMark.click();
    await page.locator('[data-act="attReview"]').click();
    const reason = page.locator('#att-correction-reason');
    assert.equal(await reason.getAttribute('maxlength'),'160');
    assert.ok((await page.locator('label[for="att-correction-reason"]').innerText()).includes(lang === 'en' ? 'Correction reason' : 'સુધારાનું કારણ'));
    await reason.fill('   ');
    await page.locator('[data-act="attSubmit"]').click();
    assert.equal(await reason.getAttribute('aria-invalid'),'true');
    assert.equal(await state(),initial,'invalid correction caused a mutation');
    await reason.fill('  <b>QA synthetic</b>  ');
    await page.locator('[data-act="attUndo"]').click();
    await page.locator('[data-act="attReview"]').click();
    assert.equal(await reason.inputValue(),'  <b>QA synthetic</b>  ');
    assert.equal(await page.evaluate(() => !JSON.stringify(S.attendanceDraft).includes('QA synthetic')),true);
    await page.reload(); await select(page,'teacher'); await openAttendance(page);
    await page.locator('[data-att-draft-prompt] [data-act="attResume"]').click();
    assert.equal(await reason.inputValue(),'');
    await reason.fill('  <b>QA synthetic</b>  ');
    await page.locator('[data-act="attSubmit"]').click();
    const history = page.locator('[data-att-history]');
    await history.locator('summary').click();
    assert.ok((await history.innerText()).includes('<b>QA synthetic</b>'),'escaped reason missing from history');
    assert.equal(await history.locator('p b').count(),0,'reason was rendered as markup');
    const result = await page.evaluate(sid => {
      const rec=S.attendance['5A'][today()], c=rec.corrections[0];
      return {event:c, mark:recordMark(rec,sid), sms:rec.sms.filter(id=>id===sid).length, audit:S.audit.some(a=>a.entity==='attendance'&&a.recordId===sid&&a.note.includes('P→A'))};
    },sid);
    assert.equal(result.event.reason,'<b>QA synthetic</b>'); assert.equal(result.event.by,'T05');
    assert.deepEqual(result.event.changes,[[sid,'P','A']]); assert.equal(result.mark,'A'); assert.equal(result.sms,1); assert.ok(result.audit);
    const corrected = await state();
    await page.locator('[data-act="attEdit"]').click();
    await page.locator('[data-act="attReview"]').click();
    await page.locator('[data-act="attSubmit"]').click();
    await page.locator('[data-act="attEdit"]').waitFor();
    assert.equal(await state(),corrected,'no-op correction changed record/audit/SMS');
    assert.equal(await page.evaluate(() => S.attendanceDraft===undefined),true);
    await page.locator('[data-act="attEdit"]').click();
    await page.locator('[data-act="attReview"]').click();
    await page.locator('#att-draft-discard').click();
    await page.locator('#dlg[open] .dlg-f [data-act="closeDlg"]').click();
    assert.equal(await page.evaluate(() => !!S.attendanceDraft),true);
    await page.locator('#att-draft-discard').click();
    await page.locator('#dlg[open] [data-act="confirmOk"]').click();
    await page.locator('[data-act="attEdit"]').waitFor();
    assert.equal(await state(),corrected,'discard changed official data');
    assert.equal(await page.evaluate(() => S.attendanceDraft===undefined),true);


  }
  if(role==='principal') {
    const baseline=await page.evaluate(()=>schoolToday()), target=page.locator('[data-act="sectionEntry"]').first(), id=await target.getAttribute('data-id');
    const n=await page.evaluate(id=>secCount(S.sections.find(s=>s.id===id)),id);
    await target.click();
    await page.locator('[data-act="sectionSave"]').click();
    assert.ok(await page.locator('#agg-err').innerText());
    await page.locator('#agg-P').fill('0'); await page.locator('#agg-A').fill(String(n)); await page.locator('#agg-L').fill('0');
    await page.locator('[data-act="sectionSave"]').click();
    await page.waitForFunction(id=>!!S.attendanceEntered?.[id]?.[today()],id);
    const recorded=await page.evaluate(()=>schoolToday());
    assert.equal(recorded.marked,baseline.marked+1); assert.equal(recorded.n,baseline.n+n); assert.equal(recorded.P,baseline.P);
    await page.reload(); await select(page,'principal');
    await page.locator('[data-act="sectionEntry"][data-id="'+id+'"]').click();
    await page.locator('#agg-P').fill(String(n)); await page.locator('#agg-A').fill('0');
    await page.locator('[data-act="sectionSave"]').click(); assert.ok(await page.locator('#agg-err').innerText());
    await page.locator('#agg-why').fill('QA synthetic correction');
    await page.locator('[data-act="sectionSave"]').click();
    await page.waitForFunction(id=>S.attendanceEntered[id][today()].corrections?.length===1,id);
    assert.equal(await page.evaluate(id=>sectionToday(id).P,id),n);
  }
  const other = roles[(roles.indexOf(role) + 1) % roles.length];
  const foreign = other + '/' + actionRoutes[other][0];
  await page.evaluate(route => { location.hash = '#/' + route; }, foreign);
  await verifyChooser(page);
  actionHomes++;
}

async function schoolSnapshot(page) {
  return page.evaluate(() => {
    const school = window.BhulkuSchool;
    const names = ['anandvan.v1', 'anandvan.session', 'anandvan.brand', 'anandvan.tourSnap', 'av.tab', 'av.saver', 'anandvan.drawn'];
    const read = key => JSON.parse(localStorage.getItem(school.key(key)) || 'null');
    return { id: school.active.id, lang: SES.lang, scale: SES.textScale, role: SES.role,
      marker: S.meta.__bhulkuSchoolQa || null, brandEn: brandNameEn(), brandGu: brandName(), custom: read('anandvan.brand'),
      storedMarker: read('anandvan.v1')?.meta?.__bhulkuSchoolQa || null,
      storedSession: read('anandvan.session'),
      keys: Object.fromEntries(names.map(name => [name, school.key(name)])) };
  });
}

async function assertSchoolState(page, id, marker, lang, scale, custom = null) {
  const state = await schoolSnapshot(page);
  assert.equal(state.id, id);
  assert.equal(state.marker, marker, 'school data leaked or was lost');
  assert.equal(state.storedMarker, marker, 'school data not persisted in its own key');
  assert.equal(state.lang, lang, 'language preference leaked or was lost');
  assert.equal(state.scale, scale, 'text scale leaked or was lost');
  assert.equal(state.storedSession?.lang, lang, 'school language setting not persisted');
  assert.equal(state.storedSession?.textScale, scale, 'school text-size setting not persisted');
  for (const [base, key] of Object.entries(state.keys)) {
    assert.equal(key, id === 'anandvan' ? base : 'bhulku.school.' + id + ':' + base, 'legacy or school namespace changed unexpectedly');
  }
  assert.equal(state.custom?.nameEn || null, custom, 'school brand leaked or was lost');
  assert.equal(state.brandEn, custom || schoolNames[id], 'display branding does not match active school');
  return state;
}

async function chooseSchool(page, id) {
  const before = await verifySchoolSelector(page);
  const choice = page.locator('#android-welcome .app-campus-choice[data-school="' + id + '"]');
  assert.equal(await choice.count(), 1, 'school option not found: ' + id);
  if (id === before.id) {
    await page.evaluate(() => { window.__schoolQASameDocument = true; });
    await choice.click();
    await settled(page);
    assert.equal(await page.evaluate(() => window.__schoolQASameDocument), true, 'selecting active school unexpectedly reloaded');
  } else {
    await Promise.all([page.waitForEvent('domcontentloaded'), choice.click()]);
    await verifyChooser(page);
  }
  await verifySchoolSelector(page, id);
  assert.equal(await page.evaluate(() => SES.role), 'visitor', 'school switching restored a member role instead of the chooser');
  assert.equal(await page.locator('#dlg[open], #main .gate, #main .lockov').count(), 0, 'school switching retained a previous dialog or lock');
}

async function editSchoolBrand(page, id) {
  const nameEn = 'QA fictional ' + id;
  const nameGu = 'ડેમો પરીક્ષણ ' + (id === 'anandvan' ? 'આનંદવન' : id === 'riverbend' ? 'રિવરબેન્ડ' : 'સનરાઇઝ');
  await page.locator('#android-welcome [data-act="appBrandEdit"]').click();
  const form = page.locator('#dlg.app-campus-brand-sheet[open] form[data-form="appBrand"]');
  await form.waitFor();
  await form.locator('#app-brand-gu').fill(nameGu);
  await form.locator('#app-brand-en').fill(nameEn);
  await form.locator('button[type="submit"]').click();
  await page.locator('#dlg[open]').waitFor({ state: 'hidden' });
  await page.waitForFunction(name => brandNameEn() === name, nameEn);
  await verifySchoolSelector(page, id);
  return { nameEn, nameGu };
}

async function persistSchoolFixture(page, id, lang, scale) {
  await changeLang(page, lang);
  await page.locator('#android-welcome [data-act="scale"][data-v="' + scale + '"]').click();
  await page.waitForFunction(scale => document.documentElement.dataset.scale === scale, scale);
  const brand = await editSchoolBrand(page, id);
  await select(page, 'parent');
  // Only write a synthetic marker through the app's existing save() path.
  const marker = 'qa-fixture-' + id;
  await page.evaluate(marker => { S.meta.__bhulkuSchoolQa = marker; save(); }, marker);
  await page.reload();
  await verifyChooser(page);
  const state = await assertSchoolState(page, id, marker, lang, scale, brand.nameEn);
  assert.equal(state.brandGu, brand.nameGu, 'localized school brand was not saved');
  assert.equal(state.role, 'visitor', 'relaunch restored member access');
  return { id, marker, lang, scale, nameEn: brand.nameEn };
}

async function verifySchoolWorkflow(page) {
  await page.goto(appUrl);
  await verifyChooser(page);
  await assertSchoolState(page, 'anandvan', null, 'gu', 'm');
  await chooseSchool(page, 'anandvan');
  // Capture a real, default-brand chooser for each school; preserve the 16 baseline previews.
  const fixtures = [];
  const prefs = { anandvan: ['en', 'l'], riverbend: ['gu', 's'], sunrise: ['en', 'm'] };
  for (const id of schoolIds) {
    if (id !== 'anandvan') await chooseSchool(page, id);
    await assertSchoolState(page, id, null, 'gu', 'm');
    await changeLang(page, 'en');
    await preview(page, 'school-' + id + '-en');
    fixtures.push(await persistSchoolFixture(page, id, ...prefs[id]));
    // Fresh chooser following reload must retain only the active school, never its member role.
    await select(page, 'parent');
    await verifySchoolContext(page, id);
    // Verify the actual mobile settings switch path; there must be no route bypass.
    await page.locator('#hdr [data-act="hdrMore"]').click();
    const settings = page.locator('#dlg.app-settings-sheet[open]');
    await settings.waitFor();
    await verifySchoolContext(page, id, '#dlg');
    if (!/^Bhulku \d+\.\d+\.\d+$/.test(await settings.locator('[data-testid="app-version"]').innerText())) throw new Error('Settings must show the app version');
    await settings.locator('.app-campus-context-change[data-act="rolePicker"]').click();
    await verifyChooser(page);
  }
  // Revisit all three: independent stores, brands and sessions must have persisted.
  for (const expected of fixtures) {
    await chooseSchool(page, expected.id);
    await assertSchoolState(page, expected.id, expected.marker, expected.lang, expected.scale, expected.nameEn);
  }
  // Both explicit invalid API requests and forged chooser events must stay in the same school/document.
  const current = await schoolSnapshot(page);
  assert.equal(await page.evaluate(() => window.BhulkuSchool.select('unknown-school')), false, 'invalid school selection should fail closed');
  await page.evaluate(() => { window.__schoolQAInvalidAlive = true; ACT.appSchoolSelect({ dataset: { school: 'unknown-school' } }); });
  await settled(page);
  assert.equal(await page.evaluate(() => window.__schoolQAInvalidAlive), true, 'invalid school selection reloaded unexpectedly');
  await verifySchoolSelector(page, current.id);
  await assertSchoolState(page, current.id, current.marker, current.lang, current.scale, current.custom.nameEn);
  // Hash/deep-link attempts cannot select a different campus or recover a role.
  await page.evaluate(() => { location.hash = '#/teacher/marks?school=anandvan'; });
  await verifyChooser(page);
  await verifySchoolSelector(page, current.id);
  await select(page, 'parent');
  await page.evaluate(() => { location.hash = '#/teacher/marks?school=anandvan'; });
  await verifyChooser(page);
  await verifySchoolSelector(page, current.id);
  // Snapshot uses the actual chooser controls and survives a demo reset.
  await page.locator('#android-welcome [data-act="appBackup"]').click();
  await page.locator('#dlg [data-op="save"]').click();
  await page.locator('#dlg [data-act="confirmOk"]').click();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem(BhulkuSchool.key('bhulku.backup'))).school), 'sunrise');
  // Reset in Sunrise only; all other fixtures and UI preferences remain recoverable.
  const reset = page.locator('#android-welcome [data-act="reset"]');
  await reset.click();
  await page.locator('#dlg[open] [data-act="confirmOk"]').click();
  await page.waitForFunction(() => S.meta.__bhulkuSchoolQa === undefined);
  await assertSchoolState(page, 'sunrise', null, prefs.sunrise[0], prefs.sunrise[1], current.custom.nameEn);
  await page.locator('#android-welcome [data-act="appBackup"]').click();
  await page.locator('#dlg [data-op="restore"]').click();
  await page.locator('#dlg .dlg-f [data-act="closeDlg"]').click();
  await assertSchoolState(page, 'sunrise', null, prefs.sunrise[0], prefs.sunrise[1], current.custom.nameEn);
  await page.locator('#android-welcome [data-act="appBackup"]').click();
  await page.locator('#dlg [data-op="restore"]').click();
  await Promise.all([page.waitForEvent('domcontentloaded'), page.locator('#dlg [data-act="confirmOk"]').click()]);
  await verifyChooser(page);
  await assertSchoolState(page, 'sunrise', current.marker, prefs.sunrise[0], prefs.sunrise[1], current.custom.nameEn);
  await page.locator('#android-welcome [data-act="appBackup"]').click();
  await page.locator('#dlg [data-op="delete"]').click();
  await page.locator('#dlg [data-act="confirmOk"]').click();
  assert.equal(await page.evaluate(() => localStorage.getItem(BhulkuSchool.key('bhulku.backup'))), null);
  await reset.click();
  await page.locator('#dlg[open] [data-act="confirmOk"]').click();
  await page.waitForFunction(() => S.meta.__bhulkuSchoolQa === undefined);
  await page.locator('#android-welcome [data-act="appBrandEdit"]').click();
  await page.locator('#dlg.app-campus-brand-sheet[open] [data-act="appBrandReset"]').click();
  await page.locator('#dlg[open]').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => brandNameEn() === window.BhulkuSchool.active.en);
  await assertSchoolState(page, 'sunrise', null, prefs.sunrise[0], prefs.sunrise[1]);
  for (const expected of fixtures.slice(0, 2)) {
    await chooseSchool(page, expected.id);
    await assertSchoolState(page, expected.id, expected.marker, expected.lang, expected.scale, expected.nameEn);
  }
  // Corrupting the stored pointer must fall back safely to legacy Anandvan.
  await page.evaluate(() => { localStorage.setItem('bhulku.activeSchool', 'unknown-school'); });
  await page.reload();
  await verifyChooser(page);
  const legacy = fixtures[0];
  await assertSchoolState(page, legacy.id, legacy.marker, legacy.lang, legacy.scale, legacy.nameEn);
  assert.equal(await page.evaluate(() => localStorage.getItem('anandvan.v1') !== null && localStorage.getItem('bhulku.school.anandvan:anandvan.v1') === null), true, 'legacy Anandvan storage key was altered');
}

async function verifyHome(page, role, lang, width) {
  const data = await page.evaluate(() => ({
    lang: document.documentElement.lang, role: document.body.dataset.role,
    text: document.querySelector('#main').innerText.trim(),
    gate: !!document.querySelector('#main .gate, #main .lockov, #android-welcome'),
    width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
    csp: !!window.__profileCsp,
  }));
  assert.equal(data.role, role);
  assert.equal(data.lang, lang);
  assert.equal(data.gate, false, 'member portal is missing or gated');
  assert.ok(data.text.length >= 40 && !/આ પાનું બતાવવામાં તકલીફ આવી|આ પાનું મળ્યું નથી/.test(data.text), 'portal content missing');
  assert.ok(data.scrollWidth <= data.width + 1, 'horizontal page overflow: ' + data.scrollWidth + ' > ' + data.width);
  assert.equal(data.csp, false, 'CSP violation');
  await verifyNoPublicLinks(page);
  await verifyMobileChrome(page, role);
  await verifyCampusHome(page, role, lang);
  if (role === 'trustee') {
    const result = await page.evaluate(() => {
      const tables = Array.from(document.querySelectorAll('#main table.reg.trustee-summary'));
      const cells = tables.flatMap(table => [...table.querySelectorAll('td.num')]);
      const digits = value => String(value).replace(/[૦-૯]/g, d => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d))).replace(/[^0-9]/g, '');
      return {
        rows: tables.map(table => table.tBodies[0].rows.length),
        numericReadable: cells.length === 14 && cells.every(td =>
          td.textContent.trim() && getComputedStyle(td).whiteSpace === 'nowrap' && td.scrollWidth <= td.clientWidth + 1),
        contained: tables.every(table => {
          const wrapper = table.parentElement, card = table.closest('.card');
          if (!card || !wrapper.classList.contains('tw')) return false;
          const s = getComputedStyle(card), a = wrapper.getBoundingClientRect(), b = card.getBoundingClientRect();
          return a.left >= b.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft) - 1 &&
            a.right <= b.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight) + 1 &&
            (wrapper.scrollWidth <= wrapper.clientWidth + 1 || wrapper.tabIndex === 0);
        }),
        totalMatches: digits(document.querySelector('#t-coll')?.textContent) === digits(feeTotals().collected),
      };
    });
    assert.deepEqual(result.rows, [3, 4, 5], 'trustee table row counts');
    assert.ok(result.numericReadable && result.contained && result.totalMatches, 'trustee table layout or amounts regressed');
    trusteeChecked++;
  }
  console.log('PASS ' + width + 'px ' + lang + ' ' + role);
}

async function check(label, page, fn) {
  try { await fn(); }
  catch (err) {
    failures.push(label + ': ' + err.message);
    console.error('FAIL ' + failures[failures.length - 1]);
    if (shotDir) {
      try { await page.screenshot({ path: path.join(shotDir, 'android-' + label.replace(/[^\w-]+/g, '-') + '.png'), fullPage: true }); }
      catch (_) { /* keep original assertion failure */ }
    }
  }
}

async function run() {
  verifyAssetBudget();
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    for (const width of previewOnly ? [360] : [360, 768, 1440]) {
      for (const lang of ['gu', 'en']) {
        for (const role of roles) {
          const env = await fresh(browser, width);
          const { page } = env;
          try {
            await check(width + ' ' + lang + ' ' + role, page, async () => {
              await page.goto(appUrl);
              await verifyChooser(page);
              await verifyBhulkuTheme(page);
              await changeLang(page, lang);
              if (role === 'parent') await preview(page, 'chooser-' + lang + (width === 360 ? '' : '-' + width));
              await select(page, role);
              await verifyHome(page, role, lang, width);
              await verifyBhulkuTheme(page);
              await preview(page, role + '-' + lang + (width === 360 ? '' : '-' + width));
              if (previewOnly && role === 'teacher' && lang === 'en') {
                await verifyMenu(page, role);
                await preview(page, 'teacher-menu-en');
                await page.locator('#dlg [data-act="closeDlg"]').click();
              }
              if (previewOnly && role === 'parent' && lang === 'en') {
                await page.locator('#hdr [data-act="hdrMore"]').click();
                await page.locator('#dlg.app-settings-sheet[open]').waitFor();
                await preview(page, 'settings-en');
                await page.locator('#dlg [data-act="closeDlg"]').click();
              }
              if (width === 360) await verifyCampusActions(page, role, lang);
              else if (role === 'teacher') {
                await openAttendance(page);
                await verifyTeacherRosterLayout(page, lang, width);
              }
              await env.verifyClean(true);
              visited++;
            });
          } finally { await env.context.close(); }
        }
      }
    }
    // Run one independent campus isolation round in both full and preview modes.
    const schoolEnv = await fresh(browser, 360);
    try {
      await check('three-school enterprise foundation', schoolEnv.page, async () => {
        await verifySchoolWorkflow(schoolEnv.page);
        await schoolEnv.verifyClean(true);
        schoolFlows++;
        console.log('PASS three fictional schools: bilingual context, role reset, names/data/session isolation, switch and active-only reset');
      });
    } finally { await schoolEnv.context.close(); }
    if (previewOnly) {
      if (visited !== 12) failures.push('expected 12 bilingual preview role homes, got ' + visited);
      if (trusteeChecked !== 2) failures.push('expected 2 preview trustee layouts, got ' + trusteeChecked);
      if (actionHomes !== 12) failures.push('expected 12 passing bilingual role-action flows, got ' + actionHomes);
      if (schoolFlows !== 1) failures.push('expected 1 passing school isolation workflow, got ' + schoolFlows);
      const expectedScreens = ['chooser-gu', 'chooser-en', ...roles.flatMap(role => [role + '-en', role + '-gu']), 'teacher-menu-en', 'settings-en', ...schoolIds.map(id => 'school-' + id + '-en')];
      for (const name of expectedScreens) {
        const file = path.join(shotDir, 'preview-' + name + '.png');
        if (!fs.existsSync(file) || fs.statSync(file).size < 1000) failures.push('missing preview screenshot ' + name);
      }
      console.log(visited + '/12 bilingual preview role homes passed; ' + expectedScreens.length + ' expected PNG previews; ' + failures.length + ' failures');
      console.log(schoolFlows + '/1 three-school isolation workflow passed');
      if (failures.length) process.exitCode = 1;
      return;
    }
    // Extra narrow-screen acceptance check, including enlarged text and 48px role targets.
    for (const lang of ['gu', 'en']) {
      const env = await fresh(browser, 320);
      try {
        await check('320px ' + lang + ' narrow chooser', env.page, async () => {
          await env.page.goto(appUrl);
          await verifyChooser(env.page);
          await changeLang(env.page, lang);
          for (const scale of ['m', 'l']) {
            await env.page.locator('#android-welcome [data-act="scale"][data-v="' + scale + '"]').click();
            await verifyChooser(env.page);
            const targets = await env.page.locator('#android-welcome [data-act="setRole"][data-role]').evaluateAll(nodes => nodes.map(el => {
              const rect = el.getBoundingClientRect();
              return { width: rect.width, height: rect.height, name: (el.getAttribute('aria-label') || el.innerText).trim(), focusable: el.tabIndex >= 0 };
            }));
            assert.ok(targets.every(target => target.width >= 48 && target.height >= 48 && target.name && target.focusable), 'chooser role targets need 48px and accessible names at 320px');
          }
          await select(env.page, 'teacher');
          await verifyMobileChrome(env.page, 'teacher');
          await verifyCampusHome(env.page, 'teacher', lang);
          await verifyMenu(env.page, 'teacher');
          await env.page.locator('#dlg [data-act="closeDlg"]').click();
          await env.page.locator('#hdr [data-act="hdrMore"]').click();
          const settings = env.page.locator('#dlg.app-settings-sheet[open]');
          await settings.waitFor();
          await verifySchoolContext(env.page, 'anandvan', '#dlg');
          const nextLang = lang === 'gu' ? 'en' : 'gu';
          await settings.locator('[data-act="lang"][data-v="' + nextLang + '"]').click();
          await env.page.waitForFunction(next => document.documentElement.lang === next && document.documentElement.dataset.scale === 'l', nextLang);
          if (await env.page.locator('#dlg[open]').count()) await env.page.keyboard.press('Escape');
          await env.page.locator('#dlg[open]').waitFor({ state: 'hidden' });
          await verifySchoolContext(env.page, 'anandvan');
          await verifyMobileChrome(env.page, 'teacher');
          await verifyCampusHome(env.page, 'teacher', nextLang);
          await openAttendance(env.page);
          await env.page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
          await settled(env.page);
          await verifyTeacherRosterLayout(env.page, nextLang, 320, '-200pct');
          await env.verifyClean(true);
          narrowChecked++;
          console.log('PASS 320px ' + lang + ' default/enlarged chooser, enlarged teacher chrome and menu');
        });
      } finally { await env.context.close(); }
    }
    // Every negative route is tested from a selected member, not just an empty session.
    for (const badPath of [...publicPaths, ...invalidPaths, 'teacher', 'teacher/marks']) {
      const env = await fresh(browser, 360);
      const { page } = env;
      try {
        await check('denied ' + (badPath || 'empty route'), page, async () => {
          await page.goto(appUrl);
          await select(page, 'parent');
          await page.evaluate(hash => { location.hash = '#/' + hash; }, badPath);
          await verifyChooser(page);
          await env.verifyClean(true);
          negatives++;
        });
      } finally { await env.context.close(); }
    }
    for (const staleRole of ['visitor', 'invalid-role', 'teacher']) {
      const env = await fresh(browser, 360, { role: staleRole, lang: 'en', present: false, dataSaver: 'off' });
      try {
        await check('startup with stored role ' + staleRole, env.page, async () => {
          await env.page.goto(appUrl + '#/teacher/marks');
          await verifyChooser(env.page);
          await env.verifyClean();
          negatives++;
        });
      } finally { await env.context.close(); }
    }
    const env = await fresh(browser, 360);
    const { page } = env;
    try {
      await check('role switching, navigation, persistence, reset', page, async () => {
        await page.goto(appUrl);
        await changeLang(page, 'en');
        await select(page, 'parent');
        // User-facing mobile More and palette must not advertise public navigation.
        const more = page.locator('[data-act="moreNav"]:visible').first();
        assert.ok(await more.count(), 'mobile More navigation missing');
        await verifyMenu(page, 'parent');
        await page.keyboard.press('Escape');
        await page.locator('#dlg[open]').waitFor({ state: 'hidden' });
        // palItems() checks routing metadata as well as entries hidden by search.
        const publicPalette = await page.evaluate(hrefs => palItems().filter(item => hrefs.includes(item.href)).length, forbiddenHref);
        assert.equal(publicPalette, 0, 'command palette exposes public navigation');
        const palette = page.locator('[data-act="palette"]:visible').first();
        assert.ok(await palette.count(), 'member search missing');
        await palette.click();
        await page.locator('#dlg[open] #palq').fill('admission enquiry');
        assert.equal(await page.locator('#pallist [data-act="palGo"]').count(), 0, 'public enquiry advertised by member search');
        await page.keyboard.press('Escape');
        await page.locator('#dlg[open]').waitFor({ state: 'hidden' });
        for (const sharedPath of ['privacy', 'verify']) {
          await page.evaluate(hash => { location.hash = '#/' + hash; }, sharedPath);
          await page.waitForFunction(hash => location.hash === '#/' + hash && document.body.dataset.role === 'parent', sharedPath);
          await settled(page);
          assert.equal(await page.locator('#android-welcome, #main .gate').count(), 0, 'shared member route gated');
          await verifyNoPublicLinks(page);
        }
        await page.evaluate(() => { location.hash = '#/parent'; });
        await page.waitForFunction(() => location.hash === '#/parent' && document.body.dataset.role === 'parent');
        const picker = page.locator('[data-act="rolePicker"]:visible').first();
        assert.ok(await picker.count(), 'role switch missing from member portal');
        await picker.click();
        // Reuse role controls whether role switching opens a dialog or the dedicated chooser.
        const roleButtons = page.locator('[data-act="setRole"][data-role]:visible');
        await roleButtons.first().waitFor();
        assert.deepEqual((await roleButtons.evaluateAll(nodes => nodes.map(el => el.dataset.role))).sort(), allowed);
        await page.locator('[data-act="setRole"][data-role="student"]:visible').first().click();
        await page.waitForFunction(() => location.hash === '#/student' && document.body.dataset.role === 'student');
        // Persist only synthetic test data, not any real records.
        await page.evaluate(() => { S.meta.__androidProfileSmoke = 'synthetic-persistence-marker'; save(); });
        await page.reload();
        await verifyChooser(page);
        assert.equal(await page.evaluate(() => S.meta.__androidProfileSmoke), 'synthetic-persistence-marker');
        assert.equal(await page.locator('html').getAttribute('lang'), 'en', 'language preference was not preserved on restart');
        await select(page, 'student');
        // Reset from chooser/portal state using existing confirmation path.
        const reset = page.locator('[data-act="reset"]:visible').first();
        if (await reset.count()) await reset.click();
        else await page.evaluate(() => ACT.reset());
        await page.locator('#dlg[open] [data-act="confirmOk"]').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('#dlg[open]').waitFor({ state: 'hidden' });
        assert.equal(await page.evaluate(() => S.meta.__androidProfileSmoke), 'synthetic-persistence-marker', 'cancel reset lost data');
        if (await reset.count()) await reset.click();
        else await page.evaluate(() => ACT.reset());
        await page.locator('#dlg[open] [data-act="confirmOk"]').click();
        await page.waitForFunction(() => S.meta.__androidProfileSmoke === undefined);
        // Guard against a forged visitor role action, even when called directly in a demo.
        await page.evaluate(() => ACT.setRole({ dataset: { role: 'visitor' } }));
        await verifyChooser(page);
        await env.verifyClean(true);
      });
    } finally { await env.context.close(); }
  } finally { await browser.close(); }
  if (visited !== 36) failures.push('expected 36 passing role homes, got ' + visited);
  if (trusteeChecked !== 6) failures.push('expected 6 passing trustee table checks, got ' + trusteeChecked);
  if (narrowChecked !== 2) failures.push('expected 2 passing narrow chooser language checks, got ' + narrowChecked);
  if (actionHomes !== 12) failures.push('expected 12 passing bilingual role-action flows, got ' + actionHomes);
  if (schoolFlows !== 1) failures.push('expected 1 passing school isolation workflow, got ' + schoolFlows);
  const expectedNegatives = publicPaths.length + invalidPaths.length + 2 + 3;
  if (negatives !== expectedNegatives) failures.push('expected ' + expectedNegatives + ' passing invalid-route/startup cases, got ' + negatives);
  console.log(visited + '/36 Android role-home views passed; ' + trusteeChecked + '/6 trustee layouts passed');
  console.log(negatives + '/' + expectedNegatives + ' denied route/startup cases passed; ' + failures.length + ' failures');
  console.log(narrowChecked + '/2 narrow chooser checks passed');
  console.log(actionHomes + '/12 bilingual role-action flows passed');
  console.log(schoolFlows + '/1 three-school isolation workflow passed');
  if (failures.length) process.exitCode = 1;
}
run().catch(err => { console.error(err); process.exitCode = 1; });
