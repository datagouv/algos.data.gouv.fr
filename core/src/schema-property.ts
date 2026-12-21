export type SchemaPropertyFormat
  = | { kind: 'enum', values: string[] }
    | { kind: 'uri' }
    | { kind: 'date' }
    | { kind: 'text' }
    | { kind: 'object' }
    | { kind: 'list' }

export interface SchemaProperty {
  property: string
  description: string | null
  required: boolean
  format: SchemaPropertyFormat
}
