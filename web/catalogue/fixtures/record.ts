import type { RegistryRecord } from '@datagouv/algos-core'

export const exampleRecord: RegistryRecord = {
  '@id': 'https://regles.data.gouv.fr/regles/ministere-agriculture/prestagri-aide-scolarite',
  'dct:identifier': 'prestagri-aide-scolarite',
  'schema:version': '0.1.0',
  'dct:title': { fr: 'Calcul de l\'aide à la scolarité', en: 'School allowance calculation' },
  'dct:description': { fr: 'Calcule le montant de l\'aide à la scolarité à partir du quotient familial du foyer.' },
  'cprmv:validFrom': null,
  'cprmv:validUntil': null,
  'dct:subject': null,
  'dct:source': 'https://github.com/betagouv/prestagri',
  'source_commit': '478b3cc2ab28299c73b94fdd192b0559ae5873b8',
  'dct:created': null,
  'dct:modified': null,
  'cv:hasCompetentAuthority': { '@id': 'https://github.com/betagouv/prestagri#organisation', 'skos:prefLabel': 'Ministère de l\'Agriculture' },
  'cv:thematicArea': 'solidarity',
  'cprmv:method': 'catala',
  'source_openness': 'open',
  'cprmv:isBasedOn': null,
}
