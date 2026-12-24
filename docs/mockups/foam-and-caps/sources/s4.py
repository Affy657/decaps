from s0 import *
from s3 import res,box,prog,two,CLO,corners
import s3
# ---- unknown code: photo of the label
shut=f'<a href="{P}-Analyse.dc.html" aria-label="Prendre la photo" style="display:block;width:112px;height:112px">{cap(112,YE,icon("cam",48,ST,2.2),n=17,bw=7,sh=SHB)}</a>'
scr('CodeInconnu','unknown code, photo of the label',f'''<div style="position:absolute;left:0;top:0">{photo('a_cerise',390,844,'Vue de la caméra')}</div><div style="position:absolute;left:35px;top:262px;width:320px;height:374px;border-radius:44px;box-shadow:0 0 0 900px rgba(30,10,2,.7)">{corners}</div>
{CLO()}<div style="position:absolute;right:14px;top:46px">{rn('torch','Allumer la lampe',bg=W)}</div><div style="position:absolute;left:0;top:112px"><h1 aria-label="Nouveau code" style="margin:0">{die('Nouveau code',40,390,62,rot=-2)}</h1></div>
<p style="position:absolute;left:24px;right:24px;top:188px;margin:0;text-align:center;font-size:18px;line-height:24px;color:{W};text-wrap:balance">Prends l'étiquette en photo pour rattacher ce code à sa bière.</p>
<p style="position:absolute;left:0;right:0;top:652px;margin:0;text-align:center;font-size:16px;line-height:20px;color:{W};letter-spacing:.06em">3 760123 451208</p><div style="position:absolute;left:139px;bottom:36px">{shut}</div>''',root=f'background:{ST}')
# ---- analysis: the photo fills with beer
r_=random.Random(6);bb=''.join(f'<circle cx="{r_.randint(20,370)}" cy="{r_.randint(560,860)}" r="{r_.choice([4,5,7,9])}" fill="{FO}" fill-opacity=".75" style="animation:rise {r_.uniform(3,5.5):.1f}s linear -{r_.uniform(0,5):.1f}s infinite"></circle>' for _ in range(20))
import foam as FM
C=[];q=random.Random(3)
for i in range(900):
    x=q.uniform(-14,404);t=q.random();y=360+66*t;m=q.uniform(8,30)*(.5+.6*math.sin(t*3.1))
    for X,Y,R in C: m=min(m,math.hypot(x-X,y-Y)-R*.7+2)
    if m>=6: C.append((x,y,m))
C.sort(key=lambda c:-c[2])
scr('Analyse','photo being analyzed',f'''<div style="position:absolute;left:0;top:0">{photo('a_cerise',390,844,"Photo de l'étiquette")}</div><div style="position:absolute;inset:0;background:rgba(30,10,2,.28)"></div>
<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0;animation:pour 2.4s cubic-bezier(.3,.7,.3,1) both"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC21A"></stop><stop offset="1" stop-color="#F08A00"></stop></linearGradient></defs><rect x="0" y="390" width="390" height="460" fill="url(#g)" fill-opacity=".93"></rect>{bb}<rect x="0" y="372" width="390" height="40" fill="{FM.FO3}"></rect>{''.join(FM.ball(*c) for c in C)}</svg>
{CLO()}<div style="position:absolute;left:20px;right:20px;top:500px;text-align:center"><h1 class="u" style="margin:0;font-size:36px;line-height:40px;text-wrap:balance">On lit l'étiquette</h1>{PP('Ça prend quelques secondes.','font-weight:600;font-size:18px')}</div>
<div style="position:absolute;left:138px;top:630px;animation:turn 3s linear infinite">{cap(114,ST,f'<b class="u" style="font-size:21px;line-height:24px;color:{YE};transform:rotate(-8deg)">Décaps\'</b>',n=17,bw=6,sh='')}</div>''',extra='@keyframes pour{from{transform:translateY(520px)}to{transform:none}}\n',root=f'background:{ST}')
# ---- which one
def cand(d,n,l,col): 
    inn=f'<span style="position:absolute;left:50%;top:-66px;transform:translateX(-50%)">{cut(d,178)}</span>' if d.startswith('d_') else photo(d,96,112,n,'50% 85%')
    return f'<a href="{P}-Nouvelle.dc.html" style="display:flex;align-items:center;gap:16px;height:128px;color:{ST};border-bottom:2px dashed #EBCB8B">{frame(96,112,inn,bg=TC[col],rad=24,step=12,amp=2.4,bw=4)}<span style="flex:1"><b class="u" style="display:block;font-size:23px;line-height:26px;text-wrap:balance">{n}</b><span style="display:block;margin-top:3px;font-size:16px;line-height:21px;font-weight:600">{l}</span></span>{icon("next",26,ST,3)}</a>'
