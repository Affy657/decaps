# 0014 Un projet Claude, avec les règles dans le dépôt

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Tout se passe aujourd'hui dans une seule longue conversation. Elle se résume, oublie, et mélange produit, design et code.

## Décision

**Le dépôt porte ce qu'il faut savoir. Le projet Claude porte l'environnement.**

- **Dans le dépôt** : `AGENTS.md` court, des règles par zone dans `.claude/rules` (front, design, langues, API, catalogue), et trois procédures dans `.claude/skills` : mener une étape, vérifier l'appli en vrai, traiter une salve de photos.
- **Un projet Claude Code « Décaps' »** : le dépôt, quelques instructions, sa mémoire, et un environnement en ligne avec .NET 10 et les navigateurs de test.
- **Un sujet, une conversation**, sur sa propre branche.

| Où | Quoi |
|---|---|
| En ligne | Le code et ses tests |
| Sur le PC | Les photos, les essais sur téléphone, les déploiements |

## Alternatives écartées

- **Un projet classique de claude.ai** : il range des discussions et des fichiers, sans lien avec le dépôt.
- **Tout garder sur le PC** : possible, mais le PC doit rester allumé et l'environnement est à refaire à la main.

## Conséquences

- Les projets Claude Code sont en bêta publique. Rien d'important ne vit seulement dedans.
- L'environnement en ligne ne lit pas `.claude/settings.json`, et ses variables sont visibles : **aucun secret dedans**.
- Il faut autoriser `cdn.playwright.dev`, et vérifier que toute la vérification passe en ligne.
- Un fil en ligne travaille sur une branche. La fusion dans `master` reste notre geste.
