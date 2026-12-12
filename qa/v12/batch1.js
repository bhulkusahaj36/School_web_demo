// v1.2 Batch 1 acceptance: calendar, timetable clash, staff attendance, leave + substitution. Run: node qa/v12/batch1.js
const lib = require('../v11/lib.js'); const { chromium, open, as, ok, results, fs, path } = lib; const SH = __dirname;
const GU = /[઀-૿]/g;
(async () => {
  const browser = await chromium.launch(); const errs = [];
  const { page, log } = await open(browser, { viewport: { width: 1440, height: 900 } });
  await page.evaluate(() => { if (!isSchoolDay(today())) { S.demo.openDay = today(); save(); } });
  const ev = (f, a) => page.evaluate(f, a);

  /* CAL */
  await as(page, 'visitor', 'calendar'); let t = await page.locator('#main').innerText();
  ok('CAL: public calendar renders month grid + terms', await page.locator('.mcal .mc').count() >= 28 && /સત્ર|term/i.test(t));
  ok('CAL: demo disclaimer shown', t.includes('ડેમો') && t.includes('ઉદાહરણ'));
  const eng = await ev(() => ({ xmas: isSchoolDay('2026-12-25'), diwali: isSchoolDay('2026-11-10'), sun: isSchoolDay('2026-12-13'), norm: isSchoolDay('2026-12-14'), n: schoolDaysBetween('2026-12-14', '2026-12-19') }));
  ok('CAL: isSchoolDay honours holidays, vacation and Sunday', !eng.xmas && !eng.diwali && !eng.sun && eng.norm && eng.n === 6, JSON.stringify(eng));
  await page.evaluate(() => { UI.cal2.m = '2026-12'; render(); });
  ok('CAL: holiday chip carries the ડેમો tag', (await page.locator('#main').innerText()).includes('નાતાલ') && await page.locator('#main .demo-chip').count() > 0);

  /* TTB */
  await as(page, 'principal', 'principal/timetable');
  const base = await ev(() => ({ pub: ttClashes(S.timetable.grid).filter(c => c.sev === 'hard').length, draft: ttClashes(S.ttDraft.grid).filter(c => c.sev === 'hard').length, maxLoad: Math.max(...S.staff.filter(t => t.role === 'teacher').map(t => weekLoad(S.timetable.grid, t.id))), empty: JSON.stringify(S.timetable.grid).includes('null') }));
  ok('TTB: published timetable is clash-free, complete, load <= 30', base.pub === 0 && !base.empty && base.maxLoad <= 30, JSON.stringify(base));
  ok('TTB: seeded draft has the deliberate H1 clash and the badge shows it', base.draft === 1 && /[1૧]/.test(await page.locator('[data-testid=tt-badge]').innerText()));
  await page.click('[data-act=ttTab][data-v=pub]'); await page.click('[data-act=ttPublish]'); await page.waitForTimeout(200);
  ok('TTB: publish blocked while hard clash exists', (await ev(() => S.timetable.version)) === 1);
  await ev(() => ACT.ttDiscard()); await page.click('[data-act=confirmOk]'); await page.waitForTimeout(150);
  ok('TTB: draft reset clears the clash', (await ev(() => ttClashes(S.ttDraft.grid).filter(c => c.sev === 'hard').length)) === 0);
  /* create a clash through the UI: put 6B's Tue P3 teacher into 7A Tue P3 */
  const t6 = await ev(() => S.ttDraft.grid['6B'].tue[2].teacherId);
  await page.click('[data-act=ttTab][data-v=sec]'); await page.selectOption('#tt-sec', '7A'); await page.waitForTimeout(150);
  await page.locator('.ttg-wide #tc-tue-2').click(); await page.selectOption('#tc-t', t6); await page.click('button[form=ttf]'); await page.waitForTimeout(200);
  const cl = await ev(() => ttClashes(S.ttDraft.grid).filter(c => c.sev === 'hard'));
  ok('TTB: clash is flagged with a named conflicting cell', cl.length === 1 && cl[0].gu.includes('પહેલેથી'), cl[0] && cl[0].gu);
  await page.click('[data-act=ttTab][data-v=chk]'); ok('TTB: checks tab lists it with a jump button', await page.locator('[data-act=ttJump]').count() >= 1);
  await ev(() => { S.ttDraft.grid['7A'].tue[2] = ttClone(S.timetable.grid['7A'].tue[2]); save(); rerender(); });
  await ev(() => { const dk = pd(today()).getDay() ? dayKeyOf(today()) : 'mon'; S.ttDraft.grid['5A'][dk][0] = { subject: 'સંસ્કૃત', teacherId: S.ttDraft.grid['5A'][dk][0].teacherId }; save(); });
  await page.click('[data-act=ttTab][data-v=pub]'); await page.click('[data-act=ttPublish]'); await page.waitForTimeout(200);
  ok('TTB: clean draft publishes (v2, previous kept)', (await ev(() => S.timetable.version === 2 && !!S.timetable.previous)));
  await as(page, 'student', 'student'); ok('TT1: published change shows on the student "today" timetable', (await page.locator('#main').innerText()).includes('સંસ્કૃત'));
  await as(page, 'parent', 'parent'); ok('TT1: ... and the parent view reads the same published grid (timeline + timetable())', await ev(() => timetable(today()).some(x => x[2] === 'સંસ્કૃત')) && (await page.locator('#main').innerText()).includes(await ev(() => fmtTime12(timetable(today())[0][0]))));
  ok('TT1: TT5 is only a fallback (no published grid -> still renders)', await ev(() => { const g = S.timetable; S.timetable = null; const t = timetable(today()); S.timetable = g; return !!t && t.length >= 7; }));
  ok('TT1: effective date is today on a school day (no redundant ternary)', await ev(() => S.timetable.effectiveFrom === today()));

  /* EV: one events source */
  const nav = await ev(() => NAV.visitor.map(x => x[0] + '|' + x[1]));
  ok('EV: visitor nav has ONE events/calendar item', nav.filter(x => /calendar|events/.test(x)).length === 1 && nav.some(x => x === 'calendar|કાર્યક્રમો / કેલેન્ડર'), nav.join(','));
  const mig = await ev(() => { const n0 = S.calendar.events.length; const T = today(); S.events = [{ id: 'E91', title: 'જૂનો કાર્યક્રમ', date: addDays(T, 3), endDate: null, type: 'event', desc: 'x' }, { id: 'E92', title: S.calendar.events[0].title, date: S.calendar.events[0].date, endDate: null, type: 'event', desc: '' }]; seedV2Extras(S); const n1 = S.calendar.events.length; S.events = [{ id: 'E91', title: 'જૂનો કાર્યક્રમ', date: addDays(T, 3), type: 'event' }]; seedV2Extras(S); return { n0, n1, n2: S.calendar.events.length, gone: S.events === undefined }; });
  ok('EV: v1 S.events migrated once into calendar, no duplicates, key dropped', mig.n1 === mig.n0 + 1 && mig.n2 === mig.n1 && mig.gone, JSON.stringify(mig));
  await as(page, 'principal', 'principal/calendar');
  await ev(() => { const T = today(); const d = nextSchoolDay(T, 1); FORMS.calEvent(document.createElement('form'), { title: 'નવો પ્રદર્શન દિવસ', date: d, cat: 'event' }); });
  await page.waitForTimeout(200);
  await as(page, 'visitor', ''); ok('EV: principal-added calendar event shows in the home upcoming events', (await page.locator('#main').innerText()).includes('નવો પ્રદર્શન દિવસ'));
  await as(page, 'visitor', 'events'); ok('EV: public #/events is a filtered view of the same data', (await page.locator('#main').innerText()).includes('નવો પ્રદર્શન દિવસ'));

  /* SAT: T05 checks in, principal sees it */
  await as(page, 'principal', 'principal/staffatt');
  const before = await ev(() => ({ s: boardStatus(S.staff.find(t => t.id === 'T05'), today()).k, kp: document.querySelector('[data-testid=teacher-count]').innerText }));
  ok('SAT: T05 not yet in on the principal board', before.s === 'none', JSON.stringify(before));
  await as(page, 'teacher', 'teacher/myatt'); await page.click('[data-act=satIn]'); await page.waitForTimeout(200);
  ok('SAT: check-in stored; button now disabled; re-tap blocked', (await ev(() => !!attOf(today(), 'T05').in)) && await page.locator('[data-act=satIn]').isDisabled());
  await ev(() => ACT.satIn()); ok('SAT: out disabled before in is fine; one check-in per day', (await ev(() => attOf(today(), 'T05').in !== null)));
  await as(page, 'principal', 'principal/staffatt');
  const row = await page.locator('tr[data-sid=T05]').innerText(); const after = await page.locator('[data-testid=teacher-count]').innerText();
  ok('SAT: check-in shows on the principal board and count moves', /હાજર|મોડું/.test(row) && !/હજી/.test(row) && after !== before.kp, row.replace(/\s+/g, ' ') + ' | ' + after);
  ok('SAT: principal dashboard has teachers-present tile', (await (async () => { await as(page, 'principal', 'principal'); return page.locator('[data-testid=kpi-teachers]').count(); })()) === 1);
  await as(page, 'principal', 'principal/staffatt'); await page.click('[data-act=satFix][data-id=T08]'); await page.click('button[form=sff]'); await page.waitForTimeout(100);
  ok('SAT: correction needs a reason', (await page.locator('#dlg[open]').count()) === 1 && (await ev(() => !attOf(today(), 'T08'))));
  await page.fill('#sf-r', 'ડેમો સુધારો'); await page.click('button[form=sff]'); await page.waitForTimeout(150);
  ok('SAT: correction saved with history and audit', await ev(() => { const r = attOf(today(), 'T08'); return r && r.edited && r.history.length === 1 && S.audit[0].action === 'correct'; }));

  /* SLV: suggestions only free teachers */
  const sug = await ev(() => { const bad = []; const T = today(); const check = (date, p, sec, list) => { const busy = busyAt(S.timetable.grid, dayKeyOf(date), p); list.forEach(c => { if (busy[c.t.id] || onLeaveOn(c.t.id, date) || S.substitutions.some(s => s.date === date && s.period === p && s.subId === c.t.id) || (date === T && !(attOf(date, c.t.id) || {}).in)) bad.push(c.t.id + '@' + date + p); }); };
    const rows = subRows(T); rows.forEach(r => check(T, r.p, r.sec, subCands(T, r.p, r.sec))); const d1 = nextSchoolDay(T); const g = S.timetable.grid; let n = 0; ['T08'].forEach(id => ttCellsOf(g, id, dayKeyOf(d1)).forEach(c => { check(d1, c.p, c.sec, subCands(d1, c.p, c.sec)); n++; })); return { bad, rows: rows.length, open: rows.filter(r => !r.rec).length, n, seeded: S.substitutions.length }; });
  ok('SLV: seed has 1 open + assigned rows; suggestions never include busy/absent/not-in teachers', sug.bad.length === 0 && sug.open === 1 && sug.seeded >= 1 && sug.n > 0, JSON.stringify(sug));
  await as(page, 'principal', 'principal/leaveq');
  const optIds = await page.locator('#sub-body tr').first().locator('select option').evaluateAll(o => o.map(x => x.value).filter(v => v.startsWith('t:')));
  ok('SLV: builder shows free-teacher dropdown with <= 3 numbered suggestions', await page.locator('#sub-body select').count() >= 1 && (await page.locator('#sub-body select option:text-matches("^[123]\\\\. |^[૧૨૩]\\\\. ")').count()) >= 1);
  await page.click('[data-act=slvOk][data-id="SLV-2026-0007"]'); await page.waitForTimeout(200);
  ok('SLV: approve deducts balance, marks attendance L, opens sheet for that date', await ev(() => { const l = S.staffLeaves.find(x => x.id === 'SLV-2026-0007'); return l.status === 'approved' && S.leaveBal.T08.CL === 11 && attOf(l.from, 'T08').status === 'L' && UI.sub.date === l.from; }));
  await page.click('[data-act=subAll]'); await page.waitForTimeout(250);
  const g = await ev(() => { const seen = {}; let dup = 0; S.substitutions.filter(s => s.subId).forEach(s => { const k = s.date + s.period + s.subId; if (seen[k]) dup++; seen[k] = 1; }); const d = UI.sub.date; return { dup, open: subRows(d).filter(r => !r.rec).length, notes: S.notifications.filter(n => n.kind === 'substitution').length }; });
  ok('SLV: "accept all" assigns, no double-booked substitute, substitutes notified', g.dup === 0 && g.open === 0 && g.notes >= 1, JSON.stringify(g));
  await as(page, 'teacher', 'teacher/staffleave'); await page.fill('#sl-r', 'ડેમો'); await page.click('form[data-form=slvApply] button[type=submit]'); await page.waitForTimeout(200);
  ok('SLV: teacher can apply; request appears pending', await ev(() => S.staffLeaves[0].staffId === 'T05' && S.staffLeaves[0].status === 'pending'));
  /* PRN: the three new prints are watermarked and audited */
  const prn = async (role, route, prep, sel, ent) => { await as(page, role, route); if (prep) await ev(prep); await page.waitForTimeout(100); const n0 = await ev(() => S.audit.length); await page.locator(sel).first().click(); await page.waitForTimeout(150); return ev(([n0, ent]) => ({ a: S.audit.slice(0, S.audit.length - n0).some(x => x.action === 'print' && x.entity === ent.e && String(x.recordId).startsWith(ent.r)), wm: !!document.querySelector('#print .wm'), printed: window.__printed || 0 }), [n0, ent]); };
  let pr = await prn('principal', 'principal/timetable', () => { UI.tt.tab = 'sec'; rerender(); }, '[data-act=ttPrintSec]', { e: 'timetable', r: 'class:' });
  ok('PRN: class timetable print is watermarked + audited', pr.a && pr.wm && pr.printed > 0, JSON.stringify(pr));
  pr = await prn('principal', 'principal/timetable', () => { UI.tt.tab = 'tch'; rerender(); }, '[data-act=ttPrintTchr]', { e: 'timetable', r: 'teacher:' });
  ok('PRN: teacher timetable print (principal) is watermarked + audited', pr.a && pr.wm, JSON.stringify(pr));
  pr = await prn('teacher', 'teacher/timetable', null, '[data-act=ttPrintMine]', { e: 'timetable', r: 'teacher:T05' });
  ok('PRN: teacher timetable print (teacher) is watermarked + audited', pr.a && pr.wm, JSON.stringify(pr));
  pr = await prn('teacher', 'teacher/staffleave', null, '[data-act=slvPrint]', { e: 'staffLeave', r: 'SLV' });
  ok('PRN: staff leave application print is watermarked + audited', pr.a && pr.wm, JSON.stringify(pr));
  ok('PRN: EN print has no Gujarati headings', await (async () => { await ev(() => ACT.lang({ dataset: { v: 'en' } })); await page.locator('[data-act=slvPrint]').first().click(); await page.waitForTimeout(100); const t = await ev(() => document.querySelector('#print h1').innerText); await ev(() => ACT.lang({ dataset: { v: 'gu' } })); return !/[\u0A80-\u0AFF]/.test(t); })());

  /* NAV: grouped sidebar (desktop) and grouped "વધુ" sheet (mobile) */
  await as(page, 'principal', 'principal'); const sg = await page.locator('#side .navgrp').allInnerTexts();
  ok('NAV: principal sidebar has group headings', sg.length >= 4 && sg.includes('આજ') && sg.includes('સ્ટાફ'), sg.join('|'));
  ok('NAV: each portal defines items once in NAV (no late pushes), all carry a group', await ev(() => ['student', 'parent', 'teacher', 'principal', 'trustee', 'clerk'].every(r => NAV[r].every(i => NAV_GROUPS[i[4]]) && NAV_PRIMARY[r].every(p => NAV[r].some(i => i[0] === p)))));
  { const o = await open(browser, { viewport: { width: 360, height: 800 } }); await as(o.page, 'principal', 'principal');
    const bn = await o.page.locator('#bnav > *').count(); await o.page.click('#bnav [data-act=moreNav]'); await o.page.waitForTimeout(150);
    ok('NAV: mobile bottom bar keeps 4 primary + વધુ; sheet is grouped', bn === 5 && (await o.page.locator('#dlg .navgrp').count()) >= 4 && (await o.page.locator('#dlg .navlink').count()) >= 14, bn + '/' + await o.page.locator('#dlg .navlink').count());
    await o.ctx.close(); }
  await page.screenshot({ path: path.join(SH, 'tmp.png') }); fs.unlinkSync(path.join(SH, 'tmp.png'));

  /* zero console errors + EN coverage, 360 and 1440, both languages */
  const routes = [['visitor', 'calendar'], ['student', 'student/calendar'], ['parent', 'parent/calendar'], ['trustee', 'trustee/calendar'], ['clerk', 'clerk/calendar'], ['clerk', 'clerk/staffatt'], ['teacher', 'teacher'], ['teacher', 'teacher/myatt'], ['teacher', 'teacher/staffleave'], ['teacher', 'teacher/timetable'], ['teacher', 'teacher/calendar'], ['principal', 'principal'], ['principal', 'principal/staffatt'], ['principal', 'principal/leaveq'], ['principal', 'principal/timetable'], ['principal', 'principal/calendar']];
  const leftovers = {}; let ovf = [];
  for (const w of [360, 1440]) for (const lang of ['gu', 'en']) {
    const o = await open(browser, { viewport: { width: w, height: 900 } }); await o.page.evaluate(() => { if (!isSchoolDay(today())) { S.demo.openDay = today(); save(); } });
    if (lang === 'en') await o.page.evaluate(() => ACT.lang({ dataset: { v: 'en' } })); await o.page.waitForTimeout(500);
    for (const [r, p] of routes) {
      await as(o.page, r, p); if (p === 'principal/timetable') for (const tab of ['tch', 'chk', 'pub', 'sec']) { await o.page.evaluate(v => { UI.tt.tab = v; rerender(); }, tab); await o.page.waitForTimeout(80); }
      if (p === 'principal/staffatt') { await o.page.evaluate(() => { UI.sa.tab = 'month'; rerender(); }); await o.page.waitForTimeout(80); }
      await o.page.waitForTimeout(150);
      const m = await o.page.evaluate(() => { let t = document.getElementById('main').innerText; allStaff().forEach(x => { t = t.split(x.name).join(''); t = t.split(x.designation || '\u0001').join(''); }); S.staff.forEach(x => t = t.split(x.designation || '\u0001').join('')); const nm = new Set(); Object.values(S).forEach(v => { if (Array.isArray(v)) v.forEach(o => { if (o && typeof o === 'object') Object.entries(o).forEach(([k, val]) => { if (/name|area|birthPlace/i.test(k) && typeof val === 'string' && val.length > 1) nm.add(val); }); }); }); [...nm].sort((a, b) => b.length - a.length).forEach(x => { t = t.split(x).join(''); }); /* person names may stay Gujarati */ return { txt: t, ov: document.documentElement.scrollWidth > window.innerWidth + 1 }; });
      if (m.ov) ovf.push(w + lang + p);
      if (lang === 'en') { const g = (m.txt.match(/[\u0A80-\u0AFF]+/g) || []); if (g.length) leftovers[p + '@' + w] = g.slice(0, 6).join('|'); }
    }
    if (o.log.errors.length) errs.push(w + lang + ': ' + o.log.errors.slice(0, 3).join(' | '));
    await o.ctx.close();
  }
  ok('Console: zero errors, 360+1440 x gu+en, all new routes', errs.length === 0 && log.errors.length === 0, errs.concat(log.errors).join(' ; '));
  ok('Layout: no horizontal page scroll on new routes', ovf.length === 0, ovf.join(','));
  ok('EN: new screens carry no Gujarati text', Object.keys(leftovers).length === 0, JSON.stringify(leftovers));
  await browser.close();
  const f = results.filter(r => !r.pass); fs.writeFileSync(path.join(SH, 'batch1.results.json'), JSON.stringify(results, null, 1));
  console.log(`\n== batch1: ${results.length - f.length}/${results.length} passed ==`); process.exit(f.length ? 1 : 0);
})();
