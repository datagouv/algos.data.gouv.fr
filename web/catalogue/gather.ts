import { RECORD_SCHEMA } from '@datagouv/algos-core'
import { METHOD_LABELS, SOURCE_OPENNESS_LABELS, THEMATIC_AREA_LABELS } from './labels'

export interface GatheredProperty {
  property: string
  description: string | null
  format: string
  formatValues?: string[]
  examples?: string[]
}

const ENUM_LABELS: Record<string, Record<string, string>> = {
  'cv:thematicArea': THEMATIC_AREA_LABELS,
  'cprmv:method': METHOD_LABELS,
  'source_openness': SOURCE_OPENNESS_LABELS,
}

export function gatherSchemaProperties(schema: unknown): {
  required: GatheredProperty[]
  optional: GatheredProperty[]
} {
  if (!isRecord(schema) || !isRecord(schema.properties)) {
    return { required: [], optional: [] }
  }
  const requiredNames = Array.isArray(schema.required)
    ? schema.required.filter((name): name is string => typeof name === 'string')
    : []
  const required: GatheredProperty[] = []
  const optional: GatheredProperty[] = []
  for (const [property, propertySchema] of Object.entries(schema.properties)) {
    const row = toGatheredProperty(property, propertySchema)
    if (requiredNames.includes(property)) {
      required.push(row)
    }
    else {
      optional.push(row)
    }
  }
  return { required, optional }
}

function toGatheredProperty(property: string, propertySchema: unknown): GatheredProperty {
  const schema = isRecord(propertySchema)
    ? propertySchema
    : {}
  const description = typeof schema.description === 'string'
    ? schema.description
    : null
  const examples = toExampleValues(schema.examples)
  if (Array.isArray(schema.enum)) {
    const labels = ENUM_LABELS[property] ?? {}
    const values = schema.enum.filter((value): value is string => typeof value === 'string')
    return {
      property,
      description,
      format: 'choix parmi',
      formatValues: values.map(value => labels[value] ?? value),
      examples,
    }
  }
  return {
    property,
    description,
    format: formatLabel(schema),
    examples,
  }
}

function toExampleValues(examples: unknown): string[] | undefined {
  if (!Array.isArray(examples) || examples.length === 0) {
    return undefined
  }
  return examples.map((example) => {
    return typeof example === 'string'
      ? example
      : JSON.stringify(example)
  })
}

function formatLabel(propertySchema: Record<string, unknown>): string {
  if (propertySchema.format === 'uri') {
    return 'adresse web (URL)'
  }
  if (propertySchema.format === 'date') {
    return 'date'
  }
  const types = toSchemaTypes(propertySchema)
  if (types.includes('object')) {
    return 'objet'
  }
  if (types.includes('array')) {
    return 'liste'
  }
  return 'texte'
}

function toSchemaTypes(propertySchema: Record<string, unknown>): string[] {
  const direct = toTypeNames(propertySchema)
  const anyOfTypes = Array.isArray(propertySchema.anyOf)
    ? propertySchema.anyOf.flatMap(subSchema => isRecord(subSchema)
        ? toTypeNames(subSchema)
        : [])
    : []
  return [
    ...direct,
    ...anyOfTypes,
  ]
}

function toTypeNames(schema: Record<string, unknown>): string[] {
  if (typeof schema.type === 'string') {
    return [schema.type]
  }
  if (Array.isArray(schema.type)) {
    return schema.type.filter((type): type is string => typeof type === 'string')
  }
  return []
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const gathered = gatherSchemaProperties(RECORD_SCHEMA)

export const requiredGatheredProperties: GatheredProperty[] = gathered.required
export const optionalGatheredProperties: GatheredProperty[] = gathered.optional
