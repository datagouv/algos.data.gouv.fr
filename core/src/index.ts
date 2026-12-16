export { default as RECORD_SCHEMA } from './generated/record.schema.json' with { type: 'json' }
export { SCHEMA_VERSION } from './generated/schema-version.ts'
export type { RegistryRecord } from './record.ts'
export { buildRegistry } from './registry.ts'
export type { BuildRegistryResult, RecordFile, Registry, RegistryGap } from './registry.ts'