scr('Laquelle','doubt about the photo',f'''{bubbles([(28,150,8),(360,240,9),(200,140,5)])}{bar("C'est laquelle ?",'Scanner')}<div style="position:absolute;left:18px;top:134px;transform:rotate(-4deg)">{frame(122,142,photo('a_net-stubby',122,142,'Ta photo','50% 88%'),rad=28,step=14,amp=2.8,bw=6)}</div>{label('Ta photo','',-4,'left:36px;top:256px')}
<p style="position:absolute;left:162px;right:18px;top:158px;margin:0;font-size:18px;line-height:24px;font-weight:600">On hésite entre trois bières. Choisis la bonne.</p>
{pan(322,cand('d_grim-longneck','Grimbergen Ambrée','Ambrée, 33 cl','Ambrée')+cand('d_grimr-longneck','Grimbergen Rouge','Rouge, 33 cl','Rouge')+cand('goudale','La Goudale Ambrée','Ambrée, 75 cl','Ambrée').replace('border-bottom:2px dashed #EBCB8B',''))}<div style="position:absolute;left:20px;right:20px;bottom:26px">{cta('Aucune de celles-ci','VerifierFiche','s')}</div>''')
# ---- which format: 19 formats, at the same scale within each group
def can(w,h,c='#F79A35'): return f'<path d="M3 0h{w-6}l3 4v{h-8}l-3 4H3l-3-4V4z" fill="{c}" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"></path><path d="M0 {h*.3:.0f}h{w}M0 {h*.74:.0f}h{w}" stroke="currentColor" stroke-width="2"></path>',w,h
def bot(w,h,nk=.36,nw=.36,c='#F79A35'):
    n=w*nw;a=(w-n)/2;y=h*nk;s=h*.13
    return f'<path d="M{a:.1f} 5v{y-5:.1f}c0 {s:.1f} {-a:.1f} {s*.8:.1f} {-a:.1f} {s*1.7:.1f}V{h-4}q0 4 4 4h{w-8}q4 0 4-4V{y+s*1.7:.1f}c0 {-s*.9:.1f} {-a:.1f} {-s*.7:.1f} {-a:.1f} {-s*1.7:.1f}V5z" fill="{c}" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"></path><rect x="{a-1.5:.1f}" y="0" width="{n+3:.1f}" height="6" rx="1.500" fill="currentColor"></rect><rect x="1.500" y="{h*.62:.1f}" width="{w-3}" height="{h*.2:.1f}" fill="{FO}" stroke="currentColor" stroke-width="2"></rect>',w,h
