import json,re,os,glob,shutil,copy
R_=lambda p:open(p,encoding='utf8').read()
s2=R_('../v2/build2.py');K=re.search(r'^K="([^"]+)"',s2,re.M)[1].split();Vv=re.search(r'^V="([^"]+)"',s2,re.M)[1].split();A=dict(zip(K,Vv))
s3=R_('../v3/build3.py');k3=re.search(r'V=dict\(zip\("([^"]+)"',s3)[1].split();v3=[x.split(':')[0] for x in re.search(r'for x in "([^"]+)"',s3)[1].split()];A.update({'a_'+k:v for k,v in zip(k3,v3)})
O='out';shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
old=json.load(open('../v4/out/canvas.json',encoding='utf8'))
PG=[
('mousse',"See this first",[
 ("The animation after the scan","The foam behind the beer has been redone: tight bubbles, like in a glass. No more sauce.\n\nIt lasts about two seconds.\n\n1. The Décaps' cap shakes.\n2. It pops, the foam swells from the center to the edges.\n3. The beer sticks. The cap falls back and becomes “47e bière”.\n\nPlay the “New beer, animated” screen. Tap the beer to replay it.",'yellow',
  [('Nouvelle','New beer, animated'),('Etape1','1. The cap shakes'),('Etape2','2. It pops, the foam swells'),('Etape3','3. The beer sticks'),('NouvellePhoto','With a photo that is not cut out')]),
 ('The rules of the art direction',"What I settled on to keep the same art direction everywhere, all in pictures.\n\nTo look around: one page per part of the app, in the order you discover it. The screens are linked, you can move from one to the next.\n\nThe last new page, “Extra ideas”, holds my suggestions.",'orange',[('Regles','Foam and caps, the rules')])]),
('arrival','1. Arrival',[
 ('Signing in',"The first screen shows the app right away: three beers, some foam, a cap.\n\nThe over-18 box is empty at the start.\n\nThe invitation shows the collection of the friend who invites you.",'yellow',[('Accueil','Home'),('AccueilErreur','Sign-in failed'),('Invitation',"Invitation from a friend")]),
 ('By email','The link arrives in an envelope sealed with a cap.','orange',[('Email','Your email'),('EmailEnvoye','Link sent'),('EmailExpire','Link expired')]),
 ('Creating a profile','Your badge takes the color you choose, live.','yellow',[('CreerProfil','Create my profile'),('CreerProfilPris','Username already taken')])]),
('collection','2. Collection',[
 ('My collection',"The screen you approved. I added two round buttons: sort and filter.\n\nTap a color, the list is filtered. The numbers count the whole collection, the mockup only has 15 beers.",'yellow',[('Collection','Collection'),('CollectionListe','As a list'),('Trier','Display and sorting'),('Filtrer','Filter')]),
 ('The other states',"Empty: slots waiting for their beer.\n\nLoading: the frames fill with beer.\n\nDeletion: six seconds to undo.",'orange',[('CollectionVide','Empty collection'),('CollectionChargement','Loading'),('CollectionAnnuler','Beer deleted')])]),
('scan','3. Scan',[
 ('Scanning a beer',"Tap the barcode to simulate the reading.\n\nAlready in your collection: the app says so, without adding a beer. One more format: it sticks to the same card.",'yellow',[('Scanner','Scanner'),('ScanAide','Help, after a few seconds'),('NouveauFormat','New format'),('DejaLa','Already in your collection')]),
 ('Typing the code','When the barcode is damaged.','orange',[('ScanCode','Type the code'),('ScanCodeErreur','Incorrect code')]),
 ('The camera does not work','Each dead end offers another way: type the code or try again.','yellow',[('ScanPermission',"Asking for access"),('ScanBloque','Access denied'),('ScanImpossible','Phone not compatible'),('ScanHorsLigne','No network')])]),
('adding','4. Unknown beer',[
 ('Adding by photo',"The code is not in the catalog: you take a photo of the label.\n\nDuring the analysis, the photo fills with beer.",'yellow',[('CodeInconnu',"Take a photo of the label"),('Analyse','Photo analysis'),('Laquelle',"Which one is it?"),('NouvelleCatalogue','Added to the catalog')]),
 ('Completing the entry','The 19 formats are drawn, so you can choose without reading.','orange',[('VerifierFiche','Review the entry'),('FicheMain','Fill in by hand'),('QuelFormat','Which format?')]),
 ('When it does not work','We explain, and always offer a next step.','yellow',[('NonReconnue','Photo not recognized'),('Pack',"It is a pack"),('Quota','Daily photo limit')])]),
('beer-page','5. Beer page',[
 ('The beer page',"Scroll the first one: the rating, the formats, your photo and the deletion are below.\n\nThe rating works: tap a star, tap it again for a half, “Retirer” clears it.\n\nAs long as you have not rated, the rating comes first.",'yellow',[('Fiche','Beer page'),('FicheEntiere','The same one, unfolded'),('FicheSansNote','Not rated yet'),('FicheAmi',"A friend's beer"),('PhotoBiere','Use my photo')]),
 ('Deleting','One format, or the whole beer. Always with “Annuler”.','orange',[('Supprimer','What to delete?'),('SupprimerUne','Beer with a single format'),('FicheAnnuler','Format deleted')]),
 ('The other states','The bottle fills up while loading.','yellow',[('FicheChargement','Loading'),('FicheErreur','Rating not saved')])]),
('friends','6. Friends and Activity',[
 ('Friends',"The ranking as stacks of caps, in the colors of the beers.\n\nIt counts different beers, never the quantity.",'yellow',[('Amis','Ranking'),('Suivis','Followed members'),('Recherche','Find a friend'),('RechercheVide','Nobody found')]),
 ("A friend's profile",'Their favorites and figures, not their whole collection.\n\nThe flag at the top right reports a profile. The report is anonymous.','orange',[('ProfilAmi','Followed profile'),('ProfilInconnu','Not followed yet'),('Signaler','Report')]),
 ('Activity','The latest beers of your friends, in the same frames.','yellow',[('Actualite','Activity'),('ActualiteVide','Empty'),('ActualiteChargement','Loading')]),
 ('Friends, the other states',"With no friend followed, your stack stands alone among ghost stacks.",'orange',[('AmisVide','No friend followed'),('AmisChargement','Loading')])]),
('profile','7. Profile',[
 ('My profile',"The screen you approved, with three more ways in: edit, share, settings.",'yellow',[('Profil','Profile'),('Favoris','Choose my favorites'),('Partager','Share my link')]),
 ('Editing','A photo if you like, otherwise your badge.','orange',[('ProfilModifier','Edit my profile'),('ProfilModifierPris','Username already taken'),('PhotoProfil','Profile photo')]),
 ('The other states','At first, the profile invites you to scan, then to choose your favorites.','yellow',[('ProfilVide','No beer'),('ProfilNouveau','Favorites to choose'),('ProfilChargement','Loading')])]),
('settings','8. Settings',[
 ('Settings','“À vérifier” is visible to you only.\n\nPrivacy and legal notice: the texts are still to be written.','yellow',[('Reglages','Settings'),('SupprimerCompte','Delete my account'),('DonneesBieres','Beer data'),('Confidentialite','Privacy'),('Mentions','Legal notice')]),
 ("Installing the app",'One button on Android, two steps on iPhone.','orange',[('InstallerAndroid','On Android'),('InstallerIphone','On iPhone')])]),
('admin','9. Admin and failures',[
 ('Reviewing the entries','Your own screens: approve, correct, merge, delete.','yellow',[('AdminListe','To review'),('AdminCorriger','Correct an entry'),('AdminFusionChoix','Merge with'),('AdminFusion','Merge'),('AdminSupprimer','Delete an entry')]),
 ('A reported profile','You remove the content, or you ignore.','orange',[('AdminSignalement','Reported profile')]),
 ('When it breaks','Even the failures talk about beer: empty bottle, tipped bottle, empty frame.','yellow',[('HorsLigne','No network'),('Probleme','Something went wrong'),('Introuvable','Page not found')])]),
('ideas','Extra ideas',[
 ('Dark mode: a stout',"The yellow becomes a brown beer, the foam turns beige. The app keeps its personality at night.\n\nThis is the idea I would do first: the app must already follow the theme of the phone.",'green',[('NuitCollection','Collection'),('NuitFiche','Beer page'),('NuitNouvelle','New beer, animated')]),
 ('Celebrating a level',"The same pleasure as a scan, but rarer. It rewards the variety of formats, not the quantity.",'green',[('NiveauGagne','Level 11')]),
 ("The icon and the opening","The cap on beer. On opening, the screen fills up and the cap lands.",'green',[('Icone',"App icon"),('Lancement','Opening')]),
 ('The link you send',"When you share your profile, your friend sees your collection before even opening the app.",'green',[('ApercuLien','Preview in a message')]),
 ('You and Lucas',"Your two stacks side by side, and the number of beers in common. The details of their collection stay hidden.\n\nAn idea without a mockup: a little “pschitt” and a vibration when the cap pops. To be switched off in the settings.",'green',[('ToiEtLucas','Comparison')])]),
]
boards={};order=[];notes={};pages=[];used=set()
def img(m): used.add(m[1]);return '/_blob/'+A[m[1]]
for pid,pn,rows in PG:
    pages.append({'id':pid,'name':pn});y=0
    for r,(t,n,f_,sc) in enumerate(rows):
        x=600;mh=0
        for f,tt in sc:
            f='Mousse-'+f;h=R_(f'preview/{f}.dc.html');h=re.sub(r'\.\./img/([\w-]+)\.webp',img,h);assert '../img' not in h and '{IMG' not in h
            for q in re.findall(r'href="([\w-]+\.dc\.html)"',h): assert os.path.exists('preview/'+q),(f,q)
            w,H=map(int,re.search(r'data-r="1" style="position:relative;width:(\d+)px;height:(\d+)px',h).groups())
            open(f'{O}/{f}.dc.html','w',encoding='utf8',newline='\n').write(h);assert f+'.dc.html' not in boards
            boards[f+'.dc.html']={'x':x,'y':y,'w':w,'h':H,'title':tt,'page':pid,**({} if 'Etape' in f or 'Regles' in f else {'is_interactive':True})};order.append(f+'.dc.html');x+=w+80;mh=max(mh,H)
        notes[f'{pid}-t{r}']={'x':0,'y':y-250,'text':t,'kind':'title1','maxW':1860,'page':pid};notes[f'{pid}-n{r}']={'x':0,'y':y,'w':520,'text':n,'size':22,'fill':f_,'page':pid}
        y+=mh+456
    if pid=='mousse':
        yR=boards['Mousse-Regles.dc.html']['y']
        notes['m-dev']={'x':2010,'y':yR,'w':560,'size':22,'fill':'green','page':pid,'text':"In development\n\nThe crimped frame is a CSS mask, the same everywhere. The foam is a single drawing. The animations are in CSS, without a library.\n\nIf the beer is cut out, it sits on its color. Otherwise, the photo fills the same frame. Cutting out is a bonus, to be done in batches.\n\nIf the phone asks for less motion, the screen arrives already finished."}
        notes['m-credits']={'x':2010,'y':yR+720,'w':560,'size':20,'fill':'gray','page':pid,'text':"Credits and limits\n\nPhotos: Open Food Facts contributors (openfoodfacts.org), CC BY-SA license, cropped and sometimes cut out for these mockups. The brands belong to their owners.\n\nRatings, friends and statistics are examples. The Leffe Ruby and the Guinness were cut out by hand."}
