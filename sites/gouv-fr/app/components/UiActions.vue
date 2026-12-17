<script setup lang="ts">
import type { UiActionsProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiActionsProps>()
</script>

<template>
  <ul class="fr-btns-group fr-btns-group--inline-md fr-mb-3w">
    <li
      v-for="action in actions"
      :key="action.to"
    >
      <NuxtLink
        class="fr-btn"
        :to="action.to"
      >
        {{ action.label }}
      </NuxtLink>
    </li>
  </ul>
</template>
