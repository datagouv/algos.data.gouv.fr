<script setup lang="ts">
import type { UiListCriteria } from '#layers/web/shared/types/ui'

const SEARCH_FIELD = { label: 'Rechercher', placeholder: 'Mot-clé, organisme…' }

const EMPTY_LIST = {
  title: 'Aucune règle ne correspond',
  text: 'Élargissez les filtres ou effacez la recherche pour retrouver l\'ensemble du catalogue.',
}

const { data: catalogue, error } = await useFetch('/api/records')
if (error.value || !catalogue.value) {
  throw createError({ ...error.value, fatal: true })
}

useHead({ title: catalogue.value.title })

const route = useRoute()
const router = useRouter()
const allFilters = computed(() => catalogue.value?.filters ?? [])
const sorts = computed(() => catalogue.value?.sorts ?? [])
const allCards = computed(() => catalogue.value?.cards ?? [])

const criteria = ref<UiListCriteria>(readCriteria({}, allFilters.value, sorts.value))
const cards = computed(() => selectCards(allCards.value, criteria.value))
const filters = computed(() => countOptions(allFilters.value, allCards.value, criteria.value))
const active = computed(() => activeFilters(criteria.value, allFilters.value, search => `« ${search} »`))

// the generated page has no query: the address is read once the page is mounted, then follows the criteria
onMounted(() => {
  criteria.value = readCriteria(route.query, allFilters.value, sorts.value)
  watch(criteria, (value) => {
    router.replace({
      query: writeQuery(route.query, value, allFilters.value, sorts.value),
      hash: route.hash,
    })
  }, { deep: true })
})

function clearAll() {
  criteria.value = { ...criteria.value, selection: {}, search: '' }
}
</script>

<template>
  <UiListPage
    v-if="catalogue"
    :title="catalogue.title"
    :lead="catalogue.lead"
  >
    <template
      v-if="filters.length > 0"
      #aside
    >
      <UiFilters
        v-model="criteria.selection"
        v-model:search="criteria.search"
        label="Filtrer les règles"
        :filters="filters"
        :search-field="SEARCH_FIELD"
        :active-count="active.length"
        @clear="clearAll"
      />
    </template>
    <UiListToolbar
      v-model:sort="criteria.sort"
      :count="cards.length"
      :count-label="cards.length > 1 ? 'règles' : 'règle'"
      sort-label="Trier par"
      :sorts="sorts"
      :active="active"
      @remove="name => criteria = clearFilter(criteria, name)"
    />
    <UiCardList
      :cards="cards"
      :empty="EMPTY_LIST"
    />
  </UiListPage>
</template>
