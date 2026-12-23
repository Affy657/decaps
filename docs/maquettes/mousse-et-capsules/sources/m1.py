from lib4 import *
import random
P='Mousse';T0='Mousse et capsules'
LINK={'Collection':'Collection','Actualité':'Actualite','Scanner':'Scanner','Amis':'Amis','Profil':'Profil'}
def nav(cur):
    o=''
    for k,l in NAV:
        on=l==cur;t=f'href="{P}-{LINK[l]}.dc.html"'
        if k=='scan': o+=f'<a {t} style="width:96px;height:96px;margin:-32px -5px 0;color:{YE};flex:none">'+cap(96,ST,f'{icon(k,29,YE,2.4)}<span style="font-weight:700;font-size:14px;line-height:16px;margin-top:2px;color:{YE}">{l}</span>',n=15,bw=5)+'</a>'
        else: o+=f'<a {t} style="flex:1;height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:{ST}">{icon(k,23,"currentColor",2.7 if on else 1.8)}<span style="font-weight:{700 if on else 500};font-size:14px;line-height:17px;letter-spacing:-.01em">{l}</span></a>'
    return f'<nav aria-label="Navigation" style="position:absolute;left:0;right:0;bottom:0;height:82px;background:{W};padding:4px 3px 0;box-sizing:border-box;display:flex;align-items:flex-start;box-shadow:0 -3px 0 rgba(120,52,0,.22)">{o}</nav>'
def die(t,size,w,h,rot=0,anchor='middle',fill=ST):
    x={'start':12,'middle':w/2}[anchor]
    return f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" aria-hidden="true" style="display:block;overflow:visible;transform:rotate({rot}deg);filter:drop-shadow(0 4px 0 rgba(120,52,0,.4))"><text x="{x}" y="{h*.74:.0f}" text-anchor="{anchor}" font-family="Titan One,sans-serif" font-size="{size}" fill="{fill}" stroke="#ffffff" stroke-width="{size*.28:.0f}" stroke-linejoin="round" paint-order="stroke">{t}</text></svg>'
def head(t,right='',h=100,seed=3): return foam(h,seed=seed)+f'<h1 class="u" style="position:absolute;left:16px;top:48px;margin:0;font-size:37px;line-height:44px">{t}</h1><div style="position:absolute;right:14px;top:48px">{right}</div>'
LV=f'<a href="Mousse-Profil.dc.html" style="display:block;height:46px;box-sizing:border-box;border-radius:14px;padding:5px 12px;background:{YE};color:{ST};font-size:14px;line-height:17px;box-shadow:0 3px 0 rgba(120,52,0,.3)"><b class="u" style="display:block;font-size:17px;line-height:19px">Niveau 10</b>Encore 5 formats</a>'
def note(k,s=46,r=None):
    b=B[k];h=b['h'] if r is None else 0;r=b['r'] if r is None else r
    return cap(s,RE if h else ST,(heart(12,W)+f'<b class="u" style="font-size:14px;line-height:14px;margin-bottom:3px;color:{W}">{fr(r)}</b>') if h else f'<b class="u" style="font-size:16px;line-height:18px;color:{YE}">{fr(r)}</b>',n=12,bw=3)
def pill(t,style=''): return f'<span style="position:absolute;height:26px;border-radius:13px;background:{YE};border:3px solid {W};box-sizing:border-box;padding:0 8px;font-weight:800;font-size:14px;line-height:20px;white-space:nowrap;box-shadow:0 2px 0 rgba(120,52,0,.38);{style}">{t}</span>'
def sticker(k,w,h,**kw):
    b=B[k]
    if b.get('d'):
        can='can' in b['d'] or 'ruby' in b['d'];H=h*(1.0 if can else 1.04)
        inn=f'<span style="position:absolute;left:50%;top:{h*(.15 if can else .13):.0f}px;transform:translateX(-50%)">{cut(b["d"],H)}</span>';bg=TC[b['c']]
    else: inn=photo(b['p'],w,h);bg=FO
    return frame(w,h,inn,bg=bg,**kw)
def cell(k,w=114,h=134):
    b=B[k];n=f'{b["f"]} formats' if b['f']>1 else ''
    lab=f'{b["n"]}, note {fr(b["r"])} sur 5'+(', aimée' if b['h'] else '')+(f', {n}' if n else '')
    return f'<a href="{P}-Fiche.dc.html" aria-label="{lab}" style="position:relative;display:block;width:{w}px;color:{ST}"><span style="position:relative;display:block">{sticker(k,w,h)}{pill(n,"left:-4px;top:-9px") if n else ""}<span style="position:absolute;right:-6px;bottom:-9px">{note(k)}</span></span><span style="display:block;margin-top:9px;text-align:center;font-weight:700;font-size:15px;line-height:17px">{b["n"]}</span></a>'
ORD=['leffe','chouffe','grim','monts','blanc','despe','guin','kro','kwak','pel','cerise','carls']
def grid(f,y0,rh,cw,gap,ks=ORD): return ''.join(f'<div style="position:absolute;left:{(390-3*cw-2*gap)/2+(i%3)*(cw+gap):.0f}px;top:{y0+(i//3)*rh}px">{f(k)}</div>' for i,k in enumerate(ks))
def chips(y):
    o=''.join(f'<button type="button" class="btn" style="height:44px;border-radius:22px;border:4px solid {W};padding:0 13px;background:{bg};color:{fg};display:flex;align-items:center;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 3px 0 rgba(120,52,0,.38)">{n} {c}</button>' for n,c,bg,fg in [('Toutes',47,ST,W)]+[(p,c,*CC[s]) for s,p,c in COL])
    return f'<div style="position:absolute;left:12px;top:{y}px;display:flex;gap:7px">{o}</div>'
BUB=bubbles([(10,300,7),(380,392,9),(134,350,5),(258,566,6),(8,560,9),(381,700,6),(131,742,7)])
screen(f'{P}-Collection',f'{T0}, collection',f'{BUB}{grid(cell,194,188,114,12)}{head("47 bières",LV)}{chips(124)}{nav("Collection")}')
