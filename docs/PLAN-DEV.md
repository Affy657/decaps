# Décaps' : plan de développement

> Relu avec Adrien les 23 et 24/12/2026. Aucun code avant son accord. Les choix techniques sont dans [ARCHITECTURE.md](ARCHITECTURE.md), les écrans dans [DA.md](DA.md).

## Où on en est

| Sujet | État |
|---|---|
| Idée, règles du produit, vocabulaire | Fait |
| Maquette complète et DA | Fait, 96 écrans validés |
| Socle du code (dépôt, qualité, tests, une route, un écran de scan) | Fait le 06/11/2026 |
| Scan sur Android | Validé |
| Scan sur iPhone | Jamais essayé sur un vrai. Son moteur lit 20 codes sur 24 en photo |
| Catalogue | Le nôtre est à créer, en parallèle du code. Les 604 bières d'Open Food Facts servent aux tests |
| Mise en ligne, comptes, collection, amis, admin | Rien |

## Comment on avance

- **Les fondations d'abord.** Ce qui coûterait cher à changer passe avant ce qui est joli.
- **En ligne tôt.** L'appli vide est en ligne dès l'étape 3, puis chaque étape arrive en production.
- **Une étape = quelque chose que tu utilises.** Pas de « tout le serveur, puis tous les écrans ».
- **Chaque livraison a son numéro** et sa ligne dans le journal, dès l'étape 0.
- **Une étape est finie quand** la vérification complète passe, qu'elle est en ligne, et que tu l'as essayée sur ton téléphone.

---

## Avant la première ligne de code

**Rien ne bloque.** Voici ce qui reste, et quand le faire.

