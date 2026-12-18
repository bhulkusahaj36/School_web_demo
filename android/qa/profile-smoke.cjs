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
const allowedAssets = new Set(['index.html', 'fonts/NotoSansGujarati.woff2', 'art/school-welcome.webp', roleAtlas, sceneAtlas]);
const roles = ['parent', 'student', 'teacher', 'principal', 'trustee', 'clerk'];
const allowed = [...roles].sort();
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
let visited = 0, trusteeChecked = 0, negatives = 0, narrowChecked = 0, actionHomes = 0;

function verifyAssetBudget() {
  const htmlBytes = fs.statSync(html).size;
  const gzipBytes = zlib.gzipSync(fs.readFileSync(html), { level: 9 }).length;
  const fontBytes = fs.statSync(path.join(assetRoot, 'fonts', 'NotoSansGujarati.woff2')).size;
  const artBytes = fs.statSync(path.join(assetRoot, 'art', 'school-welcome.webp')).size;
  const roleArtBytes = fs.statSync(path.join(assetRoot, roleAtlas)).size;
  const sceneArtBytes = fs.statSync(path.join(assetRoot, sceneAtlas)).size;
  const bundledBytes = (function treeSize(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).reduce((total, entry) => {
      const file = path.join(dir, entry.name);
      return total + (entry.isDirectory() ? treeSize(file) : fs.statSync(file).size);
    }, 0);
  })(assetRoot);
  assert.ok(htmlBytes <= 1024 * 1024, 'Android HTML exceeds 1 MiB budget');
  assert.ok(gzipBytes <= 300 * 1024, 'Android HTML exceeds 300 KiB gzip-9 budget');
  assert.ok(fontBytes <= 320 * 1024, 'Gujarati WOFF2 font exceeds 320 KiB budget');
  assert.ok(artBytes > 0 && artBytes < 85000, 'School welcome WebP exceeds 85 KB budget or is empty');
  assert.ok(roleArtBytes > 0 && roleArtBytes <= 100000 && sceneArtBytes > 0 && sceneArtBytes <= 100000, 'Campus sprite atlases must be present and each fit 100 KB');
  assert.ok(artBytes + roleArtBytes + sceneArtBytes <= 250000, 'Total bundled artwork exceeds 250 KB');
  assert.ok(bundledBytes <= 2 * 1024 * 1024, 'Bundle exceeds 2 MiB raw asset budget');
  console.log('Android asset budget PASS: ' + htmlBytes + ' HTML bytes, ' + gzipBytes + ' compressed HTML bytes, ' + fontBytes + ' local font bytes, ' + (artBytes + roleArtBytes + sceneArtBytes) + ' local WebP bytes, ' + bundledBytes + ' total asset bytes');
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

