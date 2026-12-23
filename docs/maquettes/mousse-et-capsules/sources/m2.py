from m1 import *
# ---------------- nouvelle biere, animee
def an(n,dur,d,ease='ease-out',more=''): return f'--d:{d}s;animation:{n} {dur}s {ease} var(--d) both;{more}'
import foam as FM
def splash(cx=195,cy=306):
    """mousse de biere : boules serrees, qui gonflent du centre vers le bord"""
    C=FM.pack(cx,cy,176,206,7);G=[[],[],[]]
    for c in C:
        t=math.hypot((c[0]-cx)/176,(c[1]-cy)/206);G[0 if t<.5 else 1 if t<.8 else 2].append(c)
    g=lambda inner,d,dur:f'<g style="transform-origin:{cx}px {cy}px;{an("burst",dur,d)}">{inner}</g>'
    sh=''.join(f'<circle cx="{x:.0f}" cy="{y+6:.0f}" r="{r+2:.0f}"></circle>' for x,y,r in C)
    o=g(f'<g fill="#C96A00" opacity=".4">{sh}</g>',.86,.75)+g(f'<ellipse cx="{cx}" cy="{cy}" rx="116" ry="152" fill="{FM.FO3}"></ellipse>',1.02,.45)
    for q,d,dur in ((2,.9,.75),(1,.84,.72),(0,.78,.7)): o+=g(''.join(FM.ball(*c) for c in G[q]),d,dur)
    for x,y,r in [(24,168,11),(366,150,13),(374,318,7),(16,352,8),(48,112,7),(346,104,8),(30,494,7),(358,540,8),(330,560,5)]:
        o+=FM.ring(x,y,r,f' style="--x:{(cx-x)*.7:.0f}px;--y:{(cy-y)*.7:.0f}px;{an("drop",.7,.9,"cubic-bezier(.1,.8,.3,1)")}"')
    return f'<svg width="390" height="600" viewBox="0 0 390 600" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible">{o}</svg>'
def rays():
    o=''
    for i in range(12):
        a=2*math.pi*i/12;b=a+math.pi/12;R=700;o+=f'M195 306L{195+R*math.sin(a):.0f} {306-R*math.cos(a):.0f}L{195+R*math.sin(b):.0f} {306-R*math.cos(b):.0f}Z'
    return f'<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0"><g style="transform-origin:195px 306px;animation:spin 60s linear infinite"><path d="{o}" fill="#FFD84F" fill-opacity=".6"></path></g></svg>'
def rise():
    rnd=random.Random(4);o=''
    for i in range(16):
        x=[14,34,58,344,362,380,24,372,120,270,200,48,336,90,300,160][i];y=rnd.randint(40,800);r=rnd.choice([4,5,6,8,10]);t=rnd.uniform(4,7.5)
        o+=f'<g style="--d:{-rnd.uniform(0,7):.1f}s;animation:rise {t:.1f}s linear var(--d) infinite"><circle cx="{x}" cy="{y}" r="{r}" fill="{FO}" fill-opacity=".55"></circle><circle cx="{x-r*.3:.1f}" cy="{y-r*.3:.1f}" r="{r*.27:.1f}" fill="{W}"></circle></g>'
    return f'<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0">{o}</svg>'
