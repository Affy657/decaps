import re,json,os,math
B={
'leffe':dict(n='Leffe Ruby',b='Leffe',c='Rouge',s='Abbaye aux fruits rouges',a='5 %',f=['b75'],r=4.5,h=0,e='5410228195825'),
'chouffe':dict(n='Chouffe',b="Brasserie d'Achouffe",c='Blonde',s='Blonde forte belge',a='8 %',f=['b33','b75','c50'],r=4.5,h=1,e='5410769100081'),
'guinness':dict(n='Guinness Draught',b='Guinness',c='Brune',s='Stout',a='4,2 %',f=['c50'],r=4.5,h=1,e='5000213002339'),
'heineken':dict(n='Heineken',b='Heineken',c='Blonde',s='Lager',a='5 %',f=['b33','c50'],r=3,h=0,e='3119780015184'),
'blanc':dict(n='1664 Blanc',b='1664',c='Blanche',s='Bière blanche',a='5 %',f=['b33','c50'],r=4,h=1,e='3080216015507'),
'monts':dict(n='3 Monts',b='Saint-Sylvestre',c='Blonde',s='Bière de garde',a='8,5 %',f=['b75'],r=4,h=1,e='3324020003337'),
'goudale':dict(n='La Goudale Ambrée',b='La Goudale',c='Ambrée',s='Bière de garde',a='7,2 %',f=['b75'],r=3.5,h=0,e='3261570004196'),
'despe':dict(n='Desperados Red',b='Desperados',c='Rouge',s='Aromatisée',a='5,9 %',f=['c50'],r=3,h=0,e='3119780248186'),
'grim':dict(n='Grimbergen Blonde',b='Grimbergen',c='Blonde',s="Bière d'abbaye",a='6,7 %',f=['b33','b75'],r=3.5,h=0,e='3080210007829'),
'jenlain':dict(n='Jenlain Ténébreuse',b='Jenlain',c='Brune',s='Brune',a='',f=['c50'],r=3.5,h=0,e='3271918500501'),
'kro':dict(n='Kronenbourg',b='Kronenbourg',c='Blonde',s='Lager',a='4,2 %',f=['c33','c50'],r=2.5,h=0,e='3080210000547'),
'carls':dict(n='Carlsberg',b='Carlsberg',c='Blonde',s='Pilsner',a='5 %',f=['b33'],r=3,h=0,e='3080210001360'),
}
FN={'b33':'Bouteille 33 cl','b75':'Bouteille 75 cl','c33':'Canette 33 cl','c50':'Canette 50 cl'}
FT={'b33':27,'c50':16,'c33':11,'b75':7}
COL=[('Blonde','Blondes',22),('Ambrée','Ambrées',8),('Blanche','Blanches',6),('Rouge','Rouges',6),('Brune','Brunes',5)]
FR=[('Lucas',4),('Inès',5),('Manon',3.5)]
def fr(x): return (f'{x:g}').replace('.',',')
def nf(b): k=len(B[b]['f']); return f'{k} format'+('s' if k>1 else '')
def star_pts(cx,cy,R,r):
    return [(cx+(R if i%2==0 else r)*math.sin(i*math.pi/5),cy-(R if i%2==0 else r)*math.cos(i*math.pi/5)) for i in range(10)]
def star(fill,size,on,off,stroke=None,ratio=.45,sw=0,join='round'):
    p=star_pts(12,12.6,11-sw/2,(11-sw/2)*ratio); P=lambda q:' '.join(f'{x:.2f},{y:.2f}' for x,y in q)
    left=[p[0]]+[p[5]]+p[6:]
    st=f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="{join}"' if stroke else ''
    o=f'<polygon points="{P(p)}" fill="{off}"{st}></polygon>'
    if fill==1:o=f'<polygon points="{P(p)}" fill="{on}"{st}></polygon>'
    elif fill>0:o+=f'<polygon points="{P(left)}" fill="{on}"></polygon>'
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" aria-hidden="true" style="display:block;flex:none">{o}</svg>'
def stars(r,size,on,off,gap=2,**k):
    return f'<div role="img" aria-label="{fr(r)} sur 5" style="display:flex;gap:{gap}px">'+''.join(star(max(0,min(1,r-i)),size,on,off,**k) for i in range(5))+'</div>'
def starbtns(r,size,on,off,box=44,**k):
    return '<div style="display:flex">'+''.join(f'<button type="button" aria-label="Noter {i+1} sur 5" style="all:unset;box-sizing:border-box;cursor:pointer;width:{box}px;height:{max(box,44)}px;display:flex;align-items:center;justify-content:center">{star(max(0,min(1,r-i)),size,on,off,**k)}</button>' for i in range(5))+'</div>'
