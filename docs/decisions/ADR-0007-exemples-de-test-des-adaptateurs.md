---
status: proposed
date: 2026-12-22
decision-makers: équipe du registre
---
# Tester les adaptateurs de moteur sur une petite règle compilée, gardée dans le dépôt

## Contexte et problème

Un adaptateur de moteur (`engines/<moteur>`) convertit des valeurs entre JSON et les types du moteur : on le teste sur du code que ce moteur produit et sur son runtime, la bibliothèque dont ce code a besoin. Certains moteurs, comme Catala, livrent leur runtime uniquement avec le code compilé. La vérification commune (`mise run check`) est obligatoire pour fusionner une PR.

Comment tester un adaptateur contre du code réel, avec une suite de tests fiable en local et en CI ?

## Décision

Les tests d'un adaptateur exécutent une petite règle écrite pour eux, avec un champ pour chaque type que l'adaptateur convertit. Le dépôt contient la source de cette règle, sa version compilée et, quand le moteur ne le publie pas comme un paquet, le runtime de la même version. Le code de l'adaptateur (`src/`) reçoit la cible de son appelant et ne nomme aucune administration.

### Conséquences

- Positive, parce que les tests passent sans réseau, sans dépôt extérieur et sans compilateur.
- Positive, parce que la règle couvre chaque type que l'adaptateur accepte en entrée, et qu'on lit la valeur attendue dans le test.
- Négative, parce que le dépôt contient du code généré et une copie du runtime, à mettre à jour quand on suit une nouvelle version du moteur.
- Négative, parce que ces tests ne disent pas si la règle publiée par une administration s'exécute avec l'adaptateur.

## Options considérées

- Petite règle compilée et versionnée avec le runtime : option proposée.
- Règles d'une administration téléchargées à un commit figé : une PR sans rapport avec l'adaptateur est bloquée si le dépôt extérieur disparaît, et les types que ces règles n'emploient pas restent sans test.
- Règle compilée d'une administration versionnée dans le dépôt : ajoute plusieurs milliers de lignes, propres à une administration.
- Sous-module Git vers le dépôt d'une administration : déconseillé par la documentation de `git worktree`, alors que le dépôt est utilisé avec plusieurs worktrees.
- Compilation de la petite règle dans la CI : demande d'installer la chaîne de compilation du moteur dans la CI et sur chaque poste.
- Mocks des objets du moteur : reproduisent ce que leur auteur suppose du runtime, y compris ses erreurs.

## Confirmation

Les tests de l'adaptateur passent réseau coupé. Quand une PR change la petite règle, le relecteur vérifie à la main que la version compilée a été produite de nouveau, avec la commande de [docs/tests.md](../tests.md). Il vérifie aussi l'absence de nom d'administration dans `engines/<moteur>/src/`.

## Questions ouvertes

- Où vérifie-t-on que les règles publiées par les administrations s'exécutent avec l'adaptateur : dans un job de CI distinct de la vérification commune, ou avec la vérification des fiches du registre ?
