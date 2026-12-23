# Décaps' : plan du produit

> Mis à jour le 23/12/2026, après la validation de la DA et de la maquette complète.
> Nom retenu pour l'instant : **Décaps'**. Le domaine `decaps.app` était libre le 02/11/2026, à revérifier avant de le réserver chez OVH.

| Document | Contenu |
|---|---|
| Ce plan | Le produit, ses règles et l'historique de l'étude |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Les technos, les données, l'API, l'hébergement, les coûts |
| [PLAN-DEV.md](PLAN-DEV.md) | Les étapes de développement |
| [DA.md](DA.md) | La direction artistique et la maquette |
| [VOCABULAIRE.md](VOCABULAIRE.md) | Les mots de l'interface |
| [BACKLOG.md](BACKLOG.md) | Les idées pour après |

---

## 1. Le concept

Une **PWA fun, entre amis**.
Tu scannes le code-barres d'une bière industrielle, elle rejoint ta collection, tu peux la noter, et tu te compares aux amis que tu suis.

---

## 2. Décisions prises

| Sujet | Décision |
|---|---|
| Nom | **Décaps'** (pour l'instant). |
| Public | Toi et tes amis, pas de stores au début. Réservé aux 18 ans et plus. |
| Bières | Bières industrielles. |
| Ajout | **Code-barres obligatoire**, lu par la caméra ou tapé à la main. Une **photo de la bière** est demandée seulement quand le code est inconnu. Pas de verres au bar. |
| Catalogue | **À nous, fait par nous** (23/12/2026). Les données d'Open Food Facts servent aux tests, jamais en production. |
| Nouvelle bière | Ajoutée **automatiquement** au catalogue, vérifiée après par l'admin. |
| Visuels | **De vraies photos** (23/12/2026), dans un cadre cranté. Les silhouettes dessinées sont abandonnées. |
| Photos de bières | **Gérées par nous** (23/12/2026) : choisies, détourées et optimisées par l'admin, en salves dans une session avec Claude. Aucun traitement automatique derrière l'appli. Une photo par bière pour commencer. Un membre ne met pas sa propre photo sur une fiche. |
| Qualité du catalogue | **Peu de fiches, mais propres** (23/12/2026). On part des bières les plus courantes, et les membres de la bêta ajoutent le reste avec de bonnes photos. |
| Back-office | Une file reçoit chaque nouvelle fiche. L'admin passe dessus avant qu'elle soit considérée comme propre. |
| Erreurs du catalogue | Un membre propose un changement, l'admin décide. Voir [les règles](#bières-inconnues-abus-et-corrections). |
| Une bière, une carte | Marque et variante. Les formats scannés sont rangés dans la même carte. |
| Formats | 19 formats, en canettes, bouteilles et grands formats. **Les packs ne comptent pas.** |
| Niveau | Il monte avec l'**XP** (23/12/2026), voir [le barème](#lxp-et-les-niveaux). |
| Collection | Pas de cases vides : on montre ce qu'on a scanné. |
| Suppression | Une bière entière ou un seul format, tout de suite, avec « Annuler » pendant 6 secondes. |
| Amis | **On suit librement**, sans demande à accepter. On trouve quelqu'un par son pseudo ou son lien de profil. Suivre n'est **jamais réciproque d'office** (23/12/2026) : quelqu'un de très suivi n'a pas à suivre tout le monde. |
| Qui me suit | Un compteur et une liste, avec un bouton Suivre. Rien dans Actualité, pour ne pas la noyer. |
| Profil d'un membre | **Ses statistiques et ses favoris**, pas sa collection complète. Pas de lieu. |
| Classement | Toi et tes amis, par nombre de bières différentes. |
| Photo de profil | Une photo, ou une pastille de couleur avec l'initiale. |
| Notes | De 0,5 à 5 étoiles, et un cœur, sur les bières de sa collection. |
| Signalement | Un membre peut signaler un profil. Son nom n'est jamais montré. |
| Coût | **Le moins cher possible**. |
| Périmètre | **Simple et efficace**. Pas de rareté, pas de badges. La suite dépendra de l'usage. |
| Plateforme | PWA (web installable). |
| Technique | React, API .NET 10 sur Cloud Run, Postgres sur Neon, Firebase Hosting. **Aucune IA dans l'appli** (24/12/2026) : tout se prépare dans nos sessions. |
| Connexion | **Google, ou un code à 6 chiffres par email** (24/12/2026). Le code remplace le lien. |
| Bêta | Privée, avec un lien d'invitation secret qu'on peut couper. |
| DA | **« Mousse et capsules »**, validée le 23/12/2026 avec ses 96 écrans. |

