<script setup lang="ts">
import type { UiDefinitionListProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiDefinitionListProps>()
</script>

<template>
  <div class="definition-list">
    <h2 class="definition-list-title fr-text--sm fr-mb-0 fr-py-3v fr-px-2w">
      {{ title }}
    </h2>
    <dl class="definition-list-items">
      <div
        v-for="definition in definitions"
        :key="definition.term"
        class="definition-list-item fr-py-3v fr-px-2w"
      >
        <dt class="fr-text--xs fr-mb-0">
          {{ definition.term }}
        </dt>
        <dd
          v-for="(value, index) in definition.values"
          :key="index"
          class="fr-text--sm fr-mb-0"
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
  border: 1px solid var(--border-default-grey);
  overflow-wrap: anywhere;
}

.definition-list-title {
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.definition-list-items {
  margin: 0;
  padding: 0;
}

.definition-list-item {
  border-top: 1px solid var(--border-default-grey);
}

.definition-list-item dt {
  color: var(--text-mention-grey);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.definition-list-item dd {
  margin: 0;
  padding: 0;
}
</style>
