<script setup lang="ts">
import { recordApiPath } from '../../routes'

const route = useRoute()
const { data: detail, error } = await useFetch(recordApiPath(String(route.params.identifier)))
if (error.value || !detail.value) {
  throw createError({ ...error.value, fatal: true })
}

useHead({ title: detail.value.title })
</script>

<template>
  <article v-if="detail">
    <UiDetailPage
      :title="detail.title"
      :breadcrumb="detail.breadcrumb"
      :details="detail.details"
      :badges="detail.badges"
    >
      <UiActions
        v-if="detail.actions.length > 0"
        :actions="detail.actions"
      />
      <UiSection title="Ce que fait cet algorithme">
        <p>{{ detail.description }}</p>
      </UiSection>
      <UiSection
        v-if="detail.inputs.length > 0"
        title="Entrées"
      >
        <UiFieldList :fields="detail.inputs" />
      </UiSection>
      <UiSection
        v-if="detail.sampleInput"
        title="Exemple d'entrées"
      >
        <!-- the generated page holds the coloured code: the highlighter loads only when the page is rendered in the browser -->
        <LazyUiCodeBlock
          hydrate-never
          :code="detail.sampleInput"
          language="json"
          label="Exemple d'entrées, en JSON"
        />
      </UiSection>
      <UiSection
        v-if="detail.outputs.length > 0"
        title="Sorties"
      >
        <UiFieldList :fields="detail.outputs" />
      </UiSection>
      <UiSection
        v-if="detail.legalResources.length > 0"
        title="Base légale"
      >
        <ul>
          <li
            v-for="(resource, index) in detail.legalResources"
            :key="index"
          >
            <a v-if="resource.href" :href="resource.href">{{ resource.label }}</a>
            <span v-else>{{ resource.label }}</span>
          </li>
        </ul>
      </UiSection>
      <template #aside>
        <UiDefinitionList
          title="Informations"
          :definitions="detail.summary"
        />
      </template>
    </UiDetailPage>
  </article>
</template>
