from m1 import *
import lib4,common,foam as FM
common.ICON.update(
cam='<path d="M4 8h3.500l1.500-2.500h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"></path><circle cx="12" cy="13.500" r="3.700"></circle>',
camno='<path d="M8 5.500h7L16.500 8H20a1 1 0 0 1 1 1v9M18 19.500H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h1M9 11a3.700 3.700 0 0 0 5 5.200M3 3l18 18"></path>',
wifi='<path d="M12 19h.01M8.500 15.500a5 5 0 0 1 7 0M5 11.800a10 10 0 0 1 4-2.300M15 9.500a10 10 0 0 1 4 2.300M2.500 8a14.500 14.500 0 0 1 4-2.600M11 4.600A14.500 14.500 0 0 1 21.500 8M3 3l18 18"></path>',
trash='<path d="M4 7h16M9 7V4.500h6V7M6 7l1 12.500h10L18 7M10 11v5M14 11v5"></path>',flag='<path d="M6 21V4M6 5h11l-2.500 3.500L17 12H6"></path>',
sort='<path d="M7 5v14M3.500 15.500L7 19l3.500-3.500M17 19V5M13.500 8.500L17 5l3.500 3.500"></path>',filter='<path d="M3.500 5h17l-6.500 8v6l-4 1.500V13z"></path>',
list='<path d="M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11"></path>',pen='<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500L17.500 10"></path>',
ok='<path d="M5 12.500l4.500 4.500L19 7"></path>',plus='<path d="M12 5v14M5 12h14"></path>',mail='<rect x="3" y="5.500" width="18" height="13.500" rx="2"></rect><path d="M4 7l8 6.500L20 7"></path>',
img='<rect x="3.500" y="4.500" width="17" height="15" rx="2"></rect><circle cx="9" cy="10" r="1.600"></circle><path d="M4 17l5-4 3 2.500 4-4 4.500 4.500"></path>',
down='<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"></path>',out='<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9.500"></path>',info='<circle cx="12" cy="12" r="8.500"></circle><path d="M12 11v5M12 7.800h.01"></path>',lock='<rect x="5" y="10.500" width="14" height="9.500" rx="2"></rect><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"></path>',
copy='<rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path>',merge='<path d="M6 4v4c0 4 6 4 6 8v4M18 4v4c0 4-6 4-6 8M9 17l3 3 3-3"></path>',bang='<path d="M12 5v9M12 18.500h.01"></path>',quest='<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .6-1.500 1.200-1.500 2.300M12 18.500h.01"></path>',
shield='<path d="M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6zM9 12l2.300 2.300L15.300 10"></path>',addsq='<rect x="4" y="4" width="16" height="16" rx="4"></rect><path d="M12 8.500v7M8.500 12h7"></path>',beer='<path d="M9.500 3h5v3l1.500 4v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10l1.500-4zM8 13h8M8 17h8"></path>',reload='<path d="M19 12a7 7 0 1 1-2-5M19 4v4h-4"></path>')
SHX='box-shadow:0 3px 0 rgba(120,52,0,.38)'
GREEN='#1F7A55'
H_=844
def scr(f,t,body,H=844,js=None,extra='',**kw):
    """screen; js = interactive state built by Tog"""
    j=js.js() if js else lib4.JS
    ex=ANI+extra+'input::placeholder{color:#85603A;opacity:1}\n'+'@media (prefers-reduced-motion:reduce){*{animation:none!important}}\n'
    keep=lib4.SHELL
    if H!=844: lib4.SHELL=keep.replace('height:844px','height:%dpx'%H).replace('"height":844','"height":%d'%H)
    try: screen(f'{P}-{f}',f'Décaps\', {t}',body,extra=ex,js=j,**kw)
    finally: lib4.SHELL=keep
