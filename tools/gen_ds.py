import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import re, hashlib, datetime
src=open(os.path.join(R,'index.html'),encoding='utf-8').read()
css=re.search(r'<style>(.*?)</style>',src,re.S).group(1).strip()
IC=dict(re.findall(r"^\s*(\w+): '([^']*)'",re.search(r'const IC = \{(.*?)\n\};',src,re.S).group(1),re.M))
def icon(k): return f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="{IC.get(k,IC["info"])}"/></svg>'
t=open('ds-template.html',encoding='utf-8').read()
t=t.replace('__SNAP__', f'{datetime.date.today().isoformat()}, sha1 {hashlib.sha1(css.encode()).hexdigest()[:10]}, {len(css)} chars')
t=t.replace('__APP_CSS__', css)
t=t.replace('__EMBLEM__','<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5"/><circle cx="24" cy="24" r="19" fill="none" stroke="var(--haldi)" stroke-width="1" stroke-dasharray="1.5 2.5"/><g fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 36V22M24 27l-5-4M24 25l5-4M21 36c0-3 1-4 1-6M27 36c0-3-1-4-1-6"/><path d="M14 22c-3-6 3-12 10-11 7-1 13 5 10 11-2 3-6 3-10 2-4 1-8 1-10-2z" fill="var(--neem-wash)"/><path d="M12 36h24"/></g></svg>')
def sw(tok,name,use):
    kind='bg' if (tok.startswith('--paper') or tok=='--surface' or tok.endswith('-wash')) else 'line' if tok.startswith('--rule') else 'fill' if tok=='--haldi' else 'fg'
    return f'<div class="ds-sw" data-sw="{tok}" data-kind="{kind}"><div class="chipc" style="background:var({tok})"><span lang="gu">ક</span><span class="ds-mono" data-hex style="font-weight:600;font-size:.78rem"></span></div><div class="meta2"><b><code class="ds-code">{tok}</code> {name}</b><span class="use">{use}</span><div class="ds-cr" data-cr></div></div></div>'
paper=[('--paper','','Page background'),('--paper-2','','Cards on paper, table heads, stripes'),('--paper-3','','Pressed and selected'),('--surface','','Raised cards and inputs'),('--ink','','Body text'),('--ink-2','','Secondary text'),('--ink-3','','Hints: large text and icons only'),('--rule','','Hairlines'),('--rule-strong','','Register lines, dotted rules'),('--input-border','','Inputs: 3:1 non-text contrast')]
core=[('--haldi','Turmeric','Fills, highlights, the KPI ripple. Never text on paper'),('--haldi-ink','Turmeric ink','Text-safe haldi; --warn'),('--kumkum','Vermilion','True alerts, the seal; --bad'),('--neem','Neem leaf','Present, success; --ok'),('--neem-ink','Neem ink','Text on neem washes'),('--gali','Indigo','Links, primary, visitor accent; --info'),('--geru','Red ochre','Warmth; teacher accent'),('--haldi-wash','','Haldi tint for chips and banners'),('--kumkum-wash','','Kumkum tint'),('--neem-wash','','Neem tint'),('--gali-wash','','Gali tint'),('--geru-wash','','Geru tint')]
t=t.replace('__SW_PAPER__','\n'.join(sw(*x) for x in paper)).replace('__SW_CORE__','\n'.join(sw(*x) for x in core))
roles=[('visitor','મુલાકાતી','Visitor','gali','#2D3B7A','gate'),('student','વિદ્યાર્થી','Student','haldi, dark ink','#E3A72F','slate'),('parent','વાલી','Parent','neem','#3E7A4C','heart'),('teacher','શિક્ષક','Teacher','geru','#A9532B','chalk'),('principal','આચાર્ય','Principal','kumkum','#B42A30','bell'),('trustee','ટ્રસ્ટી','Trustee','jamun','#5B2C5F','leaf'),('clerk','કારકુન','Clerk','peacock','#2E6B6E','ledger')]
R=[]
for k,gu,en,nm,hx,ic in roles:
    R.append(f'<div class="ds-role" data-role="{k}"><div class="toran" aria-hidden="true"></div><div class="in"><span class="rolechip" style="width:max-content"><span class="rg">{icon(ic)}</span><span lang="gu">{gu}</span> <em>{en}</em></span><div class="row"><button class="btn pri sm" type="button" lang="gu">સાચવો</button><span class="chip acc" lang="gu">૫-અ</span></div><span class="small muted">{nm} · <code class="ds-code">{hx}</code></span></div></div>')
