from m1 import *
import common
FR=[('Lucas',4),('Inès',5),('Manon',3.5)]
FC={'Inès':'#C9281E','Lucas':'#1F7A55','Manon':'#F28A1E','Théo':'#80482A','Toi':ST}
def rnd(k,label,href=None,ic=None):
    t=f'href="{href}"' if href else 'type="button"';g='a' if href else 'button';c='' if href else 'class="btn" '
    return f'<{g} {c}{t} aria-label="{label}" style="width:50px;height:50px;border-radius:50%;background:{W};color:{ST};display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(120,52,0,.38)">{ic or icon(k,25,ST,2.8)}</{g}>'
def face(n,s): return cap(s,FC[n],f'<b class="u" style="font-size:{s*.42:.0f}px;line-height:{s*.46:.0f}px;color:{ST if n=="Manon" else W}">{"A" if n=="Toi" else n[0]}</b>',n=12,bw=3)
def flab(x,y,r,a,b): return f'<div class="lab" style="position:absolute;left:{x}px;top:{y}px;transform:rotate({r}deg);padding:6px 11px 7px;text-align:center"><b class="u" style="display:block;font-size:20px;line-height:22px">{a}</b><span style="display:block;font-size:15px;line-height:17px;font-weight:600">{b}</span></div>'
# ---------------- activity
def tile(k,r): return f'<a href="{P}-Fiche.dc.html" aria-label="{B[k]["n"]}, note {fr(r)} sur 5" style="position:relative;display:block;width:110px;color:{ST}"><span style="position:relative;display:block">{sticker(k,110,122)}<span style="position:absolute;right:-5px;bottom:-8px">{note(k,44,r)}</span></span><span style="display:block;margin-top:9px;text-align:center;font-weight:700;font-size:15px;line-height:17px">{B[k]["n"]}</span></a>'
def bl(y,n,t,when,ks): return f'<section style="position:absolute;left:14px;right:14px;top:{y}px"><div style="display:flex;align-items:center;gap:10px;margin-bottom:11px">{face(n,48)}<span style="flex:1;font-size:17px;line-height:20px"><b style="font-weight:800">{n}</b> a décapsulé {t}<span style="display:block;font-size:15px;line-height:18px">{when}</span></span></div><div style="display:flex;gap:16px">{"".join(tile(k,r) for k,r in ks)}</div></section>'
screen(f'{P}-Actualite',f'{T0}, actualité',f'''{BUB}{head('Actualité')}{bl(128,'Inès','3 bières',"Aujourd'hui",[('chimay',5),('soleil',4),('pel',3)])}{bl(362,'Lucas','2 bières','Hier',[('kwak',4.5),('duvel',4)])}{bl(596,'Manon','3 bières','Dimanche',[('cerise',4),('monts',3.5),('blanc',4)])}{nav('Actualité')}''')
# ---------------- friends: one stack of caps per person
def side(y,c,w=58):
    k=[c]*1;f=CC[c][0];x0=(66-w)/2;t=8;d=f'M{x0+5} {y}h{w-10}q4 0 4.500 4l1.200 8'
    m=8;s=(w-0)/m
    for i in range(m): d+=f'q{-s/2:.2f} 4.500 {-s:.2f} 0'
    return d+f'l1.200 -8q.5 -4 4.500 -4z',f
def stack(n,c):
    per=round(c/3.2);mix=[('Brune',5),('Rouge',6),('Blanche',6),('Ambrée',8),('Blonde',22)]
    seq=[];
    for s,q in mix: seq+=[s]*max(1 if per>4 else 0,round(per*q/47))
    while len(seq)<per: seq.append('Blonde')
    seq=seq[-per:] if len(seq)>per else seq;H=13.4;h=per*H+10;o='';ol=''
    r=random.Random(n)
    for i,s in enumerate(seq):
        d,f=side(h-9-(i+1)*H+2,s);dx=r.choice([-2,0,1,2,0]);ol+=f'<path d="{d}" transform="translate({dx} 0)"></path>'
        o+=f'<path d="{d}" fill="{f}" stroke="{ST}" stroke-opacity=".28" stroke-width="1" transform="translate({dx} 0)"></path>'
    return f'<svg width="66" height="{h:.0f}" viewBox="0 0 66 {h:.0f}" aria-hidden="true" style="display:block;overflow:visible;{SH}"><g fill="{W}" stroke="{W}" stroke-width="7" stroke-linejoin="round">{ol}</g>{o}</svg>'
