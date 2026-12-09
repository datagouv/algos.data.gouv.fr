<script setup lang="ts">
import type { UiDetailPageProps } from '#layers/web/shared/types/ui'
import { DsfrBadge } from '@gouvminint/vue-dsfr'

defineProps<UiDetailPageProps>()
</script>

<template>
  <div class="detail-page">
    <BrandWaves tone="subtle" />
    <div class="detail-page-content fr-container fr-pb-8w">
      <UiBreadcrumb
        v-if="breadcrumb"
        v-bind="breadcrumb"
      />
      <header
        class="detail-page-header fr-mb-4w"
        :class="{ 'fr-pt-4w': !breadcrumb }"
      >
        <div class="detail-page-heading">
          <h1 class="fr-h3 fr-mb-1w">
            {{ title }}
          </h1>
          <ul
            v-if="details?.length"
            class="detail-page-details fr-raw-list fr-text--sm fr-mb-0"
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
          class="fr-badges-group detail-page-badges"
        >
          <li
            v-for="badge in badges"
            :key="badge.label"
          >
            <DsfrBadge
              :label="badge.label"
              :type="badge.tone === 'success' ? 'success' : 'standard'"
              small
              no-icon
            />
          </li>
        </ul>
      </header>
      <div class="detail-page-panel fr-p-3w fr-p-md-6w">
        <div class="fr-grid-row fr-grid-row--gutters">
          <div class="fr-col-12 fr-col-lg-8">
            <slot />
          </div>
          <aside class="fr-col-12 fr-col-lg-4">
            <slot name="aside" />
          </aside>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-page {
  position: relative;
  /* the waves are wider than the page */
  overflow: hidden;
}

.detail-page-content {
  position: relative;
  /* keeps the margins of the DSFR breadcrumb inside the page */
  display: flow-root;
}

.detail-page-header {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  align-items: flex-end;
  justify-content: space-between;
}

.detail-page-heading {
  max-width: 42rem;
}

.detail-page-details {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.75rem;
  color: var(--text-mention-grey);
}

.detail-page-details li + li::before {
  content: "·";
  margin-right: 0.75rem;
}

.detail-page-badges {
  flex: none;
}

.detail-page-panel {
  border: 1px solid var(--border-default-grey);
  background: var(--background-default-grey);
  box-shadow: var(--lifted-shadow);
}
</style>
