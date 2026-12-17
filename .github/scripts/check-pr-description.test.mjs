import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findDescriptionIssues } from './check-pr-description.mjs'

describe('findDescriptionIssues', () => {
  it('rejects an empty description or comments only', () => {
    assert.deepEqual(findDescriptionIssues(''), ['La description de la pull request est vide.'])
    assert.deepEqual(findDescriptionIssues('<!-- Consigne -->'), ['La description de la pull request est vide.'])
  })

  it('accepts a code pull request with Description and Vérification', () => {
    const body = `## Contexte

Le tri ne conservait pas l'ordre des fiches.

## Description

Trie les fiches du registre par chemin.

## Vérification

Lancer \`mise run check\`.`
    assert.deepEqual(findDescriptionIssues(body), [])
  })

  it('rejects a code pull request when a required section is missing or empty', () => {
    const body = `## Description

Ajoute le filtrage par organisme.

## Vérification
<!-- Indiquer la commande -->`
    assert.deepEqual(findDescriptionIssues(body), [
      'La section "## Vérification" manque ou est vide.',
    ])
  })

  it('accepts a registration pull request using the referencement template', () => {
    const body = `## Description de l'algorithme

Calcul du quotient familial agricole.

## Liste de contrôle

- [x] Fichier validé`
    assert.deepEqual(findDescriptionIssues(body), [])
  })

  it('ignores headings inside fenced code blocks', () => {
    const body = `## Description

Exemple :

\`\`\`markdown
## Vérification
Texte dans un bloc de code
\`\`\``
    assert.deepEqual(findDescriptionIssues(body), [
      'La section "## Vérification" manque ou est vide.',
    ])
  })
})
