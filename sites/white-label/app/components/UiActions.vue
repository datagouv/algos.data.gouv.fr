<script setup lang="ts">
import type { UiActionsProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiActionsProps>()
</script>

<template>
  <ul class="actions">
    <li
      v-for="action in actions"
      :key="action.to"
    >
      <NuxtLink
        class="action"
        :to="action.to"
      >
        {{ action.label }}
      </NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0 0 var(--space-4);
  padding: 0;
  list-style: none;
}

.action {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background-alt);
  text-decoration: none;
}

.action:hover {
  border-color: var(--color-link);
}

.action:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: 2px;
}
</style>
