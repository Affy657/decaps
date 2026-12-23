# 0010 Un design system dans le code, sans Storybook

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

La DA « Mousse et capsules » est validée sur 96 écrans. Sans règles vérifiées, les écrans vont dériver un par un.

## Décision

Trois étages : les **jetons** (`tokens.css`), les **briques** (`shared/components`), puis les écrans, qui assemblent des briques.

- **La maquette** fait foi pour un écran pas encore construit. **Le code** fait foi dès qu'une brique existe.
- **La page `/design`** montre chaque brique : tous ses états, en clair et en sombre, avec un texte long, dans les deux langues.
- **`docs/design-system.md`** dit quand utiliser chaque brique, ses variantes et ce qu'elle garantit pour l'accessibilité. Il change dans le même commit que la brique.

Ce que la vérification refuse :

- une valeur en dur dans une feuille de style ;
- une brique absente de `/design` ;
- un contraste trop faible entre un texte et son fond, en clair ou en sombre ;
- un écart avec les captures de référence de `/design`, prises dans une image Docker pour être identiques partout.

## Alternatives écartées

- **Storybook** : un second outil à construire et à tenir à jour, pour ce que fait déjà `/design`.
- **Une bibliothèque de composants** : la DA est trop particulière, et le navigateur fournit déjà les fenêtres modales.
- **Tenir la maquette à jour après le code** : deux vérités, donc une fausse.

## Conséquences

- Une capture de référence se met à jour à la main quand le changement est voulu.
- `DA.md` garde l'intention, `design-system.md` décrit ce qui existe.
