/* Real browser QA, using the repository's pinned Playwright. No services or school data. */
const { chromium } = require('playwright');
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url'), zlib=require('node:zlib');
const ROOT=__dirname, OUT=process.env.UI_EVIDENCE||path.join('/tmp','bhulku-ui-evidence');
fs.mkdirSync(OUT,{recursive:true});
let passed=0, shots=0; const failed=[], requests=[], errors=[];
const check=(ok,label)=>{if(ok)passed++;else{failed.push(label);console.error('FAIL',label);}};
const press=(p,a,scope='')=>p.locator(scope+'[data-action="'+a+'"]').click({timeout:5000});
const roles=p=>press(p,'roles','header ');
const tab=(p,a)=>press(p,'tab:'+a,'nav ');
async function gotoRoles(p){await press(p,'mfa');await press(p,'roles','.btn.primary');}
async function snapshot(p,label,large=false){
  check(await p.locator('h1').count()===1,label+' one h1');
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+' no horizontal overflow');
  check(await p.locator('button:visible,input:visible,select:visible').evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>=47.5&&e.getBoundingClientRect().width>=47.5)),label+' 48px target minimum');
  check(await p.locator('main').isVisible(),label+' main visible');
  await p.screenshot({path:path.join(OUT,label+'.jpg'),type:'jpeg',quality:75,fullPage:true});shots++;
  if(large){
    await p.evaluate(()=>document.documentElement.style.fontSize='200%');
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+' 200% no horizontal overflow');
    if(await p.locator('nav button').count()){
      check(await p.locator('nav button').evaluateAll(es=>es.every(e=>getComputedStyle(e).overflowWrap==='normal'&&e.scrollWidth<=e.clientWidth+1)),label+' 200% navigation whole words');
    }
    if(label.endsWith('-360')){await p.screenshot({path:path.join(OUT,label+'-200pct.jpg'),type:'jpeg',quality:70,fullPage:true});shots++;}
    await p.evaluate(()=>document.documentElement.style.fontSize='');
  }
}
async function pageOf(browser,w,lang){
  const p=await browser.newPage({viewport:{width:w,height:w===360?800:960},offline:true});
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  p.on('pageerror',e=>errors.push(e.name));
  await p.goto(pathToFileURL(path.join(ROOT,'index.html')).href);
  if(lang==='en')await press(p,'language');
  check(await p.locator('html').getAttribute('lang')===lang,'document language '+lang);
  return p;
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})});
 try{
  for(const w of [360,768,1440])for(const lang of ['gu','en']){
    const p=await pageOf(browser,w,lang),suffix=lang+'-'+w;
    await snapshot(p,'signin-'+suffix,true);
    await press(p,'activate');await snapshot(p,'activation-'+suffix,true);await press(p,'signin');
    await press(p,'recover');await snapshot(p,'recovery-'+suffix,true);await press(p,'signin');
    await press(p,'mfa');await snapshot(p,'mfa-'+suffix,true);await press(p,'roles','.btn.primary');await snapshot(p,'role-picker-'+suffix,true);
    for(const [role,tabs] of [['teacher',['classes','pending']],['principal',['classes','pending']],['parent',['requests','account']],['office',['students','account']]]){
      await press(p,'role:'+role);await snapshot(p,role+'-'+suffix,true);
      for(const t of tabs){await tab(p,t);await snapshot(p,role+'-'+t+'-'+suffix,true);}
      await roles(p);
    }
    await p.close();
  }
  const p=await pageOf(browser,360,'en');
  check(await p.locator('input:not([readonly])').count()===0,'no credential entry');
  await press(p,'activate');check(await p.locator('input[readonly]').count()===4,'activation fixed fields');
  await press(p,'signin');await press(p,'recover');check(await p.locator('input[readonly]').count()===4,'recovery fixed fields');
  await press(p,'signin');await gotoRoles(p);await press(p,'role:teacher');await tab(p,'classes');
  check(await p.locator('[aria-pressed=true]').count()===0,'no default marks');
  check(await p.locator('[data-action=send]').isDisabled(),'incomplete submission disabled');
  for(let i=0;i<6;i++)await press(p,'mark:'+i+':'+(i===2?'leave':'present'));
  check(await p.locator('[aria-pressed=true]').count()===6,'all explicitly marked');
  check(await p.evaluate(()=>document.activeElement?.dataset.action==='mark:5:present'),'mark focus restored after render');
  await press(p,'save');check((await p.locator('main').innerText()).includes('Saved in this preview only'),'local draft status');
  await press(p,'mark:2:leave');await press(p,'fail');
  check(await p.locator('[aria-pressed=true]').count()===6,'failed send retains marks');await snapshot(p,'teacher-failed-send-en-360');
  await press(p,'send');check((await p.locator('main').innerText()).includes('no server receipt'),'not real receipt');
  check(await p.locator('[data-action=send]').isDisabled(),'cannot resend');await snapshot(p,'teacher-submitted-preview-en-360');
  await roles(p);await press(p,'role:teacher');await tab(p,'classes');check(await p.locator('[aria-pressed=true]').count()===0,'role resets sample state');
  await roles(p);await press(p,'role:principal');await press(p,'calendar');
  check((await p.locator('main').innerText()).includes('not configured'),'missing calendar distinguished');await snapshot(p,'principal-no-calendar-en-360');
  await tab(p,'classes');check((await p.locator('main').innerText()).includes('not configured'),'calendar classes');
  await tab(p,'pending');check((await p.locator('main').innerText()).includes('not configured'),'calendar pending');
  await roles(p);await press(p,'role:parent');await p.selectOption('[data-action=child]','1');
  check((await p.locator('main').innerText()).includes('Not recorded'),'not recorded distinct from absent');
  await tab(p,'requests');await press(p,'request');check((await p.locator('main').innerText()).includes('Nothing was submitted'),'leave preview no submission');
  await p.selectOption('[data-action=child]','0');check(await p.locator('[data-action=request]').isEnabled(),'child change clears sample request');
  await roles(p);await press(p,'role:office');await tab(p,'account');check((await p.locator('main').innerText()).includes('no self-approval'),'office independent approval');
  check(await p.evaluate(()=>{try{return localStorage.length===0&&sessionStorage.length===0;}catch(e){return e.name==='SecurityError';}}),'no writable saved browser data');
  await p.keyboard.press('Tab');check(await p.evaluate(()=>document.activeElement!==document.body),'keyboard focus');
  check(!requests.length,'zero HTTP(S) requests');check(!errors.length,'zero page errors');
  await p.close();
 }finally{await browser.close();}
 const files=['index.html','ui.css','ui.js'].map(n=>fs.readFileSync(path.join(ROOT,n))),raw=files.reduce((n,b)=>n+b.length,0),gzip=files.reduce((n,b)=>n+zlib.gzipSync(b,{level:9}).length,0);
 check(raw<=102400&&gzip<=30720,'source size budget');
 const report={passed,failed,screenshots:shots,raw,gzip,networkRequests:requests.length,pageErrors:errors.length};
 fs.writeFileSync(path.join(OUT,'results.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report));if(failed.length)process.exitCode=1;
})().catch(e=>{console.error('Browser suite stopped:',e.message);process.exitCode=1;});
