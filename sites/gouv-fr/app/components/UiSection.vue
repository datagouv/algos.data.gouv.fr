<script setup lang="ts">
import type { UiSectionProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiSectionProps>()
</script>

<template>
  <section class="section">
    <h2 class="fr-h5 fr-mb-2w">
      {{ title }}
    </h2>
    <slot />
  </section>
</template>

<style scoped>
.section + .section {
  margin-top: 2.5rem;
}

.section > :deep(:last-child) {
  margin-bottom: 0;
}
</style>
