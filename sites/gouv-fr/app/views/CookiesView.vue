<script setup lang="ts">
import { catalogueBreadcrumb } from '@datagouv/algos-web/catalogue/record'
import { routeTitles } from '../../routes'

const title = routeTitles.cookies

useHead({ title })

const breadcrumb = catalogueBreadcrumb(title)
</script>

<template>
  <UiPageHeader
    :title="title"
    :breadcrumb="breadcrumb"
  />
  <UiPageBody>
    <section>
      <h2>Politique d’utilisation des cookies</h2>
      <p>
        Le site <strong>algos.data.gouv.fr</strong> est un catalogue statique. Il ne dépose aucun cookie de mesure d’audience, de publicité ou de partage sur les réseaux sociaux.
      </p>
      <p class="fr-mb-0">
        En l’absence de traceur soumis au consentement, aucun bandeau de gestion des cookies n’est affiché lors de votre visite.
      </p>
    </section>
  </UiPageBody>
</template>
