<script setup lang="ts">
import type { UiDetailPageProps } from '#layers/web/shared/types/ui'

defineProps<UiDetailPageProps>()
</script>

<template>
  <div class="detail-page container">
    <UiBreadcrumb
      v-if="breadcrumb"
      v-bind="breadcrumb"
    />
    <header class="detail-page-header">
      <div class="detail-page-heading">
        <h1 class="detail-page-title">
          {{ title }}
        </h1>
        <ul
          v-if="details?.length"
          class="detail-page-details"
        >
          <li
            v-for="(detail, index) in details"
            :key="index"
          >
            {{ detail }}
          </li>
        </ul>
      </div>
      <ul
        v-if="badges?.length"
        class="detail-page-badges"
      >
        <li
          v-for="badge in badges"
          :key="badge.label"
          class="badge"
          :class="`badge--${badge.tone}`"
        >
          {{ badge.label }}
        </li>
      </ul>
    </header>
    <div class="detail-page-panel">
      <div class="detail-page-main">
        <slot />
      </div>
      <aside class="detail-page-aside">
        <slot name="aside" />
      </aside>
    </div>
  </div>
</template>

<style scoped>
.detail-page-header {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-4);
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}

.detail-page-heading {
  max-width: 42rem;
}

.detail-page-title {
  margin-bottom: var(--space-1);
  font-size: var(--font-size-heading);
}

.detail-page-details,
.detail-page-badges {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  list-style: none;
}

.detail-page-details {
  gap: 0 var(--space-1);
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
}

.detail-page-details li + li::before {
  content: "·";
  margin-right: var(--space-1);
}

.detail-page-badges {
  flex: none;
  gap: var(--space-1);
}

.badge {
  padding: 0 var(--space-1);
  background: var(--color-background-alt);
  font-size: var(--font-size-small);
  font-weight: 600;
}

.badge--success {
  background: var(--color-success-background);
  color: var(--color-success);
}

.detail-page-panel {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: var(--space-4);
  align-items: start;
}

@media (max-width: 60rem) {
  .detail-page-panel {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
