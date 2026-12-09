import type { UiFilter, UiFilterableCard, UiFilterSelection } from '../../shared/types/ui'
import { describe, expect, it } from 'vitest'
import { countOptions, selectCards } from './selection.ts'

function filterableCard(title: string, values: Record<string, string>): UiFilterableCard {
  return {
    card: { title, description: '', to: `/${title}` },
    values,
  }
}

const cards = [
  filterableCard('a', { area: 'culture', engine: 'openfisca' }),
  filterableCard('b', { area: 'solidarity', engine: 'catala' }),
  filterableCard('c', { area: 'solidarity', engine: 'openfisca' }),
]

function selectedTitles(selection: Record<string, string>): string[] {
  return selectCards(cards, selection).map(card => card.title)
}

describe('selectCards', () => {
  it('keeps every card when no choice is made', () => {
    expect(selectedTitles({ area: '', engine: '' })).toEqual(['a', 'b', 'c'])
  })

  it('keeps the cards that have the chosen value', () => {
    expect(selectedTitles({ area: 'solidarity', engine: '' })).toEqual(['b', 'c'])
  })

  it('keeps the cards that have the chosen value of every filter', () => {
    expect(selectedTitles({ area: 'solidarity', engine: 'openfisca' })).toEqual(['c'])
    expect(selectedTitles({ area: 'culture', engine: 'catala' })).toEqual([])
  })
})

describe('countOptions', () => {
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
        { value: 'openfisca', label: 'OpenFisca' },
      ],
    },
  ]

  function counts(selection: Record<string, string>): Record<string, number[]> {
    return Object.fromEntries(countOptions(filters, cards, selection).map(filter => [
      filter.name,
      filter.options.map(option => option.count),
    ]))
  }

  it('counts the cards that have each value when no choice is made', () => {
    expect(counts({})).toEqual({
      area: [1, 2],
      engine: [1, 2],
    })
  })

  it('counts with the choices of the other filters, and without the choice of the filter itself', () => {
    expect(counts({ area: 'solidarity', engine: '' })).toEqual({
      area: [1, 2],
      engine: [1, 1],
    })
    expect(counts({ area: 'culture', engine: 'openfisca' })).toEqual({
      area: [1, 1],
      engine: [0, 1],
    })
  })

  it.each<UiFilterSelection>([
    { area: 'solidarity', engine: '' },
    { area: 'solidarity', engine: 'openfisca' },
    { area: 'culture', engine: 'catala' },
  ])('counts for the current choice of a filter the cards that the selection %o keeps', (selection) => {
    expect.hasAssertions()
    const kept = selectCards(cards, selection).length
    for (const filter of countOptions(filters, cards, selection)) {
      const current = filter.options.find(option => option.value === selection[filter.name])
      if (current) {
        expect(current.count).toBe(kept)
      }
    }
  })
})
