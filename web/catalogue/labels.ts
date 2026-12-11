import type { RegistryRecord } from '@datagouv/algos-core'
import type { UiBadge, UiIcon } from '../shared/types/ui'

export const THEMATIC_AREA_LABELS: Record<RegistryRecord['cv:thematicArea'], string> = {
  solidarity: 'Solidarité',
  taxation: 'Fiscalité',
  employment: 'Emploi',
  retirement: 'Retraite',
  housing: 'Logement',
  culture: 'Culture',
  health: 'Santé',
  citizenship: 'Citoyenneté',
  education: 'Éducation',
  sport: 'Sport',
}

export const THEMATIC_AREA_ICONS: Record<RegistryRecord['cv:thematicArea'], UiIcon> = {
  solidarity: 'heart',
  taxation: 'euro',
  employment: 'briefcase',
  retirement: 'calendar',
  housing: 'home',
  culture: 'palette',
  health: 'first-aid',
  citizenship: 'government',
  education: 'book',
  sport: 'medal',
}

export const METHOD_LABELS: Record<RegistryRecord['cprmv:method'], string> = {
  publicodes: 'Publicodes',
  openfisca: 'OpenFisca',
  catala: 'Catala',
  other: 'Autre moteur',
}

export const SOURCE_OPENNESS_LABELS: Record<RegistryRecord['source_openness'], string> = {
  open: 'Code ouvert',
  hybrid: 'Code partiellement ouvert',
  closed: 'Code fermé',
}

// the value of a badge, read after its qualifier: « moteur Catala », « code ouvert »
export const METHOD_BADGE_LABELS: Record<RegistryRecord['cprmv:method'], string> = {
  ...METHOD_LABELS,
  other: 'autre',
}

export const SOURCE_OPENNESS_BADGE_LABELS: Record<RegistryRecord['source_openness'], string> = {
  open: 'ouvert',
  hybrid: 'partiel',
  closed: 'fermé',
}

export const SOURCE_OPENNESS_TONES: Record<RegistryRecord['source_openness'], UiBadge['tone']> = {
  open: 'success',
  hybrid: 'warning',
  closed: 'muted',
}

export const FACET_LABELS = {
  'cv:thematicArea': { name: 'domaine', label: 'Domaine', allLabel: 'Tous les domaines' },
  'cv:hasCompetentAuthority': { name: 'organisme', label: 'Organisme', allLabel: 'Tous les organismes' },
  'cprmv:method': { name: 'moteur', label: 'Moteur de calcul', allLabel: 'Tous les moteurs' },
  'source_openness': { name: 'code', label: 'Ouverture du code', allLabel: 'Tous les niveaux d\'ouverture' },
}

export type Facet = keyof typeof FACET_LABELS

export const SCHEMA_TYPE_LABELS: Record<string, string> = {
  string: 'texte',
  number: 'nombre',
  integer: 'nombre entier',
  boolean: 'booléen',
  object: 'objet',
  array: 'liste',
}
