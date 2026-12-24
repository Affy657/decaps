import os,sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from PIL import Image
f=sys.argv[1];FPS=20;N=int(3.3*FPS);os.makedirs('film',exist_ok=True)
def go(js):
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome');pg=b.new_page(viewport={'width':390,'height':844})
        pg.goto('file:///'+os.path.abspath(f'preview/{f}.dc.html').replace('\\','/'));pg.wait_for_selector('#dc-root h1');pg.evaluate('document.fonts.ready');pg.wait_for_timeout(500)
        for j in js: pg.evaluate("t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})",j*1000/FPS);pg.screenshot(path=f'film/{f}-{j:03d}.png')
        b.close()
with ThreadPoolExecutor(4) as ex: list(ex.map(go,[range(i,N,4) for i in range(4)]))
im=[Image.open(f'film/{f}-{j:03d}.png').convert('RGB') for j in range(N)]
pal=Image.new('RGB',(390*4,844));[pal.paste(im[k],(i*390,0)) for i,k in enumerate((12,24,30,N-1))];pal=pal.quantize(255,method=Image.Quantize.MEDIANCUT)
q=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in im]
q[0].save(f'work/{f}.gif',save_all=True,append_images=q[1:],duration=[50]*(N-1)+[2500],loop=0,optimize=True)
s=Image.new('RGB',(12*200,2*433));[s.paste(im[k].resize((195,422)),((i%12)*200,(i//12)*433)) for i,k in enumerate(range(2,2+24*2,2))];s.save('work/film.png');print(os.path.getsize(f'work/{f}.gif')//1024,'KB',N)