def heart(size,fill,stroke='none',sw=0):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" aria-hidden="true" style="display:block;flex:none"><path d="M12 20.8C6.2 16.6 2.8 13.2 2.8 9.1 2.8 6.2 5 4 7.7 4c1.7 0 3.3.9 4.3 2.4C13 4.900 14.600 4 16.300 4 19 4 21.200 6.200 21.200 9.100c0 4.100-3.400 7.500-9.200 11.700z" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"></path></svg>'
SHAPE={'b33':(16,38,'M5.500 0h5v2.500l-.4 1V11c0 3 5.400 4.500 5.400 10v14.500a2.500 2.500 0 0 1-2.500 2.500H3a2.500 2.500 0 0 1-2.500-2.500V21c0-5.500 5.400-7 5.400-10V3.500l-.4-1z'),
'b75':(18,52,'M6.500 0h5v3l-.3 1v12c0 5 6.300 7 6.300 14v19a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V30c0-7 6.300-9 6.300-14V4l-.3-1z'),
'c33':(17,26,'M3 0h11l2.500 3.500v19L14 26H3L.500 22.500v-19z'),
'c50':(17,35,'M3 0h11l2.500 3.500v28L14 35H3L.500 31.500v-28z')}
def shape(f,scale,color,stroke=None,sw=0):
    w,h,d=SHAPE[f]
    a=f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    return f'<svg width="{w*scale:.1f}" height="{h*scale:.1f}" viewBox="{-sw/2} {-sw/2} {w+sw} {h+sw}" aria-hidden="true" style="display:block;flex:none"><path d="{d}" fill="{color}"{a}></path></svg>'
ICON={
'col':'<rect x="4" y="4" width="6.500" height="6.500" rx="1"></rect><rect x="13.500" y="4" width="6.500" height="6.500" rx="1"></rect><rect x="4" y="13.500" width="6.500" height="6.500" rx="1"></rect><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1"></rect>',
'act':'<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.500 9h6M7.500 12.500h6M7.500 16h4"></path>',
'scan':'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8.500v7M11 8.500v7M13.500 8.500v7M16 8.500v7"></path>',
'ami':'<circle cx="9" cy="8.500" r="3.500"></circle><path d="M2.500 19.500c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500M15.500 5.300a3.500 3.500 0 0 1 0 6.400M17.500 14.500c2.300.7 3.700 2.400 4 5"></path>',
'pro':'<circle cx="12" cy="8" r="4"></circle><path d="M4.500 20c.6-4 3.500-6 7.500-6s6.900 2 7.500 6"></path>',
'x':'<path d="M6 6l12 12M18 6L6 18"></path>','back':'<path d="M14.500 5l-7 7 7 7"></path>','find':'<circle cx="10.500" cy="10.500" r="6"></circle><path d="M15 15l5 5"></path>','cog':'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"></path><circle cx="15" cy="7" r="2"></circle><circle cx="9" cy="17" r="2"></circle>'}
def icon(k,size=24,color='currentColor',sw=1.8):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex:none">{ICON[k]}</svg>'
NAV=[('col','Collection'),('act','Actualité'),('scan','Scanner'),('ami','Amis'),('pro','Profil')]
L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011']
PAR=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL']
def ean(code):
    R=[''.join('1' if c=='0' else '0' for c in l) for l in L]; G=[r[::-1] for r in R]
    s='101'; p=PAR[int(code[0])]
    for i,d in enumerate(code[1:7]): s+=(L if p[i]=='L' else G)[int(d)]
    s+='01010'
    for d in code[7:]: s+=R[int(d)]
    return s+'101'
def runs(bits):
    o=[];i=0
    while i<len(bits):
        j=i
        while j<len(bits) and bits[j]==bits[i]:j+=1
        if bits[i]=='1':o.append((i,j-i))
        i=j
    return o
def css(t):
    d={}
    for m in re.finditer(r'\.([\w-]+)\s*\{([^}]*)\}',t): d[m[1]]=' '.join(m[2].split()).rstrip(';')
    return d
def inline(h,c):
    def tag(m):
        t=m[0]; k=re.search(r'\sclass="([^"]*)"',t)
        if not k: return t
        s=';'.join(c[x] for x in k[1].split()); t=t.replace(k[0],'')
        q=re.search(r'\sstyle="([^"]*)"',t)
        if q: s=s+';'+q[1]; t=t.replace(q[0],'')
        s=s.replace('"',"'")
        return re.sub(r'^<([\w-]+)',lambda z:f'<{z[1]} style="{s}"',t)
    return re.sub(r'<[a-zA-Z][^<>]*>',tag,h)
SCREENS=[]
def screen(file,title,fonts,style,body,rootstyle,links='#111111'):
    c=css(style); body=inline(body,c); body=re.sub(r'(\d) %','\\1\u00a0%',body); body=re.sub(r'(\d\d) cl','\\1\u00a0cl',body)
    doc=f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fonts}&amp;display=swap">
<style>
body{{margin:0}}
a{{color:{links};text-decoration:none}}a:hover{{color:{links}}}
</style>
</helmet>
<div style="position:relative;width:390px;height:844px;box-sizing:border-box;overflow:hidden;{rootstyle}">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":390,"height":844}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
    A=json.load(open('assets.json')) if os.path.exists('assets.json') else {}
    used=set(re.findall(r'\{IMG:(\w+)\}',doc))
    open(f'preview/{file}.dc.html','w',encoding='utf8').write(re.sub(r'\{IMG:(\w+)\}',lambda m:f'../img/{m[1]}.png',doc))
    open(f'root/project/{file}.dc.html','w',encoding='utf8').write(re.sub(r'\{IMG:(\w+)\}',lambda m:A.get(m[1],'MISSING'),doc))
    SCREENS.append((file,title,used)); return used
