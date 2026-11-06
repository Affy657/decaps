# Décaps' : plan de base

> Nom retenu pour l'instant : **Décaps'**. Le domaine `decaps.app` était libre le 02/11/2026 (à confirmer et réserver chez OVH). Dossier du projet : `C:\dev\decaps`.
> Étude commencée le 02/11/2026. Les phases de dev ne démarrent qu'une fois l'étude terminée.

---

## 1. Le concept

Une **PWA fun, entre potes**.
Tu scannes le code-barres d'une bière industrielle, elle rejoint ta collection, tu peux la noter, et tu te compares aux potes que tu suis.

---

## 2. Décisions prises

| Sujet | Décision |
|---|---|
| Nom | **Décaps'** (pour l'instant). |
| Public | Toi et tes potes, pas de stores au début. Réservé aux 18 ans et plus. |
| Bières | Bières industrielles. |
| Capture | **Code-barres obligatoire**, lu en direct par la caméra. La **photo de l'étiquette** sert seulement quand le code est inconnu. Pas de verres au bar (décidé le 05/11/2026). |
| Catalogue | **À nous**, amorcé une fois avec Open Food Facts nettoyé. |
| Nouvelle bière | Ajoutée **automatiquement** au catalogue, corrigée après si besoin. |
| Visuels | **5 silhouettes dessinées**, colorées par les données ([planche](maquettes/silhouettes.html)). Aucune photo de bière stockée. |
| Collection | Pas de cases vides : on montre ce qu'on a attrapé. |
| Social | **On suit des potes**, librement (pas de demande à accepter, pas de bandes). On trouve quelqu'un par son pseudo ou son lien de profil. |
| Classement | Toi et les gens que tu suis, par nombre de bières différentes. |
| Avatar | Une pastille avec l'initiale du pseudo, colorée. |
| Notes | Note de 0,5 à 5 étoiles, par demi-étoile, et like, sur les bières de sa collection. |
| Profil | Description, ville, date d'arrivée, et 4 bières favorites mises en avant. |
| Coût | **Le moins cher possible**. |
| Périmètre | **Simple et efficace** : une collection de bières, rien de plus. Pas de rareté, pas de badges. On ajoutera des features selon l'usage des joueurs. |
| Plateforme | PWA (web installable). |
| Backend | API **.NET 10**. |
| Base | **Postgres sur Neon** (offre gratuite). |
| Connexion | **Firebase Auth** (Google ou lien par email). |
| Hébergement | **GCP** : Cloud Run pour l'API, Firebase Hosting pour la PWA. |
| DA | **Validée** : [fusion, version 2](maquettes/da-validee.html), en clair et en sombre, avec les formats cartes et liste. Le thème suit le réglage du téléphone. Logo provisoire. |

**Garde-fous**
- **Variété, jamais quantité** : reprendre une bière déjà attrapée ne rapporte rien, aucun défi du type « boire X ». Le classement compte les bières **différentes**.
- **Nom et visuels à toi** : « Pokédex » et l'univers Pokémon sont des marques protégées.
- **Suivre librement** : quelqu'un qui trouve ton pseudo voit ta collection. Choix assumé pour rester simple.

---

## 3. Ce qui existe déjà

**Applis**

| Appli | Ce qu'elle fait |
|---|---|
| Untappd | Le géant : réseau social de la bière, badges. |
| BeerPassport, BeerCounter | Collections et badges. |
| Sipstr | Scan du code-barres, XP sur 100 niveaux, quêtes quotidiennes. |
| Hopgrail (sept. 2026, US) | Reconnaît une bière à partir d'une photo de l'étiquette. |
| BeerSpin, BeerRate | Lecture d'étiquette par IA (option payante ou IA sur l'appareil). |

Aucune trouvée qui assume vraiment l'angle collection façon Pokédex (constat de recherche, pas une certitude).

**Sources de données**

| Source | Intérêt | Limites |
|---|---|---|
| Open Food Facts | Gratuit, export complet téléchargeable, avec les codes-barres. | Données inégales, licence ODbL. |
| Untappd API | La meilleure base de bières. | 100 appels/h, inscription de nouvelles applis non confirmée. |
| Open Brewery DB | Brasseries. | Pas de bières, surtout les US. |

---

## 4. La capture

**Un seul chemin** ([maquette](maquettes/poc.html), écran 2, déclencheur photo à retirer)

