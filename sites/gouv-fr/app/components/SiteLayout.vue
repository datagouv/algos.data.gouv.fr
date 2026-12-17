<script setup lang="ts">
import { routes } from '@datagouv/algos-web/routes'
import { DsfrFooter, DsfrHeader, DsfrNavigation, DsfrSkipLinks } from '@gouvminint/vue-dsfr'
import { routes as siteRoutes } from '../../routes'

const { siteName, navigation } = useAppConfig()
const logoText = ['République', 'Française']
const skipLinks = [
  { id: 'content', text: 'Accéder au contenu' },
  { id: 'footer', text: 'Accéder au pied de page' },
]
</script>

<template>
  <DsfrSkipLinks :links="skipLinks" />
  <DsfrHeader
    :service-title="siteName"
    service-description="Règles publiques modélisées, ouvertes et réutilisables"
    :home-to="routes.catalogue"
    :logo-text="logoText"
  >
    <template #mainnav>
      <DsfrNavigation :nav-items="navigation" />
    </template>
  </DsfrHeader>
  <main
    id="content"
    tabindex="-1"
  >
    <slot />
  </main>
  <DsfrFooter
    id="footer"
    :home-link="routes.catalogue"
    :logo-text="logoText"
    a11y-compliance="non conforme"
    :a11y-compliance-link="siteRoutes.accessibility"
    :legal-link="siteRoutes.legalNotice"
    :personal-data-link="siteRoutes.personalData"
    :cookies-link="siteRoutes.cookies"
  />
</template>