**Idées refusées, à ne pas reproposer** : mode rayon, mur de capsules, premier de la bande, à goûter, carnet de goût, bilan du mois.

### L'XP et les niveaux

Validé le 23/12/2026. Les valeurs seront ajustées à l'usage.

| Action | XP |
|---|---|
| Nouvelle bière dans sa collection | 10 |
| Nouveau format d'une bière déjà dans sa collection | 5 |
| Bière encore absente du catalogue, une fois vérifiée | 20 de plus |
| Nouveau code-barres pour une bière connue, une fois vérifié | 5 |
| Correction du catalogue acceptée | 5 |

- **Le but est d'enregistrer des bières**, et c'est ça qui récompense. Noter, aimer, suivre, rescanner ou revenir chaque jour ne rapporte rien.
- **Chaque niveau coûte 10 XP de plus que le précédent.** Le niveau 1 demande 10 XP, le niveau 10 en demande 550, le niveau 20 en demande 2 100.
- **Supprimer** une bière ou un format retire son XP. Celle gagnée en aidant le catalogue reste.
- **Le classement** compte toujours les bières différentes, pas l'XP.

### Bières inconnues, abus et corrections

Validé le 23/12/2026.

**Ajouter une bière inconnue**
1. Le code est inconnu : l'appli demande une photo de la bière entière.
2. Le membre tape le nom, avec les bières connues proposées au fur et à mesure, puis choisit le format. Le reste est complété par nous.
3. La bière entre dans sa collection avec 10 XP. Les 20 XP de découverte arrivent après la vérification.

**Le back-office** : chaque nouvelle fiche arrive dans une file. Elle est traitée par salves, dans une session avec Claude qui prépare la fiche et la photo. L'admin valide, corrige, fusionne ou refuse.

**Avant la vérification** : pendant la bêta, les amis voient la fiche tout de suite, sans la photo du membre. À l'ouverture au public, ils la verront seulement après la vérification.

**Contre les abus**
- Le code-barres et la photo sont obligatoires pour créer une fiche.
- Une fiche refusée quitte la collection, avec son XP.
- 30 ajouts par membre et par jour au plus.
- L'admin peut bloquer les ajouts d'un membre.

**Corriger une fiche** : « Proposer un changement » demande ce qui est faux et la bonne valeur. Rien ne change avant l'accord de l'admin. Pas de vote ni de discussion entre membres.

**Garde-fous**
- **Variété, jamais quantité** : rescanner une bière ne rapporte rien, aucun défi du type « boire X », aucune série de jours.
- **Nom et visuels à toi** : « Pokédex » et l'univers Pokémon sont des marques protégées.
- **Suivre librement** : quelqu'un qui trouve ton pseudo voit tes statistiques. Choix assumé pour rester simple.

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

## 4. Le scan

**Un seul chemin** : la caméra cherche le code-barres en continu. Dès qu'il est lu, l'appli cherche le code dans le catalogue. C'est instantané, gratuit et exact. Le code peut aussi être tapé à la main.

**Ce que l'appli répond**

| Cas | Réponse |
|---|---|
| Bière jamais scannée | Nouvelle bière, avec l'animation |
| Bière connue, format nouveau | Nouveau format, ajouté à la même carte |
| Bière et format déjà là | « Tu l'as déjà » |
| Pack | Les packs ne comptent pas, scanne une bouteille ou une canette |
| Code sans format connu | « Quel format ? » |
| Code inconnu | Photo de la bière |

**Le code-barres en PWA**
- Formats lus : EAN-13, EAN-8, UPC, et QR **GS1 Digital Link**, qui contient le même numéro.
- Android : lecture native, validée. iPhone : ZXing, **pas encore validé**.

**La photo d'une bière inconnue** sert à deux choses : lire l'étiquette et faire la photo du catalogue. Les deux se font dans nos sessions, pas dans l'appli.

