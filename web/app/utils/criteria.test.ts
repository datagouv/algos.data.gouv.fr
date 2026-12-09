import type { UiFilter, UiListCriteria, UiSortOption } from '../../shared/types/ui'
import { describe, expect, it } from 'vitest'
import { activeFilters, clearFilter, readCriteria, writeQuery } from './criteria.ts'

const filters: UiFilter[] = [
  {
    name: 'area',
    label: 'Domaine',
    allLabel: 'Tous les domaines',
    options: [
      { value: 'culture', label: 'Culture' },
      { value: 'solidarity', label: 'Solidarité' },
    ],
  },
  {
    name: 'engine',
    label: 'Moteur',
    allLabel: 'Tous les moteurs',
    options: [
      { value: 'catala', label: 'Catala' },
    ],
  },
]

const sorts: UiSortOption[] = [
  { value: 'recent', label: 'Mise à jour récente' },
  { value: 'alpha', label: 'Ordre alphabétique' },
]

const quote = (search: string) => `« ${search} »`

describe('readCriteria', () => {
  it('reads the search, the sort and the choice of each filter', () => {
    expect(readCriteria({
      q: 'aide',
      tri: 'alpha',
      area: 'culture',
      engine: 'catala',
    }, filters, sorts)).toEqual({
      selection: { area: 'culture', engine: 'catala' },
      search: 'aide',
      sort: 'alpha',
    })
  })

  it('gives no choice, no search and the first sort for an empty query', () => {
    expect(readCriteria({}, filters, sorts)).toEqual({ selection: {}, search: '', sort: 'recent' })
  })

  it('ignores an unknown parameter, a value that no filter offers, a repeated parameter and an unknown sort', () => {
    expect(readCriteria({
      utm: 'x',
      area: 'taxation',
      engine: ['catala', 'catala'],
      q: ['a', 'b'],
      tri: 'size',
    }, filters, sorts)).toEqual({
      selection: {},
      search: '',
      sort: 'recent',
    })
  })
})

describe('writeQuery', () => {
  it.each<UiListCriteria>([
    { selection: {}, search: '', sort: 'recent' },
    {
      selection: { area: 'solidarity' },
      search: '',
      sort: 'recent',
    },
    {
      selection: { area: 'culture', engine: 'catala' },
      search: 'pass culture',
      sort: 'alpha',
    },
  ])('writes the query that reads back as the criteria %o', (criteria) => {
    expect(readCriteria(writeQuery({}, criteria, filters, sorts), filters, sorts)).toEqual(criteria)
  })

  it('writes neither the first sort nor an empty value, and the search without the spaces around it', () => {
    expect(writeQuery({}, {
      selection: { area: '' },
      search: ' ',
      sort: 'recent',
    }, filters, sorts)).toEqual({})
    expect(writeQuery({}, {
      selection: {},
      search: ' aide ',
      sort: 'recent',
    }, filters, sorts)).toEqual({ q: 'aide' })
  })

  it('keeps the parameters that the list does not know, and drops the parameter of a filter that is no longer chosen', () => {
    expect(writeQuery({ utm: 'x', area: 'culture', q: 'aide' }, {
      selection: { engine: 'catala' },
      search: '',
      sort: 'alpha',
    }, filters, sorts)).toEqual({
      utm: 'x',
      tri: 'alpha',
      engine: 'catala',
    })
  })
})

describe('the names of the filters', () => {
  it.each(['q', 'tri'])('are refused when a filter is named %s, the name of a parameter of the list', (name) => {
    const named = [
      { ...filters[0]!, name },
    ]
    expect(() => readCriteria({}, named, sorts)).toThrow(/parameter of the list/)
    expect(() => writeQuery({}, { selection: {}, search: '', sort: 'recent' }, named, sorts)).toThrow(/parameter of the list/)
  })
})

describe('activeFilters', () => {
  it('lists the search, then the choice of each filter in the order of the filters', () => {
    expect(activeFilters({
      selection: { engine: 'catala', area: 'solidarity' },
      search: ' aide ',
      sort: 'alpha',
    }, filters, quote)).toEqual([
      { name: 'q', label: '« aide »' },
      { name: 'area', label: 'Solidarité' },
      { name: 'engine', label: 'Catala' },
    ])
  })

  it('lists nothing without search nor choice', () => {
    expect(activeFilters({
      selection: { area: '' },
      search: ' ',
      sort: 'alpha',
    }, filters, quote)).toEqual([])
  })
})

describe('clearFilter', () => {
  it('leaves no active filter once each of them is cleared, and keeps the sort', () => {
    const criteria: UiListCriteria = {
      selection: { engine: 'catala', area: 'solidarity' },
      search: 'aide',
      sort: 'alpha',
    }
    const cleared = activeFilters(criteria, filters, quote).reduce((current, { name }) => clearFilter(current, name), criteria)
    expect(activeFilters(cleared, filters, quote)).toEqual([])
    expect(cleared.sort).toBe('alpha')
  })
})