KF='''@keyframes spin{to{transform:rotate(360deg)}}
@keyframes rise{from{transform:translateY(420px)}to{transform:translateY(-860px)}}
@keyframes burst{0%{transform:scale(0)}48%{transform:scale(1.3)}74%{transform:scale(.95)}100%{transform:none}}
@keyframes drop{0%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}10%{opacity:1}100%{transform:none;opacity:1}}
@keyframes slap{0%{transform:scale(2) rotate(-16deg);opacity:0}25%{opacity:1}55%{transform:scale(.93) rotate(2deg)}78%{transform:scale(1.03)}100%{transform:none;opacity:1}}
@keyframes cap{0%{transform:translate(121px,-126px) scale(0)}8%{transform:translate(121px,-126px) scale(2.15)}12%{transform:translate(121px,-126px) scale(1.97)}20%{transform:translate(121px,-126px) scale(1.97) rotate(0)}23%{transform:translate(118px,-126px) scale(1.97) rotate(-6deg)}26%{transform:translate(125px,-126px) scale(1.97) rotate(6deg)}29%{transform:translate(116px,-127px) scale(1.99) rotate(-9deg)}32%{transform:translate(127px,-127px) scale(2) rotate(9deg)}35%{transform:translate(115px,-128px) scale(2.03) rotate(-11deg)}38%{transform:translate(121px,-116px) scale(2.2,1.75) rotate(0)}46%{transform:translate(112px,-330px) scale(1.8,.15) rotate(24deg)}52%{transform:translate(92px,-392px) scale(1.6,1.6) rotate(60deg)}58%{transform:translate(70px,-372px) scale(1.5,.12) rotate(120deg)}66%{transform:translate(34px,-220px) scale(1.4,1.4) rotate(240deg)}74%{transform:translate(8px,-60px) scale(1.4,1.4) rotate(330deg)}80%{transform:translate(0,0) scale(1.18,.86) rotate(360deg)}87%{transform:translate(0,0) scale(.92,1.08) rotate(360deg)}94%{transform:translate(0,0) scale(1.04) rotate(360deg)}100%{transform:translate(0,0) rotate(360deg)}}
@keyframes faceA{0%,45.9%{opacity:1}46%,100%{opacity:0}}
@keyframes faceB{0%,45.9%{opacity:0}46%,100%{opacity:1}}
@keyframes title{0%{transform:translateY(-130px) rotate(-8deg)}60%{transform:translateY(8px) rotate(1deg)}100%{transform:none}}
@keyframes up{from{transform:translateY(46px);opacity:0}to{transform:none;opacity:1}}
@keyframes pop{0%{transform:scale(0)}60%{transform:scale(1.25)}100%{transform:none}}
@keyframes fill{from{transform:scaleX(.7)}to{transform:none}}
'''
JSN='''state = { note: 0, aime: false };
renderVals() {
return {
stars: [1, 2, 3, 4, 5].map((n) => ({
label: 'Noter ' + n + ' sur 5',
fill: this.state.note >= n ? '#FFC414' : '#FFFFFF',
style: '--d:' + (1.85 + n * 0.06).toFixed(2) + 's;animation:pop .35s ease-out var(--d) both',
pick: () => this.setState({ note: this.state.note === n ? 0 : n }),
})),
coeur: this.state.aime ? '#D92B1E' : '#FFFFFF',
aimer: () => this.setState({ aime: !this.state.aime }),
rejouer: () => document.getAnimations().forEach((a) => { a.cancel(); a.play(); }),
};
}'''
HP='M12 20.8C6.2 16.6 2.8 13.2 2.8 9.1 2.8 6.2 5 4 7.7 4c1.7 0 3.3.9 4.3 2.4C13 4.900 14.600 4 16.300 4 19 4 21.200 6.200 21.200 9.100c0 4.100-3.400 7.500-9.200 11.700z'
def nouvelle(kind,t=None):
    if kind=='cut':
        big=f'<span style="display:block;transform:rotate(6deg);filter:drop-shadow(-5px 9px 0 rgba(120,52,0,.35))">{cut("s_ruby-own",408,"","Canette de Leffe Ruby")}</span>';bx,by=117,100
        n,l,v,c='Leffe Ruby','Rouge, abbaye aux fruits rouges, 5 %','50 cl','Canette'
    else:
        big=f'<span style="display:block;transform:rotate(4deg)">{frame(254,346,photo("a_monts-own",254,346,"Bouteille de 3 Monts"),rad=46,step=22,amp=4.5,bw=9,sh=SHB)}</span>';bx,by=68,134
        n,l,v,c='3 Monts','Blonde, bière de garde, 8,5 %','75 cl','Bouteille'
    A=f'<b class="u" style="font-size:20px;line-height:24px;color:{YE};transform:rotate(-8deg)">Décaps\'</b>'
    Bf=f'<b class="u" style="font-size:36px;line-height:35px;color:{YE}">47e</b><span class="u" style="font-size:20px;line-height:22px;color:{YE}">bière</span>'
    capsule=f'<div style="position:absolute;left:14px;top:372px;{an("cap",2,0,"linear")}">{cap(120,ST,"",n=19,rot=-10,bw=6,sh=SHB)}<span aria-hidden="true" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;{an("faceA",2,0,"linear")}">{A}</span><span style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-10deg);{an("faceB",2,0,"linear")}">{Bf}</span></div>'
    st='<sc-for list="{{stars}}" as="s" hint-placeholder-count="5"><button type="button" aria-label="{{s.label}}" onClick="{{s.pick}}" class="btn" style="width:52px;height:52px;display:flex;align-items:center;justify-content:center"><svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true" style="{{s.style}}"><polygon points="12,1.6 15.02,8.44 22.46,9.2 16.88,14.18 18.47,21.5 12,17.72 5.53,21.5 7.12,14.18 1.54,9.2 8.98,8.44" fill="{{s.fill}}" stroke="'+ST+'" stroke-width="1.9" stroke-linejoin="round"></polygon></svg></button></sc-for>'
    hb=f'<button type="button" aria-label="Aimer" onClick="{{{{aimer}}}}" class="btn" style="width:50px;height:52px;display:flex;align-items:center;justify-content:center"><svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true" style="{an("pop",.35,2.2)}"><path d="{HP}" fill="{{{{coeur}}}}" stroke="{ST}" stroke-width="1.9" stroke-linejoin="round"></path></svg></button>'
    body=f'''{rays()}{rise()}{splash()}
<button type="button" aria-label="Rejouer l'animation" onClick="{{{{rejouer}}}}" class="btn" style="position:absolute;left:{bx}px;top:{by}px;{an("slap",.5,1.02,"ease-out")}">{big}</button>
{capsule}
<div class="lab" style="position:absolute;right:10px;top:420px;border-radius:12px;padding:8px 13px;rotate:-6deg;{an("slap",.42,1.6)}"><b class="u" style="display:block;font-size:23px;line-height:25px">{v}</b><span style="display:block;font-size:15px;line-height:18px;font-weight:600">{c}</span></div>
<h1 aria-label="Nouvelle bière" style="position:absolute;left:0;top:36px;margin:0;{an("title",.5,1.3,"ease-out")}">{die('Nouvelle bière',41,390,62,rot=-2)}</h1>
<div style="position:absolute;left:18px;right:18px;top:528px;{an("up",.4,1.7)}"><h2 class="u" style="margin:0;font-size:36px;line-height:40px;white-space:nowrap">{n}</h2><p style="margin:1px 0 0;font-size:16px;line-height:21px">{l}</p>
<div style="display:flex;justify-content:space-between;align-items:center;margin:9px 0 0;background:{W};border-radius:20px;height:58px;padding:0 9px;box-shadow:0 3px 0 rgba(120,52,0,.38)"><div style="display:flex">{st}</div>{hb}</div>
<div style="display:flex;justify-content:space-between;margin-top:11px;font-size:16px;line-height:20px"><span><b style="font-weight:800">Niveau 10</b>, encore 5 formats</span><span>Théo l'a aussi</span></div>
<div aria-hidden="true" style="height:12px;border-radius:6px;background:#D98A00;margin-top:7px;overflow:hidden"><span style="display:block;width:{6/11*100:.0f}%;height:12px;border-radius:6px;background:{FO};transform-origin:left;{an("fill",.6,2.2)}"></span></div>
<a href="{P}-Collection.dc.html" class="u" style="display:flex;align-items:center;justify-content:center;height:58px;margin-top:12px;box-sizing:border-box;border-radius:20px;background:{ST};border:5px solid {W};color:{YE};font-size:21px;box-shadow:0 3px 0 rgba(120,52,0,.38)">Voir ma collection</a><div style="display:flex;justify-content:space-between;margin-top:3px"><a href="{P}-Scanner.dc.html" style="height:46px;display:flex;align-items:center;font-weight:700;font-size:16px;text-decoration:underline;text-underline-offset:4px">Scanner une autre</a><a href="{P}-Laquelle.dc.html" style="height:46px;display:flex;align-items:center;font-weight:700;font-size:16px;text-decoration:underline;text-underline-offset:4px">Pas la bonne ?</a></div></div>'''
    ex=KF+('@media (prefers-reduced-motion:reduce){*{animation:none!important}}\n' if t is None else f'*{{animation-play-state:paused!important;animation-delay:calc(var(--d,0s) - {t}s)!important}}\n')
    return body,ex
