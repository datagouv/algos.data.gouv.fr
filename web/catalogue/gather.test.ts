import { SCHEMA_PROPERTIES } from '@datagouv/algos-core'
import { describe, expect, it } from 'vitest'
import { optionalGatheredProperties, requiredGatheredProperties } from './gather.ts'

describe('requiredGatheredProperties', () => {
  it('has one row per required property of the contract schema, in its order', () => {
    expect(requiredGatheredProperties.map(property => property.property)).toEqual(
      SCHEMA_PROPERTIES.filter(schemaProperty => schemaProperty.required).map(schemaProperty => schemaProperty.property),
    )
  })

  it('shows the description of each property as declared by the schema', () => {
    const descriptions = Object.fromEntries(requiredGatheredProperties.map(property => [property.property, property.description]))
    expect(descriptions['dct:identifier']).toContain('Identifiant unique de la règle')
  })

  it('labels the format of each property in French', () => {
    const formats = Object.fromEntries(requiredGatheredProperties.map(property => [property.property, property.format]))
    expect(formats['cv:thematicArea']).toBe('Solidarité, Fiscalité, Emploi, Retraite, Logement, Culture, Santé, Citoyenneté')
    expect(formats['cprmv:method']).toBe('Publicodes, OpenFisca, Catala, Autre moteur')
    expect(formats.source_openness).toBe('Code ouvert, Code partiellement ouvert, Code fermé')
    expect(formats['dct:source']).toBe('adresse web (URL)')
    expect(formats['dct:title']).toBe('texte')
  })
})

describe('optionalGatheredProperties', () => {
  it('has one row per optional property of the contract schema, in its order', () => {
    expect(optionalGatheredProperties.map(property => property.property)).toEqual(
      SCHEMA_PROPERTIES.filter(schemaProperty => !schemaProperty.required).map(schemaProperty => schemaProperty.property),
    )
  })

  it('keeps every property of the schema in exactly one of the two tables', () => {
    const partitioned = [
      ...requiredGatheredProperties,
      ...optionalGatheredProperties,
    ].map(property => property.property).sort()
    expect(partitioned).toEqual(SCHEMA_PROPERTIES.map(schemaProperty => schemaProperty.property).sort())
  })
})
