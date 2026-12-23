# Décaps' : architecture

> Relu avec Adrien les 23 et 24/12/2026. Les raisons de chaque choix sont dans [adr](adr/README.md). Le produit est dans [PLAN.md](PLAN.md), l'ordre de travail dans [PLAN-DEV.md](PLAN-DEV.md), la DA dans [DA.md](DA.md).

**Les trois règles qui guident les choix**

1. **Peu de pièces.** Une personne développe et exploite l'appli. Chaque service en plus doit se justifier.
2. **Presque gratuit.** Et jamais de facture surprise : tout ce qui se paie a une limite.
3. **Une seule vérité par donnée.** Pas de compteur recopié, pas de règle écrite deux fois.

---

## 1. Vue d'ensemble

```mermaid
flowchart LR
  phone["Téléphone, PWA React"]
  hosting["Firebase Hosting"]
  auth["Google, connexion"]
  api["API .NET 10, Cloud Run"]
  db[("Postgres, Neon")]
  photos["Photos, Cloud Storage"]
  mail["Resend, emails"]

  phone --> hosting
  api --> auth
  hosting -- "/api" --> api
  phone -- "images" --> photos
  api --> db
  api --> photos
  api --> mail
```

- La PWA et l'API sont sur **le même domaine** : pas de CORS, et une seule adresse à retenir.
- **Aucune IA dans l'appli** (24/12/2026). Les fiches et les photos sont préparées dans nos sessions avec Claude.

---

## 2. Les technos

