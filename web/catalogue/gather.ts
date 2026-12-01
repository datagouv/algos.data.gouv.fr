import type { SchemaProperty } from '@datagouv/algos-core'
import { SCHEMA_PROPERTIES } from '@datagouv/algos-core'
import { METHOD_LABELS, SOURCE_OPENNESS_LABELS, THEMATIC_AREA_LABELS } from './labels'

export interface GatheredProperty {
  property: string
  description: string | null
  format: string
}

const ENUM_LABELS: Record<string, Record<string, string>> = {
  'cv:thematicArea': THEMATIC_AREA_LABELS,
  'cprmv:method': METHOD_LABELS,
  'source_openness': SOURCE_OPENNESS_LABELS,
}

const FORMAT_LABELS: Record<Exclude<SchemaProperty['format'], { kind: 'enum' }>['kind'], string> = {
  uri: 'adresse web (URL)',
  date: 'date',
  text: 'texte',
}

export function toGatheredProperty(schemaProperty: SchemaProperty): GatheredProperty {
  return {
    property: schemaProperty.property,
    description: schemaProperty.description,
    format: toFormatLabel(schemaProperty),
  }
}

function toFormatLabel({ property, format }: SchemaProperty): string {
  if (format.kind === 'enum') {
    const labels = ENUM_LABELS[property] ?? {}
    return format.values.map(value => labels[value] ?? value).join(', ')
  }
  return FORMAT_LABELS[format.kind]
}

export const requiredGatheredProperties: GatheredProperty[] = SCHEMA_PROPERTIES
  .filter(schemaProperty => schemaProperty.required)
  .map(toGatheredProperty)

export const optionalGatheredProperties: GatheredProperty[] = SCHEMA_PROPERTIES
  .filter(schemaProperty => !schemaProperty.required)
  .map(toGatheredProperty)
