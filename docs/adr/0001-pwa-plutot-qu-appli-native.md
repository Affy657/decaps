# 0001 Une PWA plutôt qu'une appli native

- Statut : Acceptée
- Date : 2026-11-05, complétée le 2026-12-24

## Contexte

L'appli doit marcher sur Android et sur iPhone, sans store, avec une seule personne pour la développer. Le scan est validé sur Android. Aucun iPhone n'est disponible avant la fin du développement.

## Décision

Une PWA en React, installable sur l'écran d'accueil. **On part du principe que l'iPhone fonctionne, et on l'essaie avant la bêta.**

Ce qui permet de le supposer :

- La caméra marche dans une appli installée sur iPhone depuis iOS 13.4 ([WebKit 185448](https://bugs.webkit.org/show_bug.cgi?id=185448), corrigé).
- Le lecteur prévu pour l'iPhone, ZXing, a été essayé le 24/12/2026 sur 147 photos de bières d'Open Food Facts, prises pour la plupart au téléphone. 24 montrent un code-barres entier : il en lit 17 du premier coup, 20 en penchant l'image de 8 degrés, et aucun mauvais code n'est sorti.

Trois filets, dans l'ordre :

1. la caméra en direct, avec des essais sur l'image penchée ;
2. **une photo du code**, prise par l'appareil photo du téléphone, puis lue par le même moteur ;
3. le code tapé à la main.

## Alternatives écartées

- **Appli native** (React Native, .NET MAUI, Flutter) : meilleure sur iPhone, mais il faut passer par les stores, un compte Apple payant, et refaire le front.
- **Capacitor dès maintenant** : c'est la porte de sortie si l'iPhone bloque. Il emballe le même code React dans une vraie appli, donc rien ne presse.

## Conséquences

- **ZXing ne lisait pas en vidéo sur le OnePlus 13R le 04/11/2026.** L'essai sur photos dit que le moteur sait lire, pas que la vidéo est réglée. Adrien peut le vérifier sur son Android, en forçant ce moteur.
- Dans une appli installée, l'iPhone redemande l'accès à la caméra à chaque ouverture ([WebKit 327237](https://bugs.webkit.org/show_bug.cgi?id=327237), ouvert le 12/10/2026).
- Changer d'adresse a longtemps coupé cette autorisation ([WebKit 215884](https://bugs.webkit.org/show_bug.cgi?id=215884)). L'écran de scan garde donc la même adresse et la même caméra d'une bière à l'autre.
- Un second moteur libre, ZBar, lit un code de plus sur ces photos et en rate quatre. On ne l'ajoute que si ZXing ne suffit pas.