RT='background:radial-gradient(circle at 50% 36%,#FFD23A,#FFB607 75%)'
def go(f,t,kind,at=None):
    b,ex=nouvelle(kind,at);js=JSN
    screen(f'{P}-{f}',f'{T0}, {t}',b,root=RT,extra=ex,js=js)
go('Nouvelle','nouvelle bière','cut');go('NouvellePhoto','nouvelle bière sans détourage','photo')
# images fixes de l'animation : positions lues dans le navigateur, puis ecrites en dur
from playwright.sync_api import sync_playwright
AN=re.compile(r'(?:--d:[-\d.]+s;)?animation:[^;"]*;?')
def still(i,t):
    b,ex=nouvelle('cut',t)
    b=b[:b.index('<div class="lab"')]
    b=re.sub(r' onClick="[^"]*"','',b);screen(f'{P}-Etape{i}',f"{T0}, animation, étape {i}",b,root=RT,extra=ex)
    pg.goto('file:///'+os.path.abspath(f'preview/{P}-Etape{i}.dc.html').replace('\\','/'));pg.wait_for_selector('[data-r] button');pg.wait_for_timeout(300)
    v=pg.evaluate("[...document.querySelectorAll('[data-r] [style*=\"animation\"]')].map(e=>{const c=getComputedStyle(e);return [c.transform,c.opacity]})")
    n=[0]
    def rep(m):
        tr,op=v[n[0]];n[0]+=1;tr=re.sub(r'-?\d+\.\d+(e-?\d+)?',lambda q:f'{float(q[0]):.3f}'.rstrip('0').rstrip('.'),tr)
        return ('' if tr=='none' else f'transform:{tr};')+f'opacity:{float(op):.2f};'
    b2=AN.sub(rep,inline(b,css(CSS)));assert n[0]==len(v),(n,len(v))
    screen(f'{P}-Etape{i}',f"{T0}, animation, étape {i}",b2,root=RT)
if __name__=='__main__':
  with sync_playwright() as p:
      br=p.chromium.launch(channel='chrome');pg=br.new_page(viewport={'width':390,'height':844})
      for i,t in enumerate((.68,1.0,1.3),1): still(i,t)
      br.close()
