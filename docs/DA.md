# Décaps' : la direction artistique

> « Mousse et capsules », validée par Adrien le 23/12/2026 avec la maquette complète : « il y a absolument tout à garder ».

- **Maquette** : [canevas en ligne](https://claude.ai/artifact/5ZpGLjLFhgGCCZb4V1RyKc), 96 écrans. C'est la référence des écrans.
- **Images** : une planche par page dans [maquettes/mousse-et-capsules](maquettes/mousse-et-capsules).
- **Tracés exacts** (bord cranté, mousse, icônes) : `maquettes/mousse-et-capsules/sources`, surtout `lib4.py`, `foam.py` et `s0.py`.

## L'idée

L'écran est un verre de bière. La mousse porte le titre, la bière porte la collection, la capsule signe l'appli.

![Les règles de la DA](maquettes/mousse-et-capsules/regles.webp)

## Couleurs

| Rôle | Valeur |
|---|---|
| Bière, fond des écrans | dégradé de `#FFCB24` à `#FFB400` |
| Bière ambrée, fond de la fiche | dégradé de `#FFB02E` à `#F2851A` |
| Jaune des boutons et des chiffres | `#FFC414` |
| Mousse | `#FFF7E3`, ombre `#F6DDA6` |
| Capsule, texte, bouton principal | `#2E1207` |
| Cœur, supprimer, erreur | `#D92B1E` |
| Blondes | `#FFD23F` |
| Ambrées | `#F28A1E` |
| Blanches | `#FFF1CC` |
| Rouges | `#C9281E` |
| Brunes | `#5A2A14` |
| Noires | à fixer, la maquette les montre dans les formulaires |

Jamais de rose ni de bleu en fond.

## Lettres

- **Titan One** : titres, chiffres, boutons.
- **Rubik** : tout le reste, jamais sous 14 px.
- Le grand titre d'un moment fort a un contour blanc et une ombre, comme un autocollant.

## Les briques

- **Cadre cranté** : le même pour toutes les bières. Une photo détourée se pose sur la couleur de la bière. Une photo de membre pas encore retouchée remplit le cadre. Depuis le 23/12/2026, toutes les photos du catalogue sont détourées par nous.
- **Capsule** : ronde et crantée. Elle porte un chiffre, une lettre ou une icône, jamais la photo de la bière.
- **Bandeau de mousse** : en haut pour le titre, en bas pour le détail ou une question.
- **Mousse en boules serrées** : seulement après un scan ou un niveau gagné. Les formes molles sont à éviter, elles font « sauce ».
- **Boutons** : contour blanc de 5 px et ombre nette de 3 px. Brun pour l'action principale, blanc pour l'autre, rouge pour supprimer.
- **Cible tactile** : 44 px au minimum.

## Mouvement

- **Après un scan**, environ 2 secondes : la capsule tremble, saute, la mousse gonfle, la bière se colle, la capsule retombe et devient « 47e bière ».
- **Chargement** : les cadres se remplissent de bière.
- **Moins d'animations** : si le téléphone le demande, l'écran arrive fini.

## Droit ou penché

Les listes sont toujours droites. Une seule chose penche par écran, de 8 degrés au plus.

## À éviter

Petits dessins mignons, fond bleu ou rose, page toute en capsules, texte qui pousse à boire.

## Choix d'écran validés avec la maquette

- **Fiche** : la note passe devant tant que la bière n'est pas notée. Ensuite, les amis viennent d'abord.
- **Note** : une étoile vaut un, la retoucher vaut une demie, « Retirer » efface.
- **Suppression** : une feuille liste les formats, avec « Supprimer toute la bière » en bas.
- **Classement** : des piles de capsules aux couleurs des bières.
- **« Taper le code »** remplace « Saisir le code ». Il accepte 8 ou 13 chiffres.
- **Après un scan**, le bouton principal est « Voir ma collection », jamais « Scanner une autre bière », pour ne pas inciter à enchaîner.
- **La case 18 ans** est vide au départ.
- **Un format n'est présélectionné** que s'il est déjà connu.
- **Si une suppression fait baisser le niveau**, l'appli le dit.

## Du dessin au code

Les tracés de la maquette sont des fonctions Python, dans `maquettes/mousse-et-capsules/sources`.

| Brique | Où est son tracé | Dans le code |
|---|---|---|
| Couleurs, ombres, contours | `lib4.py` | `tokens.css`, un seul `light-dark()` par rôle |
| Titan One et Rubik | en-tête de `lib4.py` | à héberger avec l'appli |
| Cadre cranté | `crownrect` et `frame` dans `lib4.py` | nouveau, un masque réutilisé partout |
| Capsule | `crown` et `cap` dans `lib4.py` | nouveau, base des pastilles et des compteurs |
| Bandeau de mousse | `foam` et `foamup` dans `lib4.py` | nouveau, un dessin étiré |
| Mousse en boules | `foam.py` | nouveau, un seul dessin exporté |
| Boutons, champs, feuille, étoiles | `cta`, `field`, `sheet` | faire évoluer `Button`, `Field`, `Sheet`, `StarRating` |

## Ce qui a été refusé en chemin

Utile pour ne pas y revenir.

- Une DA **sérieuse ou abstraite**, et une DA **trop sage** : « trop ennuyeux, trop basique ».
- Les **bières dessinées** : elles ne ressemblent pas aux vraies.
- Une collection **penchée ou en désordre** : elle reste droite et bien rangée.
- Des **capsules à la place des photos** : on n'y reconnaît plus les bières.
- Une **mousse molle** derrière la bière : elle fait « sauce ».

## Ce qui manque à la maquette

Relevé le 23/12/2026 en comparant les écrans au modèle de données. Rien de bloquant, à dessiner au moment de l'étape concernée.

| Manque | Choix par défaut |
|---|---|
| Le profil a 5 capsules de couleur, sans les noires | Ajouter une sixième capsule |
| Les écrans comptent le niveau en formats (« encore 5 formats ») | « Encore 40 XP », et « +10 XP » après un scan |
| Aucun écran ne montre qui me suit | Un compteur et une liste, sur le modèle des membres suivis |
| Actualité ne distingue pas une découverte | Une capsule spéciale sur la bière |
| « Mettre ma photo » sur la fiche | À retirer, les photos sont gérées par nous |
| L'écran « Données bières » crédite Open Food Facts | À retirer, le catalogue est le nôtre |
| Les écrans « Analyse », « C'est laquelle ? », « Photo non reconnue » et « Limite de photos » supposent une IA dans l'appli | À retirer. « Vérifie la fiche » ne garde que le nom et le format |
| « Lien envoyé » et « Lien expiré » | Un champ pour taper le code à 6 chiffres |
| Rien pour la bêta privée | Un message sur l'accueil |
| La photo d'une bière inconnue cadre l'étiquette | Cadrer la bière entière, pour pouvoir la détourer |
| Un membre ne peut pas proposer un changement sur une fiche | Un bouton « Proposer un changement » |
| L'admin ne peut pas changer la photo d'une fiche | Un bouton sur « Corriger la fiche » |
| L'admin ne peut pas dire qu'un code est celui d'un pack, ni le détacher d'une bière | Une liste des codes sur « Corriger la fiche » |
| « Pas la bonne ? » n'arrive nulle part côté admin | Une section « Codes contestés » sur « À vérifier » |