ob={k:v for k,v in old['boards'].items() if v['page']!='mousse'};on={k:v for k,v in old['notes'].items() if v['page']!='mousse'}
op=[{**p,'name':'Before: '+p['name'][0].lower()+p['name'][1:]} for p in old['pages'] if p['id']!='mousse']
C=copy.deepcopy(old);C.update(launch={'view':'canvas','page':'mousse'},pages=pages+op,boards={**boards,**ob},order=order+[o for o in old['order'] if o in ob],notes={**notes,**on})
assert not set(notes)&set(on);assert len(C['order'])==len(set(C['order']))==len(C['boards'])
new={os.path.basename(f) for f in glob.glob('preview/Mousse-*.dc.html')};assert new==set(boards),new^set(boards)
json.dump(C,open(f'{O}/canvas.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
t=''.join(R_(f) for f in glob.glob(O+'/*'));print(len(boards),'new',len(ob),'old; forbidden',[c for c in '—–·→' if c in t],len(used),'images',[p['name'] for p in C['pages']],sum(os.path.getsize(f) for f in glob.glob(O+'/*'))//1024,'KB')
json.dump([{'as':'project/'+f,'path':os.path.abspath(O+'/'+f).replace('\\','/')} for f in sorted(os.listdir(O))],open('work/files.json','w'))
