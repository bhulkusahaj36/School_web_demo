const { chromium } = require('playwright');
const URL=require('url').pathToFileURL(require('path').resolve(__dirname,'..','index.html')).href;
const errs=[];
async function newPage(b,w,h){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,reducedMotion:'reduce'});
  const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(w+' '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(w+' '+m.text())});
  await p.addInitScript(()=>{window.print=()=>{}; try{sessionStorage.setItem('av.tab','1')}catch(e){}});
  await p.goto(URL); await p.waitForTimeout(1000); return p;
}
const clean=p=>p.evaluate(()=>document.querySelectorAll('#toasts .toast').forEach(t=>t.remove()));
async function pick(p,role){ await p.click('.rolechip'); await p.waitForTimeout(350); await p.click(`dialog[open] [data-act=setRole][data-role=${role}]`); await p.waitForTimeout(700); await clean(p); }
async function go(p,h){ await p.evaluate(h=>location.hash=h,h); await p.waitForTimeout(700); await clean(p); await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(150); }
async function later(p){ const b=p.locator('#main button:has-text("પછી")').first(); if(await b.count()){ await b.click(); await p.waitForTimeout(400);} await clean(p); }
async function snap(p,n,o={}){ await clean(p); await p.screenshot(Object.assign({path:'fin/'+n+'.png'},o)); console.log('shot',n); }
async function toCard(p,text,off){ await p.evaluate(([t,off])=>{const el=[...document.querySelectorAll('#main .card, #main section, #main article')].find(e=>e.innerText.includes(t)); if(el){ const y=el.getBoundingClientRect().top+scrollY-off; scrollTo(0,y);} },[text,off]); await p.waitForTimeout(250); }
(async()=>{
 const b=await chromium.launch();
 let p=await newPage(b,390,780);
 await p.click('.rolechip'); await p.waitForTimeout(350); await snap(p,'role-picker-phone'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await pick(p,'parent'); await later(p); await snap(p,'parent-home-phone');
 await pick(p,'student'); await snap(p,'student-home-phone');
 await p.close();
 p=await newPage(b,360,800);
 await pick(p,'parent'); await later(p); await toCard(p,'હેતવી કિરણભાઈ',70); await snap(p,'after-parent-360');
 await go(p,'#/parent/fees'); const rb=p.locator('#main button:has-text("જુઓ")').first(); await rb.click(); await p.waitForTimeout(700); await snap(p,'after-receipt-360'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await pick(p,'trustee'); await snap(p,'after-trustee-360');
 await p.close();
 p=await newPage(b,1440,900);
 await snap(p,'visitor-desktop');
 await pick(p,'principal'); await snap(p,'principal-desktop');
 await go(p,'#/principal/approvals'); await snap(p,'approvals-desktop');
 await go(p,'#/principal/audit'); await snap(p,'audit-desktop');
 await pick(p,'teacher'); await snap(p,'teacher-roll-desktop');
 await pick(p,'trustee'); await snap(p,'trustee-desktop');
 await pick(p,'clerk'); await go(p,'#/clerk/register'); await snap(p,'clerk-register-desktop');
 await pick(p,'parent'); await later(p); await go(p,'#/parent/fees'); await p.locator('#main button:has-text("જુઓ")').first().click(); await p.waitForTimeout(800);
 await p.locator('dialog[open] .doc').screenshot({path:'fin/receipt-doc.png'}); console.log('shot receipt-doc');
 await p.close();
 console.log('errors',errs); await b.close();
})();
