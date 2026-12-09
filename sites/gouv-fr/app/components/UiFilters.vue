<script setup lang="ts">
import type { UiFilterSelection, UiFiltersProps } from '#layers/web/shared/types/ui'
import { DsfrRadioButton, DsfrRadioButtonSet } from '@gouvminint/vue-dsfr'

defineProps<UiFiltersProps>()
const selection = defineModel<UiFilterSelection>({ required: true })
const id = useId()
const open = ref(false)

function choose(name: string, value: string) {
  selection.value = { ...selection.value, [name]: value }
}
</script>

<template>
  <div
    role="group"
    :aria-label="label"
  >
    <button
      type="button"
      class="filters-toggle fr-btn fr-btn--secondary fr-btn--sm fr-mb-3w"
      :aria-expanded="open"
      :aria-controls="`${id}-filters`"
      @click="open = !open"
    >
      {{ open ? 'Masquer les filtres' : 'Afficher les filtres' }}
    </button>
    <div
      :id="`${id}-filters`"
      :class="{ 'filters-list--closed': !open }"
    >
      <!-- DsfrRadioButtonSet forwards its model to its options prop only, so each button of the slot is bound here -->
      <DsfrRadioButtonSet
        v-for="filter in filters"
        :key="filter.name"
        :legend="filter.label"
        :name="`${id}-${filter.name}`"
        small
      >
        <DsfrRadioButton
          :name="`${id}-${filter.name}`"
          value=""
          :model-value="selection[filter.name] ?? ''"
          :label="filter.allLabel"
          small
          @update:model-value="choose(filter.name, '')"
        />
        <DsfrRadioButton
          v-for="option in filter.options"
          :key="option.value"
          :name="`${id}-${filter.name}`"
          :value="option.value"
          :model-value="selection[filter.name] ?? ''"
          :disabled="option.count === 0 && selection[filter.name] !== option.value"
          small
          @update:model-value="choose(filter.name, option.value)"
        >
          <!-- one element, because the DSFR lays out the children of the label in a column -->
          <template #label>
            <span class="filters-option">
              {{ option.label }}
              <span class="filters-count">{{ option.count }}</span>
            </span>
          </template>
        </DsfrRadioButton>
      </DsfrRadioButtonSet>
    </div>
  </div>
</template>

<style scoped>
.filters-toggle {
  display: none;
}

.filters-option {
  display: flex;
  gap: 0.5rem;
  justify-content: space-between;
  width: 100%;
}

.filters-count {
  color: var(--text-mention-grey);
  font-variant-numeric: tabular-nums;
}

/* DsfrRadioButtonSet always sets the regular weight of the DSFR on its legend */
:deep(.fr-fieldset__legend) {
  font-weight: 700;
}

/* the DSFR shrinks a radio button to its label: the count goes to the end of the column */
:deep(.fr-radio-group),
:deep(.fr-radio-group .fr-label) {
  width: 100%;
  max-width: 100%;
}

/* under the lg breakpoint of the DSFR, the button shows the filters */
@media (max-width: 61.99em) {
  .filters-toggle {
    display: inline-flex;
  }

  .filters-list--closed {
    display: none;
  }
}
</style>
