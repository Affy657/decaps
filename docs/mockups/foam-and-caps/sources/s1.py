from s0 import *
LEG=f'<p style="margin:14px 0 0;font-size:14px;line-height:19px;text-align:center">Réservé aux 18 ans et plus. L\'abus d\'alcool est dangereux pour la santé, à consommer avec modération.</p>'
GO=cta('Continuer avec Google','CreerProfil','s',ic=GOOG,fs=19);EM=cta('Recevoir un lien par email','Email','p',fs=19)
def acc(f,t,err=''):
    top=500 if err else 528
    hero=f'''{rays(330)}{bubbles([(28,250,9),(366,300,8),(20,420,6),(372,420,7),(190,214,6)])}
{st_(330,'s_blanc-own',22,228,-7,'Bouteille de 1664 Blanc')}{st_(318,'s_guinness-can33',222,250,8,'Canette de Guinness')}{st_(392,'s_grim-longneck',128,196,0,'Bouteille de Grimbergen')}
<div style="position:absolute;left:0;top:64px">{die("Décaps'",74,390,104,rot=-3)}</div>{crest(top-74)}'''
    e=f'<div role="alert" style="display:flex;align-items:center;gap:10px;margin-bottom:12px;padding:10px 14px;border-radius:16px;background:{RE};color:{W};font-weight:700;font-size:16px;line-height:21px">{icon("bang",26,W,3)}<span>La connexion Google n\'a pas abouti. Réessaie, ou reçois un lien par email.</span></div>' if err else ''
    tx='' if err else f'<p style="margin:0 0 14px;font-size:18px;line-height:24px;font-weight:600;text-align:center;text-wrap:balance">Scanne tes bières et compare ta collection à celle de tes amis.</p>'
    scr(f,t,f'{hero}<h1 style="position:absolute;width:1px;height:1px;overflow:hidden;margin:0">Décaps\'</h1><div style="position:absolute;left:20px;right:20px;bottom:22px">{e}{tx}<div style="display:flex;flex-direction:column;gap:10px">{GO}{EM}</div>{LEG}</div>',root=f'background:{BGR}')
BGR='radial-gradient(circle at 50% 38%,#FFD23A,#FFB607 75%)'
acc('Accueil','home');acc('AccueilErreur','Google sign-in failed','1')
fv=lambda ks,x0=22,y=300,w=108,h=126,g=11:''.join(f'<div style="position:absolute;left:{x0+i*(w+g)}px;top:{y}px">{sticker(k,w,h)}</div>' for i,k in enumerate(ks))
scr('Invitation','arrival through a profile link',f'''{rays(230)}{bubbles([(28,130,8),(366,190,9),(20,270,6),(372,90,6)])}<div style="position:absolute;left:133px;top:58px;transform:rotate(-6deg)">{fc('Lucas',124)}</div>
<div style="position:absolute;left:0;top:176px"><h1 aria-label="Lucas t'invite" style="margin:0">{die("Lucas t'invite",44,390,72,rot=-2)}</h1></div>{fv(('chimay','chouffe','monts'),y=274)}{crest(410)}
<div style="position:absolute;left:20px;right:20px;bottom:22px"><p style="margin:0 0 4px;text-align:center" class="u"><span style="font-size:25px;line-height:30px">41 bières, et toi ?</span></p><p style="margin:0 0 16px;font-size:17px;line-height:23px;text-align:center;text-wrap:balance">Scanne tes bières et compare ta collection à la sienne.</p><div style="display:flex;flex-direction:column;gap:10px">{GO}{EM}</div>{LEG}</div>''',root=f'background:{BGR}')
def env(k='',op=1): 
    c=cap(92,RE if k=='x' else ST,icon('x',40,W,3) if k=='x' else f'<b class="u" style="font-size:17px;line-height:20px;color:{YE};transform:rotate(-8deg)">Décaps\'</b>',n=15,bw=5,rot=0,sh=SHB)
    return f'<div style="position:absolute;left:62px;top:142px;transform:rotate(-5deg)"><svg width="266" height="190" viewBox="0 0 266 190" aria-hidden="true" style="display:block;overflow:visible;{SHB}"><rect x="2" y="2" width="262" height="186" rx="22" fill="{W}"></rect><path d="M12 178L108 88M254 178L158 88" stroke="#EBCB8B" stroke-width="5" stroke-linecap="round"></path><path d="M10 12L118 104q15 12 30 0L256 12" fill="{FO}" stroke="#EBCB8B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"></path></svg><span style="position:absolute;left:87px;top:52px">{c}</span></div>'
