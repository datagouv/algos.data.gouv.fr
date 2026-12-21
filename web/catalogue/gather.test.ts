import { RECORD_SCHEMA } from '@datagouv/algos-core'
import { describe, expect, it } from 'vitest'
import { optionalGatheredProperties, requiredGatheredProperties } from './gather.ts'

describe('gathered schema properties', () => {
  it('partitions every property of the record schema between required and optional, in schema order', () => {
    const schemaProperties = Object.keys(RECORD_SCHEMA.properties)
    const requiredSet = new Set<string>(RECORD_SCHEMA.required)

    expect(requiredGatheredProperties.map(property => property.property)).toEqual(
      schemaProperties.filter(name => requiredSet.has(name)),
    )
    expect(optionalGatheredProperties.map(property => property.property)).toEqual(
      schemaProperties.filter(name => !requiredSet.has(name)),
    )
  })

  it('keeps the description of each property as declared by the schema', () => {
    const descriptions = Object.fromEntries(requiredGatheredProperties.map(property => [property.property, property.description]))
    expect(descriptions['dct:identifier']).toContain('Identifiant unique de la règle')
  })

  it('labels each property format in French', () => {
    const formats = Object.fromEntries([
      ...requiredGatheredProperties,
      ...optionalGatheredProperties,
    ].map(property => [property.property, property.format]))

    expect(formats['dct:identifier']).toBe('texte')
    expect(formats['dct:source']).toBe('adresse web (URL)')
    expect(formats['cprmv:validFrom']).toBe('date')
    expect(formats['dct:title']).toBe('objet')
    expect(formats['dct:subject']).toBe('liste')
    expect(formats['cprmv:isBasedOn']).toBe('liste')
    expect(formats.input_schema).toBe('objet')
    expect(formats.sample_input).toBe('objet')
  })

  it('lists the allowed values of each enum property in French, other formats have none', () => {
    const byProperty = (name: string) => requiredGatheredProperties.find(property => property.property === name)
    expect(byProperty('cv:thematicArea')?.format).toBe('choix parmi')
    expect(byProperty('cv:thematicArea')?.formatValues).toEqual([
      'Solidarité',
      'Fiscalité',
      'Emploi',
      'Retraite',
      'Logement',
      'Culture',
      'Santé',
      'Citoyenneté',
      'Éducation',
      'Sport',
    ])
    expect(byProperty('cprmv:method')?.formatValues).toEqual([
      'Publicodes',
      'OpenFisca',
      'Catala',
      'Autre moteur',
    ])
    expect(byProperty('source_openness')?.formatValues).toEqual(['Code ouvert', 'Code partiellement ouvert', 'Code fermé'])
    expect(byProperty('dct:source')?.formatValues).toBeUndefined()
  })

  it('carries the examples declared by the schema, as strings', () => {
    const byProperty = (name: string) => [
      ...requiredGatheredProperties,
      ...optionalGatheredProperties,
    ].find(property => property.property === name)

    expect(byProperty('@id')?.examples).toEqual(['https://algos.data.gouv.fr/regles/cnaf/prime-activite'])
    expect(byProperty('dct:title')?.examples).toEqual(['{"fr":"Prime d\'activité","en":"Activity Bonus"}'])
    expect(byProperty('cprmv:validUntil')?.examples).toEqual(['2027-01-01', 'null'])
    expect(byProperty('input_schema')?.examples).toBeUndefined()
  })
})
