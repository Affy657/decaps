from s0 import *
import foam as FM, m3
from m3 import pile
from s9 import APP
from s6 import ghost
# ---------- mode sombre : une stout
TAN='#EBCF9C';NAV='#3A1A0C';CR='#FFE9C2'
def nuit(src,dst,t):
    s=open(f'preview/{P}-{src}.dc.html',encoding='utf8').read()
    i=s.index('</helmet>');h,b=s[:i],s[i:]
    b=re.sub(r'(color:#2E1207;)background:[^"]*"',r'\1background:linear-gradient(#45200F,#1C0A04)"',b,count=1)
    m=re.search(r'<nav[\s\S]*?</nav>',b)
    if m:
        n=m[0];cap_=re.search(r'<a [^>]*Scanner\.dc[\s\S]*?</a>',n)[0]
        n2=n.replace(cap_,'@@').replace(f'background:{W}',f'background:{NAV}').replace(f'color:{ST}',f'color:{CR}').replace('rgba(120,52,0,.22)','rgba(0,0,0,.35)')
        b=b.replace(n,n2.replace('@@',cap_.replace(f'fill="{ST}"',f'fill="{YE}"').replace(YE+';flex:none',ST+';flex:none').replace(f'color:{YE}',f'color:{ST}').replace(f'stroke="{YE}"',f'stroke="{ST}"').replace(f'background:{ST}',f'background:{YE}')))
    b=b.replace(FO,TAN).replace('#F6DDA6','#D3AE72').replace('#FFE3A1','#D6B277').replace('#E98F00','#160703').replace('fill="#C96A00"','fill="#0E0401"').replace('#FFD84F','#5A2C16').replace('#D98A00','#6B3A20')
    b=b.replace('rgba(120,52,0,','rgba(8,2,0,').replace('fill-opacity=".34"','fill-opacity=".16"').replace('fill-opacity=".8"','fill-opacity=".3"').replace('fill-opacity=".55"','fill-opacity=".22"')
    if src=='Collection': b=b.replace(f'display:block;width:114px;color:{ST}',f'display:block;width:114px;color:{CR}').replace('padding:0 8px;font-weight:800','color:#2E1207;padding:0 8px;font-weight:800')
    if src=='Nouvelle': 
        a,z=b.split('<h1 aria-label="Nouvelle bière"');z=re.sub(r'(<div style="position:absolute;left:18px;right:18px;top:528px;)',rf'\1color:{CR};',z).replace('text-decoration:underline',f'color:{CR};text-decoration:underline')
        b=a+'<h1 aria-label="Nouvelle bière"'+z.replace(f'background:{ST};border:5px solid {W};color:{YE}',f'background:{YE};border:5px solid {W};color:{ST}')
    s=(h+b).replace(re.search(r'<title>[^<]*</title>',h)[0] if '<title>' in h else '@@@',f"<title>Décaps', {t}</title>")
    for a in ('Collection','Fiche','Nouvelle'): s=s.replace(f'href="{P}-{a}.dc.html"',f'href="{P}-Nuit{a}.dc.html"')
    open(f'preview/{P}-{dst}.dc.html','w',encoding='utf8').write(s)
