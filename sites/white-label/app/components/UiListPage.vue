<script setup lang="ts">
import type { UiListPageProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiListPageProps>()
</script>

<template>
  <div>
    <div class="list-page-header">
      <div class="list-page-header-content container">
        <h1 class="list-page-title">
          {{ title }}
        </h1>
        <p
          v-if="lead"
          class="list-page-lead"
        >
          {{ lead }}
        </p>
      </div>
    </div>
    <div class="list-page-body container">
      <div
        v-if="$slots.aside"
        class="list-page-aside"
      >
        <slot name="aside" />
      </div>
      <div class="list-page-main">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.list-page-header {
  background: var(--color-background-alt);
}

.list-page-title {
  margin-bottom: 0;
}

.list-page-lead {
  max-width: 56rem;
  margin: var(--space-2) 0 0;
  font-size: var(--font-size-large);
}

.list-page-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}

@media (min-width: 60rem) {
  .list-page-body:has(.list-page-aside) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
    gap: var(--space-4);
  }

  .list-page-aside {
    position: sticky;
    top: 0;
    align-self: start;
    max-height: 100vh;
    /* a column that scrolls clips what overflows it: the padding holds the focus outline of its controls */
    margin-left: -0.25rem;
    padding-right: var(--space-1);
    padding-left: 0.25rem;
    overflow-y: auto;
  }
}
</style>