rt=lambda s:s.replace('icon("x"','')
def mail(f,t,h,p,body,k='',back='Accueil',top=476): 
    scr(f,t,f'{rays(240)}{bubbles([(30,130,8),(356,150,10),(24,360,6),(372,340,7)])}<div style="position:absolute;left:0;top:26px">{env(k)}</div>{pan(top,H1(h)+PP(p))}<div style="position:absolute;left:20px;right:20px;bottom:30px">{body}</div><div style="position:absolute;left:12px;top:46px">{rn("back","Retour",back,bg=W)}</div>')
mail('Email','sign-in by email','Ton adresse email',"On t'envoie un lien pour te connecter, sans mot de passe.",f'<div style="margin-top:20px">{field("Email","","prenom@exemple.fr",typ="email")}</div><div style="margin-top:20px">{cta("Recevoir le lien","EmailEnvoye")}</div>')
mail('EmailEnvoye','link sent','Vérifie tes emails',"On a envoyé un lien à prenom@exemple.fr. Ouvre-le sur ce téléphone.",f'<div style="margin-top:22px">{cta("Renvoyer dans 30 s",k="s")}</div><div style="margin-top:8px;text-align:center">{lnk("Changer d&#39;adresse","Email")}</div>',back='Email')
mail('EmailExpire','sign-in link expired','Ce lien a expiré',"Il n'est plus valable. Demande un nouveau lien pour te connecter.",f'<div style="margin-top:22px">{cta("Recevoir un nouveau lien","EmailEnvoye")}</div><div style="margin-top:8px;text-align:center">{lnk("Retour à l&#39;accueil","Accueil")}</div>','x')
COLP=[('Stout',ST,W),('Blonde','#FFD23F',ST),('Ambrée','#F28A1E',ST),('Rouge','#C9281E',W),('Brune','#80482A',W),('Bouteille',GREEN,W)]
def colors(T,sel='Stout'):
    o=''
    for n,c,f in COLP:
        i=T.add('color',n,dict(o='1'),dict(o='0'),sel=n==sel)
        o+=f'<button type="button" aria-label="Couleur {n.lower()}" aria-pressed="{{{{{i}.sel}}}}" onClick="{{{{{i}.tap}}}}" class="btn" style="position:relative;width:52px;height:52px">{cap(52,c,"",n=12,bw=3)}<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:{{{{{i}.o}}}}">{icon("ok",28,f,4)}</span></button>'
    return f'<div style="display:flex;justify-content:space-between">{o}</div>'
def bigface(T,s=132,photo_=False):
    o=''
    for n,c,f in COLP:
        i=T.add('color',n,dict(o='1'),dict(o='0'),sel=n=='Stout')
        o+=f'<span style="position:absolute;inset:0;opacity:{{{{{i}.o}}}}">{cap(s,c,f"""<b class="u" style="font-size:{s*.44:.0f}px;line-height:{s*.48:.0f}px;color:{f}">A</b>""",n=18,bw=6,rot=-6,sh=SHB)}</span>'
    return f'<div style="position:relative;width:{s}px;height:{s}px">{o}<span style="position:absolute;right:-12px;bottom:-4px">{rn("cam","Ajouter une photo","PhotoProfil",bg=W,s=50)}</span></div>'
def create_profile(f,t,err=''):
    T=Tog();bf=bigface(T,146);i=T.add('adult','yes',dict(o='1',b=YE),dict(o='0',b=W),True)
    ck=f'<button type="button" role="checkbox" aria-checked="{{{{{i}.sel}}}}" onClick="{{{{{i}.tap}}}}" class="btn" style="width:100%;height:58px;display:flex;align-items:center;gap:13px;padding:0 16px;border-radius:20px;background:{W};font-weight:700;font-size:18px;{SHX}"><span style="width:32px;height:32px;border-radius:10px;box-sizing:border-box;border:3px solid {ST};background:{{{{{i}.b}}}};display:flex;align-items:center;justify-content:center"><span style="display:block;opacity:{{{{{i}.o}}}}">{icon("ok",22,ST,3.8)}</span></span>J\'ai 18 ans ou plus</button>'
    scr(f,t,f'''{bubbles([(28,180,8),(362,240,9),(330,140,5),(60,250,5)])}{bar('Crée ton profil','Accueil')}<div style="position:absolute;left:122px;top:138px">{bf}</div>{pan(336,f"""{field('Pseudo','Adrien','Ton pseudo',err=err,hint='Visible par tes amis')}<p style="margin:18px 0 9px;font-weight:700;font-size:16px;line-height:20px">Couleur de ta pastille</p>{colors(T)}<div style="margin-top:24px">{ck}</div><p style="margin:9px 0 0;font-size:15px;line-height:20px">Coche la case pour continuer.</p><div style="margin-top:20px">{cta('Créer mon profil','CollectionVide')}</div>""")}''',js=T)
create_profile('CreerProfil','create a profile');create_profile('CreerProfilPris','username already taken','Ce pseudo est déjà pris')
