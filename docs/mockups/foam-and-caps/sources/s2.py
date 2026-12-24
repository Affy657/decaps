from s0 import *
import m1
# collection: the filter row starts with two round buttons
def tools(y):
    b=lambda k,l,h:rn(k,l,h,bg=W,s=48)
    return f'<div style="position:absolute;left:12px;top:{y-2}px;display:flex;gap:8px">{b("sort","Affichage et tri","Trier")}{b("filter","Filtrer","Filtrer")}</div><div style="position:absolute;left:112px;top:0">{chips(y)}</div>'
def chips2(y):
    o=''.join(f'<button type="button" class="btn" aria-pressed="{{{{p{i}.s}}}}" onClick="{{{{p{i}.t}}}}" style="flex:none;height:44px;border-radius:22px;border:4px solid {W};padding:0 13px;background:{{{{p{i}.b}}}};color:{{{{p{i}.f}}}};display:flex;align-items:center;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 3px 0 rgba(120,52,0,.38)">{n} {c}</button>' for i,(n,c) in enumerate([('Toutes',47)]+[(p,c) for _,p,c in COL]))
    b=lambda k,l,h:rn(k,l,h,bg=W,s=48)
    return f'<div style="position:absolute;left:12px;top:{y-2}px;display:flex;gap:8px">{b("sort","Affichage et tri","Trier")}{b("filter","Filtrer","Filtrer")}</div><div style="position:absolute;left:118px;right:0;top:{y}px;display:flex;gap:7px;padding:0 12px 8px 6px;overflow-x:auto;scrollbar-width:none">{o}</div>'
class ColorFilter:
    ks=ORD+['chimay','soleil','duvel']
    def js(s): return 'state = { choice: 0 };\nrenderVals() {\nconst v = {}, c = this.state.choice;\nconst types = '+json.dumps([[B[k]['c'] for k in s.ks],[None]+[a for a,_,_ in COL]],ensure_ascii=False)+';\nconst tints = '+json.dumps([[W,ST]]+[list(CC[a]) for a,_,_ in COL])+f";\ntints.forEach(([b, f], i) => {{ v['p' + i] = {{ s: String(i === c), b: i === c ? '{ST}' : b, f: i === c ? '{W}' : f, t: () => this.setState({{ choice: i }}) }}; }});\nlet n = 0;\ntypes[0].forEach((t, i) => {{ const visible = c === 0 ? i < 12 : t === types[1][c]; v['c' + i] = {{ x: 12 + (n % 3) * 126, y: 194 + Math.floor(n / 3) * 188, d: visible ? 'block' : 'none' }}; if (visible) n += 1; }});\nreturn v;\n}}"
def live_page():
    g=''.join(f'<div style="position:absolute;left:{{{{c{i}.x}}}}px;top:{{{{c{i}.y}}}}px;display:{{{{c{i}.d}}}}">{cell(k)}</div>' for i,k in enumerate(ColorFilter.ks))
    return f'{BUB}{g}{head("47 bières",LV)}{chips2(124)}{nav("Collection")}'
def under(cards=True): return f'{BUB}{grid(cell,194,188,114,12)}{head("47 bières",LV)}{tools(124)}{nav("Collection")}'
scr('Collection','my collection',live_page(),js=ColorFilter())
def row(k):
    b=B[k];n=f'{b["f"]} formats' if b['f']>1 else '1 format'
    return f'<a href="{P}-Fiche.dc.html" style="display:flex;align-items:center;gap:14px;height:94px;padding:0 14px 0 12px;color:{ST};border-bottom:2px dashed rgba(120,52,0,.3)">{sticker(k,68,80,rad=18,step=10,amp=2,bw=4)}<span style="flex:1;min-width:0"><b class="u" style="display:block;font-size:20px;line-height:24px">{b["n"]}</b><span style="display:block;font-size:16px;line-height:21px;font-weight:600">{b["c"]}, {n}</span></span>{note(k,52)}</a>'