**Points d'attention**
- Doublons : l'appli propose les bières connues pendant que le membre tape, et la salve de vérification rattrape le reste.
- Photo prise dans l'appli uniquement, pas d'import depuis la galerie.
- Une photo d'écran reste possible : elle sera refusée à la vérification.

---

## 5. Le catalogue

**Une bière = marque + variante** (Leffe + Ruby). Le contenant ne crée pas une nouvelle bière : c'est un format de la même bière. Une bière a souvent plusieurs codes-barres.

**Deux jeux de données séparés** (décidé le 23/12/2026)

| Jeu | Contenu | Où |
|---|---|---|
| Test | Les 604 bières et 1 482 codes tirés d'Open Food Facts | Sur le poste et dans les tests, **jamais en production** |
| Décaps' | Nos fiches, nos codes, nos photos | En production, dès le premier jour |

**Pourquoi** : le catalogue est à nous, sans mention à afficher, et chaque fiche a été vue par nous. Les données d'Open Food Facts contiennent trop d'erreurs : un quart des codes sont des packs, et au moins 8 codes sur les 128 photos regardées étaient rangés sous la mauvaise bière.

**La règle pour rester indépendant** : une fiche Décaps' vient de l'étiquette, de notre photo ou de celle d'un membre. On ne recopie rien du jeu de test, ni nom, ni code, ni photo. Les 21 photos de l'essai du 23/12 restent donc des tests.

**Le départ** : les bières les plus courantes, prises en photo par Adrien. La bêta est réservée à Adrien et à son entourage, qui complètent le reste.

**Nouvelle bière**
- La fiche entre dans le catalogue marquée « à vérifier », et passe par la file du back-office.
- Avant l'ajout, le nom est comparé au catalogue. Si une bière très proche existe, l'appli propose celle-là.
- L'admin corrige, fusionne ou supprime. Les collections et les codes suivent.
- Un membre accepte que Décaps' utilise la photo qu'il envoie.

**Essai des photos du 23/12/2026** : 21 bières détourées dans la session, avec un modèle libre (BiRefNet) qui tourne sur le PC. 14 sont bonnes sans retouche, 5 ont demandé une reprise des bords, 2 sont à refaire à cause de la photo d'origine. **Rendu validé par Adrien.** Les fichiers sont dans `data/essai-photos-2026-12-23`, hors du dépôt.

**Si une donnée d'Open Food Facts arrivait un jour en production**, ou si le dépôt devenait public avec `catalogue/` dedans, leur licence s'appliquerait : mention avec un lien, copie du catalogue sur demande, et photos retouchées sous la même licence. Ce résumé n'est pas un avis juridique.

