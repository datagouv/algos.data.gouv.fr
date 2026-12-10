import type { RegistryRecord } from '@datagouv/algos-core'
import type { UiChoice, UiField } from '../shared/types/ui'
import { SCHEMA_TYPE_LABELS } from './labels'

type RecordSchema = RegistryRecord['input_schema'] | RegistryRecord['output_schema']

export function toFields(schema: RecordSchema): UiField[] {
  return readFields(schema)
}

// the generated type leaves the nested schemas unknown, so each level is read as an unknown value
function readFields(schema: unknown): UiField[] {
  if (!isObject(schema) || !isObject(schema.properties)) {
    return []
  }
  const required = Array.isArray(schema.required)
    ? schema.required
    : []
  return Object.entries(schema.properties).map(([name, property]) => toField(name, property, required.includes(name)))
}

function toField(name: string, property: unknown, required: boolean): UiField {
  const schema = isObject(property)
    ? property
    : {}
  const type = readType(schema.type)
  return {
    name,
    label: readText(schema.title),
    type: type === null
      ? null
      : SCHEMA_TYPE_LABELS[type] ?? null,
    required,
    description: readText(schema.description),
    choices: readChoices(schema),
    fields: type === 'array'
      ? readFields(schema.items)
      : readFields(schema),
  }
}

// Catala lists the choices in enum; OpenFisca writes a oneOf of constants, each with its title
function readChoices(schema: Record<string, unknown>): UiChoice[] {
  if (Array.isArray(schema.enum)) {
    return schema.enum.map(value => ({
      value: String(value),
      label: null,
    }))
  }
  const branches = Array.isArray(schema.oneOf)
    ? schema.oneOf
    : []
  return branches.length > 0 && branches.every(branch => isObject(branch) && 'const' in branch)
    ? branches.map(branch => ({
        value: String(branch.const),
        label: readText(branch.title),
      }))
    : []
}

// a nullable field lists its type with "null": the field keeps the other type
function readType(type: unknown): string | null {
  const types = Array.isArray(type)
    ? type
    : [type]
  return types.find((value): value is string => typeof value === 'string' && value !== 'null') ?? null
}

function readText(value: unknown): string | null {
  return typeof value === 'string'
    ? value
    : null
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