| Sujet | Quand |
|---|---|
| Commiter les documents, traiter Dependabot | Étape 0 |
| Numéroter le socle actuel en `0.1.0` | Étape 0 |
| Fixer la liste des styles de bière, 24 aujourd'hui dont des couleurs | Étape 1, tu valides une courte liste |
| Fixer le vocabulaire anglais de l'appli | Étape 1, avec [VOCABULAIRE.md](VOCABULAIRE.md) |
| Sortir du dépôt les données d'Open Food Facts, et tester avec des bières inventées | Étape 1 |
| Les écrans qui manquent à la maquette | Au moment de leur étape, directement dans le code. La liste est dans [DA.md](DA.md#ce-qui-manque-à-la-maquette) |
| Rendre le dépôt public : l'historique est nettoyé depuis le 24/12/2026, reste à le pousser dans un dépôt neuf, voir [REPRISE.md](REPRISE.md#ce-qui-attend-adrien), et à chercher un secret oublié | Fin de l'étape 1 |
| Comptes Google Cloud, Neon, Resend, Sentry | Étape 3 |
| Nom de domaine | Avant l'étape 6 |
| Textes légaux | Étape 7 |

---

## Étape 0 : ranger

1. Commiter les documents.
2. Traiter les mises à jour Dependabot : fusionner celles qui passent, relancer celle dont l'installation des navigateurs a dépassé le temps, fermer celle qui passe Docker en .NET 11.
3. Créer `CHANGELOG.md`, la commande de version, et la version `0.1.0`.

**Fini quand** : le dépôt est propre, à jour, et porte son premier numéro.

---

## Étape 1 : le socle technique

**Pourquoi en premier** : tout ce qui suit s'appuie dessus. Chaque point coûte peu maintenant et beaucoup plus tard.

1. **Règles de code** : analyseurs, code mort, duplication, tests d'architecture de l'hexagone.
2. **CI** en parallèle, avec les contrôles de sécurité, et un hook rapide avant le push.
3. **Langues** : français et anglais, styles et pays en codes, erreurs en codes, adresses en anglais.
4. **Identifiants neutres** pour les bières.
5. **Matrice des droits**, avec la seule route qui existe.
6. **Une seule commande** pour tout lancer, sans secret, et des variables vérifiées au démarrage.
7. **Claude** : règles par zone, procédures, projet et environnement en ligne.
8. **Vocabulaire du code** : `member` au lieu de `player`.

**Toi, quand tu veux** : une dizaine de bières en photo, la face bien droite et le code-barres. J'en fais nos premières fiches. Le catalogue avance ensuite en parallèle, par salves, jusqu'à une centaine de bières courantes avant la bêta.

**Fini quand** : une conversation neuve lance l'appli en une commande, l'écran de scan existe en français et en anglais, et la CI complète est verte.

---

## Étape 2 : le design system

1. Remplacer les jetons de design : couleurs, Titan One, Rubik, ombres, en clair et en sombre.
2. Construire les briques sur la page `/design` : cadre cranté, capsule, bandeau de mousse, boutons, champ, feuille, étoiles, barre du bas, chargement qui se remplit.
3. Faire l'animation « Nouvelle bière », avec des données de test.
4. Dessiner les 19 formats en petites icônes, et l'icône de l'appli.
5. Écrire `docs/design-system.md`, et ajouter les contrôles : chaque brique sur `/design`, contrastes, captures de référence.

**Fini quand** : la page `/design` ressemble à la maquette, et 200 bières défilent sans saccade sur ton OnePlus.

---

## Étape 3 : l'appli vide, en ligne

**Toi** : créer le projet Google Cloud avec la facturation, et le projet Neon, région Francfort. L'appli vit sur l'adresse gratuite de Firebase en attendant le domaine.

1. Terraform, déploiement et retour en arrière par numéro de version, secrets, alerte de budget.
2. Connexion avec Google et avec un code par email, bêta privée, création du profil, case 18 ans, déconnexion.
3. Réveil du serveur à l'ouverture, avec sa durée mesurée, et écrans de panne.
4. Sauvegarde chaque nuit, et suivi des erreurs.

**Fini quand** : tu te connectes depuis ton écran d'accueil en ligne.

---

## Étape 4 : scanner, ajouter, collectionner

C'est le cœur de l'appli. L'ajout d'une bière inconnue est dedans, parce que le catalogue part presque vide.

1. Base : 19 formats, packs, membres, collection, XP. Les données d'Open Food Facts restent sur le poste, et le chargement refuse de les envoyer en production.
2. Scanner, avec les trois filets de l'iPhone : essais sur l'image penchée, photo du code, code tapé à la main. Toutes les réponses : nouvelle bière, nouveau format, déjà là, pack, quel format. Tu essaies aussi le moteur de l'iPhone sur ton Android.
3. Bière inconnue : photo, nom avec propositions, format.
4. La file des nouvelles fiches, et les deux commandes de nos salves : récupérer, publier.
5. Collection en cartes et en liste, tri, filtres, XP et niveau.
6. Fiche, note, cœur, suppression avec « Annuler ».

**Fini quand** : tu remplis ta vraie collection, en production, avec des bières qu'on ne connaissait pas.

**À partir d'ici, les données comptent.** Un import peut seulement ajouter.

---

## Étape 5 : le back-office

1. File des nouvelles fiches : valider, corriger, fusionner, refuser.
2. « Pas la bonne ? » et « Proposer un changement ».
3. XP de découverte et d'aide au catalogue, donnée à la validation.
4. Blocage des ajouts d'un membre.

**Fini quand** : tu traites une fiche et un changement depuis ton téléphone.

---

## Étape 6 : les amis

**Toi** : choisir et réserver le nom de domaine **avant** cette étape, puis le vérifier dans Resend. Sans lui, les codes de connexion ne partent qu'à toi, et changer d'adresse plus tard oblige tout le monde à réinstaller.

1. Profil, favoris, statistiques, photo de profil.
2. Trouver, suivre, ne plus suivre, voir qui me suit.
3. Classement, et Actualité avec les découvertes.
4. Lien de profil, écran d'invitation, aperçu dans une conversation.
5. Signaler un profil, et le traitement côté admin.

**Fini quand** : une autre personne te suit, et ton classement bouge.

---

## Étape 7 : la bêta

1. Réglages, installation, suppression du compte.
2. Textes de Confidentialité et de Mentions légales.
3. Passage complet : accessibilité, vitesse, sécurité, droits.
4. Restauration d'une sauvegarde, pour de vrai.
5. **Essai sur un vrai iPhone**, de l'installation au scan. Répétition d'un retour en arrière.
6. Ouverture à 3 à 5 proches, corrections, puis à tout ton entourage.

**Fini quand** : ils s'en servent sans que tu expliques.

**Avant une ouverture au public**, plus tard : bloquer un membre, et ne montrer une fiche aux autres qu'une fois vérifiée.

---

## Les idées en plus de la maquette

Elles sont toutes gardées. Il reste à choisir quand.

| Idée | Proposition | Pourquoi |
|---|---|---|
| Mode sombre « stout » | MVP, étape 2 | Presque gratuit au début, cher après. |
| Icône et écran d'ouverture | MVP, étape 2 | Une PWA en a besoin de toute façon. |
| Niveau gagné | MVP, étape 4 | Reprend les briques de « Nouvelle bière ». |
| Aperçu du lien | MVP, étape 6 | Version simple : titre et chiffres à jour, image fixe. L'image avec tes bières vient après. |
| « Toi et Lucas » | Juste après l'ouverture | Utile seulement quand les amis ont une collection. |
| « Pschitt » et vibration de la capsule | Juste après l'ouverture | Petit plus, avec un réglage à prévoir. |

---

## Les risques

| Risque | Ce qui se passe | Parade |
|---|---|---|
| ZXing ne lit pas bien sur iPhone | Les amis sur iPhone ne scannent pas | Il lit 20 codes sur 24 en photo. Essai sur ton Android à l'étape 4, puis photo du code et saisie à la main. |
| L'appli installée sur iPhone pose problème | Caméra coupée ou connexion perdue | Essai à l'étape 7, juste avant la bêta. Si c'est bloquant : le même code emballé avec Capacitor, et la connexion par code. |
| Le catalogue part presque vide | Les premiers membres ajoutent beaucoup de bières | C'est accepté : bêta entre proches, XP de découverte, et une centaine de bières courantes prêtes avant. |
| Photos trop moches | La collection perd son charme | Chaque photo est détourée et validée par Adrien. Rendu approuvé le 23/12. |
| L'animation saccade | Le meilleur moment est gâché | Contrôle sur le OnePlus dès l'étape 2. |
| Le serveur met du temps à se réveiller | Attente au premier scan de la soirée | Réveil dès l'ouverture de l'appli, et durée mesurée à l'étape 3. |

---

## Ce qui change dans le socle

| Aujourd'hui | Demain | Étape |
|---|---|---|
| 5 contenants | 19 formats | 4 |
| Un code sans format prend le contenant par défaut de la bière | L'appli demande au premier membre | 4 |
| Le chargement du catalogue supprime les codes absents des fichiers | Il ajoute seulement, dès qu'un membre existe | 4 |
| Nunito, ancienne palette, textes jusqu'à 11 px | Titan One, Rubik, nouvelle palette, 14 px au minimum | 2 |
| `/` ouvre le scan | `/` est l'accueil, le scan passe sous `/app` | 3 |
| `/health` seul | `/health/ready` en plus, qui réveille la base | 3 |
| `GET /codes/{gtin}` | `POST /me/scans` | 4 |
