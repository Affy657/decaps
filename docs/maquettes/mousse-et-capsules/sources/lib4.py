import sys,os,re,json,math
sys.path.insert(0,'..')
import common
from common import star,stars,starbtns,heart,NAV,fr,css,inline
common.ICON.update(key='<rect x="3" y="6" width="18" height="12" rx="2.500"></rect><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"></path>',torch='<path d="M8 3h8v4l-2 3v11h-4V10L8 7zM12 13v2"></path>',share='<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v7.500h14V12"></path>',next='<path d="M9.500 5l7 7-7 7"></path>')
icon=common.icon
D={k:tuple(v) for k,v in json.load(open('dims.json')).items()}
YE='#FFC414';AM='#FF9F1C';FO='#FFF7E3';FO2='#FFE3A1';ST='#2E1207';W='#FFFFFF';RE='#D92B1E'
CC={'Blonde':('#FFD23F',ST),'Ambrée':('#F28A1E',ST),'Blanche':('#FFF1CC',ST),'Rouge':('#C9281E',W),'Brune':('#5A2A14',W)}
TC={'Blonde':'#FFE27D','Ambrée':'#F79A35','Blanche':'#FFF4D6','Rouge':'#F0705A','Brune':'#80482A'}
B={
'leffe':dict(n='Leffe Ruby',c='Rouge',r=4,h=0,f=1,d='d_ruby-own',p='a_ruby-own'),
'chouffe':dict(n='Chouffe',c='Blonde',r=4.5,h=1,f=2,p='a_chouffe-own'),
'grim':dict(n='Grimbergen Ambrée',c='Ambrée',r=4.5,h=1,f=3,d='d_grim-longneck',p='a_grim-abbaye'),
'monts':dict(n='3 Monts',c='Blonde',r=4,h=1,f=2,p='a_monts-own'),
'blanc':dict(n='1664 Blanc',c='Blanche',r=4,h=1,f=2,d='d_blanc-own',p='a_blanc-can33'),
'despe':dict(n='Desperados',c='Blonde',r=3,h=0,f=1,p='a_desperados-longneck'),
'guin':dict(n='Guinness Draught',c='Brune',r=3.5,h=0,f=1,d='d_guinness-can33',p='a_guinness-can33'),
'kwak':dict(n='Kwak',c='Ambrée',r=3.5,h=0,f=2,p='a_kwak-longneck'),
'kro':dict(n='Kronenbourg',c='Blonde',r=2.5,h=0,f=4,d='d_kro-stubby',p='a_kro-can50'),
'pel':dict(n='Pelforth Brune',c='Brune',r=3,h=0,f=1,p='a_pelforth-can50'),
'cerise':dict(n='Meteor Cerise',c='Rouge',r=3,h=0,f=1,p='a_cerise'),
'carls':dict(n='Carlsberg',c='Blonde',r=3,h=0,f=2,d='d_carlsberg-can33',p='a_chimay'),
'chimay':dict(n='Chimay Bleue',c='Brune',r=4.5,h=0,f=1,p='a_chimay'),
'soleil':dict(n='Chouffe Soleil',c='Blonde',r=4,h=0,f=1,p='a_soleil'),
'duvel':dict(n='Duvel',c='Blonde',r=4,h=0,f=1,p='a_duvel'),
}
COL=[('Blonde','Blondes',22),('Ambrée','Ambrées',8),('Blanche','Blanches',6),('Rouge','Rouges',6),('Brune','Brunes',5)]
FMT=[('Bouteille 33 cl',24),('Canette 50 cl',16),('Canette 33 cl',9),('Bouteille 75 cl',7),('Bouteille 25 cl',5)]
SH='filter:drop-shadow(0 3px 0 rgba(120,52,0,.38))'
SHB='filter:drop-shadow(0 6px 0 rgba(120,52,0,.38))'
def pol(a,r,c=50): return c+r*math.sin(a),c-r*math.cos(a)
def crown(size,n,amp=.045,inset=0):
    """bord crante rond d'une capsule, en pixels"""
    c=size/2;R=c-inset;a0=size*amp;r=R-a0;st=math.pi/n;o=''
    for i in range(n):
        a=2*math.pi*i/n;x0,y0=pol(a-st,r,c);xc,yc=pol(a,2*R-r,c);x1,y1=pol(a+st,r,c)
        o+=(f'M{x0:.1f} {y0:.1f}' if i==0 else '')+f'Q{xc:.1f} {yc:.1f} {x1:.1f} {y1:.1f}'
    return o+'Z'