ANI='''@keyframes rise{from{transform:translateY(120px)}to{transform:translateY(-520px)}}
@keyframes sheet{from{transform:translateY(60%)}to{transform:none}}
@keyframes hop{0%,55%,100%{transform:none}62%{transform:rotate(-7deg)}70%{transform:rotate(7deg)}78%{transform:rotate(-5deg)}86%{transform:rotate(4deg)}}
@keyframes slap{0%{transform:scale(1.7) rotate(-12deg);opacity:0}30%{opacity:1}60%{transform:scale(.95)}100%{transform:none;opacity:1}}
@keyframes wait{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes turn{to{transform:rotate(360deg)}}
@keyframes left{from{transform:scaleX(1)}to{transform:scaleX(0)}}
'''
class Tog:
    """interactive choices: single keeps one choice, multi toggles them"""
    def __init__(s): s.it=[];s.st={};s.n=0
    def add(s,g,k,on,off,multi=False,sel=False):
        s.n+=1;i=f'a{s.n}'
        if multi: s.st.setdefault(g,{});s.st[g].update({k:True} if sel else {})
        else:
            s.st.setdefault(g,'');
            if sel: s.st[g]=k
        s.it.append([i,g,k,int(multi),on,off]);return i
    def js(s):
        return 'state = '+json.dumps(s.st,ensure_ascii=False)+''';
renderVals() {
const v = {};
for (const [id, g, k, multi, on, off] of '''+json.dumps(s.it,ensure_ascii=False)+''') {
const cur = this.state[g];
const sel = multi ? !!cur[k] : cur === k;
v[id] = { ...(sel ? on : off), sel: String(sel), tap: () => this.setState({ [g]: multi ? { ...this.state[g], [k]: !sel } : k }) };
}
return v;
}'''
def rn(k,label,href=None,bg=YE,s=48,ic=None,style='',fg=ST):
    t=f'href="{P}-{href}.dc.html"' if href else 'type="button"';g='a' if href else 'button';c='' if href else 'class="btn" '
    return f'<{g} {c}{t} aria-label="{label}" style="width:{s}px;height:{s}px;flex:none;border-radius:50%;background:{bg};color:{fg};display:flex;align-items:center;justify-content:center;{SHX};{style}">{ic or icon(k,round(s*.5),fg,2.6)}</{g}>'
def bar(t,back='Collection',right='',size=27,h=100,seed=3,ic='back',lab='Retour'):
    return foam(h,seed=seed)+f'<div style="position:absolute;left:12px;right:12px;top:46px;height:48px;display:flex;align-items:center;gap:12px">{rn(ic,lab,back)}<h1 class="u" style="margin:0;flex:1;font-size:{size}px;line-height:32px;white-space:nowrap">{t}</h1>{right}</div>'
def cta(t,href=None,k='p',style='',ic='',h=58,fs=20):
    bg,bd,fg={'p':(ST,W,YE),'s':(W,W,ST),'y':(YE,W,ST),'r':(RE,W,W)}[k]
    g='a' if href else 'button';a=f'href="{P}-{href}.dc.html"' if href else 'type="button"';c='u' if href else 'btn u'
    return f'<{g} {a} class="{c}" style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:{h}px;box-sizing:border-box;border-radius:20px;background:{bg};border:5px solid {bd};color:{fg};font-size:{fs}px;{SHX};{style}">{ic}{t}</{g}>'
def lnk(t,href,style='',fg=ST): return f'<a href="{P}-{href}.dc.html" style="min-height:46px;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:17px;color:{fg};text-decoration:underline;text-underline-offset:4px;{style}">{t}</a>'
def field(lab,val,ph='',err='',hint='',w='100%',typ='text',mt=0,big=0,h=52):
    b=f'border:3px solid {RE}' if err else f'border:3px solid {W}'
    m=f'<span style="display:flex;align-items:center;gap:6px;margin-top:7px;font-size:15px;line-height:19px;font-weight:700;color:#A61B12">{icon("bang",18,"#A61B12",3)}{err}</span>' if err else (f'<span style="display:block;margin-top:6px;font-size:15px;line-height:19px">{hint}</span>' if hint else '')
    return f'<label style="display:block;width:{w};margin-top:{mt}px;box-sizing:border-box"><span style="display:block;font-weight:700;font-size:16px;line-height:20px;margin-bottom:6px">{lab}</span><input type="{typ}" aria-label="{lab}" value="{val}" placeholder="{ph}" style="all:unset;box-sizing:border-box;width:100%;height:{h}px;border-radius:16px;{b};background:{W};padding:0 14px;font-size:{big or 18}px;font-weight:600;color:{ST};{SHX}">{m}</label>'
