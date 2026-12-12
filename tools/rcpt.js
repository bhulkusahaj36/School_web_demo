const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1000,height:1400},deviceScaleFactor:2,reducedMotion:'reduce'}); const p=await ctx.newPage();
 await p.addInitScript(()=>{window.print=()=>{}; try{sessionStorage.setItem('av.tab','1')}catch(e){}});
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'..','index.html')).href); await p.waitForTimeout(900);
 await p.click('.rolechip'); await p.waitForTimeout(300); await p.click('dialog[open] [data-act=setRole][data-role=parent]'); await p.waitForTimeout(600);
 await p.evaluate(()=>location.hash='#/parent/fees'); await p.waitForTimeout(600);
 await p.locator('#main button:has-text("જુઓ")').first().click(); await p.waitForTimeout(700);
 await p.evaluate(()=>{const d=document.querySelector('dialog[open] .doc').cloneNode(true); document.querySelector('dialog[open]').close(); const w=document.createElement('div'); w.id='cap'; w.style.cssText='position:absolute;left:0;top:0;width:640px;padding:24px;background:#FBF6EC;z-index:9999'; w.appendChild(d); document.body.appendChild(w); document.querySelectorAll('#toasts .toast').forEach(t=>t.remove());});
 await p.waitForTimeout(300); await p.locator('#cap').screenshot({path:'fin/receipt-doc.png'}); await b.close();
})();
