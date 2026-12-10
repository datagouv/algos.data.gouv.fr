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
      class="code-block-scroll fr-text--xs fr-m-0 fr-px-3w fr-py-2w"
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
  border-radius: 0.25rem;
  background-color: var(--background-alt-grey);
}

.code-block::before,
.code-block::after {
  position: absolute;
  top: 0;
  bottom: 0;
  /* the inline padding of the code, fr-px-3w */
  width: 1.5rem;
  content: "";
  pointer-events: none;
}

.code-block::before {
  left: 0;
  border-radius: 0.25rem 0 0 0.25rem;
  background: linear-gradient(to right, var(--background-alt-grey), transparent);
}

.code-block::after {
  right: 0;
  border-radius: 0 0.25rem 0.25rem 0;
  background: linear-gradient(to left, var(--background-alt-grey), transparent);
}

.code-block-scroll {
  /* the focus outline follows the corners of the block */
  border-radius: inherit;
  /* a long line scrolls: a wrapped line of JSON loses its indentation */
  overflow-x: auto;
}
</style>
