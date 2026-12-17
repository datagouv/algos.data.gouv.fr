export const routes = {
  reference: '/referencer-ses-regles',
  accessibility: '/accessibilite',
  legalNotice: '/mentions-legales',
  personalData: '/donnees-personnelles',
  cookies: '/cookies',
} as const

export type RouteName = keyof typeof routes

export const routeTitles: Record<RouteName, string> = {
  reference: 'Référencer un algorithme',
  accessibility: 'Déclaration d’accessibilité',
  legalNotice: 'Mentions légales',
  personalData: 'Données personnelles',
  cookies: 'Gestion des cookies',
}
