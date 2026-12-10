import type { RegistryRecord } from '@datagouv/algos-core'
import type { UiSortOption } from '../shared/types/ui'

interface Sort extends UiSortOption {
  compare: (a: RegistryRecord, b: RegistryRecord) => number
}

// the first sort is the default one
const SORTS: Sort[] = [
  {
    value: 'recent',
    label: 'Mise à jour récente',
    // an empty text, for a record without date, comes before every date
    compare: (a, b) => compareTexts(lastChange(b)?.date ?? '', lastChange(a)?.date ?? ''),
  },
  {
    value: 'alpha',
    label: 'Ordre alphabétique',
    compare: (a, b) => a['dct:title'].fr.localeCompare(b['dct:title'].fr, 'fr'),
  },
]

export const SORT_OPTIONS: UiSortOption[] = SORTS.map(({ value, label }) => ({ value, label }))

// for each record, its position in the order of each sort
export function toRanks(records: RegistryRecord[]): Record<string, number>[] {
  const orders = SORTS.map(({ value, compare }) => ({
    value,
    order: [...records].sort(compare),
  }))
  return records.map(record => Object.fromEntries(orders.map(({ value, order }) => [
    value,
    order.indexOf(record),
  ])))
}

export interface DatedChange {
  kind: 'modified' | 'created'
  date: string
}

export function lastChange(record: RegistryRecord): DatedChange | null {
  if (record['dct:modified'] !== null) {
    return { kind: 'modified', date: record['dct:modified'] }
  }
  return record['dct:created'] === null
    ? null
    : { kind: 'created', date: record['dct:created'] }
}

function compareTexts(a: string, b: string): number {
  if (a === b) {
    return 0
  }
  return a < b
    ? -1
    : 1
}
