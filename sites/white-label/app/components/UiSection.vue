<script setup lang="ts">
import type { UiSectionProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiSectionProps>()
</script>

<template>
  <section class="section">
    <h2 class="section-title">
      {{ title }}
    </h2>
    <slot />
  </section>
</template>

<style scoped>
.section + .section {
  margin-top: var(--space-4);
}

.section-title {
  margin: 0 0 var(--space-2);
  font-size: var(--font-size-large);
}

.section > :deep(:nth-child(2)) {
  margin-top: 0;
}

.section > :deep(:last-child) {
  margin-bottom: 0;
}
</style>
