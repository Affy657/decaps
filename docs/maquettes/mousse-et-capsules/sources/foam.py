import random,math
FO='#FFF7E3';FO3='#F6DDA6'
def ball(x,y,r,attr=''):
    """boule de mousse : creme, ombre douce, reflet"""
    hl=f'<ellipse cx="{x-r*.36:.1f}" cy="{y-r*.42:.1f}" rx="{r*.24:.1f}" ry="{r*.17:.1f}" fill="#fff" transform="rotate(-35 {x-r*.36:.1f} {y-r*.42:.1f})"></ellipse>' if r>9 else ''
    return f'<g{attr}><circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="{FO3}"></circle><circle cx="{x-r*.09:.1f}" cy="{y-r*.12:.1f}" r="{r*.88:.1f}" fill="{FO}"></circle>{hl}</g>'
def ring(x,y,r,attr=''): return f'<g{attr}><circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#FFF7E3" fill-opacity=".3" stroke="#FFF7E3" stroke-width="{max(1.6,r*.16):.1f}"></circle><circle cx="{x-r*.35:.1f}" cy="{y-r*.38:.1f}" r="{r*.2:.1f}" fill="#fff"></circle></g>'
def pack(cx,cy,rx,ry,seed,n=1500,rmin=6.5,rmax=38,lobe=.1,k=.30):
    """bulles serrees : grosses au centre, petites au bord, silhouette irreguliere"""
    r_=random.Random(seed);C=[];ph=[r_.uniform(0,6.28) for _ in range(3)]
    for i in range(n):
        a=r_.uniform(0,2*math.pi);t=math.sqrt(r_.random());m0=1+lobe*(math.sin(3*a+ph[0])+.7*math.sin(5*a+ph[1])+.5*math.sin(8*a+ph[2]))
        x,y=cx+rx*m0*t*math.sin(a),cy-ry*m0*t*math.cos(a);m=rmax*(1-.72*t**2.2)*r_.uniform(.62,1.1)
        for (X,Y,R) in C: m=min(m,math.hypot(x-X,y-Y)-R+R*k+2)
        if m>=rmin: C.append((x,y,m))
    return sorted(C,key=lambda c:-c[2])
def burst(cx=195,cy=306,rx=176,ry=206,seed=7,inner=(128,166),**kw):
    C=pack(cx,cy,rx,ry,seed,**kw);sh=''.join(f'<circle cx="{x:.0f}" cy="{y+6:.0f}" r="{r+2:.0f}"></circle>' for x,y,r in C)
    return f'<g fill="#C96A00" opacity=".4">{sh}</g><ellipse cx="{cx}" cy="{cy}" rx="{inner[0]}" ry="{inner[1]}" fill="{FO3}"></ellipse>'+''.join(ball(*c) for c in C)