nuit('Collection','NuitCollection','collection, mode sombre');nuit('Fiche','NuitFiche','fiche, mode sombre');nuit('Nouvelle','NuitNouvelle','nouvelle bière, mode sombre')
# ---------- niveau gagne
C=FM.pack(195,300,182,200,7);sh=''.join(f'<circle cx="{x:.0f}" cy="{y+6:.0f}" r="{r+2:.0f}"></circle>' for x,y,r in C)
fo=f'<svg width="390" height="560" viewBox="0 0 390 560" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible"><g fill="#C96A00" opacity=".4">{sh}</g><ellipse cx="195" cy="300" rx="124" ry="128" fill="{FM.FO3}"></ellipse>{"".join(FM.ball(*c) for c in C)}{"".join(FM.ring(*d) for d in [(22,170,10),(370,190,12),(18,420,8),(374,430,9),(352,140,6)])}</svg>'
mini=lambda x,y,c,s,r:f'<div style="position:absolute;left:{x}px;top:{y}px">{cap(s,c,"",n=14,bw=4,rot=r,sh=SHB)}</div>'
big=f'<div style="position:absolute;left:65px;top:170px">{cap(260,ST,f"""<span class="u" style="font-size:30px;line-height:32px;color:{YE}">Niveau</span><b class="u" style="font-size:112px;line-height:104px;color:{YE}">11</b>""",n=26,bw=11,rot=-8,sh=SHB)}</div>'
bar_=f'<div aria-hidden="true" style="height:12px;border-radius:6px;background:#D98A00;margin-top:8px;overflow:hidden"><span style="display:block;width:4%;height:12px;border-radius:6px;background:{FO}"></span></div>'
scr('NiveauGagne','niveau gagné',f'''{rays(300)}{bubbles([(30,60,8),(360,96,9),(40,600,6),(364,620,8)])}{fo}{mini(18,214,"#F28A1E",62,12)}{mini(316,250,"#C9281E",62,-14)}{mini(36,372,"#FFF1CC",54,8)}{mini(300,398,"#5A2A14",58,10)}{big}
<div style="position:absolute;left:0;top:44px">{die('66 formats',44,390,64,rot=-2)}</div><div style="position:absolute;left:20px;right:20px;top:528px">{H1('Tu passes au niveau 11',30).replace('h1','h2')}{PP('Encore 12 formats différents avant le niveau 12.','margin-top:8px')}{bar_}</div><div style="position:absolute;left:20px;right:20px;bottom:30px;display:flex;flex-direction:column;gap:11px">{cta('Voir ma collection','Collection')}{cta('Scanner une autre','Scanner','s',fs=19)}</div>''',root='background:radial-gradient(circle at 50% 36%,#FFD23A,#FFB607 75%)')
# ---------- icone et lancement
ap=lambda c,i='':f'<span style="display:flex;flex-direction:column;align-items:center;gap:7px"><span style="display:block;width:64px;height:64px;border-radius:15px;background:{c}"></span><span style="display:block;width:40px;height:9px;border-radius:5px;background:rgba(255,247,227,.28)"></span></span>'
gr=['#6B3A20','#5A2C16','#7A4526','#6B3A20','#5A2C16',None,'#6B3A20','#7A4526','#7A4526','#6B3A20','#5A2C16','#6B3A20']
ico=f'<span style="display:flex;flex-direction:column;align-items:center;gap:5px;margin:0 -10px">{APP(64,"box-shadow:0 0 0 4px rgba(255,247,227,.9)")}<b style="font-weight:700;font-size:14px;line-height:16px;color:{FO}">Décaps\'</b></span>'
scr('Icone',"icône de l'appli",f'''<div style="position:absolute;left:95px;top:84px">{APP(200)}</div><p style="position:absolute;left:20px;right:20px;top:312px;margin:0;text-align:center;font-size:17px;line-height:23px;color:{FO};font-weight:600">L'icône : ta capsule, sur de la bière</p>
<div style="position:absolute;left:24px;right:24px;top:400px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px 14px;justify-items:center">{"".join(ico if c is None else ap(c) for c in gr)}</div>''',root='background:linear-gradient(#45200F,#1C0A04)')
from s2 import *
def beer(top):
    r_=random.Random(3);p=''.join(f'<circle cx="{x}" cy="{top+r_.uniform(-8,10):.0f}" r="{r_.choice([26,32,38])}" fill="{FO}"></circle>' for x in range(-6,410,34))
    b=''.join(f'<circle cx="{r_.randint(14,376)}" cy="{r_.randint(top+90,840)}" r="{r_.choice([4,6,8,10])}" fill="{FO}" fill-opacity=".5" style="animation:rise {r_.uniform(4,7):.1f}s linear -{r_.uniform(0,6):.1f}s infinite"></circle>' for _ in range(22))
    return f'<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC414"></stop><stop offset="1" stop-color="#F59A00"></stop></linearGradient></defs><g style="animation:pour 1.4s cubic-bezier(.3,.7,.3,1) both"><rect y="{top}" width="390" height="900" fill="url(#b)"></rect>{b}<rect y="{top-6}" width="390" height="44" fill="{FO}"></rect>{p}<g transform="translate(0 {top+38})"><path d="M0 0h390v6q-20 16-44 4-26 18-52 0-22 16-48 2-26 18-54 0-24 16-50 2-26 16-50 0-22 14-46 2-24 14-46-2z" fill="{FO}"></path></g></g></svg>'
