# 0008 Google ou un code par email, avec une session gérée par l'API

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Un lien de connexion reçu par email s'ouvre dans Safari, pas dans l'appli installée sur iPhone. Firebase Auth ne servirait plus qu'à fabriquer des jetons.

## Décision

Deux façons de se connecter : Google, ou un code à 6 chiffres envoyé par Resend. La session est rangée en base, et le téléphone ne porte qu'un cookie `__session` illisible par la page.

Pour Google, le retour passe par un **code à usage unique**, que l'appli échange contre sa session. Seul l'écran qui a lancé la connexion peut l'échanger. Ce trajet marche quelle que soit l'adresse de l'API.

## Alternatives écartées

- **Firebase Auth** : un service de plus, sans apport ici.
- **Mot de passe** : à stocker, à réinitialiser, à protéger.
- **Jeton gardé par le front** : lisible par un script de la page, et impossible à annuler tout de suite.

## Conséquences

- Sur iPhone, Google s'ouvre dans une autre fenêtre et peut ne pas revenir dans l'appli. Le code par email n'a pas ce défaut.
- Sans nom de domaine vérifié, Resend n'écrit qu'à l'adresse du compte. Le domaine est donc nécessaire avant d'inviter les amis.
