import os
from playwright.sync_api import sync_playwright
u=lambda f:'file:///'+os.path.abspath(f'preview/{f}.dc.html').replace('\\','/')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');pg=b.new_page(viewport={'width':390,'height':844});er=[];pg.on('pageerror',lambda e:er.append(str(e)[:150]))
    go=lambda f:(pg.goto(u(f)),pg.wait_for_selector('[data-r]'),pg.wait_for_timeout(300))
    st="[...document.querySelectorAll('[data-r] button[aria-label^=\"Noter\"] stop:first-child')].map(e=>e.getAttribute('offset')).join(' ')+' | '+[...document.querySelectorAll('[data-r] b')].filter(e=>getComputedStyle(e).fontSize=='39px').map(e=>e.textContent)"
    for f in ('Mousse-Fiche','Mousse-FicheSansNote'):
        go(f);print(f,pg.evaluate(st));pg.click('button[aria-label="Noter 3 sur 5"]');print('3 :',pg.evaluate(st));pg.click('button[aria-label="Noter 3 sur 5"]');print('retouche :',pg.evaluate(st));pg.screenshot(path=f'work/a_{f}.png');pg.click('text=Retirer');print('retirer :',pg.evaluate(st));pg.click('button[aria-label="Aimer"]');print('coeur',pg.evaluate("document.querySelector('button[aria-label=Aimer] path').getAttribute('fill')"))
        pg.mouse.move(195,600);pg.mouse.wheel(0,900);pg.wait_for_timeout(300);pg.screenshot(path=f'work/b_{f}.png')
        L=pg.locator('a:has-text("Supprimer")');L.click();pg.wait_for_selector('[data-r] h2');print(pg.url.split('/')[-1])
    go('Mousse-Collection')
    for n in ('Brunes','Blondes','Toutes'):
        pg.click(f'button:has-text("{n}")');pg.wait_for_timeout(120);print(n,pg.evaluate("[...document.querySelectorAll('a[aria-label*=note]')].filter(e=>e.offsetParent).map(e=>e.getAttribute('aria-label').split(',')[0])"))
        if n=='Brunes': pg.screenshot(path='work/a_filtre.png')
    go('Mousse-Scanner');pg.click('text=Taper le code');pg.wait_for_timeout(500);print(pg.url.split('/')[-1],er);b.close()