def crownrect(w,h,rad,step,amp,inset=0):
    """meme bord crante, autour d'un rectangle arrondi"""
    i=inset+amp;x0,y0,x1,y1=i,i,w-i,h-i;r=max(2,rad-inset)
    L=[('l',x0+r,y0,x1-r,y0),('a',x1-r,y0+r,0),('l',x1,y0+r,x1,y1-r),('a',x1-r,y1-r,90),('l',x1-r,y1,x0+r,y1),('a',x0+r,y1-r,180),('l',x0,y1-r,x0,y0+r),('a',x0+r,y0+r,270)]
    pts=[]
    for s in L:
        if s[0]=='l':
            _,a,b,c,d=s;m=max(1,int(math.hypot(c-a,d-b)))
            pts+=[(a+(c-a)*t/m,b+(d-b)*t/m) for t in range(m)]
        else:
            _,cx,cy,g=s;m=max(1,int(r*math.pi/2))
            pts+=[(cx+r*math.sin(math.radians(g+90*t/m)),cy-r*math.cos(math.radians(g+90*t/m))) for t in range(m)]
    n=round(len(pts)/step);N=len(pts);P=lambda k:pts[int(k*N/n)%N];o='';C=(w/2,h/2)
    for k in range(n):
        a,b=P(k),P(k+1);dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1
        mx,my=P(k+.5);nx,ny=dy/l,-dx/l
        o+=(f'M{a[0]:.1f} {a[1]:.1f}' if k==0 else '')+f'Q{mx+nx*amp*2:.1f} {my+ny*amp*2:.1f} {b[0]:.1f} {b[1]:.1f}'
    return o+'Z'
def cap(size,fill,inner='',n=None,rot=0,edge=W,bw=None,sh=SH,style='',attr=''):
    n=n or max(12,round(size/7));bw=bw if bw is not None else max(3,size*.045)
    return f'<span {attr} style="position:relative;width:{size}px;height:{size}px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate({rot}deg);{style}"><svg width="{size}" height="{size}" viewBox="0 0 {size} {size}" aria-hidden="true" style="position:absolute;left:0;top:0;{sh}"><path d="{crown(size,n)}" fill="{edge}"></path><path d="{crown(size,n,inset=bw)}" fill="{fill}"></path></svg><span style="position:relative;display:flex;flex-direction:column;align-items:center">{inner}</span></span>'
def cut(p,h,style='',alt=''):
    w,H=D[p];return f'<img src="{{IMG:{p}}}" alt="{alt}" style="display:block;max-width:none;width:{w*h/H:.1f}px;height:{h}px;{style}">'
def photo(p,w,h,alt='',pos='50% 55%'): return f'<img src="{{IMG:{p}}}" alt="{alt}" style="display:block;width:{w}px;height:{h}px;object-fit:cover;object-position:{pos}">'
def frame(w,h,inner,bg=FO,rad=26,step=13,amp=2.6,bw=5,edge=W,sh=SH):
    """autocollant : contour blanc crante, image decoupee par le meme bord"""
    return f'<span style="position:relative;display:block;width:{w}px;height:{h}px;{sh}"><span style="position:absolute;inset:0;background:{edge};clip-path:path(\'{crownrect(w,h,rad,step,amp)}\')"></span><span style="position:absolute;inset:0;background:{bg};display:flex;align-items:center;justify-content:center;clip-path:path(\'{crownrect(w,h,rad,step,amp,bw)}\')">{inner}</span></span>'
def puffs(y,w,seed,up=False):
    import random
    rnd=random.Random(seed);x=-12;o=[]
    while x<w+20:
        r=rnd.choice([17,20,23,26,30]);o.append((x+r*.8,y+(rnd.uniform(-5,6))*(1 if not up else 1),r));x+=r*1.32
    return o