scr('CollectionListe','my collection, as a list',f'{BUB}<div style="position:absolute;left:0;right:0;top:184px">{"".join(row(k) for k in ORD[:8])}</div>{head("47 bières",LV)}{tools(124)}{nav("Collection")}')
U=under()
h3=lambda t,mt=20:f'<h3 style="margin:{mt}px 0 9px;font-weight:800;font-size:17px;line-height:21px">{t}</h3>'
T=Tog()
seg=''
for k,l,ic,hr in (('c','Cartes','col',1),('l','Liste','list',0)):
    i=T.add('view',k,dict(b=ST,f=YE),dict(b=W,f=ST),sel=k=='c')
    seg+=f'<button type="button" class="btn" aria-pressed="{{{{{i}.sel}}}}" onClick="{{{{{i}.tap}}}}" style="flex:1;height:56px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:9px;font-weight:700;font-size:18px;background:{{{{{i}.b}}}};color:{{{{{i}.f}}}}">{icon(ic,24,"currentColor",2.4)}{l}</button>'
S=['Plus récentes','Plus anciennes','Mieux notées','Nom, de A à Z','Degré le plus fort','Degré le plus léger','Format le plus grand'];sort_rows=''
for n in S:
    i=T.add('sort',n,dict(o='1',b=YE),dict(o='0',b=W),sel=n==S[0])
    sort_rows+=f'<button type="button" role="radio" aria-checked="{{{{{i}.sel}}}}" onClick="{{{{{i}.tap}}}}" class="btn" style="width:100%;height:48px;display:flex;align-items:center;gap:13px;border-bottom:2px dashed #EBCB8B;font-size:18px;font-weight:600"><span style="position:relative;width:30px;height:30px;flex:none">{cap(30,W,"",n=12,bw=2,edge=ST,sh="")}<span style="position:absolute;inset:0;opacity:{{{{{i}.o}}}}">{cap(30,ST,icon("ok",17,YE,4),n=12,bw=0,sh="")}</span></span>{n}</button>'
