---
status: proposed
date: 2026-12-16
decision-makers: équipe du registre
---
# Tester les adaptateurs de moteur contre des règles externes épinglées

## Contexte et problème

Un adaptateur de moteur (`engines/<moteur>`) doit être testé contre du code réellement produit par ce moteur, afin de vérifier la conversion des types et les erreurs d'exécution sur le runtime réel. Certains moteurs livrent leur runtime uniquement avec le code compilé (le paquet `catala-runtime` est retiré de PyPI par ses auteurs, au profit de `clerk`), et ce dépôt ne compile pas les règles des administrations.

Comment tester un adaptateur contre du code réel sans copier celui d'une administration dans le dépôt du registre, tout en gardant la suite de tests fiable en local et en CI ?

## Décision

Les tests d'un adaptateur exécutent des règles réelles décrites comme une donnée (adresse HTTPS du dépôt, hash complet de commit, dossier de l'artefact et cas attendus), téléchargées au premier lancement puis mises en cache localement. Le code source de l'adaptateur (`src/`) reçoit la cible de son appelant et reste indépendant de la provenance des règles et du réseau.

### Conséquences

- Positive, parce que les tests exercent le runtime réel et des règles réelles, ce qui révèle des défauts de runtime qu'un mock masque (comme le constructeur de date cassé en Catala 1.2).
- Positive, parce qu'aucun fichier généré par un compilateur ni aucun code propre à une administration n'entre dans le dépôt du registre, et que l'épinglage sur un hash complet isole les tests des commits ultérieurs du dépôt source.
- Négative, parce que le premier lancement dans un clone neuf et chaque exécution de la CI dépendent du réseau et de la disponibilité du dépôt externe cité.
- Négative, parce que si ces tests tournent dans la vérification commune à toutes les PR, l'indisponibilité ou le retrait d'un dépôt externe bloque aussi les PR hors de `engines/`.

## Options considérées

- Téléchargement d'exemples épinglés sur un hash complet, mis en cache localement : option proposée.
- Versionner la règle compilée d'une administration dans le dépôt : introduit plusieurs milliers de lignes de code généré et du code propre à une administration dans le dépôt du registre.
- Versionner une petite règle générique compilée (hors administration) avec son runtime : rend les tests indépendants du réseau et de tout dépôt tiers, mais introduit du code généré et un runtime dans le dépôt, ou oblige à installer la chaîne de compilation du moteur.
- Sous-module Git vers le dépôt d'une administration : déconseillé par la documentation de `git worktree`, alors que le dépôt est utilisé avec plusieurs worktrees.
- Mocks des objets du moteur : laissent passer les comportements propres au runtime réel d'une version donnée du compilateur.

## Confirmation

Les tests de l'adaptateur refusent une définition d'exemple mal formée (adresse non HTTPS, hash incomplet, chemin sortant du dossier) avant tout téléchargement, en erreur. Le relecteur vérifie à la main l'absence de fichier généré par un moteur et l'absence de nom d'administration dans `engines/<moteur>/src/`.

## Questions ouvertes

- Les tests qui téléchargent un dépôt externe restent-ils dans la vérification commune à toutes les PR, ou dans un job CI dédié à `engines/` (et planifié) afin de ne pas bloquer le reste du dépôt en cas d'indisponibilité externe ?
- Si un dépôt externe devient indisponible ou est retiré, l'équipe préfère-t-elle basculer vers un dépôt miroir sous `datagouv` ou vers une petite fixture générique compilée dans le dépôt ?
