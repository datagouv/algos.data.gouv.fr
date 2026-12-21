<script setup lang="ts">
import type { UiCardListProps, UiLabel } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiCardListProps>()

function toLabel(tag: string | UiLabel): UiLabel {
  return typeof tag === 'string'
    ? { label: tag }
    : tag
}
</script>

<template>
  <div
    v-if="cards.length === 0 && empty"
    class="card-list-empty"
  >
    <p class="card-list-empty-title">
      {{ empty.title }}
    </p>
    <p class="card-list-empty-text">
      {{ empty.text }}
    </p>
  </div>
  <ul
    v-else
    class="card-list"
  >
    <li
      v-for="card in cards"
      :key="card.to"
      class="card"
    >
      <div class="card-main">
        <h2 class="card-title">
          <NuxtLink
            class="card-link"
            :to="card.to"
          >
            {{ card.title }}
          </NuxtLink>
        </h2>
        <p class="card-description">
          {{ card.description }}
        </p>
        <div
          v-if="card.detail || card.tags?.length"
          class="card-start"
        >
          <p
            v-if="card.detail"
            class="card-detail"
          >
            {{ card.detail }}
          </p>
          <template
            v-for="(tag, index) in card.tags?.map(toLabel)"
            :key="index"
          >
            <span
              v-if="card.detail || index > 0"
              aria-hidden="true"
            >·</span>
            <span class="card-tag">{{ tag.label }}</span>
          </template>
        </div>
        <ul
          v-if="card.features?.length"
          class="card-features"
        >
          <li
            v-for="feature in card.features"
            :key="feature.label"
          >
            {{ feature.label }}
          </li>
        </ul>
      </div>
      <div
        v-if="card.badges?.length || card.note"
        class="card-rail"
      >
        <ul
          v-if="card.badges?.length"
          class="card-badges"
        >
          <li
            v-for="(badge, index) in card.badges"
            :key="index"
            class="badge"
            :class="`badge--${badge.tone}`"
          >
            <span
              v-if="badge.qualifier"
              class="badge-qualifier"
            >{{ badge.qualifier }}</span>
            <span class="badge-label">{{ badge.label }}</span>
          </li>
        </ul>
        <p
          v-if="card.note"
          class="card-note"
        >
          {{ card.note }}
        </p>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.card-list-empty {
  padding: var(--space-3);
  background: var(--color-background-alt);
}

.card-list-empty-title {
  margin: 0 0 var(--space-1);
  font-weight: 600;
  font-size: var(--font-size-large);
}

.card-list-empty-text {
  margin: 0;
}

.card-list,
.card-features,
.card-badges {
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  display: flex;
  position: relative;
  border: 1px solid var(--color-border);
}

.card + .card {
  margin-top: var(--space-2);
}

.card:hover {
  background: var(--color-background-alt);
}

.card-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding: var(--space-3);
}

/* the title comes first for screen readers, the detail and the tags show above it */
.card-start {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-1);
  align-items: baseline;
  order: -1;
  margin-bottom: var(--space-1);
}

.card-detail {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
  font-weight: 600;
}

.card-badges {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  align-items: flex-start;
}

.card-tag {
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
}

.card-title {
  margin: 0 0 var(--space-1);
  font-size: var(--font-size-large);
}

/* the link covers the whole card */
.card-link::before {
  content: "";
  position: absolute;
  inset: 0;
}

.card-description {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

.card-features {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-2);
  margin-top: var(--space-1);
  font-size: var(--font-size-small);
}

.card-rail {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-1);
  width: 15rem;
  padding: var(--space-3);
  border-left: 1px solid var(--color-border);
}

.card-note {
  margin: auto 0 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
}

@media (max-width: 47.99rem) {
  .card {
    flex-direction: column;
  }

  .card-rail {
    width: auto;
    border-top: 1px solid var(--color-border);
    border-left: 0;
  }

  .card-badges {
    flex-flow: row wrap;
  }
}
</style>