def pan(top,body,h=None,seed=5,pad=20,first=0): return foamup(top,(h or 844)-top,seed=seed)+f'<div style="position:absolute;left:{pad}px;right:{pad}px;top:{top+first}px">{body}</div>'
def H1(t,s=32,style=''): return f'<h1 class="u" style="margin:0;font-size:{s}px;line-height:{round(s*1.12)}px;text-wrap:balance;{style}">{t}</h1>'
def PP(t,style=''): return f'<p style="margin:10px 0 0;font-size:17px;line-height:24px;text-wrap:pretty;{style}">{t}</p>'
def sheet(under,top,title,body,back='Collection',sub=''):
    """the foam rises over the screen"""
    return f'''{under}<a href="{P}-{back}.dc.html" aria-label="Fermer" style="position:absolute;inset:0;background:rgba(46,18,7,.62)"></a>
<div role="dialog" aria-label="{title}" style="position:absolute;left:0;top:0;width:390px;height:844px;pointer-events:none;animation:sheet .35s cubic-bezier(.2,1.2,.4,1) both">{foamup(top,844-top,seed=5)}<div style="position:absolute;left:18px;right:18px;top:{top}px;pointer-events:auto"><div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px"><div style="flex:1"><h2 class="u" style="margin:0;font-size:27px;line-height:32px;padding-top:4px;text-wrap:balance">{title.replace("veux-tu","""<span style="white-space:nowrap">veux-tu</span>""")}</h2>{f'<p style="margin:5px 0 0;font-size:16px;line-height:21px">{sub}</p>' if sub else ''}</div>{rn("x","Fermer",back,s=46)}</div>{body}</div></div>'''
def tick(on): return f'<span style="width:30px;height:30px;border-radius:10px;box-sizing:border-box;border:3px solid {ST};background:{YE if on else W};display:flex;align-items:center;justify-content:center;flex:none">{icon("ok",20,ST,3.6) if on else ""}</span>'
def chip(T,g,k,t,multi=False,sel=False,h=44,ic=''):
    base=f'height:{h}px;box-sizing:border-box;border-radius:{h//2}px;border:4px solid {W};padding:0 13px;display:flex;align-items:center;gap:6px;font-weight:700;font-size:16px;white-space:nowrap;cursor:pointer;{SHX};'
    i=T.add(g,k,dict(st=f'all:unset;{base}background:{ST};color:{YE}'),dict(st=f'all:unset;{base}background:{W};color:{ST}'),multi,sel)
    return f'<button type="button" aria-pressed="{{{{{i}.sel}}}}" onClick="{{{{{i}.tap}}}}" style="{{{{{i}.st}}}}">{ic}{t}</button>'
def wrap(items,gap=8,mt=0): return f'<div style="display:flex;flex-wrap:wrap;gap:{gap}px;margin-top:{mt}px">{"".join(items)}</div>'
def capic(k,s=150,bg=ST,fg=YE,rot=-8,style='',sz=.42): return cap(s,bg,icon(k,round(s*sz),fg,2.2),n=max(14,round(s/7.4)),bw=max(4,s*.045),rot=rot,sh=SHB,style=style)
def rays(cy=300,op=.6):
    o=''
    for i in range(12):
        a=2*math.pi*i/12;b=a+math.pi/12;R=760;o+=f'M195 {cy}L{195+R*math.sin(a):.0f} {cy-R*math.cos(a):.0f}L{195+R*math.sin(b):.0f} {cy-R*math.cos(b):.0f}Z'
    return f'<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0"><path d="{o}" fill="#FFD84F" fill-opacity="{op}"></path></svg>'
def st_(h,p,x,y,rot=0,alt='',z=''): return f'<div style="position:absolute;left:{x}px;top:{y}px;transform:rotate({rot}deg);{z}"><span style="display:block;filter:drop-shadow(0 6px 0 rgba(120,52,0,.35))">{cut(p,h,"",alt)}</span></div>'
def balls(cx,cy,rx,ry,seed,inner=None,**kw):
    return f'<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible">{FM.burst(cx,cy,rx,ry,seed,inner or (rx*.66,ry*.74),**kw)}</svg>'
def crest(y,seed=4,h=70):
    """band of foam balls, across the full width"""
    r_=random.Random(seed);C=[]
    for i in range(700):
        x=r_.uniform(-14,404);t=r_.random();yy=y+h*t-10*math.sin(x/390*math.pi*2+seed);m=r_.uniform(8,30)*(.45+.75*t)
        for X,Y,R in C: m=min(m,math.hypot(x-X,yy-Y)-R*.7+2)
        if m>=6: C.append((x,yy,m))
    C.sort(key=lambda c:-c[2]);sh=''.join(f'<circle cx="{x:.0f}" cy="{q-5:.0f}" r="{r+2:.0f}"></circle>' for x,q,r in C)
    return f'<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible"><g fill="#B85E00" opacity=".3">{sh}</g><rect x="0" y="{y+h*.42:.0f}" width="390" height="{900-y}" fill="{FM.FO3}"></rect>{"".join(FM.ball(*c) for c in C)}<rect x="0" y="{y+h*.86:.0f}" width="390" height="{900-y}" fill="{FO}"></rect></svg>'
