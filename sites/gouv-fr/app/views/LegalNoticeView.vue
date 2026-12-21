<script setup lang="ts">
import { catalogueBreadcrumb } from '@datagouv/algos-web/catalogue/record'
import { routeTitles } from '../../routes'

const title = routeTitles.legalNotice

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
      <h2>Éditeur</h2>
      <p class="fr-mb-0">
        Le site <strong>algos.data.gouv.fr</strong> est édité par la Direction interministérielle du numérique (DINUM), 20 avenue de Ségur, 75007 Paris, France.
      </p>
    </section>

    <section class="fr-mt-6w">
      <h2>Direction de la publication</h2>
      <p class="fr-mb-0">
        La direction de la publication est assurée par le directeur interministériel du numérique.
      </p>
    </section>

    <section class="fr-mt-6w">
      <h2>Hébergement</h2>
      <p class="fr-mb-0">
        Ce service est hébergé sur l’infrastructure opérée par la DINUM chez OVH SAS, 2 rue Kellermann, 59100 Roubaix, France.
      </p>
    </section>

    <section class="fr-mt-6w">
      <h2>Code source et licence</h2>
      <p>
        Le code source du catalogue est publié sur
        <a
          href="https://github.com/datagouv/algos.data.gouv.fr"
          target="_blank"
          rel="noopener noreferrer"
        >GitHub</a>.
      </p>
      <p class="fr-mb-0">
        Sauf mention explicite de propriété intellectuelle détenue par des tiers, les contenus de ce site sont proposés sous
        <a
          href="https://github.com/etalab/licence-ouverte/blob/master/LO.md"
          target="_blank"
          rel="noopener noreferrer"
        >licence ouverte Etalab 2.0</a>.
      </p>
    </section>
  </UiPageBody>
</template>
