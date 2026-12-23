# 0015 Des règles de code vérifiées par les outils

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

« Du code propre » ne veut rien dire tant que ce n'est pas écrit et vérifié. Le code sera surtout produit avec Claude, donc relu vite : les outils doivent refuser ce qu'un œil fatigué laisse passer.

## Décision

**Les principes**

1. **Le nom dit l'intention.** Aucun commentaire, aucune abréviation, un mot du vocabulaire de l'appli.
2. **Une fonction fait une chose**, et une classe a une seule raison de changer.
3. **Un état impossible ne se construit pas.** Des types métier plutôt que des `string` et des `int` : `Gtin`, `Rating`, `BeerId`, `MemberId`.
4. **Une règle n'est écrite qu'une fois.** En revanche, deux codes qui se ressemblent par hasard restent séparés : on factorise à la troisième fois.
5. **Le test d'abord**, et sur un bug, le test montre le problème avant la correction.
6. **On supprime** : pas de code mort, pas d'option « au cas où ».

**Côté API**

- Une entité protège ses règles : on appelle `collection.Add(...)`, on ne modifie pas ses champs de l'extérieur.
- Un résultat attendu est un type (« nouvelle bière », « déjà là »). Un refus est une erreur métier avec un code stable. Une exception reste une vraie panne.
- L'heure passe par `TimeProvider`, et chaque appel asynchrone transmet son annulation.

**Côté front**

- Un composant affiche. La logique vit dans un hook ou une fonction pure, testée seule.
- Les données du serveur vivent dans TanStack Query, nulle part ailleurs. Pas de store global.

**Ce qui refuse le code**

| Règle | Outil |
|---|---|
| Sens des dépendances | projets .NET, tests d'architecture, `check:architecture` |
| Avertissements, nullité, style | compilateur et analyseurs .NET, tout avertissement est une erreur |
| Bugs et complexité | `SonarAnalyzer.CSharp`, `oxlint` avec les types |
| Promesse oubliée, `any`, cycle d'imports | `oxlint` avec les types |
| Code mort et dépendance inutile | Knip |
| Code dupliqué | jscpd |
| Tests qui ne testent rien | Stryker sur `Domain`, chaque semaine |

## Alternatives écartées

- **S'appuyer sur la relecture seule** : elle fatigue, et change d'avis.
- **Activer toutes les règles possibles** : trop de bruit, donc des exceptions partout.
- **Une couverture de 100 %** : elle pousse à écrire des tests creux. Un plancher qui monte suffit.

## Conséquences

- Une exception à une règle se déclare à un seul endroit, avec sa raison.
- Un seuil ne se baisse jamais pour faire passer un changement.
- Les détails par zone vont dans `.claude/rules`, pour que Claude les lise au bon moment.
