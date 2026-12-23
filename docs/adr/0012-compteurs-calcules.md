# 0012 L'XP, le niveau et le classement calculés à la lecture

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Le barème de l'XP sera ajusté à l'usage. Un total rangé en base devient faux au premier changement, ou à la première suppression mal gérée.

## Décision

Aucun total n'est rangé. XP, niveau, nombre de bières et classement se calculent à partir de la collection et des ajouts vérifiés. Le barème vit à un seul endroit du code.

## Alternatives écartées

- **Ranger les totaux** : plus rapide à grande échelle, mais il faut les réparer.
- **Un journal de chaque gain d'XP** : utile pour un historique que personne ne demande.

## Conséquences

- Changer le barème recalcule le niveau de tout le monde : on évite de baisser une valeur après l'ouverture.
- À revoir si un classement devient lent. À quelques milliers de lignes, ce n'est pas le cas.
