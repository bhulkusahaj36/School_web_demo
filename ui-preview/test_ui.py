"""Local visual/interaction smoke test. Python Playwright + installed Chromium.
python3 ui-preview/test_ui.py
Evidence screenshots are written to UI_EVIDENCE (default /tmp/bhulku-ui-evidence).
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, gzip
ROOT=Path(__file__).resolve().parent
OUT=Path(os.getenv("UI_EVIDENCE","/tmp/bhulku-ui-evidence")); OUT.mkdir(parents=True,exist_ok=True)
URL=(ROOT/"index.html").as_uri()
passed=0
def check(condition,label):
    global passed
    assert condition,label
    passed+=1
def press(p,a):
    p.locator('[data-action="'+a+'"]').click()
def goto_roles(p):
    press(p,"mfa"); press(p,"roles")
def view(p,label):
    check(p.locator("h1").count()==1,label+" single heading")
    check(p.evaluate("document.documentElement.scrollWidth <= innerWidth"),label+" horizontal overflow")
    check(p.locator("button:visible").evaluate_all("(bs)=>bs.every(b=>b.getBoundingClientRect().height>=47.5)"),label+" targets")
    check(p.locator("main").is_visible(),label+" main visible")
    p.screenshot(path=str(OUT/(label+".jpg")),type="jpeg",quality=78,full_page=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
    external=[]; errors=[]
    for w in (360,768,1440):
      for lang in ("gu","en"):
        page=browser.new_page(viewport={"width":w,"height":800 if w==360 else 960},offline=True)
        page.on("request", lambda r: external.append(r.url) if r.url.startswith(("http:","https:")) else None)
        page.on("pageerror", lambda e:errors.append(str(e)))
        page.goto(URL)
        if lang=="en":press(page,"language")
        check(page.locator("html").get_attribute("lang")==lang,"locale")
        view(page,f"signin-{lang}-{w}")
        goto_roles(page)
        for role in ("teacher","principal","parent","office"):
            press(page,"role:"+role)
            view(page,f"{role}-{lang}-{w}")
            page.evaluate("document.documentElement.style.fontSize='200%'")
            check(page.evaluate("document.documentElement.scrollWidth <= innerWidth"),role+" 200% no overflow")
            page.evaluate("document.documentElement.style.fontSize=''")
            press(page,"roles")
        page.close()
    p=browser.new_page(viewport={"width":360,"height":800},offline=True)
    p.on("request", lambda r:external.append(r.url) if r.url.startswith(("http:","https:")) else None)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(URL); press(p,"language")
    check(p.locator("input:not([readonly])").count()==0,"no credential entry")
    press(p,"activate");check(p.locator("input[readonly]").count()==4,"activation preview")
    press(p,"signin");press(p,"recover");check(p.locator("input[readonly]").count()==4,"recovery preview")
    press(p,"signin");goto_roles(p);press(p,"role:teacher");press(p,"tab:classes")
    check(p.locator('[aria-pressed=true]').count()==0,"no default marks")
    check(p.locator('[data-action=send]').is_disabled(),"incomplete cannot send")
    for i in range(6):press(p,f"mark:{i}:"+("leave" if i==2 else "present"))
    check(p.locator('[aria-pressed=true]').count()==6,"all explicitly marked")
    press(p,"save");check("Saved in this preview only" in p.locator("main").inner_text(),"local status")
    press(p,"mark:2:leave");press(p,"fail")
    check(p.locator('[aria-pressed=true]').count()==6,"failed send retains marks")
    press(p,"send");check("no server receipt" in p.locator("main").inner_text(),"not real receipt")
    check(p.locator('[data-action=send]').is_disabled(),"cannot resend")
    press(p,"roles");press(p,"role:teacher");press(p,"tab:classes")
    check(p.locator('[aria-pressed=true]').count()==0,"role resets fictional state")
    press(p,"roles");press(p,"role:principal");press(p,"calendar")
    check("not configured" in p.locator("main").inner_text(),"missing calendar distinguished")
    press(p,"tab:classes");check("not configured" in p.locator("main").inner_text(),"missing calendar in classes")
    press(p,"tab:pending");check("not configured" in p.locator("main").inner_text(),"missing calendar in pending work")
    press(p,"roles");press(p,"role:parent")
    p.select_option('[data-action=child]',"1");check("Not recorded" in p.locator("main").inner_text(),"child not marked vs absent")
    press(p,"tab:requests");press(p,"request");check("Nothing was submitted" in p.locator("main").inner_text(),"leave preview no submission")
    p.select_option('[data-action=child]',"0");check(p.locator('[data-action=request]').is_enabled(),"child change clears sample request")
    press(p,"roles");press(p,"role:office");press(p,"tab:account")
    check("no self-approval" in p.locator("main").inner_text(),"office independent approval")
    check(p.evaluate("localStorage.length === 0 && sessionStorage.length === 0"),"no browser storage")
    p.keyboard.press("Tab");check(p.evaluate("document.activeElement !== document.body"),"keyboard focus")
    check(not external,"zero external requests")
    check(not errors,"zero JS errors")
    browser.close()
raw=sum((ROOT/x).stat().st_size for x in ("index.html","ui.css","ui.js"))
gz=sum(len(gzip.compress((ROOT/x).read_bytes(),compresslevel=9)) for x in ("index.html","ui.css","ui.js"))
check(raw<=100*1024 and gz<=30*1024,"preview source budget")
print(f"PASS {passed} assertions; 30 screenshots; {raw} raw bytes, {gz} gzip-9 bytes (3 files).")