def label(t,s='',rot=-4,style=''): return f'<div class="lab" style="position:absolute;transform:rotate({rot}deg);padding:7px 12px 8px;text-align:center;{style}"><b class="u" style="display:block;font-size:20px;line-height:23px">{t}</b>{f"<span style=display:block;font-size:15px;line-height:18px;font-weight:600>{s}</span>".replace("style=display:block;font-size:15px;line-height:18px;font-weight:600",chr(115)+"tyle="+chr(34)+"display:block;font-size:15px;line-height:18px;font-weight:600"+chr(34)) if s else ""}</div>'
def msg(f,t,hero,h1,txt,btns,top=500,close=None,bg=None,js=None,size=32,extra=''):
    """message screen: an object at the top, the foam and the text at the bottom"""
    x=f'<div style="position:absolute;left:12px;top:46px">{rn("x","Fermer",close,bg=W)}</div>' if close else ''
    b=f'{H1(h1,size)}{PP(txt)}'
    hero=f'<div style="position:absolute;left:0;top:{top-452+16}px;width:390px;height:0">{hero}</div>'
    x+=f'<div style="position:absolute;left:20px;right:20px;bottom:30px;display:flex;flex-direction:column;align-items:center;gap:10px">{btns}</div>{extra}'
    scr(f,t,f'{rays(250)}{bubbles([(30,130,8),(356,170,10),(24,380,6),(372,360,7),(320,110,5)])}{hero}{pan(top,b)}{x}',js=js,**({'root':bg} if bg else {}))
def barcode(w=212,h=108,code='2000000000015',rot=0,style=''):
    bars=''.join(f'<rect x="{x}" y="0" width="{q}" height="62"></rect>' for x,q in common.runs(common.ean(code)))
    return f'<span style="display:flex;width:{w}px;height:{h}px;border-radius:12px;background:{W};flex-direction:column;align-items:center;justify-content:center;gap:5px;transform:rotate({rot}deg);{SHX};{style}"><svg width="{w*.85:.0f}" height="{h*.62:.0f}" viewBox="0 0 95 62" preserveAspectRatio="none" aria-hidden="true" style="display:block">{bars}</svg><span style="font-size:15px;line-height:17px;letter-spacing:.1em;font-weight:600">{code[0]} {code[1:7]} {code[7:]}</span></span>'
def toast(t,act=None,href='Fiche',bottom=112,bg=ST,fg=W,af=YE,ic='',progress=True):
    a=f'<a href="{P}-{href}.dc.html" class="u" style="min-width:44px;height:46px;display:flex;align-items:center;font-size:18px;color:{af}">{act}</a>' if act else ''
    return f'<div role="status" style="position:absolute;left:12px;right:12px;bottom:{bottom}px;box-sizing:border-box;border-radius:20px;border:5px solid {W};background:{bg};color:{fg};padding:4px 16px;min-height:62px;display:flex;align-items:center;gap:10px;overflow:hidden;{SHX}">{ic}<span style="flex:1;font-weight:700;font-size:17px;line-height:21px">{t}</span>{a}{f"""<span aria-hidden="true" style="position:absolute;left:0;right:0;bottom:0;height:5px;background:{YE};transform:scaleX(.62);transform-origin:left"></span>""" if progress else ""}</div>'
def ring_slot(w,h,inner='',rad=26,step=13,amp=2.6,op=.34): return f'<span style="position:relative;display:block;width:{w}px;height:{h}px"><span style="position:absolute;inset:0;background:rgba(255,247,227,{op});clip-path:path(\'{crownrect(w,h,rad,step,amp)}\')"></span><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">{inner}</span></span>'
def dash(inner,h=60,last=False,style=''): return f'<div style="display:flex;align-items:center;gap:12px;min-height:{h}px;{"" if last else "border-bottom:2px dashed #EBCB8B;"}{style}">{inner}</div>'
UL=lambda s:f'<div style="margin-top:6px">{s}</div>'
FCX={'Inès':'#C9281E','Lucas':GREEN,'Manon':'#F28A1E','Théo':'#80482A','Adrien':ST,'Hugo':'#FFD23F','Lucie':'#5A2A14'}
def fc(n,s,bg=None): 
    b=bg or FCX[n];return cap(s,b,f'<b class="u" style="font-size:{s*.42:.0f}px;line-height:{s*.46:.0f}px;color:{ST if n in("Manon","Hugo") else W}">{n[0]}</b>',n=max(12,round(s/7.5)),bw=max(3,s*.045))
GOOG='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="display:block;flex:none"><path fill="#4285F4" d="M23.500 12.300c0-.8-.1-1.600-.2-2.300H12v4.500h6.500a5.500 5.500 0 0 1-2.400 3.600v3h3.900c2.200-2.100 3.500-5.200 3.500-8.800z"></path><path fill="#34A853" d="M12 24c3.200 0 6-1.100 7.900-2.900l-3.900-3c-1.100.7-2.400 1.200-4 1.200-3.100 0-5.800-2.100-6.700-5H1.300v3.100A12 12 0 0 0 12 24z"></path><path fill="#FBBC05" d="M5.300 14.300a7.200 7.200 0 0 1 0-4.600V6.600h-4a12 12 0 0 0 0 10.800z"></path><path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800L20 3.200A12 12 0 0 0 1.300 6.600l4 3.100c.9-2.800 3.600-4.900 6.700-4.900z"></path></svg>'