La caméra cherche le code-barres en continu. Dès qu'il est lu, on cherche le code dans le catalogue. Instantané, gratuit, exact. Sans code lisible, pas de capture.

**Code inconnu** : l'appli demande une photo de l'étiquette, l'IA reconnaît la bière, et le code est **rattaché** à cette bière. Le catalogue apprend tout seul, le prochain scan de ce code sera instantané.

**Le code-barres en PWA**
- Formats lus : EAN-13, EAN-8, UPC, et QR **GS1 Digital Link** (ils arrivent avec GS1 Sunrise 2027 et contiennent le même numéro, le GTIN).
- Chrome Android : API `BarcodeDetector` native. iPhone : librairie WebAssembly (ZXing), chargée seulement si besoin.
- À valider tôt sur Android. L'iPhone reste à tester avant d'ouvrir l'appli à d'autres personnes.

**La photo et l'IA**
1. Le serveur envoie la photo et la **liste du catalogue** à un modèle vision.
2. Le modèle répond en JSON (structured outputs) : l'identifiant d'une bière du catalogue, ou « inconnue » avec une fiche proposée (marque, variante, style, degré, contenant, couleurs).
3. En confiance haute, l'appli ajoute la bière et montre « Ce n'est pas elle », qui ouvre 2 ou 3 autres choix et « Aucune de celles-ci ». Sinon, elle ouvre directement ces choix et n'ajoute rien sans confirmation (décidé le 05/11/2026).

**Le principe clé** : l'IA **choisit dans notre liste**, elle n'invente pas de nom. C'est ce qui garde des noms propres et une collection sans doublons.

**Points d'attention**
- **Serveur obligatoire** : la clé d'API ne peut pas être dans la PWA. Quota de photos par joueur (le code-barres, lui, ne coûte rien).
- **1 à 3 secondes** d'attente pour une photo : une animation de capture couvre ce délai.
- **Confusions possibles** (1664 et 1664 Blanc, Leffe Blonde et Leffe Blonde 0.0) : liste fermée et « Ce n'est pas elle ».
- **Triche** (photo d'un écran) : acceptée entre potes. Photo prise dans l'appli uniquement, pas d'import depuis la galerie.
- **IA dans le téléphone** : pas viable aujourd'hui (l'IA intégrée à Chrome vise l'ordinateur, l'OCR du navigateur lit mal les canettes).

**Coût estimé d'une photo** (estimation de départ, chiffres mesurés dans les résultats du POC)

| Modèle | Par photo | 1 000 photos |
|---|---|---|
| Claude Haiku 5.5 | ≈ 0,001 $ | ≈ 1 $ |
| Claude Sonnet 5.5 (avec cache) | ≈ 0,007 $ | ≈ 7 $ |
| Claude Opus 5.5 (avec cache) | ≈ 0,013 $ | ≈ 13 $ |

Gemini Flash est une autre option à comparer (prix trouvés contradictoires).
**Modèle retenu le 05/11/2026 : Claude Haiku 5.5**, après le test de fiabilité (voir les résultats du POC). Avec le code-barres en premier, il y aura moins de photos à payer.

---

## 5. Le catalogue

**Une bière = marque + variante** (Leffe + Ruby). Le contenant (canette, bouteille) ne crée pas une nouvelle bière : il change seulement le dessin. Une bière peut avoir plusieurs codes-barres (un par format).

**Amorçage, une seule fois**
1. Télécharger l'export Open Food Facts, garder les bières vendues en France, **avec leurs codes-barres**.
2. Claude nettoie directement dans la session, sans crédits d'API : doublons, noms au format marque + variante, style, degré, silhouette, couleurs.
3. Tu relis le résultat.

Ensuite, Open Food Facts n'est plus jamais appelé pendant le jeu.

**Nouvelle bière (ajout automatique)**
- La fiche proposée par l'IA entre directement dans le catalogue, marquée « ajout auto ».
- Avant l'ajout : nom normalisé (casse, accents, espaces) et comparaison approchée avec le catalogue. Si une bière très proche existe, on propose celle-là.
- Une **page d'admin** te permet de corriger une fiche et de **fusionner deux doublons** (les captures et les codes suivent).

**Licence** : citer Open Food Facts dans l'appli. Si on publie un jour le catalogue lui-même, il doit rester sous ODbL.