scr('Lancement','écran de lancement',f'''{beer(250)}<div style="position:absolute;left:85px;top:330px;animation:slap .5s ease-out 1s both">{cap(220,ST,f"""<b class="u" style="font-size:39px;line-height:44px;color:{YE}">Décaps&#39;</b>""",n=24,bw=10,rot=-8,sh=SHB)}</div><p style="position:absolute;left:0;right:0;bottom:64px;margin:0;text-align:center;font-size:17px;line-height:23px;font-weight:700">Une bière scannée, une capsule en plus</p>''',root=f'background:#FFF7E3',extra='@keyframes pour{from{transform:translateY(640px)}to{transform:none}}\n')
# ---------- apercu du lien partage
pv=f'<svg width="286" height="150" viewBox="0 0 286 150" aria-hidden="true" style="position:absolute;left:0;top:0"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFCB24"></stop><stop offset="1" stop-color="#FFB400"></stop></linearGradient></defs><rect width="286" height="150" fill="url(#g)"></rect></svg>'
def mi(k,x,y,r): return f'<div style="position:absolute;left:{x}px;top:{y}px;transform:rotate({r}deg)">{sticker(k,72,88,rad=20,step=10,amp=2,bw=4)}</div>'
card=f'''<div style="width:286px;border-radius:18px;overflow:hidden;background:{FO}"><div style="position:relative;height:150px;overflow:hidden">{pv}{mi('chouffe',102,16,-5)}{mi('grim',154,26,3)}{mi('monts',206,14,-3)}<div style="position:absolute;left:8px;top:24px">{cap(104,ST,f"""<b class="u" style="font-size:36px;line-height:36px;color:{YE}">47</b><span class="u" style="font-size:16px;line-height:18px;color:{YE}">bières</span>""",n=18,bw=5,rot=-8,sh=SHB)}</div></div><div style="padding:11px 14px 12px"><b class="u" style="display:block;font-weight:400;font-size:19px;line-height:23px">La collection d'Adrien</b><span style="display:block;margin-top:2px;font-size:15px;line-height:20px">47 bières, 61 formats. Et toi ?</span><span style="display:block;margin-top:4px;font-size:14px;line-height:18px;color:#6B4322">decaps.app</span></div></div>'''
bb=lambda t,me=True:f'<div style="align-self:{"flex-end" if me else "flex-start"};max-width:300px;border-radius:22px;padding:8px;background:{"#FFE08A" if me else W}">{t}</div>'
tx=lambda t:f'<p style="margin:4px 8px;font-size:17px;line-height:23px">{t}</p>'
scr('ApercuLien','aperçu du lien envoyé à un ami',f'''<div style="position:absolute;left:0;right:0;top:0;height:104px;background:#EADFCB;display:flex;align-items:center;gap:12px;padding:44px 18px 0;box-sizing:border-box">{icon('back',24,ST,3)}{fc('Lucas',44)}<b style="font-weight:700;font-size:18px;line-height:44px">Lucas</b></div>
<div style="position:absolute;left:14px;right:14px;top:128px;display:flex;flex-direction:column;gap:10px">{bb(tx("Tu collectionnes quoi en ce moment ?"),False)}{bb(card+tx('<span style="text-decoration:underline">decaps.app/adrien</span>'))}{bb(tx("Ok je m'y mets, tu vas voir"),False)}</div><div style="position:absolute;left:14px;right:14px;bottom:30px;height:52px;border-radius:26px;background:{W};display:flex;align-items:center;padding:0 20px;color:#6B4322;font-size:17px">Message</div>''',root='background:#F6EFE2')
# ---------- toi et lucas
def col(n,c,lab): return f'<div style="width:120px;display:flex;flex-direction:column;align-items:center">{fc(n,76)}<b class="u" style="font-size:46px;line-height:48px;margin:6px 0 8px;white-space:nowrap">{c}</b><div style="transform:scale(1.3);transform-origin:50% 100%;margin-top:{pile_h(n,c)*.3:.0f}px">{pile("Toi" if n=="Adrien" else n,c)}</div></div>'
def pile_h(n,c): return round(c/3.2)*13.4+10
rw=lambda a,l,b,last=False:f'<div style="display:flex;align-items:center;height:42px;{"" if last else "border-bottom:2px dashed #EBCB8B"}"><b class="u" style="width:92px;font-weight:400;font-size:21px">{a}</b><span style="flex:1;text-align:center;font-weight:600;font-size:16px">{l}</span><b class="u" style="width:92px;text-align:right;font-weight:400;font-size:21px">{b}</b></div>'
scr('ToiEtLucas','comparaison avec un ami',f'''{BUB}{bar('Toi et Lucas','ProfilAmi')}<div style="position:absolute;left:28px;right:28px;top:130px;height:414px;display:flex;align-items:flex-end;justify-content:space-between">{col('Adrien',47,'')}{col('Lucas',41,'')}</div>
<div style="position:absolute;left:135px;top:330px">{cap(120,W,f"""<b class="u" style="font-size:42px;line-height:42px;color:{ST}">19</b><span style="font-weight:700;font-size:15px;line-height:17px;color:{ST}">en commun</span>""",n=19,bw=6,rot=-6,edge=ST,sh=SHB)}</div>
{foamup(566,278)}<div style="position:absolute;left:20px;right:20px;top:566px">{rw('61','Formats','52')}{rw('10','Niveau','9')}{rw('3,6','Note moyenne','3,8')}{rw('Blondes','Couleur préférée','Blondes',True)}</div><div style="position:absolute;left:20px;right:20px;bottom:24px">{cta('Voir le profil de Lucas','ProfilAmi','s',fs=19)}</div>''')