def foam(h,w=390,seed=3,col=FO,sh=FO2,shade='#E98F00'):
    """tete de mousse : un aplat creme et des boules en bas"""
    P=puffs(h-14,w,seed);c=lambda dy,f,op=1:f'<g fill="{f}" opacity="{op}"><rect x="-10" y="-10" width="{w+20}" height="{h-4+dy}"></rect>'+''.join(f'<circle cx="{x:.0f}" cy="{y+dy:.0f}" r="{r}"></circle>' for x,y,r in P)+'</g>'
    b=''.join(f'<circle cx="{x+r*.25:.0f}" cy="{y+r*.42:.0f}" r="{r*.2:.1f}" fill="{sh}"></circle>' for x,y,r in P[::2])
    return f'<svg width="{w}" height="{h+44}" viewBox="0 0 {w} {h+44}" aria-hidden="true" style="position:absolute;left:0;top:0;display:block">{c(6,shade,.5)}{c(0,col)}{b}</svg>'
def foamup(top,h,w=390,seed=5,col=FO,sh=FO2,shade='#B85E00'):
    """panneau : la meme mousse, boules en haut"""
    P=puffs(44,w,seed);c=lambda dy,f,op=1:f'<g fill="{f}" opacity="{op}"><rect x="-10" y="{44+dy}" width="{w+20}" height="{h}"></rect>'+''.join(f'<circle cx="{x:.0f}" cy="{y+dy:.0f}" r="{r}"></circle>' for x,y,r in P)+'</g>'
    b=''.join(f'<circle cx="{x-r*.3:.0f}" cy="{y-r*.42:.0f}" r="{r*.2:.1f}" fill="{sh}"></circle>' for x,y,r in P[::2])
    return f'<svg width="{w}" height="{h+44}" viewBox="0 0 {w} {h+44}" aria-hidden="true" style="position:absolute;left:0;top:{top-44}px;display:block">{c(-6,shade,.3)}{c(0,col)}{b}</svg>'
def bubbles(P,cls=''):
    return '<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0;display:block">'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFF7E3" fill-opacity=".34"></circle><circle cx="{x-r*.3:.1f}" cy="{y-r*.32:.1f}" r="{r*.26:.1f}" fill="#FFFFFF" fill-opacity=".8"></circle>' for x,y,r in P)+'</svg>'
SHELL='''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Titan+One&amp;family=Rubik:wght@500;600;700;800&amp;display=swap">
<style>
body{{margin:0}}
a{{color:{links};text-decoration:none}}a:hover{{color:{links}}}
input::placeholder{{color:inherit;opacity:1}}
{extra}</style>
</helmet>
<div data-r="1" style="position:relative;width:{W}px;height:844px;box-sizing:border-box;overflow:hidden;font-family:Rubik,Arial,sans-serif;font-size:16px;line-height:1.3;font-weight:500;color:{links};{root}">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":844}}}}'>
class Component extends DCLogic {{
{js}
}}
</script>
</body>
</html>
'''
JS='renderVals() {\nreturn {};\n}'
CSS=f'''
.u{{font-family:'Titan One','Arial Black',sans-serif;font-weight:400}}
.btn{{all:unset;box-sizing:border-box;cursor:pointer}}
.h2{{margin:0;font-family:'Titan One','Arial Black',sans-serif;font-weight:400;font-size:21px;line-height:25px}}
.lab{{background:{W};color:{ST};border-radius:10px;box-shadow:0 3px 0 rgba(120,52,0,.38);white-space:nowrap}}
'''
def screen(file,title,body,root=f'background:linear-gradient(#FFCB24,#FFB400)',W=390,extra='',js=JS,links=ST):
    body=inline(body,css(CSS));body=re.sub(r'(\d) %','\\1\u00a0%',body);body=re.sub(r'(\d\d) cl','\\1\u00a0cl',body)
    doc=SHELL.format(title=title,links=links,root=root,body=body,W=W,extra=extra,js=js)
    open(f'preview/{file}.dc.html','w',encoding='utf8',newline='\n').write(re.sub(r'\{IMG:([\w-]+)\}',lambda m:f'../img/{m[1]}.webp',doc))