Le modèle de données complet est dans [ARCHITECTURE.md](ARCHITECTURE.md#4-le-modèle-de-données).

---

## 6. Les features du MVP

Chaque ligne a ses écrans dans la [maquette](DA.md).

**Arrivée et compte**
- Accueil, connexion avec Google ou un code par email, case 18 ans, création du profil.
- Réglages, déconnexion, suppression du compte.
- Installation sur l'écran d'accueil.

**Scanner**
- Scan en continu, lampe, code tapé à la main.
- Nouvelle bière, nouveau format, « Tu l'as déjà », pack refusé.
- Code inconnu : photo, nom, format.
- « Pas la bonne ? » pour contester une bière.
- « Proposer un changement » sur une fiche.

**Collection**
- Compteur de bières, niveau et XP restante.
- Cartes ou liste, tri et filtres.
- Fiche : photo, formats, style, degré, note, cœur, et les amis qui l'ont.
- Supprimer un format ou la bière, avec « Annuler ».

**Amis**
- Chercher, suivre, ne plus suivre, partager son lien.
- Classement et Actualité, avec une capsule spéciale quand un ami découvre une bière jamais enregistrée.
- Voir qui me suit.
- Profil d'un membre : description, favoris, statistiques.
- Signaler un profil.

**Mon profil**
- Pseudo, photo ou pastille, description, statistiques, 4 favoris.

**Admin (toi seul)**
- File des nouvelles fiches : valider, corriger, fusionner, refuser.
- Changements proposés par les membres, et blocage des ajouts d'un membre.
- Traiter les signalements.

**Avant l'ouverture au public** : bloquer un membre.

**Hors MVP** : notifications, avis écrits, badges, rareté, mode hors ligne, partage des cartes sur les réseaux, et tout le [backlog](BACKLOG.md).

**Idées en plus de la maquette** : la place de chacune est proposée dans le [plan de développement](PLAN-DEV.md#les-idées-en-plus-de-la-maquette).

---

## 7. La DA

**« Mousse et capsules »**, validée le 23/12/2026. Les règles, les couleurs et la maquette sont dans [DA.md](DA.md).

**Pistes abandonnées**, gardées pour mémoire : la [fusion, version 2](maquettes/da-validee.html), validée le 04/11, la DA « Cartes », choisie le 06/11, et les [silhouettes dessinées](maquettes/silhouettes.html). Les idées repérées restent dans [IDEES-DA.md](IDEES-DA.md).

**Logo** : l'icône et l'écran d'ouverture existent dans la page « Idées en plus » de la maquette.

---

## 8. Technique

Tout est dans [ARCHITECTURE.md](ARCHITECTURE.md). Les choix validés le 05/11/2026 ne changent pas : React et Vite, API .NET 10 sur Cloud Run, Postgres sur Neon, Firebase Hosting. Deux choses ont changé le 24/12/2026 : l'IA sort de l'appli, et notre API gère la connexion à la place de Firebase Auth.

**Hébergement, comparaison du 05/11/2026**

| Option | Prix par mois | Réveil après inactivité | À gérer |
|---|---|---|---|
| **Cloud Run et Neon** (retenu) | 0 € à ce volume | Oui, durée à mesurer | Presque rien |
| VPS OVH payé pour Minecraft, avec Postgres dessus | 0 € de plus tant que Minecraft reste | Aucun | Sauvegardes, mises à jour, certificat, et 1,8 Go de mémoire libre seulement |
| Azure Container Apps et Neon | 0 € à ce volume | Oui | Comme Cloud Run, sans avantage |
| Hetzner CX23, avec Postgres dessus | Environ 6 € hors taxes | Aucun | Comme le VPS, en payant |

- **Écartés** : Supabase, dont le projet gratuit se met en pause après une semaine sans activité, et Cloudflare Workers, parce qu'il faudrait abandonner .NET.
- **Porte de sortie** : l'API reste un conteneur Docker et la base un Postgres standard. Passer sur le VPS resterait simple.

---

## 9. Points ouverts

| Sujet | Proposition |
|---|---|
| iPhone, scan et connexion | On suppose que ça marche, avec trois filets, et on essaie avant la bêta. Voir [0001](adr/0001-pwa-plutot-qu-appli-native.md) |
| Idées en plus de la maquette | Quatre dans le MVP, deux juste après |
| Domaine | Plus tard, mais avant d'inviter les amis : changer d'adresse oblige à réinstaller l'appli |
| Confidentialité et Mentions légales | Textes à écrire avant l'ouverture |

---

## 10. Où on en est

1. Étude, POC du scan et test de l'IA : fait.
2. [Socle du code](#12-le-socle) : fait le 06/11/2026.
3. DA et maquette complète du MVP : fait le 23/12/2026.
4. **Architecture et plan de développement** : proposés le 23/12/2026, relecture morceau par morceau en cours avec Adrien. Ce plan est une base : il changera pendant le développement, et c'est prévu.
5. Développement : [PLAN-DEV.md](PLAN-DEV.md).

---

## 11. Le POC

> Historique. Le scan et l'IA ont été testés. Les écrans du POC ne seront pas faits à part : la maquette du MVP les remplace.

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

**Dehors** : connexion et comptes, amis, classement, fil d'activité, filtres, notes, likes, favoris, profil, avatar, page d'admin (corrections directement dans la base), logo définitif.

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
- Moteur ZXing, prévu pour iPhone : ne lit toujours pas sur ce OnePlus 13R, même renforcé (04/11/2026). **Risque ouvert** : à régler et à tester sur un vrai iPhone avant d'ouvrir l'appli aux iPhone. Essai du 24/12/2026 sur photos : 20 codes lus sur 24.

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

> Historique. Ce qui change avec la nouvelle DA est listé dans [PLAN-DEV.md](PLAN-DEV.md#ce-qui-change-dans-le-socle).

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