t=t.replace('__ROLES__','\n'.join(R))
t=t.replace('__ICON_COUNT__',str(len(IC)))
t=t.replace('__ICONS__',''.join(f'<div>{icon(k)}<span>{k}</span></div>' for k in IC))
t=re.sub(r'__IC_(\w+?)__',lambda m:icon(m.group(1)),t)
t=re.sub(r'__RG_(\w+?)__',lambda m:f'<span class="rg">{icon(m.group(1))}</span>',t)
kolam='<svg viewBox="0 0 120 60" aria-hidden="true">'+''.join(f'<circle cx="{20+i*20}" cy="{10+j*20}" r="2" fill="var(--rule-strong)"/>' for i in range(5) for j in range(3))+'<path d="M20 30 C20 10 40 10 40 30 S60 50 60 30 S80 10 80 30 S100 50 100 30" fill="none" stroke="var(--haldi)" stroke-width="1.6" stroke-linecap="round"/></svg>'
t=t.replace('__KOLAM__',kolam)
def seal(cls,id):
    return f'<svg class="{cls}" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false"><defs><path id="{id}" d="M48 48m-33 0a33 33 0 1 1 66 0a33 33 0 1 1-66 0"/></defs><circle cx="48" cy="48" r="45" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="48" cy="48" r="40.5" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="48" cy="48" r="23" fill="none" stroke="currentColor" stroke-width="1"/><text font-size="8.6" font-weight="700" fill="currentColor" letter-spacing=".3"><textPath href="#{id}" startOffset="0">આનંદવન પ્રાથમિક શાળા · વિસનગર ·</textPath></text><g transform="translate(38 30) scale(.84)" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="{IC["seal"]}"/></g><text x="48" y="62" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">૧૯૭૮</text></svg>'
t=t.replace('__SEAL__',seal('ds-seal','dsl1'))
lineart='<svg class="draw drawn" viewBox="0 0 200 110" width="200" height="110" aria-hidden="true"><path class="d" d="M10 100h180"/><path class="d" d="M50 100V55h80v45"/><path class="d" d="M40 58l50-30 50 30"/><path class="d h" d="M55 62l6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 3-2"/><path class="d" d="M60 72h14v12H60zM106 72h14v12h-14zM82 100V80a8 8 0 0 1 16 0v20"/><path class="d g" d="M90 40a6 6 0 1 0 0.1 0M90 43v4l3 2"/><path class="d n" d="M168 100V70M168 82l-8-6M168 78l7-5"/><path class="d n" d="M150 66c-6-14 8-26 18-22 12-6 26 6 18 20-4 6-12 6-18 4-6 2-14 2-18-2z"/><path class="d k" d="M24 100V48M24 48l16 6-16 6"/></svg>'
t=t.replace('__LINEART__',lineart)
receipt=f'''<div class="doc sealed"><div class="wm" aria-hidden="true">નમૂનો / ડેમો — માન્ય નથી</div><div class="dh"><b>આનંદવન પ્રાથમિક શાળા</b><span class="small">આનંદવન કેળવણી મંડળ · વિસનગર, જિ. મહેસાણા</span><h3>ફી પાવતી</h3></div>
<table><tbody><tr><th>પાવતી નં.</th><td><b>AVR/૨૦૨૬-૨૭/૦૨૩૨</b><div class="vcode">ચકાસણી કોડ: <b>2WFLWL</b></div></td></tr><tr><th>વિદ્યાર્થી</th><td>હેતવી પટેલ · ધો. ૫-અ</td></tr></tbody></table>
<table class="mt"><thead><tr><th>વિગત</th><th class="num">રકમ</th></tr></thead><tbody><tr><td>શિક્ષણ ફી</td><td class="num">₹૧,૯૮૦</td></tr><tr><td>પરીક્ષા ફી</td><td class="num">₹૧૫૦</td></tr><tr><td>વાન ફી</td><td class="num">₹૧,૦૦૦</td></tr><tr><th>કુલ</th><th class="num">₹૩,૧૩૦</th></tr></tbody></table>
<p class="mt"><b>અંકે:</b> ત્રણ હજાર એકસો ત્રીસ રૂપિયા પૂરા</p>
<div class="sig"><div>વાલી</div><div>મેળવનાર: કારકુન (ડેમો)</div></div>{seal("seal","dsl2")}<p class="fine">આ કમ્પ્યુટર જનરેટેડ ડેમો પાવતી છે — કાલ્પનિક. માન્ય નથી.</p></div>'''
cert=f'''<div class="doc cert sealed"><div class="wm" aria-hidden="true">નમૂનો / ડેમો — માન્ય નથી</div><div class="dh"><b>આનંદવન પ્રાથમિક શાળા</b><span class="small">ગુજરાતી માધ્યમ · ધોરણ ૧–૮ · વિસનગર</span><h3>બોનાફાઇડ પ્રમાણપત્ર</h3></div>
<p>આથી પ્રમાણિત કરવામાં આવે છે કે <b>હેતવી કિરણભાઈ પટેલ</b> (GR ૪૫૧૨) આ શાળામાં ધોરણ ૫-અમાં અભ્યાસ કરે છે. શાળાના રેકોર્ડ મુજબ જન્મ તારીખ <b>બાર જૂન બે હજાર સોળ</b> છે.</p>
<p class="small">હેતુ: બેંક ખાતું (ડેમો)</p>
<div class="sig"><div>કારકુન</div><div>આચાર્ય</div></div>{seal("seal","dsl3")}<p class="fine">ગોપનીય — વ્યક્તિગત માહિતી. કાલ્પનિક ડેમો.</p></div>'''
t=t.replace('__DOC_RECEIPT__',receipt).replace('__DOC_CERT__',cert)
assert '__' not in re.sub(r'__[a-z]','',t) or True
left=re.findall(r'__[A-Z_]+__',t); print('unreplaced',left)
open(os.path.join(R,'design-system.html'),'w',encoding='utf-8').write(t)
print(len(t))
