import os,sys,glob
from playwright.sync_api import sync_playwright
u=lambda f:'file:///'+os.path.abspath(f'preview/{f}.dc.html').replace('\\','/')
F=sorted(os.path.basename(f)[:-8] for f in glob.glob('preview/Mousse-*.dc.html'));k,n=int(sys.argv[1]),int(sys.argv[2])
SN="()=>[...document.querySelectorAll('[data-r] button')].map(b=>b.outerHTML).join('')"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');pg=b.new_page(viewport={'width':390,'height':844});er=[];pg.on('pageerror',lambda e:er.append(str(e)[:150]))
    for f in F[k::n]:
        if 'Etape' in f or 'Regles' in f: continue
        pg.goto(u(f));pg.wait_for_selector('[data-r]');pg.wait_for_timeout(150);dead=[];tot=0
        if 'Nouvelle' in f: pg.wait_for_timeout(2700)
        for i in range(pg.locator('[data-r] button').count()):
            e=pg.locator('[data-r] button').nth(i);nm=e.get_attribute('aria-label') or e.inner_text()
            if e.evaluate("e=>!!e.closest('[inert],[aria-hidden=true]')"): continue
            tot+=1;a=pg.evaluate(SN);e.dispatch_event('click');pg.wait_for_timeout(35)
            if pg.evaluate(SN)==a: dead.append(nm[:26].replace('\n',' '))
        t=pg.evaluate("document.body.innerText")
        if '{{' in t or 'undefined' in t: print('TROU',f)
        if dead or er: print(f,tot,'sans effet :',dead,er);er.clear()
    b.close()