async function verifyChooser(page) {
  await page.waitForFunction(() => location.hash === '#/app-welcome' && document.body.dataset.role === 'chooser' &&
    !!document.querySelector('#android-welcome'));
  await page.locator('#android-welcome').waitFor({ state: 'visible' });
  await fontsReady(page);
  assert.equal((await page.locator('#hdr .brand b').innerText()).trim(), 'Bhulku', 'Bhulku app brand missing from chooser');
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

async function select(page, role) {
  await verifyChooser(page);
  await page.locator('#android-welcome [data-act="setRole"][data-role="' + role + '"]').click();
  await page.waitForFunction(role => document.body.dataset.role === role && location.hash === '#/' + role, role);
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
  await verifyNoPublicLinks(page);
}

async function verifyCampusHome(page, role, lang) {
  const main = page.locator('#main[data-campus-role="' + role + '"]');
  await main.waitFor({ state: 'visible' });
  assert.equal((await page.locator('#hdr .brand b').innerText()).trim(), 'Bhulku', 'Bhulku app brand missing from member header');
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
    student: '.stars', parent: '.kpis .kpi', teacher: '[data-act="attReview"]',
    principal: '[data-act="regCsv"]', trustee: '#t-coll', clerk: '#eqq',
  };
  assert.ok(await main.locator(legacy[role]).count(), 'existing ' + role + ' home feature was lost');
  if (role === 'teacher') {
    assert.equal(await main.locator('.app-campus-hero [aria-live]').count(), 0, 'teacher hero must not duplicate live attendance announcements');
    assert.equal(await main.locator('.app-campus-hero [data-campus-count]').count(), 3, 'teacher attendance count summary missing');
  }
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
    await page.waitForFunction(role => location.hash === '#/' + role && !!document.querySelector('#main .app-campus-actions'), role);
    await settled(page);
  }
  await verifyCampusHome(page, role, lang); // repeated render must not append duplicate home controls
  if (role === 'teacher') {
    const summary = () => page.evaluate(() => {
      const digits = value => Number(String(value).replace(/[૦-૯]/g, d => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d))).replace(/[^0-9]/g, ''));
      return ['P', 'A', 'L'].map(status => ({ ui: UI.att.marks.filter(x => x === status).length, display: digits(document.querySelector('[data-campus-count="' + status + '"]').textContent) }));
    });
    const before = await summary();
    assert.ok(before.every(count => count.ui === count.display), 'teacher summary does not match original attendance draft');
    const present = page.locator('#main .roll li[data-status="P"] button[data-act="attSet"][data-v="A"]:enabled:visible').first();
    const quick = page.locator('#main .rollgrid button[data-status="P"]:enabled:visible').first();
    const target = await present.count() ? present : quick;
    assert.ok(await target.count(), 'no enabled attendance target for teacher integration check');
    const index = await target.getAttribute('data-i');
    await target.click();
    await page.waitForFunction(index => UI.att.marks[+index] === 'A', index);
    const after = await summary();
    assert.ok(after.every(count => count.ui === count.display) && after[0].ui === before[0].ui - 1 && after[1].ui === before[1].ui + 1, 'teacher attendance count was not updated by real control');
    const restore = page.locator('#main .rollgrid button[data-i="' + index + '"]:visible');
    const original = page.locator('#main .roll button[data-act="attSet"][data-i="' + index + '"][data-v="P"]:visible');
    if (await original.count()) await original.click();
    else if (await restore.count()) await restore.click();
    else throw new Error('attendance restoration target missing');
    await page.waitForFunction(index => UI.att.marks[+index] === 'P', index);
    assert.deepEqual(await summary(), before, 'attendance summary not restored');
  }
  const other = roles[(roles.indexOf(role) + 1) % roles.length];
  const foreign = other + '/' + actionRoutes[other][0];
  await page.evaluate(route => { location.hash = '#/' + route; }, foreign);
  await verifyChooser(page);
  actionHomes++;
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
              await changeLang(page, lang);
              if (width === 360 && role === 'parent') await preview(page, 'chooser-' + lang);
              await select(page, role);
              await verifyHome(page, role, lang, width);
              if (width === 360) await preview(page, role + '-' + lang);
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
              await env.verifyClean(true);
              visited++;
            });
          } finally { await env.context.close(); }
        }
      }
    }
    if (previewOnly) {
      if (visited !== 12) failures.push('expected 12 bilingual preview role homes, got ' + visited);
      if (trusteeChecked !== 2) failures.push('expected 2 preview trustee layouts, got ' + trusteeChecked);
      if (actionHomes !== 12) failures.push('expected 12 passing bilingual role-action flows, got ' + actionHomes);
      const expectedScreens = ['chooser-gu', 'chooser-en', ...roles.flatMap(role => [role + '-en', role + '-gu']), 'teacher-menu-en', 'settings-en'];
      for (const name of expectedScreens) {
        const file = path.join(shotDir, 'preview-' + name + '.png');
        if (!fs.existsSync(file) || fs.statSync(file).size < 1000) failures.push('missing preview screenshot ' + name);
      }
      console.log(visited + '/12 bilingual preview role homes passed; ' + expectedScreens.length + ' expected PNG previews; ' + failures.length + ' failures');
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
  const expectedNegatives = publicPaths.length + invalidPaths.length + 2 + 3;
  if (negatives !== expectedNegatives) failures.push('expected ' + expectedNegatives + ' passing invalid-route/startup cases, got ' + negatives);
  console.log(visited + '/36 Android role-home views passed; ' + trusteeChecked + '/6 trustee layouts passed');
  console.log(negatives + '/' + expectedNegatives + ' denied route/startup cases passed; ' + failures.length + ' failures');
  console.log(narrowChecked + '/2 narrow chooser checks passed');
  console.log(actionHomes + '/12 bilingual role-action flows passed');
  if (failures.length) process.exitCode = 1;
}
run().catch(err => { console.error(err); process.exitCode = 1; });
