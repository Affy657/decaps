# 0004 Cloud Run et Firebase Hosting, sur la même adresse

- Statut : Acceptée
- Date : 2026-11-05

## Contexte

Une seule personne exploite l'appli, et elle connaît déjà cet hébergement par Movie Picker.

## Décision

Le front sur Firebase Hosting, l'API sur Cloud Run en Belgique, l'API servie sous `/api` à la même adresse que le front. L'infrastructure est écrite en Terraform. Pousser ne déploie rien.

## Alternatives écartées

- **Un serveur loué au mois** : toujours réveillé, mais payant, et à maintenir soi-même.
- **Une recette permanente** : une version sans trafic et une copie de la base suffisent à cette taille.

## Conséquences

- Firebase Hosting ne transmet à l'API que le cookie nommé `__session`.
- En attendant le nom de domaine, l'appli vit sur l'adresse gratuite de Firebase. **Changer d'adresse oblige à réinstaller l'appli** : le domaine se choisit donc avant d'inviter les amis.
