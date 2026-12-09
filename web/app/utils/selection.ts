import type { UiCard, UiCountedFilter, UiFilter, UiFilterableCard, UiFilterSelection } from '../../shared/types/ui'

export function selectCards(cards: UiFilterableCard[], selection: UiFilterSelection): UiCard[] {
  return keepSelected(cards, selection).map(({ card }) => card)
}

export function countOptions(filters: UiFilter[], cards: UiFilterableCard[], selection: UiFilterSelection): UiCountedFilter[] {
  return filters.map((filter) => {
    const others = keepSelected(cards, { ...selection, [filter.name]: '' })
    return {
      ...filter,
      options: filter.options.map(option => ({
        ...option,
        count: others.filter(({ values }) => values[filter.name] === option.value).length,
      })),
    }
  })
}

function keepSelected(cards: UiFilterableCard[], selection: UiFilterSelection): UiFilterableCard[] {
  return cards.filter(({ values }) => Object.entries(selection).every(([name, choice]) => choice === '' || values[name] === choice))
}
