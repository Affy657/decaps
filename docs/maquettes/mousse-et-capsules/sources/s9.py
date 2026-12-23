from s0 import *
import s2,foam as FM
from s5 import bouteille
CO=s2.under() if callable(getattr(s2,'under',None)) else s2.under
APP=lambda s,sh=SHB:f'<span style="display:flex;width:{s}px;height:{s}px;border-radius:{s*.225:.0f}px;background:linear-gradient(#FFD23F,#FFB300);align-items:center;justify-content:center;flex:none;{sh}">{cap(s*.72,ST,f"""<b class="u" style="font-size:{s*.36:.0f}px;line-height:{s*.38:.0f}px;color:{YE}">D&#39;</b>""",n=max(12,int(s/7)),bw=max(3,s*.045),rot=-8,sh="")}</span>'
if __name__=='__main__':
    hd=lambda t:f'<div style="display:flex;align-items:center;gap:16px;margin-top:20px">{APP(84)}<p style="margin:0;flex:1;font-size:17px;line-height:23px;font-weight:600">{t}</p></div>'
    scr('InstallerAndroid','installer, Android',sheet(CO,480,"Installer Décaps'",f'{hd("Elle s&#39;ouvre en plein écran depuis ton écran d&#39;accueil.")}<div style="display:flex;flex-direction:column;gap:12px;margin-top:24px">{cta("Installer","Collection",ic=icon("down",25,YE,2.8))}{cta("Plus tard","Collection","s")}</div>',back='Collection'))
    st=lambda n,t,ic,last=False:f'<div style="display:flex;align-items:center;gap:14px;min-height:70px;{"" if last else "border-bottom:2px dashed #EBCB8B"}">{cap(46,ST,f"""<b class="u" style="font-size:21px;line-height:23px;color:{YE}">{n}</b>""",n=12,bw=3)}<span style="flex:1;font-weight:700;font-size:18px;line-height:23px">{t}</span>{icon(ic,28,ST,2.2)}</div>'
    scr('InstallerIphone','installer, iPhone',sheet(CO,404,"Installer Décaps'",f'{hd("Sur iPhone, ça se passe dans Safari.")}<div style="margin-top:14px">{st(1,"Touche le bouton Partager","share")}{st(2,"Choisis « Sur l&#39;écran d&#39;accueil »","addsq",True)}</div><div style="margin-top:20px">{cta("Compris","Collection")}</div>',back='Collection'))
    # hors ligne : la bouteille est vide
    msg('HorsLigne','pas de réseau',f'<div style="position:absolute;left:136px;top:66px;transform:rotate(7deg)">{bouteille(100,316,.07)}</div><div style="position:absolute;left:222px;top:266px">{capic("wifi",118,RE,W)}</div>','Pas de réseau','Vérifie ta connexion, puis réessaie. Ta collection revient toute seule.',cta('Réessayer','Collection',ic=icon('reload',24,YE,2.6)))
    # probleme : la bouteille est renversee
    C=FM.pack(92,372,92,52,5,n=900,rmin=5,rmax=26,lobe=.14);sh=''.join(f'<circle cx="{x:.0f}" cy="{y+5:.0f}" r="{r+1.5:.0f}"></circle>' for x,y,r in C)
    D=[(60,300,9),(34,322,6),(118,296,5),(160,404,7),(196,416,5)]
    sp=f'<svg width="390" height="460" viewBox="0 0 390 460" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible"><g fill="#C96A00" opacity=".4">{sh}</g><ellipse cx="92" cy="374" rx="62" ry="34" fill="{FM.FO3}"></ellipse>{"".join(FM.ball(*c) for c in C)}{"".join(FM.ring(*d) for d in D)}</svg>'
    bt=f'<div style="position:absolute;left:206px;top:96px;width:120px;height:340px;transform:rotate(-97deg)"><span style="display:block;filter:drop-shadow(-6px 0 0 rgba(120,52,0,.35))">{cut("s_kro-stubby",320)}</span></div>'
    msg('Probleme','un problème est survenu',bt+sp,'Oups, ça a débordé','Un problème est survenu. Recharge la page pour reprendre.',cta('Recharger','Collection',ic=icon('reload',24,YE,2.6)))
    msg('Introuvable','page introuvable',f'<div style="position:absolute;left:80px;top:120px;transform:rotate(-4deg)">{ring_slot(230,276,icon("quest",110,ST,1.7),rad=46,step=21,amp=4.4,op=.6)}</div>','Page introuvable',"Ce profil n'existe plus, ou le lien est incomplet.",cta('Retour à ma collection','Collection',fs=19))
