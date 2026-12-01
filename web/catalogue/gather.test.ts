import { SCHEMA_PROPERTIES } from '@datagouv/regles-core'
import { describe, expect, it } from 'vitest'
import { gatheredProperties } from './gather.ts'

describe('gatheredProperties', () => {
  it('has one row per property of the contract schema, in its order', () => {
    expect(gatheredProperties.map(property => property.property)).toEqual(
      SCHEMA_PROPERTIES.map(schemaProperty => schemaProperty.property),
    )
  })

  it('shows the description of each property as declared by the schema', () => {
    const descriptions = Object.fromEntries(gatheredProperties.map(property => [property.property, property.description]))
    expect(descriptions['dct:identifier']).toContain('Identifiant unique de la règle')
  })

  it('labels the format of each property in French', () => {
    const formats = Object.fromEntries(gatheredProperties.map(property => [property.property, property.format]))
    expect(formats['cv:thematicArea']).toBe('Solidarité, Fiscalité, Emploi, Retraite, Logement, Culture, Santé, Citoyenneté')
    expect(formats['cprmv:method']).toBe('Publicodes, OpenFisca, Catala, Autre moteur')
    expect(formats.source_openness).toBe('Code ouvert, Code partiellement ouvert, Code fermé')
    expect(formats['dct:source']).toBe('adresse web (URL)')
    expect(formats['dct:title']).toBe('texte')
  })
})
