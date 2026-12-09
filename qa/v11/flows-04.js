// V11-04 approvals inbox AC (called from flows.js)
module.exports = async (browser, L) => {
  const { ctx, page, log } = await L.open(browser);
  await L.as(page, 'principal', 'principal');
  const badge = await page.evaluate(() => { const a = document.querySelector('.bnav a[href="#/principal/approvals"] .nbadge'); return a ? toAscii(a.textContent) : '0'; });
  const nav2 = await page.evaluate(() => [...document.querySelectorAll('.bnav a')].map(a => a.getAttribute('href'))[1]);
  L.ok('04 મંજૂરીઓ is bottom-bar slot 2 with count badge', nav2 === '#/principal/approvals' && +badge >= 4, nav2 + ' badge=' + badge);
  L.ok('04 dashboard tile "મંજૂરી બાકી N" links to inbox', await page.locator('#main a.kpi[href="#/principal/approvals"]').count() === 1);
  const per = {};
  for (const k of ['adm', 'conc', 'job', 'priv']) { await L.as(page, 'principal', 'principal/approvals?k=' + k); per[k] = await page.locator('#main li.appr').count(); }
  L.ok('04 AC1 badge ≥ 4 and each filter chip returns ≥ 1 card', Object.values(per).every(n => n >= 1), JSON.stringify(per));
  /* AC2: 2 taps from #/principal */
  await L.as(page, 'principal', 'principal');
  const cid = await page.evaluate(() => S.concessions.find(c => c.status === 'pending').id);
  await page.click('.bnav a[href="#/principal/approvals"]'); await page.waitForTimeout(150);
  await page.click(`#main [data-act=apprOk][data-id="${cid}"]`); await page.waitForTimeout(150);
  L.ok('04 AC2 concession approved in 2 taps from #/principal', await page.evaluate(id => S.concessions.find(c => c.id === id).status === 'approved', cid));
  L.ok('04 decision collapses the card + toast with "પાછું લો"', await page.locator(`#main li.appr[data-id="${cid}"]`).count() === 0 && await page.locator('#toasts [data-act=apprUndo]').count() === 1);
  await L.shot(page, 'v04-undo-toast-360');
  /* AC3 undo */
  const b0 = +(await page.evaluate(() => toAscii((document.querySelector('.bnav .nbadge') || {}).textContent || '0')));
  await page.click('#toasts [data-act=apprUndo]'); await page.waitForTimeout(150);
  const b1 = +(await page.evaluate(() => toAscii((document.querySelector('.bnav .nbadge') || {}).textContent || '0')));
  L.ok('04 AC3 "પાછું લો" within 5 s restores pending and the badge count', await page.evaluate(id => S.concessions.find(c => c.id === id).status === 'pending', cid) && b1 === b0 + 1, b0 + '→' + b1);
  /* approve again, clerk sees it */
  await page.click(`#main [data-act=apprOk][data-id="${cid}"]`); await page.waitForTimeout(5200);
  L.ok('04 undo expires after 5 s', await page.locator('#toasts [data-act=apprUndo]').count() === 0);
  await L.as(page, 'clerk', 'clerk/concessions');
  const ct = await L.main(page);
  L.ok('04 AC2 clerk #/clerk/concessions shows it approved', /મંજૂર/.test(ct) && await page.evaluate(id => S.concessions.find(c => c.id === id).status === 'approved', cid));
  /* AC4 reject needs reason */
  await L.as(page, 'principal', 'principal/approvals?k=job');
  const jid = await page.locator('#main li.appr').first().getAttribute('data-id');
  await page.click(`#main [data-act=apprRejOpen][data-id="${jid}"]`);
  const dis = await page.locator(`#main [data-act=apprReject][data-id="${jid}"]`).isDisabled();
  L.ok('04 reason input maxlength 140', (await page.getAttribute('#rj-' + jid, 'maxlength')) === '140');
  await page.fill('#rj-' + jid, 'QA: અનુભવ અપૂરતો');
  const en = await page.locator(`#main [data-act=apprReject][data-id="${jid}"]`).isEnabled();
  await page.click(`#main [data-act=apprReject][data-id="${jid}"]`); await page.waitForTimeout(150);
  const r = await page.evaluate(id => ({ st: S.applications.find(a => a.id === id).status, log: S.log.slice(0, 3).map(l => l.text).join(' | ') }), jid);
  L.ok('04 AC4 reject: button disabled with empty reason', dis && en);
  L.ok('04 AC4 reject with reason → status rejected, reason in log', r.st === 'rejected' && /QA: અનુભવ અપૂરતો/.test(r.log), JSON.stringify(r));
  L.ok('04 decision writes audit(edit)', (await page.evaluate(() => S.audit[0].action)) === 'edit');
  /* AC5 batch */
  await L.as(page, 'principal', 'principal/approvals?k=adm');
  const pre = await page.evaluate(() => S.enquiries.filter(e => e.status === 'principal_review').map(e => ({ id: e.id, full: enqDocs(e).got === enqDocs(e).n })));
  await page.click('#main [data-act=apprBatch]'); await page.waitForTimeout(150);
  const listed = await page.locator('#dlg .list li').count();
  await page.click('#dlg [data-act=apprBatchGo]'); await page.waitForTimeout(150);
  const post = await page.evaluate(ids => ids.map(x => S.enquiries.find(e => e.id === x.id).status), pre);
  L.ok('04 AC5 batch approve (review dialog) changes only enquiries with all documents', pre.some(x => !x.full) && listed === pre.filter(x => x.full).length && pre.every((x, i) => post[i] === (x.full ? 'approved' : 'principal_review')), JSON.stringify({ pre, post, listed }));
  /* composer */
  await L.as(page, 'principal', 'principal/notices');
  const aud = await page.evaluate(() => [...document.querySelectorAll('form[data-form=notice] input[name=audience]:checked')].map(i => i.value));
  L.ok('04 composer: students unticked by default; preset chips present', !aud.includes('student') && await page.locator('#main [data-act=audPreset]').count() === 4, aud.join(','));
  await page.click('#main [data-act=audPreset][data-v=staff]');
  L.ok('04 composer preset "સ્ટાફ" ticks staff audiences', (await page.evaluate(() => [...document.querySelectorAll('form[data-form=notice] input[name=audience]:checked')].map(i => i.value).sort().join(','))) === 'clerk,teacher,trustee');
  L.ok('04 no console/page errors', !log.errors.length, log.errors.join(' | '));
  await ctx.close();
  const d = await L.open(browser, { viewport: { width: 1440, height: 900 } }); await L.as(d.page, 'principal', 'principal/approvals'); await L.shot(d.page, 'v04-inbox-1440'); await d.ctx.close();
};
