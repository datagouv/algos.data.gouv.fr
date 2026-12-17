<script setup lang="ts">
import { catalogueBreadcrumb } from '@datagouv/algos-web/catalogue/record'
import { routeTitles } from '../../routes'

const title = routeTitles.personalData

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
      <h2>Responsable de traitement</h2>
      <p class="fr-mb-0">
        La Direction interministérielle du numérique (DINUM), 20 avenue de Ségur, 75007 Paris, est responsable des traitements liés au site <strong>algos.data.gouv.fr</strong>.
      </p>
    </section>

    <section class="fr-mt-6w">
      <h2>Données traitées</h2>
      <p>
        Le catalogue <strong>algos.data.gouv.fr</strong> est un site statique accessible sans création de compte. Il ne recueille aucune donnée personnelle par formulaire et ne met en œuvre aucun suivi publicitaire.
      </p>
      <p class="fr-mb-0">
        Seuls les journaux techniques du serveur d’hébergement (adresse IP, date, heure et adresse demandée) peuvent être enregistrés afin d’assurer la sécurité et le maintien en condition opérationnelle du service.
      </p>
    </section>

    <section class="fr-mt-6w">
      <h2>Vos droits</h2>
      <p class="fr-mb-0">
        Conformément au règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés, vous disposez d’un droit d’accès, de rectification, d’effacement et de limitation des données vous concernant. Vous pouvez également introduire une réclamation auprès de la
        <a
          href="https://www.cnil.fr/"
          target="_blank"
          rel="noopener noreferrer"
        >Commission nationale de l’informatique et des libertés (CNIL)</a>.
      </p>
    </section>
  </UiPageBody>
</template>
