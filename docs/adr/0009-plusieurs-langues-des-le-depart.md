# 0009 Plusieurs langues dès le départ

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

L'appli commence en français, mais doit pouvoir parler d'autres langues sans réécriture. Aujourd'hui, les écrans lisent directement `fr.ts`, et le **style** d'une bière est un texte français rangé en base.

## Décision

**La règle : la base et l'API rangent des codes, jamais des phrases. Seul le front parle une langue.**

- **Français et anglais dès le premier écran.** Une langue est un fichier de textes, typé sur le français : un texte manquant ne compile pas. Le téléphone ne charge que la sienne.
- **Style, couleur, format et pays** deviennent des listes fermées de codes. Le nom et la marque d'une bière ne se traduisent pas.
- **Erreurs** : l'API renvoie un code stable, le front le traduit. Un test vérifie que chaque code a son texte dans chaque langue.
- **Nombres, dates, pluriels et noms de pays** passent par `Intl`, fourni par le navigateur. Les dates sont en UTC dans la base.
- **La langue** est celle du téléphone, puis celle choisie dans les réglages. Elle est rangée avec le profil, pour les emails et l'aperçu du lien.
- **Les adresses** sont en anglais et ne changent pas de langue : `/privacy`, `/legal`.
- **Aucun texte dessiné dans une image**, et chaque brique supporte un texte 40 % plus long.

## Alternatives écartées

- **i18next, Lingui, FormatJS, Paraglide** : utiles avec des traducteurs ou des dizaines de langues. Ici, un fichier typé suffit, comme sur Movie Picker, sans dépendance de plus.
- **Français seul, traduction plus tard** : c'est justement la réécriture à éviter.
- **Traduire les fiches de bières en base** : inutile, tout ce qui se traduit est un code.

## Conséquences

- Chaque texte s'écrit deux fois. Claude rédige l'anglais en même temps.
- Titan One couvre toutes les langues européennes en alphabet latin, mais ni le grec, ni le cyrillique, ni l'arabe.
- La liste des styles est à nettoyer : 24 aujourd'hui, dont « Blonde » ou « Brune », qui sont des couleurs.
- L'âge légal dépend du pays, pas de la langue. La règle reste 18 ans.
