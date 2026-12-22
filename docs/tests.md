# Tests

`mise run check` lance, en local comme en CI, le lint, la vérification des types, les tests unitaires et la génération des deux sites. La génération échoue sur une fiche invalide ou en double et sur une route mal déclarée : elle vérifie le parcours d'une fiche de `data/` jusqu'à ses pages.

On écrit un test unitaire pour une logique qui a des branches, comme la validation des fiches dans `core`, les presenters de `web/catalogue/` ou les refus de `web/modules/view-routes.ts`. Le test vérifie ce qu'une personne observe, par exemple un message d'erreur et le fichier qu'il nomme, et il échoue quand on retire le code qu'il vérifie.

Les tests de `engines/catala` vérifient que l'adaptateur convertit correctement entre JSON et le code réellement produit par Catala. Ils exécutent une petite règle écrite pour eux, `engines/catala/tests/catala/witness.catala_en`, qui contient un champ pour chaque type que l'adaptateur convertit. Le même dossier contient `witness.py`, que Catala 1.2.0 produit à partir de cette règle, et le runtime de cette version (`catala_runtime.py` et `dates.py`, copiés du dépôt [CatalaLang/catala](https://github.com/CatalaLang/catala/tree/1.2.0/runtimes/python/src/catala) sous licence Apache 2.0).

Après un changement de la règle, on la compile de nouveau dans ce dossier avec Catala, installé par `opam install catala.1.2.0` :

```sh
catala python -O --no-stdlib witness.catala_en
```