def keg(w,h,c='#F79A35'): return f'<rect x="{w*.38:.0f}" y="-5" width="{w*.24:.0f}" height="8" fill="currentColor"></rect><rect x="0" y="0" width="{w}" height="{h}" rx="9" fill="{c}" stroke="currentColor" stroke-width="2.6"></rect><path d="M0 {h*.24:.0f}h{w}M0 {h*.76:.0f}h{w}" stroke="currentColor" stroke-width="2.4"></path>',w,h
G=[('Canettes',[('25 cl fine',can(15,38)),('33 cl fine',can(16,44)),('33 cl',can(21,37)),('44 cl',can(21,45)),('50 cl',can(21,50)),('56,8 cl',can(22,54)),('1 L',can(28,60))]),
('Bouteilles',[('25 cl',bot(18,48,.3,.42)),('33 cl',bot(18,56)),('33 cl trapue',bot(22,48,.24,.4)),('37,5 cl',bot(20,57)),('50 cl',bot(22,60)),('65 cl',bot(23,64)),('75 cl',bot(24,68,.34,.38)),('1 L',bot(27,70))]),
('Grands formats',[('Magnum 1,5 L',bot(27,72)),('Jéroboam 3 L',bot(32,78)),('Fût 5 L',keg(44,60)),('Fût 6 L',keg(44,68))])]
def qf(under=False):
    T=Tog();o=''
    for g,L in G:
        o+=f'<h2 class="h2" style="font-size:19px;line-height:23px;margin:12px 0 7px">{g}</h2><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'
        for n,(d,w,h) in L:
            i=T.add('f',g+n,dict(b=ST,c=YE),dict(b=W,c=ST),sel=(g+n)=='Bouteilles33 cl');H=64;s=min(1,(50 if "trapue" in n else H)/(h+3));sm=len(n)>8
            o+=f'<button type="button" class="btn" aria-label="{g[:-1] if g!="Grands formats" else ""} {n}" aria-pressed="{{{{{i}.sel}}}}" onClick="{{{{{i}.tap}}}}" style="height:{98 if g!="Grands formats" else 108}px;border-radius:18px;background:{{{{{i}.b}}}};color:{{{{{i}.c}}}};display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;padding-bottom:6px;{SHX}"><svg width="{(w+4)*s:.1f}" height="{(h+9)*s:.1f}" viewBox="-2 -7 {w+4} {h+9}" aria-hidden="true" style="display:block">{d}</svg><span style="font-weight:700;font-size:{14 if sm else 15}px;line-height:{15 if sm else 17}px;text-align:center">{n.replace("Magnum ","Magnum<br>").replace("Jéroboam ","Jéroboam<br>").replace(" trapue","<br>trapue")}</span></button>'
        o+='</div>'
    H=934
    scr('QuelFormat','which format',f'''{BUB}{bar('Quel format ?','VerifierFiche')}<p style="position:absolute;left:20px;right:20px;top:138px;margin:0;font-size:17px;line-height:22px;font-weight:600">Tu es le premier à scanner ce code. Choisis ce que tu as en main.</p><div style="position:absolute;left:14px;right:14px;top:184px">{o}</div><div style="position:absolute;left:18px;right:18px;bottom:26px">{cta('Valider ce format','VerifierFiche')}</div>''',H=H,js=T)
qf()
# ---- entry to review
def review_page(f,t,v,ph=None,intro='',deg='',fmt=None,ti='Vérifie la fiche',bk='CodeInconnu',foot=None,H=844,wr=True):
    T=Tog();cl=''
    for n,c in (('Blonde','#FFD23F'),('Blanche','#FFF1CC'),('Ambrée','#F28A1E'),('Rouge','#C9281E'),('Brune','#6B3418'),('Noire','#1A0A04')):
        i=T.add('c',n,dict(o='1',w='800'),dict(o='0',w='600'),sel=n==v[3]);fg=ST if n in('Blonde','Blanche','Ambrée') else W
        cl+=f'<button type="button" class="btn" aria-label="{n}" aria-pressed="{{{{{i}.sel}}}}" onClick="{{{{{i}.tap}}}}" style="width:56px;display:flex;flex-direction:column;align-items:center;gap:3px"><span style="position:relative;width:46px;height:46px">{cap(46,c,"",n=12,bw=3)}<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:{{{{{i}.o}}}}">{icon("ok",24,fg,4.2)}</span></span><span style="font-size:14px;line-height:17px;font-weight:{{{{{i}.w}}}}">{n}</span></button>'
    im=f'<div style="position:absolute;left:18px;top:130px;transform:rotate(-4deg)">{frame(108,120,photo(ph,108,120,"Ta photo"),rad=26,step=13,amp=2.6,bw=5)}</div>' if ph else f'<div style="position:absolute;left:20px;top:134px">{capic("pen",108)}</div>'
    fr_=f'<a href="{P}-QuelFormat.dc.html" style="display:flex;align-items:center;gap:12px;height:58px;padding:0 14px;border-radius:16px;background:{W};color:{ST};border:3px solid {W};box-sizing:border-box;{SHX}">{icon("beer",30,ST,2)}<span style="flex:1;font-weight:700;font-size:17px;line-height:21px">{fmt or "Choisis le format"}</span><span style="font-weight:700;font-size:16px;text-decoration:underline;text-underline-offset:3px">{"Changer" if fmt else "Choisir"}</span></a>'
    bd=(f'''{bubbles([(362,150,8),(338,236,6),(150,128,5)])}{bar(ti,bk)}{im}<p style="position:absolute;left:146px;right:18px;top:138px;margin:0;font-size:17px;line-height:23px;font-weight:600">{intro}<span style="display:block;margin-top:6px;font-size:15px;line-height:19px;font-weight:500">Code 3 760123 451208</span></p>
{pan(292,f"""<div style="display:flex;gap:12px">{field('Marque',v[0],'Obligatoire',h=50)}{field('Variante',v[1],'Facultatif',h=50)}</div><div style="display:flex;gap:12px;margin-top:13px">{field('Style',v[2],'Facultatif',h=50)}{field('Degré',v[4],'Facultatif',h=50)}</div>{f'<p style="margin:7px 0 0;font-size:15px;line-height:19px">{deg}</p>' if deg else ''}<p style="margin:14px 0 8px;font-weight:700;font-size:16px;line-height:20px">Couleur de la bière</p><div style="display:flex;justify-content:space-between;margin:0 -5px">{cl}</div><p style="margin:14px 0 6px;font-weight:700;font-size:16px;line-height:20px">Format</p>{fr_}""",h=H,pad=18)}<div style="position:absolute;left:18px;right:18px;bottom:24px">{foot or cta('Ajouter au catalogue','NouvelleCatalogue')}</div>''')
    if wr: scr(f,t,bd,js=T,H=H)
    return T,bd
