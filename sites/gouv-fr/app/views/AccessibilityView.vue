<script setup lang="ts">
import { catalogueBreadcrumb } from '@datagouv/algos-web/catalogue/record'
import { routeTitles } from '../../routes'

const title = routeTitles.accessibility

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
      <p>
        La Direction interministérielle du numérique (DINUM) s’engage à rendre ce site accessible, conformément à l’article 47 de la loi n° 2005-102 du 11 février 2005.
      </p>
      <p class="fr-mb-0">
        Cette déclaration d’accessibilité s’applique au catalogue <strong>algos.data.gouv.fr</strong>.
      </p>
    </section>

    <section class="fr-mt-6w">
      <h2>État de conformité</h2>
      <p class="fr-mb-0">
        Le site <strong>algos.data.gouv.fr</strong> est non conforme avec le référentiel général d’amélioration de l’accessibilité (RGAA), en l’absence d’audit de conformité réalisé à ce jour.
      </p>
    </section>

    <section class="fr-mt-6w">
      <h2>Amélioration et contact</h2>
      <p class="fr-mb-0">
        Si vous rencontrez un défaut d’accessibilité vous empêchant d’accéder à un contenu ou une fonctionnalité du site, vous pouvez nous le signaler sur le
        <a
          href="https://github.com/datagouv/algos.data.gouv.fr/issues"
          target="_blank"
          rel="noopener noreferrer"
        >dépôt GitHub du projet</a>.
      </p>
    </section>

    <section class="fr-mt-6w">
      <h2>Voies de recours</h2>
      <p>
        Si vous constatez un défaut d’accessibilité qui vous empêche d’accéder à un contenu ou une fonctionnalité du site, et que vous ne parvenez pas à obtenir une réponse rapide de notre part, vous pouvez adresser vos doléances ou une demande de saisine au Défenseur des droits :
      </p>
      <ul class="fr-mb-0">
        <li>
          <a
            href="https://formulaire.defenseurdesdroits.fr/"
            target="_blank"
            rel="noopener noreferrer"
          >Écrire un message au Défenseur des droits</a>
        </li>
        <li>
          <a
            href="https://www.defenseurdesdroits.fr/saisir/delegues"
            target="_blank"
            rel="noopener noreferrer"
          >Contacter le délégué du Défenseur des droits dans votre région</a>
        </li>
        <li>
          Envoyer un courrier par la poste (gratuit, sans timbre) : Défenseur des droits, Libre réponse 71120, 75342 Paris CEDEX 07
        </li>
      </ul>
    </section>
  </UiPageBody>
</template>