scr('Trier','display and sorting',sheet(U,298,'Affichage et tri',f'<div style="display:flex;padding:5px;gap:5px;margin-top:14px;border-radius:21px;background:{W};{SHX}">{seg}</div>{h3("Trier par",18)}<div>{sort_rows}</div>'),js=T)
T=Tog();c=lambda g,ks,sel=():wrap([chip(T,g,k,k,True,k in sel) for k in ks])
size_chips=['25 cl','33 cl','37,5 cl','44 cl','50 cl','56,8 cl','65 cl','75 cl','1 L','Plus de 1 L']
fbody=f'''{h3('Couleur',16)}{wrap([chip(T,'color',k,p,True,k=='Ambrée',ic=f'<span style="width:18px;height:18px;border-radius:50%;background:{CC[k][0]};box-shadow:0 0 0 2px {ST}"></span>') for k,p,_ in COL]+[chip(T,'color','Noire','Noires',True,ic=f'<span style="width:18px;height:18px;border-radius:50%;background:#1A0A04;box-shadow:0 0 0 2px {ST}"></span>'),chip(T,'color','Aimées','Aimées',True,ic=heart(20,RE))])}
{h3('Contenant')}{c('type',['Bouteille','Canette','Fût'],('Bouteille',))}{h3('Taille')}{c('size',size_chips)}{h3('Ta note')}{c('rating',['4 étoiles et plus','3 étoiles et plus','Pas notées'])}{h3('Degré')}{c('alcohol',['Moins de 5 %','5 à 7 %','Plus de 7 %'])}'''
footer=f'<div style="position:absolute;left:0;top:738px;width:390px;height:106px;background:{FO};box-shadow:0 -3px 0 #EBCB8B;pointer-events:auto"></div><div style="position:absolute;left:18px;right:18px;top:752px;display:flex;align-items:center;gap:16px">{lnk("Tout effacer","Collection","white-space:nowrap")}{cta("Voir 8 bières","CollectionListe")}</div>'
scr('Filtrer','filter',sheet(U,92,'Filtrer',fbody)+footer,js=T)
# empty collection: the frames are waiting
slot=lambda i:f'<div style="position:absolute;left:{12+(i%3)*126}px;top:{150+(i//3)*150}px">{ring_slot(114,134,icon("beer",44,"#B26A00",1.8) if i else f"""<b class="u" style="font-size:26px;line-height:28px;text-align:center">1re<br>bière</b>""",op=.3 if i else .92)}</div>'
pointer=f'<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none"><path d="M306 640C330 676 300 706 256 706" fill="none" stroke="{ST}" stroke-width="5" stroke-linecap="round"></path><path d="M270 692L252 706l17 15" fill="none" stroke="{ST}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path></svg>'
empty_page=lambda t,p:f'''{BUB}{"".join(slot(i) for i in range(6))}{foam(100)}<h1 class="u" style="position:absolute;left:16px;top:48px;margin:0;font-size:37px;line-height:44px">0 bière</h1><div style="position:absolute;right:14px;top:48px">{LV.replace("Niveau 10","Niveau 0").replace("Encore 5 formats","Encore 1 format")}</div>
<div style="position:absolute;left:20px;right:20px;top:478px;text-align:center"><h2 class="u" style="margin:0;font-size:30px;line-height:34px;text-wrap:balance">{t}</h2>{PP(p,"text-wrap:balance;font-weight:600")}</div>{pointer}{nav("Collection").replace("margin:-32px -5px 0","margin:-32px -5px 0;animation:hop 2.4s ease-in-out infinite")}'''
scr('CollectionVide','empty collection',empty_page('Ta collection est vide',"Appuie sur Scanner pour décapsuler ta première bière."))
# loading: the frames fill with beer
def fill(i,w=114,h=134,rad=26):
    lv=[.62,.44,.3,.52,.36,.22,.4,.3,.16,.3,.2,.1][i];y=h*(1-lv);r_=random.Random(i+3);pf=''.join(f'<circle cx="{x}" cy="{y+r_.uniform(-3,4):.0f}" r="{r_.choice([9,11,13])}" fill="{FO}"></circle>' for x in range(0,w+12,14))
    bb=''.join(f'<circle cx="{r_.randint(14,w-14)}" cy="{h+20}" r="{r_.choice([3,4,5])}" fill="{FO}" fill-opacity=".8" style="animation:rise {r_.uniform(3,5):.1f}s linear -{r_.uniform(0,4):.1f}s infinite"></circle>' for _ in range(4))
    return frame(w,h,f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" aria-hidden="true"><rect width="{w}" height="{h}" fill="#FFE9AE"></rect><rect y="{y:.0f}" width="{w}" height="{h}" fill="#F59A00"></rect>{bb}<rect y="{y-6:.0f}" width="{w}" height="10" fill="{FO}"></rect>{pf}</svg>',rad=rad)
sk=lambda w,h=14:f'<span style="display:block;width:{w}px;height:{h}px;border-radius:{h/2}px;background:#C97A00;opacity:.42;margin:12px auto 0;animation:wait 1.4s ease-in-out infinite"></span>'
scr('CollectionChargement','loading, server waking up',f'''{BUB}{''.join(f'<div style="position:absolute;left:{12+(i%3)*126}px;top:{194+(i//3)*188}px;width:114px">{fill(i)}{sk(74)}</div>' for i in range(12))}{foam(100)}<h1 class="u" style="position:absolute;left:16px;top:48px;margin:0;font-size:37px;line-height:44px">On remplit</h1><p style="position:absolute;left:18px;right:18px;top:132px;margin:0;font-size:17px;line-height:23px;font-weight:600">Ta collection arrive, ça peut prendre quelques secondes.</p>{nav('Collection')}''')
