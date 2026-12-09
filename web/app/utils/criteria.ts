import type { UiActiveFilter, UiFilter, UiListCriteria, UiSortOption } from '../../shared/types/ui'

const SEARCH_PARAM = 'q'

const SORT_PARAM = 'tri'

export function readCriteria(query: Record<string, unknown>, filters: UiFilter[], sorts: UiSortOption[]): UiListCriteria {
  assertFilterNames(filters)
  const search = query[SEARCH_PARAM]
  return {
    selection: Object.fromEntries(filters.flatMap((filter) => {
      const option = filter.options.find(({ value }) => value === query[filter.name])
      return option
        ? [
            [filter.name, option.value],
          ]
        : []
    })),
    search: typeof search === 'string'
      ? search
      : '',
    sort: sorts.find(sort => sort.value === query[SORT_PARAM])?.value ?? defaultSort(sorts),
  }
}

export function writeQuery<Value>(query: Record<string, Value>, criteria: UiListCriteria, filters: UiFilter[], sorts: UiSortOption[]): Record<string, Value | string> {
  assertFilterNames(filters)
  const known = new Set([
    SEARCH_PARAM,
    SORT_PARAM,
    ...filters.map(filter => filter.name),
  ])
  const params: [string, string][] = [
    [
      SEARCH_PARAM,
      criteria.search.trim(),
    ],
    [
      SORT_PARAM,
      criteria.sort === defaultSort(sorts)
        ? ''
        : criteria.sort,
    ],
    ...filters.map((filter): [string, string] => [filter.name, criteria.selection[filter.name] ?? '']),
  ]
  return Object.fromEntries([
    ...Object.entries(query).filter(([name]) => !known.has(name)),
    ...params.filter(([, value]) => value !== ''),
  ])
}

export function activeFilters(criteria: UiListCriteria, filters: UiFilter[], toSearchLabel: (search: string) => string): UiActiveFilter[] {
  const search = criteria.search.trim()
  return [
    ...(search === ''
      ? []
      : [
          {
            name: SEARCH_PARAM,
            label: toSearchLabel(search),
          },
        ]),
    ...filters.flatMap((filter) => {
      const option = filter.options.find(({ value }) => value === criteria.selection[filter.name])
      return option
        ? [
            { name: filter.name, label: option.label },
          ]
        : []
    }),
  ]
}

export function clearFilter(criteria: UiListCriteria, name: string): UiListCriteria {
  return name === SEARCH_PARAM
    ? { ...criteria, search: '' }
    : {
        ...criteria,
        selection: { ...criteria.selection, [name]: '' },
      }
}

function defaultSort(sorts: UiSortOption[]): string {
  return sorts[0]?.value ?? ''
}

function assertFilterNames(filters: UiFilter[]): void {
  const reserved = filters.find(filter => filter.name === SEARCH_PARAM || filter.name === SORT_PARAM)
  if (reserved) {
    throw new Error(`The filter ${reserved.name} has the name of a parameter of the list`)
  }
}