**Première idée du modèle**

| Entité | Contenu |
|---|---|
| Bière | marque, variante, style, degré, couleur de bière (blonde, blanche, ambrée, rouge, brune, noire), contenant par défaut, couleurs de marque (étiquette, capsule), origine (import, ajout auto, corrigée) |
| Code | GTIN, contenance, bière associée |
| Joueur | pseudo unique, couleur d'avatar, description, ville, date d'arrivée |
| Abonnement | qui suit qui |
| Capture | joueur, bière, date, contenant vu, note facultative (0,5 à 5, par demi-étoile), like. Une seule capture par joueur et par bière. |
| Favori | joueur, bière, position. 4 au maximum, parmi les bières de sa collection. |

Le classement = nombre de bières différentes, pour toi et les gens que tu suis.

---

## 6. Les features du MVP

**Compte**
- Connexion avec Google ou par lien email.
- Case « J'ai 18 ans ou plus » à l'inscription.
- Choisir un pseudo unique.
- Avatar : pastille avec l'initiale, colorée.

**Suivre des potes**
- Trouver un joueur par son pseudo ou par son lien de profil (partagé par WhatsApp, SMS...).
- Suivre et ne plus suivre, librement.
- Voir la liste des gens que tu suis.

**Capture**
- Appareil photo plein écran dans l'appli.
- Code-barres lu en continu, sans appuyer.
- Code inconnu : photo de l'étiquette demandée, reconnue par l'IA, puis code rattaché à la bière.
- « Ce n'est pas elle » : 2 ou 3 autres choix, ou « Aucune de celles-ci ».
- Bière inconnue : la fiche proposée par l'IA entre automatiquement dans le catalogue.
- Bière déjà attrapée : « Tu l'as déjà », rien ne change.
- Écran « Décaps' ! » à chaque nouvelle bière.
- Quota de photos par jour, avec un message quand il est atteint.

**Ma collection**
- Compteur de bières différentes et rang parmi les gens que tu suis.
- Collection en cartes ou en liste, les plus récentes en premier.
- Filtre par couleur : blonde, blanche, ambrée, rouge, brune, noire.
- Fiche d'une bière : silhouette, nom, brasserie, style, degré, date de capture, et « Aussi chez Lucas, Inès ».
- Noter une bière de sa collection, de 0,5 à 5 étoiles par demi-étoile, et changer sa note.
- Liker une bière de sa collection.

**Potes**
- Classement : toi et les gens que tu suis.
- Fil d'activité : « Lucas a décapsulé une Kwak ».
- Profil d'un pote : sa description, ses favoris, sa collection, son compteur, le bouton suivre.

**Mon profil**
- Pseudo, avatar, description, ville, date d'arrivée, lien de profil à partager.
- Jusqu'à 4 bières favorites, choisies dans sa collection et affichées sur le profil.
- Se déconnecter, supprimer son compte (obligatoire avec le RGPD).

**Admin (toi seul)**
- Liste des bières ajoutées automatiquement, à vérifier.
- Corriger une fiche (nom, style, silhouette, couleurs).
- Fusionner deux doublons.

**Technique, invisible pour les joueurs**
- Installation sur l'écran d'accueil (PWA).
- Réveil du serveur dès l'ouverture de l'appli.
- Mention d'Open Food Facts dans l'appli (licence).

