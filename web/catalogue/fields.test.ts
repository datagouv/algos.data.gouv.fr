import { describe, expect, it } from 'vitest'
import { toFields } from './fields.ts'

describe('toFields', () => {
  it('lists the fields in the order of the schema, with their label, type, description and choices', () => {
    expect(toFields({
      type: 'object',
      required: ['income'],
      properties: {
        income: { type: 'number', title: 'Revenu', description: 'Revenu annuel, en euros.' },
        status: {
          type: 'string',
          enum: ['single', 'couple'],
        },
      },
    })).toEqual([
      {
        name: 'income',
        label: 'Revenu',
        type: 'nombre',
        required: true,
        description: 'Revenu annuel, en euros.',
        choices: [],
        fields: [],
      },
      {
        name: 'status',
        label: null,
        type: 'texte',
        required: false,
        description: null,
        choices: ['single', 'couple'],
        fields: [],
      },
    ])
  })

  it('nests the fields of an object and of the items of a list', () => {
    const [household, children] = toFields({
      type: 'object',
      properties: {
        household: {
          type: 'object',
          required: ['size'],
          properties: {
            size: { type: 'integer' },
          },
        },
        children: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              age: { type: 'integer' },
            },
          },
        },
      },
    })
    expect(household).toMatchObject({
      type: 'objet',
      fields: [
        { name: 'size', type: 'nombre entier', required: true },
      ],
    })
    expect(children).toMatchObject({
      type: 'liste',
      fields: [
        { name: 'age', type: 'nombre entier', required: false },
      ],
    })
  })

  it('keeps the type of a nullable field and leaves a field without type untyped', () => {
    expect(toFields({
      type: 'object',
      properties: {
        ceiling: {
          type: ['number', 'null'],
        },
        free: {},
      },
    }).map(field => field.type)).toEqual(['nombre', null])
  })

  it('lists no field for a record without schema', () => {
    expect(toFields(null)).toEqual([])
  })
})
