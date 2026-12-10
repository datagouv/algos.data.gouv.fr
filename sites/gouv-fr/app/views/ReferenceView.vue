<script setup lang="ts">
import { catalogueBreadcrumb } from '@datagouv/algos-web/catalogue/record'
import { routeTitles } from '../../routes'

const title = routeTitles.reference

useHead({ title })

const breadcrumb = catalogueBreadcrumb(title)
</script>

<template>
  <UiPageHeader
    :title="title"
    :breadcrumb="breadcrumb"
  />
</template>
