# Décaps' : backlog

> Idées gardées pour après le MVP. Rien ici n'est décidé.

## Espace Outils (idée du 06/11/2026)

Un endroit dans l'appli qui regroupe des petits outils. L'idée vient de l'ancien projet de bière : ce sont des calculs que les jeunes cherchent souvent à faire.

- **Estimer son alcoolémie.** Je note ce que j'ai bu (une bière de ma collection, la quantité, l'heure) et l'appli estime mon taux d'alcool.
- **Prévention.** Des repères et des conseils autour de ce calcul.
- **Rapport qualité-cuite.** Comparer la rentabilité d'une bière : son prix par rapport à sa quantité d'alcool.

À trancher avant de le construire :

1. **Alcoolémie.** Le résultat reste une estimation. L'appli ne doit jamais laisser entendre qu'on peut conduire.
2. **Rentabilité.** Ce calcul va contre la règle « rien qui pousse à boire ». La loi Évin encadre aussi la communication sur l'alcool. C'est une hypothèse à faire vérifier, pas un avis juridique.
3. **Données.** Le poids et la consommation touchent à la santé. Hypothèse : le calcul reste sur le téléphone, sans rien envoyer au serveur.
4. **Prix.** Le catalogue n'a pas de prix. Il faut les demander au membre, ou trouver une source.

## Inciter à enrichir le catalogue (idée du 06/11/2026)

> Le bonus de découverte et les corrections proposées par les membres sont passés dans le [plan](PLAN.md#2-décisions-prises) le 23/12/2026.

Trouver un système qui donne envie d'ajouter de nouvelles bières au catalogue et d'y rentrer les bonnes informations.

À trancher avant de le construire :

1. **Qualité.** Il faut valoriser une fiche juste, pas seulement une fiche ajoutée, sinon on aura des fiches bâclées.
2. **Contrôle.** Comment savoir qu'une fiche est juste : l'admin, ou la confirmation d'autres membres.
3. **Règle de base.** Récompenser la variété, jamais la quantité bue.

## Succès (idée du 23/12/2026)

Donner de l'XP pour une première fois, comme le premier scan ou le premier ami suivi. Adrien n'est pas sûr de l'idée : à revoir après l'essai du barème. La règle reste la même, rien qui pousse à boire.

## Stocker et modérer les photos de bières (décision du 23/12/2026)

> Réglé le même jour : les photos du catalogue sont faites par nous, voir [ARCHITECTURE.md](ARCHITECTURE.md#7-les-photos).

**Décidé** : l'appli montre de vraies photos de bières, celles du catalogue ou celles des membres. Il faut donc les stocker, alors que le plan prévoyait de ne garder aucune photo de bière.

Le format, la taille, le coût et la visibilité ont maintenant une réponse proposée dans [ARCHITECTURE.md](ARCHITECTURE.md#7-les-photos). La modération à grande échelle reste pour plus tard. Les questions de départ :

1. **Format et taille.** Choisir un format d'image, une taille maximale et le nombre de versions gardées (vignette, grande photo).
2. **Coût.** Trouver un stockage qui coûte peu, avec une limite de dépense.
3. **Tri du catalogue.** Les photos d'Open Food Facts sont inégales. Sur 141 bières regardées à l'œil, environ 4 sur 10 ont d'abord une photo de pack.
4. **Modération.** Vérifier, signaler et retirer une photo de membre.
5. **Visibilité.** Décider si les amis voient la photo du membre ou celle du catalogue.
6. **Licence.** Plus rien d'Open Food Facts en production. Les logos et les étiquettes restent aux marques.
