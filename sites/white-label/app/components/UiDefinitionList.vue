<script setup lang="ts">
import type { UiDefinitionListProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiDefinitionListProps>()
</script>

<template>
  <div class="definition-list">
    <h2 class="definition-list-title">
      {{ title }}
    </h2>
    <dl class="definition-list-items">
      <div
        v-for="definition in definitions"
        :key="definition.term"
        class="definition-list-item"
      >
        <dt>{{ definition.term }}</dt>
        <dd
          v-for="(value, index) in definition.values"
          :key="index"
        >
          <component
            :is="value.href ? 'a' : 'span'"
            :href="value.href"
          >
            <code v-if="value.code">{{ value.label }}</code>
            <template v-else>
              {{ value.label }}
            </template>
          </component>
        </dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.definition-list {
  border: 1px solid var(--color-border);
  font-size: var(--font-size-small);
}

.definition-list-title,
.definition-list-item {
  padding: var(--space-1) var(--space-2);
}

.definition-list-title {
  margin: 0;
  font-size: inherit;
}

.definition-list-items {
  margin: 0;
}

.definition-list-item {
  border-top: 1px solid var(--color-border);
}

.definition-list-item dt {
  color: var(--color-text-muted);
}

.definition-list-item dd {
  margin: 0;
}
</style>