**Hors MVP** (plus tard, selon l'usage) : rareté, badges, notifications, avis écrits, photo de profil, partage des cartes sur les réseaux, mode hors ligne.

---

## 7. La DA et les dessins

**DA validée** : [fusion, version 2](maquettes/da-validee.html). Les idées repérées restent dans [IDEES-DA.md](IDEES-DA.md).

**Logo provisoire** : la capsule actuelle n'est pas bonne. Il faudra une vraie phase de travail pour avoir un logo propre.

**Ce qui a été essayé**
- Couleurs : [premières pistes](maquettes/brainstorm/maquettes-da.html), [variantes](maquettes/brainstorm/variantes-da.html).
- Concepts : [série 1](maquettes/brainstorm/pistes-da.html), [série 2](maquettes/brainstorm/pistes-da-2.html), [série 3](maquettes/brainstorm/pistes-da-3.html), [série 4, interfaces classiques](maquettes/brainstorm/pistes-da-4.html), [fusion des interfaces 3 et 5](maquettes/brainstorm/fusion-da.html), [fusion, version 2](maquettes/da-validee.html).
- Enchaînement des écrans : [première maquette du POC](maquettes/brainstorm/maquette-poc-ancienne.html).

Le canevas Claude Design servira aux retouches UI et UX, une fois la DA trouvée ([brief](BRIEF-DESIGN.md)).

**Les silhouettes** ([planche](maquettes/silhouettes.html), redessinées le 02/11/2026)
- 5 contenants : canette 33 cl, canette 50 cl, bouteille 25 cl, bouteille 33 cl, bouteille 75 cl. La pression est retirée (05/11/2026).
- La 25 cl reprend les proportions d'une Heineken : col épais, corps sur 60 % de la hauteur. La 75 cl celles d'une 3 Monts : col épais et droit, épaules rondes, bouchon mécanique.
- **Tous les contenants sont à la même échelle** : la canette 33 cl et la 50 cl ont le même diamètre, seule la hauteur change.
- **La couleur du contenant = la couleur de la bière** : blonde, blanche, ambrée, rouge, brune, noire. Plus besoin d'un petit verre à côté.
- Plus 2 couleurs de marque : l'étiquette et la capsule.
- Contour foncé autour de chaque dessin, pour que les bières claires (blanche, blonde) restent visibles sur les cartes.
- L'IA propose ces valeurs quand une bière entre dans le catalogue.

---

## 8. Technique

**Front PWA** (recommandation, à valider)
- React + Vite, comme Movie Picker, avec `vite-plugin-pwa` pour l'installation.
- Caméra dans le navigateur : lecture du code-barres en continu, photo réduite côté téléphone avant l'envoi.

**Backend : API .NET 10 sur Cloud Run**

| Brique | Choix | Pourquoi |
|---|---|---|
| API | ASP.NET Core .NET 10 | Ton terrain, C# partout. |
| IA | Package officiel `Anthropic` (NuGet), structured outputs | Réponse JSON validée, avec Claude Haiku 5.5. |
| Base | Postgres sur Neon, EF Core + Npgsql | Gratuit (0,5 Go, 100 h de calcul par mois). Capture unique par joueur et par bière, classement par simple comptage, fusion de doublons par `UPDATE`, `pg_trgm` pour les noms proches. |
| Connexion | Firebase Auth | Google ou lien par email, 50 000 utilisateurs par mois gratuits. L'API vérifie juste le jeton (JWT), sans sessions ni clés Data Protection. |
| Hébergement | Cloud Run + Firebase Hosting, nouveau projet GCP | Comme Movie Picker, Terraform lancé dans Docker. Gratuit à ce volume. |
| Secrets | Secret Manager | Clé d'API Claude, chaîne de connexion Neon. |

Écarté : **Supabase**, parce que le projet gratuit se met en pause après une semaine sans activité. Pour une appli qui sert par vagues, l'appli serait hors ligne le soir de la soirée.

**Premier réveil** : après un moment sans activité, Neon, Cloud Run et l'IA s'additionnent (la première photo peut prendre 5 à 8 secondes). Parade : la PWA appelle `/health` dès son ouverture, pendant que le joueur vise la bière.

**Première idée des routes**

| Route | Rôle |
|---|---|
| `GET /codes/{gtin}` | La bière d'un code-barres, ou « inconnu ». |
| `POST /recognitions` | Reçoit la photo et le code inconnu, renvoie la bière reconnue et 2 ou 3 autres choix, ou une fiche proposée. |
| `POST /captures` | Valide la capture d'une bière. |
| `GET /me/collection` | Ma collection. |
| `PUT /me/collection/{beerId}/rating`, `PUT /me/collection/{beerId}/like` | Noter et liker une bière. |
| `GET/PUT /me/profile`, `PUT /me/favorites` | Mon profil et mes favoris. |
| `GET /players?pseudo=` | Trouver un joueur. |
| `POST /players/{id}/follow`, `DELETE /players/{id}/follow` | Suivre, ne plus suivre. |
| `GET /players/{id}/collection` | La collection d'un pote. |
| `GET /me/leaderboard`, `GET /me/feed` | Classement et fil des gens que je suis. |
| `GET/PUT /admin/beers`, `POST /admin/beers/merge` | Corriger et fusionner les fiches (toi seul). |

**Import du catalogue** : un petit programme console .NET lit l'export Open Food Facts, Claude nettoie les données dans la session, puis un import remplit Postgres. La clé d'API sert uniquement à reconnaître les photos.

**Photos** : jamais gardées pour une capture normale. Proposition : garder seulement celle d'une bière ajoutée automatiquement, le temps que tu vérifies sa fiche.

**Hébergement, comparaison du 05/11/2026** (Cloud Run et Neon validés)

| Option | Prix par mois | Réveil après inactivité | À gérer |
|---|---|---|---|
| **Cloud Run + Neon** (recommandé) | 0 € à ce volume | Oui, durée à mesurer | Presque rien |
| VPS OVH payé pour Minecraft + Postgres dessus | 0 € de plus tant que Minecraft reste | Aucun | Sauvegardes, mises à jour, certificat, et 1,8 Go de mémoire libre seulement |
| Azure Container Apps + Neon | 0 € à ce volume | Oui | Comme Cloud Run, sans avantage |
| Hetzner CX23 + Postgres dessus | Environ 6 € hors taxes | Aucun | Comme le VPS, en payant |
| Fly.io | Payant, plus d'offre gratuite d'après les sources récentes | Selon le réglage | Moins bien que Cloud Run ici |

- **Cloud Run** : 2 millions de requêtes, 180 000 vCPU-secondes et 360 000 Gio-secondes gratuits par mois. Ce quota est partagé avec Movie Picker s'ils utilisent le même compte de facturation. Un compte de facturation reste obligatoire.
- **Neon** : 100 heures de calcul et 1 Go par projet. Aucun dépassement facturé : au pire le service se bloque jusqu'au mois suivant, sans perte de données.
- **Firebase Hosting et Auth** : gardés. 360 Mo de transfert gratuits par jour puis 0,15 $ par Go, et 50 000 utilisateurs actifs gratuits par mois. Cloudflare Pages ne compte pas le transfert, mais ajoute un compte de plus pour un gain nul à ce volume.
- **Écarté** : Cloudflare Workers avec D1, gratuit et sans réveil, parce qu'il faudrait abandonner .NET.
- **Garde-fous** : 2 instances au maximum sur Cloud Run et une alerte de budget à 1 €.
- **Porte de sortie** : l'API reste un conteneur Docker et la base du Postgres standard. Si le réveil gêne pendant l'essai, le passage sur le VPS restera simple.

**Coûts restants** : le domaine, facultatif pendant le POC, et les photos. Les crédits Claude expirent le 08/11/2026 (100 $) et le 08/12/2026 (100 $). Il faudra ensuite une petite recharge, à environ 0,003 $ la photo.

---

## 9. Points ouverts

- **Maquette du MVP complet** : après l'essai du POC.
- **Logo** : une vraie phase de travail à prévoir, le logo actuel est provisoire.
- **iPhone** : pas testé pendant le POC, et le moteur ZXing ne lit pas sur Android. À régler et à vérifier sur un vrai iPhone avant d'ouvrir l'appli aux iPhone.
- **Hébergement** : Cloud Run et Neon validés le 05/11/2026.
- **Quota de photos** par joueur et par jour.

---

## 10. Étapes proposées (après l'étude)

**Ordre de travail décidé le 04/11/2026**
1. Valider la DA : fait le 04/11/2026.
2. Faire la [maquette du POC](maquettes/poc.html) : fait le 04/11/2026.
3. Construire le [socle du code](#12-le-socle), avant le serveur et les écrans du POC.
4. Essayer le POC sur ton Android : **étape obligatoire** ([contenu du POC](#11-le-poc)).
5. Faire la maquette complète du MVP.

**Phases**

| Phase | Contenu | Terminé quand |
|---|---|---|
| 1. Catalogue et test | Amorcer le catalogue depuis Open Food Facts. Tester le scan de codes-barres sur ton Android. Photographier autant de bières que possible, compléter avec des photos d'Open Food Facts, les passer dans 2 ou 3 modèles, compter les bonnes réponses. Coût : moins de 5 $. | Le scan marche sur Android, et un modèle est choisi avec son taux de réussite mesuré. |
| 2. Socle | [Dépôt, jetons, types, composants, architecture, tests et CI](#12-le-socle). | La vérification complète passe, et un écran d'exemple traverse toute la chaîne. |
| 3. Collection solo | PWA, capture (code-barres et photo), ajout auto, silhouettes, page d'admin. | Tu remplis ta collection avec tes propres bières. |
| 4. Les potes | Pseudo, suivre, classement, fil, profil d'un pote. | Deux potes te suivent et le classement bouge. |
| 5. Finitions | DA complète, installation PWA, test en soirée avec les potes. | Les potes l'utilisent sans toi pour expliquer. |

---

## 11. Le POC

Contenu validé le 04/11/2026.

**But** : vérifier ce qui peut faire échouer le projet, avant de dessiner tout le MVP.
1. Le code-barres se lit vite sur un vrai téléphone.
2. L'IA reconnaît les étiquettes de façon fiable.
3. Le catalogue connaît assez de bières.

**Dedans**
- Les 8 écrans de la [maquette](maquettes/poc.html), en clair ou en sombre selon le téléphone.
- Le scan en continu, la photo de l'étiquette et le rattachement des codes inconnus.
- Le catalogue issu d'Open Food Facts, nettoyé par Claude sans crédits d'API, relu une fois.
- L'ajout automatique des nouvelles bières.
- La collection sauvegardée sur le serveur, sans connexion : chaque téléphone a sa collection.
- L'installation sur l'écran d'accueil.
- Une limite de photos par jour, pour protéger le budget d'IA.

**Dehors** : connexion et comptes, potes, classement, fil d'activité, filtres, notes, likes, favoris, profil, avatar, page d'admin (corrections directement dans la base), logo définitif.

**Technique** : les briques prévues pour la vraie appli (React, API .NET 10, Neon, GCP), pour réutiliser le code ensuite.

**Ordre**
1. Le scan seul, testé sur Android. S'il échoue, on s'arrête avant le reste.
2. Le catalogue.
3. Le test de l'IA, puis le choix du modèle.
4. Le [socle du code](#12-le-socle).
5. L'appli avec les 8 écrans.
6. L'essai en vrai, en magasin ou à la maison.

**Critères de réussite** (à ajuster)
- Code-barres lu en moins de 2 secondes.
- 9 photos sur 10 bien reconnues, pour les bières du catalogue.
- Réponse à une photo en moins de 3 secondes, hors premier réveil du serveur.
- 8 bières scannées sur 10 déjà présentes dans le catalogue.

**Résultats**
- Scan natif : **validé** sur un OnePlus 13R le 04/11/2026, presque instantané et toujours sous 2 secondes, sur le code-barres d'une 3 Monts blonde 50 cl.
- Moteur ZXing, prévu pour iPhone : ne lit toujours pas sur ce OnePlus 13R, même renforcé (04/11/2026). **Risque ouvert** : à régler et à tester sur un vrai iPhone avant d'ouvrir l'appli aux iPhone.

- Catalogue : 4 977 fiches extraites d'Open Food Facts, nettoyées par Claude en **604 bières de 138 marques et 1 482 codes-barres** ([catalogue](../catalogue/relecture.html)), dont **160 bières complètes** (655 codes) dans `catalogue/complet` et 444 incomplètes (827 codes) dans `catalogue/incomplet`. Les autres fiches (brasseries artisanales, fiches trop vagues) restent en réserve dans `data/reserve.jsonl`.
- Test de l'IA (05/11/2026) : **Claude Haiku 5.5 retenu**, sur 165 photos d'Open Food Facts, avec le catalogue entier dans chaque requête et le mode de réflexion le plus léger.

| Modèle | Bières reconnues | Hors catalogue refusées | Temps médian | Prix par photo, cache actif |
|---|---|---|---|---|
| Haiku 5.5 | 134 sur 136 (98,5 %) | 23 sur 23 | 1,1 s | 0,0003 $ |
| Sonnet 5.5 | 135 sur 136 (99,3 %) | 23 sur 23 | 1,5 s | 0,005 $ |
| Opus 5.5 | 135 sur 136 (99,3 %) | 23 sur 23 | 2,1 s | 0,010 $ |

  - Le score brut était de 92 % pour les trois modèles. La plupart des ratés venaient de nos données : le tableau compte les photos relues, sans 6 photos qui n'avaient pas de bonne réponse possible (5 bières sans fiche, 1 dos de carton illisible). Cette correction a été faite après avoir vu les ratés, le chiffre est donc un peu flatteur.
  - Le test a révélé 10 fiches fausses ou mal nommées sur 140 testées, soit 7 %, plus 2 bières restées en réserve. Elles sont corrigées, sauf une : le code `05410228223092` est une Crystal Hops dans Open Food Facts et une Mount Hood sur la photo. Les fiches complètes ne sont donc pas parfaites, et les codes non testés ont sans doute le même défaut.
  - Après correction du catalogue, Haiku relancé seul : **136 sur 141 (96,5 %)**, 23 sur 23 refus, aucun identifiant inventé. Ses réponses varient d'un passage à l'autre sur les photos difficiles.
  - **La confiance est fiable** : 129 réponses en confiance haute, toutes justes. Les 5 ratés étaient en confiance basse ou moyenne. Décision du 05/11/2026 : ajouter seulement en confiance haute, et ouvrir directement l'écran « C'est laquelle ? » sinon.
  - Limites : photos de produits, pas de vraies photos de bar. Temps mesuré depuis le PC, sans l'envoi depuis le téléphone (Haiku : 90 % sous 1,8 s). Sans cache actif, donc avec peu de monde, une photo coûte environ 0,003 $.
  - Coût du test : environ 2,55 $ sur les crédits.

**Conditions de test**
- Adrien teste seul, sur son Android. Il n'a pas d'iPhone.
- Le moteur de lecture prévu pour iPhone (ZXing) peut être forcé sur Android. Cela teste la lecture, pas le comportement de Safari.
- Photos : autant de bières qu'il peut, sans objectif de 50 ou 100. Des photos d'Open Food Facts complètent le test. Avec moins de 50 photos personnelles, le taux de réussite reste indicatif.

---

## 12. Le socle

Décidé le 05/11/2026 : on construit une base de code solide **avant** le serveur et les écrans du POC. On part des règles de Movie Picker, adaptées à Décaps'.

**Terminé le 06/11/2026** : construit et poussé sur le dépôt privé `Affy657/decaps`. La chaîne complète (caméra, API, base, contrat généré, composants) est vérifiée sur le OnePlus 13R avec une 3 Monts. Les règles au quotidien sont dans [AGENTS.md](../AGENTS.md).

**Dépôt**
- Un dépôt avec `apps/web`, `apps/api`, `catalogue`, `tools` et `docs`, et un seul fichier de règles, `AGENTS.md`.
- Code en anglais, textes de l'appli et documentation en français.
- Commits au format Conventional Commits, aucun commentaire dans le code.

**Jetons de design**
- Couleurs sur deux niveaux, primitives et rôles, en clair et en sombre.
- Espacement, typographie, rayons, ombres, mouvement, cibles tactiles de 44 px minimum.
- Aucune valeur en dur dans les CSS, vérifié automatiquement.

**Types**
- TypeScript strict, sans `any`.
- Types métier : GTIN, note par demi-étoile, couleur de bière, contenant.
- Un seul contrat : l'API .NET publie son OpenAPI, et les types TypeScript en sont générés.

**Composants**
- Primitives réutilisables : bouton, carte, pastille, feuille, champ, étoiles, silhouette, avatar, états vide, erreur et chargement.
- Une page de démonstration avec chaque composant, en clair et en sombre.
- Accessibilité testée, et textes de l'interface regroupés au même endroit.

**Architecture**
- Front : `app`, `features` et `shared`, avec des frontières d'import vérifiées.
- API : hexagonale comme Movie Picker, Postgres avec EF Core et migrations.

**Qualité**
- Le test est écrit avant le code.
- Tests unitaires, tests de l'API sur un vrai Postgres, tests navigateur sur Chromium et WebKit.
- Lint, formatage, analyseurs .NET, avertissements traités comme des erreurs, versions verrouillées.
- Une commande `verify:local`, et la même vérification sur GitHub Actions.
- Couverture minimale de 85 %, image Docker de l'API construite, tests navigateur aussi sur le build final.
- Dependabot suit les versions chaque semaine.

**Revue du 06/11/2026** : relecture complète du socle, 18 points corrigés. Les principaux : l'image Docker ne se construisait pas, le chargement du catalogue pouvait vider la base, et 30 % des codes affichaient le mauvais contenant.

**Terminé quand** : la vérification complète passe, et un écran d'exemple lit une donnée à travers toute la chaîne (API, contrat généré, composants, jetons) sur ton téléphone.