PE=[('Inès',63),('Toi',47),('Lucas',41),('Manon',28),('Théo',12)]
cl=''.join(f'<a href="{P}-Profil.dc.html" aria-label="{n}, {c} bières" style="width:70px;display:flex;flex-direction:column;align-items:center;color:{ST}">{face(n,56)}<b class="u" style="font-size:25px;line-height:28px;margin:3px 0 7px">{c}</b>{stack(n,c)}<span style="margin-top:4px;box-sizing:border-box;min-width:64px;height:30px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;{"background:"+ST+";color:"+YE if n=="Toi" else ""}">{n}</span></a>' for n,c in PE)
screen(f'{P}-Amis',f'{T0}, amis',f'''{BUB}{head('Amis',rnd('share','Partager mon profil').replace('background:'+W,'background:'+YE))}
<label style="position:absolute;left:14px;right:14px;top:128px;height:52px;display:flex;align-items:center;gap:10px;padding:0 16px;border-radius:26px;background:{W};box-sizing:border-box;box-shadow:0 3px 0 rgba(120,52,0,.38)">{icon('find',22,ST,2.4)}<input type="search" aria-label="Trouver un ami" placeholder="Trouver un ami par son pseudo" style="all:unset;flex:1;min-width:0;font-size:17px"></label>
<h2 class="h2" style="position:absolute;left:16px;top:202px;font-size:24px;line-height:28px">Classement</h2>
<div style="position:absolute;left:12px;right:12px;bottom:176px;display:flex;align-items:flex-end;justify-content:space-between">{cl}</div>
<p style="position:absolute;left:16px;right:16px;bottom:124px;margin:0;text-align:center;font-size:15px;line-height:20px">On compte les bières différentes, jamais la quantité.</p>{nav('Amis')}''')
# ---------------- scanner
c=lambda s:f'<span style="position:absolute;width:46px;height:46px;pointer-events:none;border:0 solid {YE};{s}"></span>'
corners=c('left:-5px;top:-5px;border-left-width:8px;border-top-width:8px;border-top-left-radius:30px')+c('right:-5px;top:-5px;border-right-width:8px;border-top-width:8px;border-top-right-radius:30px')+c('left:-5px;bottom:-5px;border-left-width:8px;border-bottom-width:8px;border-bottom-left-radius:30px')+c('right:-5px;bottom:-5px;border-right-width:8px;border-bottom-width:8px;border-bottom-right-radius:30px')
bars=''.join(f'<rect x="{x}" y="0" width="{w}" height="62"></rect>' for x,w in common.runs(common.ean('5410228195825')))
screen(f'{P}-Scanner',f'{T0}, scanner',f'''<div style="position:absolute;left:0;top:0">{photo('a_ruby-own',390,844,'Vue de la caméra')}</div>
<div style="position:absolute;left:45px;top:316px;width:300px;height:176px;border-radius:28px;box-shadow:0 0 0 900px rgba(30,10,2,.66)"><span style="position:absolute;left:44px;top:34px;width:212px;height:108px;border-radius:8px;background:#F7F4EC;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px"><svg width="180" height="66" viewBox="0 0 95 62" preserveAspectRatio="none" aria-hidden="true" style="display:block">{bars}</svg><span style="font-size:15px;line-height:17px;letter-spacing:.08em">5 410228 195825</span></span><a href="{P}-Nouvelle.dc.html" aria-label="Code-barres dans le cadre" style="position:absolute;inset:0;border-radius:28px"></a>{corners}</div>
<div style="position:absolute;left:14px;right:14px;top:46px;display:flex;justify-content:space-between">{rnd('x','Fermer',P+'-Collection.dc.html')}{rnd('torch','Allumer la lampe',ic=icon('torch',25,ST,2.2))}</div>
<div style="position:absolute;left:0;top:178px"><h1 aria-label="Vise le code-barres" style="margin:0">{die('Vise le code-barres',32,390,56,rot=-2)}</h1></div><p style="position:absolute;left:0;right:0;top:250px;margin:0;text-align:center;font-size:18px;line-height:23px;color:{W}">Il se lit tout seul</p>
<a href="{P}-ScanCode.dc.html" class="u" style="position:absolute;left:18px;right:18px;bottom:44px;height:60px;box-sizing:border-box;border-radius:20px;background:{YE};border:5px solid {W};color:{ST};display:flex;align-items:center;justify-content:center;gap:10px;font-size:20px">{icon('key',26,ST,2.2)}Taper le code</a>''',root=f'background:{ST}')