| Brique | Choix | État | Pourquoi |
|---|---|---|---|
| Front | React 19, Vite, TypeScript, CSS Modules, PWA | en place | Comme Movie Picker. |
| Données du front | TanStack Query, client généré depuis l'OpenAPI | en place | Un seul contrat entre le front et l'API. |
| Lecture du code-barres | `BarcodeDetector`, sinon ZXing | en place | Natif validé sur Android. Sur iPhone, ZXing, puis une photo du code, puis la saisie : voir [0001](adr/0001-pwa-plutot-qu-appli-native.md). |
| API | ASP.NET Core .NET 10, hexagonale | en place | .NET 10 et .NET 11 perdent leur support le même jour, le 14/11/2028. Changer maintenant n'apporte rien. |
| Base | Postgres sur Neon, EF Core | en place en local | Gratuit : 1 Go de stockage et 100 heures de calcul par mois. |
| Connexion | Google et code par email, gérés par notre API | à faire | Même principe que Movie Picker. Resend envoie les codes, 100 emails par jour gratuits. Voir la [partie 8](#8-la-connexion). |
| Photos | Cloud Storage, en Belgique | à faire | Même compte Google, environ 0,02 $ le Go par mois. |
| Hébergement | Cloud Run et Firebase Hosting | à faire | Comme Movie Picker. |
| Infrastructure | Terraform | à faire | Les modules de Movie Picker se reprennent. |
| Erreurs | Sentry, front et API | à faire | Déjà pratiqué sur Movie Picker. |
| Livraison | GitHub Actions | vérification en place | Il manque le déploiement. |

**Pourquoi ces choix** : chaque décision et ses alternatives sont dans [adr](adr/README.md). Les plus petites sont ici.

| Écarté | Raison |
|---|---|
| Cloudflare R2 pour les photos | 10 Go gratuits, mais un compte de plus pour économiser moins de 1 $ par mois. |
| Photos dans Postgres | Elles mangeraient le Go gratuit de Neon. |
| Bibliothèque d'images sur le serveur | Le téléphone réduit la photo lui-même. |
| File de messages, temps réel | Rien dans le MVP n'en a besoin. Une seule tâche tourne chaque nuit : la sauvegarde et le grand ménage. |

---

## 3. Les règles métier

- **Une bière** = marque et variante. Leffe Ruby est une bière.
- **Un format** = un contenant et sa contenance, parmi 19.
- **Un code-barres** désigne une bière et un format, ou un pack.
- **Une collection** compte les bières différentes. Un nouveau format n'ajoute pas de bière.
- **Le niveau** vient de l'XP, avec le [barème du plan](PLAN.md#lxp-et-les-niveaux). Passer du niveau N au suivant coûte 10 × (N + 1) XP. Le barème vit à un seul endroit du code. Le changer recalcule le niveau de tout le monde, donc on évite de baisser une valeur après l'ouverture.
- **Un pack** ne compte pour rien.
- **Rescanner** une bière déjà là ne rapporte rien.

**Les 19 formats**

| Groupe | Formats |
|---|---|
| Canettes | 25 cl fine, 33 cl fine, 33 cl, 44 cl, 50 cl, 56,8 cl, 1 L |
| Bouteilles | 25 cl, 33 cl, 33 cl trapue, 37,5 cl, 50 cl, 65 cl, 75 cl, 1 L |
| Grands formats | Magnum 1,5 L, Jéroboam 3 L, fût 5 L, fût 6 L |

Une contenance rare, comme 35,5 cl, prend le format le plus proche. Le code garde sa contenance exacte, et c'est elle qu'on affiche.

---

## 4. Le modèle de données

| Table | Contenu | Règle importante |
|---|---|---|
| `beers` | marque, variante, style, degré, couleur, origine, statut de vérification, membre qui l'a ajoutée | L'identifiant ne change jamais, même si le nom est corrigé. |
| `beer_codes` | code-barres, bière, format, contenance exacte, pack ou non | Un code normal a toujours une bière. Un code de pack peut ne pas en avoir. |
| `code_claims` | code contesté, bière proposée, membre, statut | Créé par « Pas la bonne ? ». |
| `change_requests` | bière, champ, nouvelle valeur, membre, statut | Créé par « Proposer un changement ». Une seule demande ouverte par membre et par fiche. |
| `members` | empreinte de l'email, identifiant Google, langue, pseudo, pastille, description, date des 18 ans confirmés, ajouts bloqués ou non | Le pseudo est unique, sans tenir compte des accents ni des majuscules. |
| `sessions`, `login_codes` | sessions ouvertes, codes envoyés | Effacés la nuit quand ils sont expirés. |
| `follows` | qui suit qui | On ne peut pas se suivre soi-même. |
| `collection_beers` | membre, bière, note, cœur, place dans les favoris, date | Une ligne par membre et par bière. |
| `collection_formats` | membre, bière, format, code scanné, numéro du scan, date | Une ligne par membre, bière et format. |
| `photos` | type (catalogue, à retoucher, profil), propriétaire, bière, format | Une photo de membre n'est jamais publiée telle quelle. |
| `reports` | profil signalé, sujet, contenu signalé, membre qui signale, statut | Le nom de qui signale n'est jamais montré. |

**Choix à retenir**

- **Aucun compteur stocké.** Nombre de bières, XP, niveau et classement se calculent à la lecture, à partir de la collection et des ajouts vérifiés. Avec quelques milliers de lignes, c'est immédiat, et rien ne peut se désynchroniser.
- **L'actualité n'a pas de table.** C'est la collection des amis, triée par date et regroupée par jour.
- **Suppression avec « Annuler »** : la ligne est marquée supprimée, puis effacée pour de bon la nuit suivante. « Annuler » enlève la marque et rend tout : note, cœur, favori et dates.
- **La collection garde son propre lien vers la bière et le format.** Si un membre conteste un code, sa collection est juste tout de suite, et le code attend l'admin.
- **Fusionner deux fiches** se fait en une seule transaction : codes, notes, formats, favoris et photos passent sur la fiche gardée.

### Un piège à désamorcer : le chargement du catalogue

Aujourd'hui, `Decaps.Seed` recopie les fichiers du dépôt dans la base. Il écrase les bières et **supprime les codes absents des fichiers**. Une fois l'appli ouverte, il effacerait donc les codes ajoutés par les membres et les corrections de l'admin.

**Règle** : les fichiers d'Open Food Facts ne vont que dans les bases de développement et de test. En production, nos propres fichiers servent à remplir une base vide. Dès qu'un membre existe, la base devient la seule vérité, et un import peut seulement **ajouter**.

---

## 5. L'API

Toutes les routes sont sous `/api`. Une route est **fermée par défaut** : il faut un compte, sauf celles de la liste publique.

| Domaine | Routes |
|---|---|
| Public | `GET /health`, `GET /health/ready`, `GET /profiles/{pseudo}` |
| Connexion | `POST /auth/codes`, `POST /auth/sessions`, `DELETE /auth/sessions`, `GET /auth/google` |
| Mon compte | `POST`, `GET`, `PATCH`, `DELETE /me`, `PUT`, `DELETE /me/photo`, `PUT /me/favorites` |
| Scanner | `POST /me/scans` |
| Bière inconnue | `GET /beers?search=`, `POST /codes`, `POST /codes/{gtin}/claims`, `POST /beers/{beer}/change-requests` |
| Ma collection | `GET /me/collection`, `DELETE /me/collection/{beer}`, `DELETE /me/collection/{beer}/formats/{format}`, `POST /me/collection/{beer}/restore` |
| Ma bière | `PUT`, `DELETE /me/collection/{beer}/rating`, `PUT`, `DELETE .../like` |
| Fiche | `GET /beers/{beer}` |
| Amis | `GET /members?pseudo=`, `GET /members/{pseudo}`, `PUT`, `DELETE /me/following/{pseudo}`, `GET /me/following`, `GET /me/followers`, `GET /me/leaderboard`, `GET /me/feed`, `POST /members/{pseudo}/reports` |
| Admin | `GET /admin/reviews`, `GET`, `PUT`, `DELETE /admin/beers`, `POST /admin/beers/merge`, `PUT /admin/codes/{gtin}`, `POST /admin/reports/{id}/decision` |

**Règles**

- **Un seul appel par scan.** Aujourd'hui, une route lit la bière. Demain, `POST /me/scans` lit le code, ajoute la bière et répond tout ce que l'écran affiche.
- **Répéter un appel ne change rien.** Un réseau de bar coupe souvent. Chaque scan porte un numéro créé par le téléphone : renvoyé, il redonne la même réponse, sans doublon et sans perdre l'animation.
- **La collection arrive en une fois.** Tri et filtres se font sur le téléphone, donc sans attente.
- **Une version du front reste installée quelque temps.** L'API ajoute des champs, elle n'en retire pas d'un coup.

**Les réponses possibles à un scan**

| Réponse | Écran |
|---|---|
| `new_beer` | Nouvelle bière, avec l'animation |
| `new_format` | Nouveau format |
| `already_owned` | Tu l'as déjà |
| `format_needed` | Quel format ? |
| `pack` | Les packs ne comptent pas |
| `unknown_code` | Nouveau code, prends la bière en photo |

`POST /codes` utilise la même liste : les écrans d'arrivée sont donc les mêmes après une photo.

---

## 6. Une bière inconnue

**Côté membre**, trois gestes
1. Il prend la bière entière en photo, avec un repère à l'écran.
2. Il tape le nom. L'appli propose au fur et à mesure les bières déjà au catalogue : s'il en touche une, le code lui est rattaché.
3. Il choisit le format.

Style, degré et couleur ne lui sont pas demandés : ils sont sur l'étiquette, donc sur la photo.

**Côté back-office**, par salves
1. Une commande télécharge la file : photos, noms tapés, codes et formats.
2. Dans une session, Claude lit l'étiquette, complète la fiche, repère les doublons et prépare la photo.
3. Adrien valide la planche.
4. Une commande publie les fiches et les photos, et l'XP de découverte arrive.

**Limite** : 30 ajouts par membre et par jour.

---

## 7. Les photos

**Trois sortes**

| Sorte | Qui la voit | Contrôle |
|---|---|---|
| Catalogue | tout le monde | Faite par nous |
| Photo envoyée avec une bière inconnue | le membre qui l'a prise, puis l'admin | Elle sert de source, puis elle est remplacée par la nôtre |
| Photo de profil | tous les membres | Signalement, puis retrait par l'admin |

Un membre ne remplace pas la photo d'une fiche par la sienne. Il y a donc très peu à modérer.

**Une bière inconnue, en attendant notre photo**

- Le membre voit sa photo dans le cadre.
- Les autres voient un cadre crème avec la capsule Décaps', car la couleur n'est connue qu'après la vérification.

**Une salve de retouches**, dans une session avec Claude, sur le PC

1. Une commande télécharge les photos en attente et la liste des bières sans photo.
2. On choisit la meilleure source, on la détoure, on la redresse et on corrige la lumière.
3. Adrien regarde une planche et refuse ce qui n'est pas beau.
4. Une commande publie les photos retenues en deux tailles : 320 px de haut pour la liste, 960 px pour la fiche, en WebP avec fond transparent.

L'original est gardé dans un espace privé, pour pouvoir refaire une photo plus tard.

**L'envoi depuis le téléphone**

- La photo est réduite et redessinée sur le téléphone, donc sa position GPS disparaît.
- Elle part en WebP si le navigateur sait l'écrire, sinon en JPEG, ce qui semble encore le cas de Safari.
- L'API contrôle le type, les dimensions et le poids, puis range le fichier sous un nom impossible à deviner.

**Coût** : moins de 100 Mo pour tout le catalogue publié, donc presque rien par mois.

**Droits** : photos prises par nous ou par des membres qui acceptent qu'on les utilise. Rien d'Open Food Facts en production, voir le [plan](PLAN.md#5-le-catalogue).

---

## 8. La connexion

**Validé le 24/12/2026** : deux façons de se connecter, sans mot de passe.

| Façon | Comment |
|---|---|
| Google | Par notre API, comme sur Movie Picker |
| Email | Un code à 6 chiffres à taper dans l'appli, envoyé par Resend. Il remplace le lien, qui s'ouvre dans Safari et pas dans l'appli installée sur iPhone |

- **La session** reprend le principe de Movie Picker : un cookie `__session` illisible par la page, et la session en base, donc révocable tout de suite. Firebase Auth n'est donc pas utilisé.
- **Le retour de Google** passe par un code à usage unique, que l'appli échange contre sa session. Voir [0008](adr/0008-connexion-geree-par-l-api.md).
- **Le code** dure 10 minutes, accepte 5 essais, et n'est gardé que sous forme d'empreinte.
- **L'adresse email n'est pas gardée en clair** : une empreinte faite avec une clé secrète suffit à retrouver le compte, que le membre passe par Google ou par le code.
- **La bêta est privée** : un lien d'invitation secret, qu'Adrien peut couper. Sans lui, l'accueil affiche « Bêta privée ».
- **Première connexion** : l'API répond « profil à créer », et l'appli ouvre l'écran.
- **Admin** : une liste de comptes dans la configuration du serveur. Rien dans la base ne permet de devenir admin.

**Le risque iPhone** : depuis une appli installée, Google s'ouvre dans une autre fenêtre, et la session peut ne pas revenir dans l'appli. À essayer sur un vrai iPhone avant la bêta. Si ça bloque, l'iPhone garde le code par email, qui n'a pas ce problème.

---

## 9. Le front

**Les adresses**

| Adresse | Contenu |
|---|---|
| `/` | Accueil |
| `/app/...` | Tous les écrans avec un compte |
| `/adrien` | Le profil public d'un membre. L'API sert cette page, pour que WhatsApp affiche un aperçu |
| `/privacy`, `/legal` | Pages publiques |

Tout ranger sous `/app` évite qu'un pseudo prenne un jour l'adresse d'un écran. Il reste une très courte liste de pseudos interdits, vérifiée par un test.

**Les features**

| Feature | Contenu | Peut utiliser |
|---|---|---|
| `beers` | Cadre cranté, vignette, fiche | rien |
| `collection` | Cartes, liste, tri, filtres, note, suppression | `beers` |
| `scan` | Caméra, code à la main, résultats | `beers`, `collection` |
| `identify` | Photo, nom, format | `beers`, `collection` |
| `friends` | Amis, classement, actualité, profil d'un membre | `beers`, `profile` |
| `profile` | Mon profil, favoris, partage | `beers`, `collection` |
| `account` | Arrivée, connexion, réglages, suppression du compte | rien |
| `admin` | À vérifier, corriger, fusionner, signalements | `beers` |

**Règles**

- **Le mode sombre est prévu dès les premiers jetons.** L'ajouter après coup coûterait beaucoup plus.
- **La mousse et les bords crantés sont des images exportées une fois**, pas des centaines de formes dessinées par le navigateur.
- **Un contrôle de fluidité** : 200 bières à l'écran sur le OnePlus, sans saccade.

**Les limites à tenir**

| Mesure | Limite |
|---|---|
| JavaScript au premier chargement | 200 Ko compressés, environ 110 aujourd'hui |
| Réponse à un scan, serveur réveillé | moins d'une seconde |
| Téléphones | iOS 17.5 et Chrome 123 au minimum, à cause de `light-dark()` |

---

## 10. Hébergement et livraison

- **Deux environnements** : le poste, et la production. Pas de recette permanente.
- **Pousser ne déploie rien.** On déploie à la main depuis GitHub Actions, quand la vérification est verte.
- **Ordre d'un déploiement** : image Docker, migration de la base, nouvelle version de l'API sans trafic, contrôle, bascule, puis front.
- **Chaque livraison a un numéro**, et revenir en arrière, c'est redéployer le numéro d'avant. Une migration reste donc compatible avec la version d'avant. Voir [0018](adr/0018-versions-numerotees.md).
- **La CI et Terraform** : voir [0016](adr/0016-ci-cd-github-actions.md) et [0017](adr/0017-infrastructure-en-terraform.md).
- **Aucune clé de compte** dans GitHub : fédération d'identité, comme sur Movie Picker.
- **Région** : Cloud Run en Belgique (tarif le plus bas), Neon à Francfort.

**Quatre pièges relevés**

| Piège | Parade |
|---|---|
| Un contrôle de disponibilité toutes les 5 minutes garderait Neon réveillé : environ 180 heures de calcul par mois pour 100 gratuites, et la base se bloque. | `/health` ne touche pas la base. Seule l'ouverture de l'appli appelle `/health/ready`, qui la réveille. |
| Sur l'offre gratuite, Neon ne sait revenir en arrière que de 6 heures. | Une sauvegarde par nuit dans Cloud Storage, gardée 30 jours, et **une restauration testée** avant l'ouverture. |
| Les en-têtes de Movie Picker bloquent la caméra et la fenêtre de connexion Google. | Les adapter : caméra autorisée, `same-origin-allow-popups`. |
| Le quota gratuit de Cloud Run est partagé par compte de facturation, donc avec Movie Picker. | 2 instances au plus, et une alerte de budget à 1 €. |

---

## 11. Sécurité et données personnelles

- **Droits** : une matrice dit qui peut faire quoi, route par route, et les tests la rejouent. Voir [0019](adr/0019-matrice-des-droits.md).
- **Limites** : nombre d'appels par membre, poids des photos, 30 ajouts par membre et par jour.
- **Secrets** : dans Secret Manager en production, dans les secrets .NET sur le poste.
- **Ce qu'on garde** : pseudo, description, photo, collection et notes. Pas d'adresse email en base, pas de lieu, pas de date de naissance.
- **Supprimer son compte** efface la collection, les photos, les abonnements et les sessions. Les fiches ajoutées au catalogue restent, sans nom.
- **Photos de bières** : elles passent par nos sessions avec Claude, donc chez Anthropic, pour préparer les fiches. À dire dans la page Confidentialité.
- **Mesure d'usage** : des requêtes sur notre base, sans traceur. Donc pas de bandeau de cookies à prévoir pour ça.
- **À écrire** : Confidentialité et Mentions légales. Je peux les rédiger, mais ce ne sera pas un avis juridique.

---

## 12. Les tests

| Niveau | Ce qu'on vérifie |
|---|---|
| Domaine | Niveaux, formats, codes, règles de fusion |
| API sur un vrai Postgres | Chaque route, les droits, les scans répétés, la fusion, la suppression annulée |
| Composants | Chaque brique, en clair et en sombre, accessibilité comprise |
| Navigateur | Six parcours : arrivée, nouvelle bière, bière inconnue, note et suppression, suivre un ami, admin |
| Vrai téléphone | Obligatoire à la fin de chaque étape |

L'envoi d'emails est remplacé par une doublure dans les tests automatiques, qui ne dépendent donc pas du réseau.

---

## 13. Les outils à créer

| Outil | Rôle | Quand |
|---|---|---|
| Préparation du catalogue | Lire nos photos de codes-barres et d'étiquettes, écrire les fiches, signaler les doutes | Étape 1 |
| Salves de photos | Télécharger la file d'attente, détourer, corriger, montrer une planche, publier en deux tailles | Étape 1, puis 4 pour la file |
| Import par ajout | Ajouter des bières sans toucher à ce qui existe | Étape 4 |
| Sauvegarde et restauration | Une commande pour chacune | Étape 3 |
| Page d'admin | Vérifier, corriger, fusionner, traiter un signalement | Étapes 5 et 6 |

---

## 14. Les coûts

Estimation pour 100 membres actifs. Les prix ont été relevés le 23/12/2026.

| Poste | Par mois |
|---|---|
| Cloud Run, Neon, Firebase Hosting | 0 €, sous les quotas gratuits |
| Photos : stockage et lecture | moins de 0,50 $ |
| Emails de connexion | 0 €, sous le quota gratuit de Resend |
| Nom de domaine | un paiement par an, prix à vérifier chez OVH |

---

## 15. Les langues

> Validé le 24/12/2026, voir [0009](adr/0009-plusieurs-langues-des-le-depart.md).

**La base et l'API rangent des codes. Seul le front parle une langue.**

| Donnée | Rangée comme | Affichée par |
|---|---|---|
| Nom et marque d'une bière | texte, jamais traduit | tel quel |
| Style, couleur, format | code d'une liste fermée | le fichier de la langue |
| Pays d'origine | code à deux lettres | `Intl.DisplayNames` |
| Degré, contenance, dates | nombre, date UTC | `Intl` |
| Erreur de l'API | code stable | le fichier de la langue |
| Pseudo et description | texte du membre | tel quel |

Deux textes sortent du serveur, dans la langue du membre : l'email du code et l'aperçu d'un lien de profil.

---

## 16. Le poste, Claude et les variables

> Validé le 24/12/2026, voir [0013](adr/0013-environnement-local-aspire.md) et [0014](adr/0014-projet-claude-code.md).

**Sur le poste et en ligne, rien n'est à remplir** : `pnpm dev` démarre avec des valeurs sans risque. Seul l'essai de la connexion Google demande un vrai identifiant, rangé dans les secrets .NET, hors du dépôt.

| Variable | Sert à | Secret | En production |
|---|---|---|---|
| `ConnectionStrings__Decaps` | la base | oui | Secret Manager |
| `Auth__Google__ClientId` | la connexion Google | non | Terraform |
| `Auth__Google__ClientSecret` | la connexion Google | oui | Secret Manager |
| `Auth__EmailHashKey` | l'empreinte des emails | oui | Secret Manager |
| `Auth__AdminMemberIds` | la liste des admins | non | Terraform |
| `Beta__InvitationCode` | le lien d'invitation | oui | Secret Manager |
| `Email__ResendApiKey` | l'envoi des codes | oui | Secret Manager |
| `Email__From` | l'expéditeur | non | Terraform |
| `Photos__Bucket` | l'espace des photos | non | Terraform |
| `App__PublicUrl` | l'adresse de l'appli | non | Terraform |
| `Sentry__Dsn`, `VITE_SENTRY_DSN` | le suivi des erreurs | non | Terraform |

**Règles**

- L'API vérifie ses variables au démarrage et refuse de partir si l'une manque.
- Un secret ne passe jamais par le dépôt, une conversation avec Claude ou un environnement en ligne. Adrien le dépose lui-même.
- Ajouter une variable, c'est ajouter sa ligne ici dans le même commit.

---

## Sources

- Neon : [limites de l'offre gratuite](https://neon.com/faqs/free-plan-limits-and-quotas), [retour en arrière](https://neon.com/docs/introduction/history-window).
- Google Cloud : [Cloud Run](https://cloud.google.com/run/pricing), [Cloud Storage](https://cloud.google.com/storage/pricing).
- Firebase : [prix](https://firebase.google.com/pricing), [Hosting avec Cloud Run](https://firebase.google.com/docs/hosting/cloud-run).
- Resend : [limites d'envoi](https://resend.com/docs/knowledge-base/resend-sending-limits).
- .NET : [politique de support](https://dotnet.microsoft.com/platform/support/policy).
- Navigateurs : [lecture des codes-barres](https://caniuse.com/mdn-api_barcodedetector), [écriture du WebP](https://caniuse.com/mdn-api_htmlcanvaselement_toblob_type_parameter_webp), [mémoire séparée des PWA sur iPhone](https://bugs.webkit.org/show_bug.cgi?id=181849), [lien par email dans une PWA](https://intercom.help/progressier/en/articles/10433517-can-you-use-magic-links-in-a-pwa).
- Cloudflare R2 : [prix](https://developers.cloudflare.com/r2/pricing).
