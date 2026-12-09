<script setup lang="ts">
import type { UiFilterSelection, UiListCriteria } from '#layers/web/shared/types/ui'

const { data: catalogue, error } = await useFetch('/api/records')
if (error.value || !catalogue.value) {
  throw createError({ ...error.value, fatal: true })
}

useHead({ title: catalogue.value.title })

const selection = ref<UiFilterSelection>({})
const criteria = computed<UiListCriteria>(() => ({ selection: selection.value, search: '', sort: '' }))
const cards = computed(() => selectCards(catalogue.value?.cards ?? [], criteria.value))
const filters = computed(() => countOptions(catalogue.value?.filters ?? [], catalogue.value?.cards ?? [], criteria.value))
const status = computed(() => {
  if (cards.value.length === 0) {
    return 'Aucune règle'
  }
  return cards.value.length === 1
    ? '1 règle'
    : `${cards.value.length} règles`
})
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
        v-model="selection"
        label="Filtrer les règles"
        :filters="filters"
      />
    </template>
    <p role="status">
      {{ status }}
    </p>
    <UiCardList :cards="cards" />
  </UiListPage>
</template>
