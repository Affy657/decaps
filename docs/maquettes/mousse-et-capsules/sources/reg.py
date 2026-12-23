import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');pg=b.new_page(viewport={'width':1330,'height':1740});pg.goto('file:///'+os.path.abspath('preview/Mousse-Regles.dc.html').replace('\\','/'));pg.wait_for_selector('[data-r]');pg.wait_for_timeout(700);pg.screenshot(path='work/regles.png')
    print(pg.evaluate("[...document.querySelectorAll('section')].map(s=>[s.querySelector('h2').textContent,s.scrollHeight-s.clientHeight,s.scrollWidth-s.clientWidth]).filter(x=>x[1]>0||x[2]>0)"));b.close()
