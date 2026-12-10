<script setup lang="ts">
import type { UiBadge } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiBadge>()
</script>

<template>
  <span
    class="badge"
    :class="`badge--${tone}`"
  >
    <span
      v-if="qualifier"
      class="badge-qualifier"
    >{{ qualifier }}</span>
    <span class="badge-label">{{ label }}</span>
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  gap: 0.25rem;
  align-items: baseline;
  padding: 0.125rem 0.5rem;
  /* lighter than the default border of the DSFR */
  border: 1px solid var(--grey-925-125);
  border-radius: 0.25rem;
  background: var(--background-alt-grey);
  color: var(--text-default-grey);
  font-size: 0.75rem;
  line-height: 1.25rem;
  white-space: nowrap;
}

.badge--neutral .badge-qualifier {
  color: var(--text-mention-grey);
}

.badge--muted {
  color: var(--text-mention-grey);
}

.badge--success {
  border-color: var(--background-contrast-green-emeraude);
  background: var(--background-alt-green-emeraude);
  color: var(--text-default-success);
}

.badge--warning {
  border-color: var(--background-contrast-yellow-tournesol);
  background: var(--background-alt-yellow-tournesol);
  color: var(--text-label-yellow-tournesol);
}

.badge-label {
  font-weight: 600;
}
</style>
