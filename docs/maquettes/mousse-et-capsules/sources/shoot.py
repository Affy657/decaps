import sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.abspath('..'))
import shoot_final as S
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from PIL import Image
_open=Image.open
class I:
    def __getattr__(s,k): return getattr(Image,k)
    def open(s,p): return _open(p.replace('shots_final/','shots/'))
S.Image=I()
def go(fs):
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome'); r=[]
        for f in fs:
            pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
            pg.emulate_media(reduced_motion='reduce')
            pg.goto('file:///'+os.path.abspath(f'preview/{f}.dc.html').replace('\\','/'),timeout=20000); pg.wait_for_selector('#dc-root [data-r]');z=pg.evaluate("(()=>{const r=document.querySelector('[data-r]').getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})()");pg.set_viewport_size({'width':z[0],'height':z[1]});pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(350)
            pg.screenshot(path=f'shots/{f}.png'); r.append((f,pg.evaluate(S.CHECK.replace('x-dc>div','[data-r]'))+S.contrast(f,pg.evaluate(S.TXT.replace('x-dc>div','[data-r]'))))); pg.close()
        b.close(); return r
if __name__=='__main__':
    rows=[a.split(',') for a in sys.argv[1:]]; fs=[f for r in rows for f in r]; ch=[fs[i::4] for i in range(4) if fs[i::4]]
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(go,ch):
            for f,o in r: print('##',f); [print('  ',x) for x in o]
    for r in rows:
        ims=[_open(f'shots/{t}.png').convert('RGB') for t in r]; im=Image.new('RGB',(sum(i.width+20 for i in ims)-20,max(i.height for i in ims)),'#777'); x=0
        for i in ims: im.paste(i,(x,0)); x+=i.width+20
        im.resize((round(im.width*.6),round(im.height*.6)),Image.LANCZOS).save(f'work/row_{r[0]}.png')
