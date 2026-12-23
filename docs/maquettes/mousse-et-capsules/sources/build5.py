import json,re,os,glob,shutil,copy
R_=lambda p:open(p,encoding='utf8').read()
s2=R_('../v2/build2.py');K=re.search(r'^K="([^"]+)"',s2,re.M)[1].split();Vv=re.search(r'^V="([^"]+)"',s2,re.M)[1].split();A=dict(zip(K,Vv))
s3=R_('../v3/build3.py');k3=re.search(r'V=dict\(zip\("([^"]+)"',s3)[1].split();v3=[x.split(':')[0] for x in re.search(r'for x in "([^"]+)"',s3)[1].split()];A.update({'a_'+k:v for k,v in zip(k3,v3)})
O='out';shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
old=json.load(open('../v4/out/canvas.json',encoding='utf8'))
PG=[
('mousse',"À voir d'abord",[
 ("L'animation après le scan","La mousse derrière la bière est refaite : des bulles serrées, comme dans un verre. Fini la sauce.\n\nElle dure environ deux secondes.\n\n1. La capsule Décaps' tremble.\n2. Elle saute, la mousse gonfle du centre vers les bords.\n3. La bière se colle. La capsule retombe et devient « 47e bière ».\n\nLance l'écran « Nouvelle bière, animée ». Touche la bière pour la rejouer.",'yellow',
  [('Nouvelle','Nouvelle bière, animée'),('Etape1','1. La capsule tremble'),('Etape2','2. Elle saute, la mousse gonfle'),('Etape3','3. La bière se colle'),('NouvellePhoto','Avec une photo non détourée')]),
 ('Les règles de la DA',"Ce que j'ai retenu pour garder la même DA partout, tout en images.\n\nPour visiter : une page par partie de l'appli, dans l'ordre où on la découvre. Les écrans sont reliés, tu peux naviguer de l'un à l'autre.\n\nLa dernière page neuve, « Idées en plus », contient mes propositions.",'orange',[('Regles','Mousse et capsules, les règles')])]),
('arrivee','1. Arrivée',[
 ('Se connecter',"Le premier écran montre tout de suite l'appli : trois bières, de la mousse, une capsule.\n\nLa case des 18 ans est vide au départ.\n\nL'invitation montre la collection de l'ami qui t'invite.",'yellow',[('Accueil','Accueil'),('AccueilErreur','La connexion a échoué'),('Invitation',"Invitation d'un ami")]),
 ('Par e-mail','Le lien arrive dans une enveloppe fermée par une capsule.','orange',[('Email','Ton e-mail'),('EmailEnvoye','Lien envoyé'),('EmailExpire','Lien expiré')]),
 ('Créer son profil','Ta pastille prend la couleur que tu choisis, en direct.','yellow',[('CreerProfil','Créer mon profil'),('CreerProfilPris','Pseudo déjà pris')])]),
('collection','2. Collection',[
 ('Ma collection',"L'écran que tu as validé. J'ai ajouté deux boutons ronds : trier et filtrer.\n\nTouche une couleur, la liste se filtre. Les nombres comptent toute la collection, la maquette n'a que 15 bières.",'yellow',[('Collection','Collection'),('CollectionListe','En liste'),('Trier','Affichage et tri'),('Filtrer','Filtrer')]),
 ('Les autres états',"Vide : des emplacements qui attendent leur bière.\n\nChargement : les cadres se remplissent de bière.\n\nSuppression : six secondes pour annuler.",'orange',[('CollectionVide','Collection vide'),('CollectionChargement','Chargement'),('CollectionAnnuler','Bière supprimée')])]),
('scanner','3. Scanner',[
 ('Scanner une bière',"Touche le code-barres pour simuler la lecture.\n\nDéjà dans ta collection : l'appli le dit, sans ajouter de bière. Un format en plus : il se colle sur la même carte.",'yellow',[('Scanner','Scanner'),('ScanAide','Aide, après quelques secondes'),('NouveauFormat','Nouveau format'),('DejaLa','Déjà dans ta collection')]),
 ('Taper le code','Quand le code-barres est abîmé.','orange',[('ScanCode','Taper le code'),('ScanCodeErreur','Code incorrect')]),
 ('La caméra ne marche pas','Chaque blocage propose une autre voie : taper le code ou réessayer.','yellow',[('ScanPermission',"Demander l'accès"),('ScanBloque','Accès refusé'),('ScanImpossible','Téléphone non compatible'),('ScanHorsLigne','Sans réseau')])]),
('ajout','4. Bière inconnue',[
 ('Ajouter par photo',"Le code n'est pas au catalogue : tu prends l'étiquette en photo.\n\nPendant l'analyse, la photo se remplit de bière.",'yellow',[('CodeInconnu',"Prendre l'étiquette en photo"),('Analyse','Analyse de la photo'),('Laquelle',"C'est laquelle ?"),('NouvelleCatalogue','Ajoutée au catalogue')]),
 ('Compléter la fiche','Les 19 formats sont dessinés, pour choisir sans lire.','orange',[('VerifierFiche','Vérifier la fiche'),('FicheMain','Remplir à la main'),('QuelFormat','Quel format ?')]),
 ('Quand ça ne marche pas','On explique, et on propose toujours une suite.','yellow',[('NonReconnue','Photo non reconnue'),('Pack',"C'est un pack"),('Quota','Limite de photos du jour')])]),
('fiche','5. Fiche',[
 ('La fiche',"Fais défiler la première : la note, les formats, ta photo et la suppression sont dessous.\n\nLa note marche : touche une étoile, retouche-la pour une demie, « Retirer » efface.\n\nTant que tu n'as pas noté, la note passe devant.",'yellow',[('Fiche','Fiche'),('FicheEntiere','La même, dépliée'),('FicheSansNote','Pas encore notée'),('FicheAmi',"Bière d'un ami"),('PhotoBiere','Mettre ma photo')]),
 ('Supprimer','Un format, ou toute la bière. Toujours avec « Annuler ».','orange',[('Supprimer','Que supprimer ?'),('SupprimerUne','Bière à un seul format'),('FicheAnnuler','Format supprimé')]),
 ('Les autres états','La bouteille se remplit pendant le chargement.','yellow',[('FicheChargement','Chargement'),('FicheErreur','Note non enregistrée')])]),
('amis','6. Amis et Actualité',[
 ('Amis',"Le classement en piles de capsules, aux couleurs des bières.\n\nIl compte les bières différentes, jamais la quantité.",'yellow',[('Amis','Classement'),('Suivis','Les membres suivis'),('Recherche','Trouver un ami'),('RechercheVide','Personne trouvé')]),
 ("Le profil d'un ami",'Ses favoris et ses chiffres, pas sa collection entière.\n\nLe drapeau en haut à droite signale un profil. Le signalement est anonyme.','orange',[('ProfilAmi','Profil suivi'),('ProfilInconnu','Pas encore suivi'),('Signaler','Signaler')]),
 ('Actualité','Les dernières bières de tes amis, dans les mêmes cadres.','yellow',[('Actualite','Actualité'),('ActualiteVide','Vide'),('ActualiteChargement','Chargement')]),
 ('Amis, les autres états',"Sans ami suivi, ta pile est seule au milieu de piles fantômes.",'orange',[('AmisVide','Aucun ami suivi'),('AmisChargement','Chargement')])]),
('profil','7. Profil',[
 ('Mon profil',"L'écran que tu as validé, avec trois accès en plus : modifier, partager, régler.",'yellow',[('Profil','Profil'),('Favoris','Choisir mes favoris'),('Partager','Partager mon lien')]),
 ('Modifier','Une photo si tu veux, sinon ta pastille.','orange',[('ProfilModifier','Modifier mon profil'),('ProfilModifierPris','Pseudo déjà pris'),('PhotoProfil','Photo de profil')]),
 ('Les autres états','Au début, le profil invite à scanner puis à choisir ses favoris.','yellow',[('ProfilVide','Aucune bière'),('ProfilNouveau','Favoris à choisir'),('ProfilChargement','Chargement')])]),
('reglages','8. Réglages',[
 ('Réglages','« À vérifier » est visible par toi seul.\n\nConfidentialité et mentions légales : les textes restent à écrire.','yellow',[('Reglages','Réglages'),('SupprimerCompte','Supprimer mon compte'),('DonneesBieres','Données bières'),('Confidentialite','Confidentialité'),('Mentions','Mentions légales')]),
 ("Installer l'appli",'Un bouton sur Android, deux étapes sur iPhone.','orange',[('InstallerAndroid','Sur Android'),('InstallerIphone','Sur iPhone')])]),
('admin','9. Admin et pannes',[
 ('Vérifier les fiches','Tes écrans à toi : valider, corriger, fusionner, supprimer.','yellow',[('AdminListe','À vérifier'),('AdminCorriger','Corriger une fiche'),('AdminFusionChoix','Fusionner avec'),('AdminFusion','Fusionner'),('AdminSupprimer','Supprimer une fiche')]),
 ('Un profil signalé','Tu retires le contenu, ou tu ignores.','orange',[('AdminSignalement','Profil signalé')]),
 ('Quand ça casse','Même les pannes parlent de bière : bouteille vide, bouteille renversée, cadre vide.','yellow',[('HorsLigne','Pas de réseau'),('Probleme','Un problème est survenu'),('Introuvable','Page introuvable')])]),
('idees','Idées en plus',[
 ('Mode sombre : une stout',"Le jaune devient une bière brune, la mousse devient beige. L'appli garde sa personnalité la nuit.\n\nC'est l'idée que je ferais en premier : l'appli doit déjà suivre le thème du téléphone.",'green',[('NuitCollection','Collection'),('NuitFiche','Fiche'),('NuitNouvelle','Nouvelle bière, animée')]),
 ('Fêter un niveau',"Le même plaisir qu'un scan, mais plus rare. Il récompense la variété des formats, pas la quantité.",'green',[('NiveauGagne','Niveau 11')]),
 ("L'icône et l'ouverture","La capsule sur de la bière. À l'ouverture, l'écran se remplit et la capsule se pose.",'green',[('Icone',"Icône de l'appli"),('Lancement','Ouverture')]),
 ('Le lien que tu envoies',"Quand tu partages ton profil, ton ami voit ta collection avant même d'ouvrir l'appli.",'green',[('ApercuLien','Aperçu dans un message')]),
 ('Toi et Lucas',"Vos deux piles côte à côte, et le nombre de bières en commun. Le détail de sa collection reste caché.\n\nUne idée sans maquette : un petit « pschitt » et une vibration quand la capsule saute. À pouvoir couper dans les réglages.",'green',[('ToiEtLucas','Comparaison')])]),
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
        notes['m-dev']={'x':2010,'y':yR,'w':560,'size':22,'fill':'green','page':pid,'text':"En dev\n\nLe cadre cranté est un masque CSS, le même partout. La mousse est un seul dessin. Les animations sont en CSS, sans bibliothèque.\n\nSi la bière est détourée, elle se pose sur sa couleur. Sinon, la photo remplit le même cadre. Le détourage est un bonus, à faire par lot.\n\nSi le téléphone demande moins d'animations, l'écran arrive directement fini."}
        notes['m-credits']={'x':2010,'y':yR+720,'w':560,'size':20,'fill':'gray','page':pid,'text':"Crédits et limites\n\nPhotos : contributeurs d'Open Food Facts (openfoodfacts.org), licence CC BY-SA, recadrées et parfois détourées pour ces maquettes. Les marques appartiennent à leurs propriétaires.\n\nNotes, amis et statistiques sont des exemples. La Leffe Ruby et la Guinness ont été détourées à la main."}
ob={k:v for k,v in old['boards'].items() if v['page']!='mousse'};on={k:v for k,v in old['notes'].items() if v['page']!='mousse'}
op=[{**p,'name':'Avant : '+p['name'][0].lower()+p['name'][1:]} for p in old['pages'] if p['id']!='mousse']
C=copy.deepcopy(old);C.update(launch={'view':'canvas','page':'mousse'},pages=pages+op,boards={**boards,**ob},order=order+[o for o in old['order'] if o in ob],notes={**notes,**on})
assert not set(notes)&set(on);assert len(C['order'])==len(set(C['order']))==len(C['boards'])
new={os.path.basename(f) for f in glob.glob('preview/Mousse-*.dc.html')};assert new==set(boards),new^set(boards)
json.dump(C,open(f'{O}/canvas.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
t=''.join(R_(f) for f in glob.glob(O+'/*'));print(len(boards),'neufs',len(ob),'anciens ; interdits',[c for c in '—–·→' if c in t],len(used),'images',[p['name'] for p in C['pages']],sum(os.path.getsize(f) for f in glob.glob(O+'/*'))//1024,'Ko')
json.dump([{'as':'project/'+f,'path':os.path.abspath(O+'/'+f).replace('\\','/')} for f in sorted(os.listdir(O))],open('work/files.json','w'))
