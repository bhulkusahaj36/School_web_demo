'use strict';
const assert=require('node:assert/strict'), path=require('node:path'), fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{});
  try{
    for(const width of [360,768,1440]){
      const context=await browser.newContext({viewport:{width,height:900},timezoneId:'Asia/Kolkata',reducedMotion:'reduce'});
      await context.route(/^https?:\/\//,r=>r.abort());
      const page=await context.newPage(), errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{localStorage.setItem('anandvan.session',JSON.stringify({role:'visitor',dataSaver:'on'}));sessionStorage.setItem('av.tab','1');});
      await page.goto(pathToFileURL(path.resolve(__dirname,'../../index.html')).href);
      for(const lang of ['gu','en']){
        await page.evaluate(lang=>{SES.role='principal';SES.lang=lang;LOCK.locked=false;LOCK.pinOk=true;RESUME=false;document.documentElement.lang=lang;go('principal/inspection');I18N.sync();},lang);
        await page.locator('form[data-form=insUpdate]').first().waitFor();
        assert.equal(await page.locator('form[data-form=insUpdate]').count(),6);
        assert.match(await page.locator('#main h1').innerText(),lang==='gu'?/તપાસની તૈયારી/:/Inspection readiness/);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        const dir=process.env.SCHOOL_SMOKE_SCREENSHOTS;
        if(dir){fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,`inspection-${width}-${lang}.png`),fullPage:true});}
      }
      const form=page.locator('form[data-item=attendance]');
      await form.locator('[name=status]').selectOption('reviewed');
      await form.locator('[name=evidence]').selectOption('record');
      await form.locator('button[type=submit]').click();
      await page.waitForFunction(()=>S.inspectionChecklist?.attendance?.rev===1);
      assert.equal(await form.locator('[name=status]').inputValue(),'reviewed');
      await page.evaluate(()=>{SES.role='teacher';render();});
      assert.equal(await page.locator('form[data-form=insUpdate]').count(),0);
      assert.deepEqual(errors,[]);
      await context.close();
    }
  }finally{await browser.close();}
  console.log('Principal inspection browser: 6 layouts + save + role gate PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
