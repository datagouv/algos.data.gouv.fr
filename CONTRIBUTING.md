# Contribuer

Ce document décrit les règles d'équipe pour les issues, les pull requests, la revue et la CI sur ce dépôt. L'outillage local est documenté dans [docs/mise.md](docs/mise.md) et la stratégie de test dans [docs/tests.md](docs/tests.md).

## Issues, labels et tableau de suivi

On ouvre d'abord une issue pour les sujets importants, les évolutions qui touchent au cœur du domaine et les cadrages, afin d'en discuter et de les affiner avant de coder. Un correctif léger ou une tâche de maintenance ciblée peut ouvrir une pull request directement.

À la création d'une issue, GitHub propose quatre formulaires guidés dans `.github/ISSUE_TEMPLATE/` (incident, évolution, cadrage, proposition d'algorithme à référencer) ainsi que l'issue vierge pour les notes rapides.

On suit l'avancement sur le tableau [Equipe RaC](https://github.com/orgs/datagouv/projects/16), dont les automatisations ajoutent les nouvelles issues et mettent à jour l'état quand une pull request est liée (`Closes #<numéro>`) puis fusionnée. On utilise les jalons (`Milestone`) pour regrouper les livrables et les relations de sous-issues ou de blocage (`Blocked by`) pour rendre visibles les dépendances.

Les labels classent les issues selon trois axes :

- zone du dépôt : `contract`, `core`, `data`, `engines`, `infra`, `sites`, `web` ;
- nature : `bug`, `cadrage`, `documentation` ;
- statut et ouverture : `waiting`, `good first issue`, `help wanted`.

## Commits

Les messages de commit suivent [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/) en anglais, au présent impératif et en minuscule après les deux-points (`type(scope): subject`). Chaque commit regroupe un changement atomique.

## Pull requests

Une pull request couvre un périmètre réduit (idéalement 300 à 600 lignes) avec un titre au format Conventional Commit : ce titre devient le sujet du commit de squash sur `main` et passe par le workflow `pr-title`.

Pour structurer la description, quatre gabarits sont disponibles dans `.github/PULL_REQUEST_TEMPLATE/` :

- `feature.md` pour `feat`, `refactor` et `perf` ;
- `fix.md` pour `fix` ;
- `maintenance.md` pour `build`, `chore`, `ci`, `docs`, `revert`, `style` et `test` ;
- `referencement.md` pour l'ajout ou la mise à jour d'une fiche dans `data/`.

En ligne de commande, `gh pr create --template feature.md` charge le gabarit choisi. Depuis l'interface web GitHub, on ajoute `?template=feature.md` à l'adresse de création de la pull request ; sans paramètre, `.github/pull_request_template.md` pré-remplit les rubriques minimales (`Description` et `Vérification`).

Le workflow `pr-description` contrôle, hors brouillons et bots, que la description contient au moins `## Description` et `## Vérification` (ou `## Description de l'algorithme` et `## Liste de contrôle` pour une fiche), sans imposer d'ordre strict aux autres sections.

Le workflow `auto-assign` assigne automatiquement l'auteur à l'ouverture ou à la sortie de brouillon d'une pull request issue du dépôt. On fusionne les pull requests en squash ; l'option d'auto-merge permet d'armer la fusion dès l'approbation en attendant la fin de la CI.

## Revue de code et propriété des dossiers

Toute fusion sur `main` requiert une approbation et la résolution des fils de revue ouverts. Le fichier `.github/CODEOWNERS` sollicite automatiquement les relecteurs par zone :

- `contract/` et `data/` : `@qloridant` ;
- `web/`, `sites/` et `elements/` : `@ShallowRed` ;
- `core/`, `docs/`, `engines/` et le reste du dépôt : `@ShallowRed` et `@qloridant`.

Quand la règle d'approbation par propriétaire est active sur `main`, un administrateur du dépôt peut utiliser le contournement prévu par le ruleset en cas d'indisponibilité d'un propriétaire.

## Tests, CI et dépendances

Les tests sont livrés dans les pull requests qui introduisent ou modifient un comportement (voir [docs/tests.md](docs/tests.md)). Les contrôles `pr-title`, `check` (`mise run check`) et `e2e` (`mise run test:e2e`) bloquent la fusion sur `main`, et chaque nouveau push sur une pull request annule les exécutions précédentes.

Dependabot ouvre chaque semaine des pull requests groupées pour les dépendances npm et GitHub Actions (`.github/dependabot.yml`, délai de 7 jours). On relit les notes de version sur les montées majeures et on fusionne dès que la CI est verte.

## Décisions d'architecture

Les décisions d'architecture sont consignées dans `docs/decisions/` au format [ADR](https://adr.github.io/), en amont ou dans la pull request qui les met en œuvre.

## Langues

On rédige en anglais le code, les commentaires de code, les messages de commit, les titres de pull request et le vocabulaire du domaine partagé au niveau européen. On rédige en français les issues, les descriptions de pull request, la documentation et le vocabulaire administratif spécifique à la France.
