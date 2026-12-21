<script setup lang="ts">
import type { UiListPageProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiListPageProps>()
</script>

<template>
  <div>
    <div class="list-page-header fr-background-alt--blue-france">
      <BrandWaves tone="subtle" />
      <div class="list-page-header-content fr-container fr-py-6w">
        <h1
          class="fr-h2"
          :class="{ 'fr-mb-0': !lead }"
        >
          {{ title }}
        </h1>
        <p
          v-if="lead"
          class="list-page-lead fr-text--lead fr-mb-0"
        >
          {{ lead }}
        </p>
      </div>
    </div>
    <div class="fr-container fr-py-6w">
      <div
        class="list-page-body"
        :class="{ 'list-page-body--aside': $slots.aside }"
      >
        <div
          v-if="$slots.aside"
          class="list-page-aside"
        >
          <slot name="aside" />
        </div>
        <div>
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.list-page-header {
  position: relative;
}

.list-page-header-content {
  position: relative;
}

.list-page-lead {
  max-width: 56rem;
}

.list-page-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

/* from the lg breakpoint of the DSFR, the side column takes a quarter of the width, stays on screen and scrolls on its own */
@media (min-width: 62em) {
  .list-page-body--aside {
    grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
    gap: 2rem;
  }

  .list-page-aside {
    position: sticky;
    top: 1.5rem;
    align-self: start;
    max-height: calc(100vh - 3rem);
    /* a column that scrolls clips what overflows it: the left padding holds the focus outline of its controls, the right one the fieldsets of the DSFR, 0.75rem wider than their container */
    margin-left: -0.25rem;
    padding-right: 0.75rem;
    padding-left: 0.25rem;
    overflow-y: auto;
    scrollbar-color: var(--border-default-grey) transparent;
    scrollbar-width: thin;
  }
}
</style>
