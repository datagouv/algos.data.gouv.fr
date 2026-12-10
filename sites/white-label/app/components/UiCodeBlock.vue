<script lang="ts">
import type { UiCodeBlockProps, UiCodeLanguage } from '@datagouv/algos-web/shared/types/ui'
import type { LanguageRegistration } from 'shiki/core'
import { createHighlighterCoreSync } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import json from 'shiki/langs/json.mjs'
import theme from 'shiki/themes/github-light-high-contrast.mjs'

const GRAMMARS: Record<UiCodeLanguage, LanguageRegistration[]> = {
  json,
}

// the JavaScript regex engine highlights synchronously, without the Oniguruma WebAssembly module
const highlighter = createHighlighterCoreSync({
  themes: [theme],
  langs: Object.values(GRAMMARS),
  engine: createJavaScriptRegexEngine(),
})
</script>

<script setup lang="ts">
const props = defineProps<UiCodeBlockProps>()

// one list of tokens, a line break token between two lines
const tokens = computed(() => highlighter
  .codeToTokensBase(props.code, { lang: props.language, theme: theme.name })
  .flatMap((line, index) => [
    ...(index === 0
      ? []
      : [
          { content: '\n', color: undefined },
        ]),
    ...line.map(({ content, color }) => ({ content, color })),
  ]))
</script>

<template>
  <!-- the fades sit over the inner padding: they cover code only where a line goes past the edge -->
  <div class="code-block">
    <!-- no text between the tags: a pre keeps the indentation of the template; tabindex lets the keyboard scroll a long line -->
    <pre
      tabindex="0"
      role="region"
      :aria-label="label"
      class="code-block-scroll"
    ><code><span
      v-for="(token, index) in tokens"
      :key="index"
      :style="{ color: token.color }"
    >{{ token.content }}</span></code></pre>
  </div>
</template>

<style scoped>
.code-block {
  position: relative;
  border-radius: var(--radius);
  background-color: var(--color-background-alt);
}

.code-block::before,
.code-block::after {
  position: absolute;
  top: 0;
  bottom: 0;
  /* the inline padding of the code */
  width: var(--space-3);
  content: "";
  pointer-events: none;
}

.code-block::before {
  left: 0;
  border-radius: var(--radius) 0 0 var(--radius);
  background: linear-gradient(to right, var(--color-background-alt), transparent);
}

.code-block::after {
  right: 0;
  border-radius: 0 var(--radius) var(--radius) 0;
  background: linear-gradient(to left, var(--color-background-alt), transparent);
}

.code-block-scroll {
  /* the focus outline follows the corners of the block */
  border-radius: inherit;
  margin: 0;
  padding: var(--space-2) var(--space-3);
  font-size: var(--font-size-code);
  line-height: 1.5;
  /* a long line scrolls: a wrapped line of JSON loses its indentation */
  overflow-x: auto;
}
</style>