review_page('VerifierFiche','entry to review',('Meteor','Cerise','Fruitée','Rouge',''),'a_cerise','Voici ce qu\'on a lu. Corrige si besoin.','Degré pas lu sur l\'étiquette, à compléter si tu le vois.','Bouteille 33 cl')
review_page('FicheMain','entry filled in by hand',('','','','',''),None,"Recopie ce qui est écrit sur l'étiquette.")
hc=f'''<div style="position:absolute;left:72px;top:116px;transform:rotate(4deg)">{frame(250,322,photo('a_cerise',250,322,'Bouteille de Meteor Cerise'),rad=46,step=22,amp=4.5,bw=9,sh=SHB)}</div><div style="position:absolute;left:14px;top:352px">{cap(122,ST,f'<b class="u" style="font-size:36px;line-height:35px;color:{YE}">47e</b><span class="u" style="font-size:20px;line-height:22px;color:{YE}">bière</span>',n=19,rot=-10,bw=6,sh=SHB)}</div>{label('33 cl','Bouteille',-6,'right:10px;top:398px')}'''
res('NouvelleCatalogue','beer added to the catalog','Du jamais vu',hc,'Meteor Cerise','Rouge, fruitée',box('Elle n\'était pas au catalogue, merci ! Tout le monde peut la voir maintenant.')+prog(6,11,'<b style="font-weight:800">Niveau 10</b>, encore 5 formats'),two(('Scanner une autre','Scanner'),('Corriger la fiche','VerifierFiche')),ts=44)
# ---- failures
kb=lambda x,y,r:f'<div style="position:absolute;left:{x}px;top:{y}px;transform:rotate({r}deg)"><span style="display:block;filter:drop-shadow(0 6px 0 rgba(120,52,0,.35))">{cut("s_kro-stubby",264)}</span></div>'
cp=lambda k,x,y,s=122:f'<div style="position:absolute;left:{x}px;top:{y}px">{capic(k,s,RE,W)}</div>'
msg('Pack','it is a pack',kb(84,122,0)+kb(224,122,0)+kb(154,140,0)+cp('x',246,296,112),'Les packs ne comptent pas','Ce code-barres est celui du pack. Scanne plutôt une canette ou une bouteille.',cta('Scanner une bière','Scanner')+lnk('Retour à ma collection','Collection'),close='Collection',size=29)
bl=f'<div style="position:absolute;left:73px;top:122px;transform:rotate(-3deg)">{frame(244,240,"""<span style="display:block;filter:blur(9px) brightness(.62);transform:scale(1.12)">"""+photo("a_cerise",244,240,"Photo floue")+"</span>",rad=44,step=20,amp=4,bw=9,sh=SHB)}</div>'
msg('NonReconnue','photo not recognized',bl+cp('quest',228,276),'Bière non reconnue',"Cadre bien l'étiquette, avec plus de lumière.",cta('Reprendre la photo','CodeInconnu')+cta('Remplir à la main','FicheMain','s')+lnk('Abandonner','Collection'),close='Collection',top=470)
ph3=''.join(f'<div style="position:absolute;left:{x}px;top:{y}px;transform:rotate({r}deg)">{frame(136,158,photo(p,136,158,""),rad=30,step=15,amp=3,bw=6,sh=SHB)}</div>' for p,x,y,r in (('a_soleil',34,152,-9),('a_duvel',220,152,9),('a_cerise',127,128,0)))
msg('Quota','photo quota reached',ph3+cp('camno',134,276),"Plus de photos pour aujourd'hui",'Remplis la fiche à la main, ou reviens demain. Les codes-barres déjà connus marchent toujours.',cta('Remplir à la main','FicheMain')+lnk('Plus tard','Collection'),close='Collection',size=29,top=486)
