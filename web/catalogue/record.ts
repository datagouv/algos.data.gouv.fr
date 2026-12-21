import type { RegistryRecord } from '@datagouv/algos-core'
import type { UiBadge, UiBreadcrumbProps, UiCard, UiDefinition, UiDefinitionValue, UiField, UiFilter, UiFilterableCard, UiLabel, UiLink, UiSortOption } from '../shared/types/ui'
import { recordPath, routes, withIdentifier } from '../routes'
import { facetLabel, toFacetValues, toFilters } from './facets'
import { toFields } from './fields'
import { METHOD_BADGE_LABELS, SOURCE_OPENNESS_BADGE_LABELS, SOURCE_OPENNESS_TONES, THEMATIC_AREA_ICONS } from './labels'
import { lastChange, SORT_OPTIONS, toRanks } from './sorts'

export interface CataloguePage {
  title: string
  lead: string
  filters: UiFilter[]
  sorts: UiSortOption[]
  cards: UiFilterableCard[]
}

export interface ExternalLink {
  label: string
  href: string | null
}

export interface RecordDetail {
  title: string
  breadcrumb: UiBreadcrumbProps
  details: string[]
  badges: UiBadge[]
  description: string
  inputs: UiField[]
  sampleInput: string | null
  outputs: UiField[]
  legalResources: ExternalLink[]
  summary: UiDefinition[]
  actions: UiLink[]
}

const CATALOGUE_TITLE = 'Catalogue d\'algorithmes publics'

const CATALOGUE_LEAD = 'Les règles de calcul des droits et des services publics, chacune décrite par une fiche.'

const WEB_PROTOCOLS = new Set(['http:', 'https:'])

// the address of a repository on a forge, without the .git suffix or the final slash, and the path of its tree at a commit
const FORGES = [
  { repository: /^https:\/\/github\.com\/[^/]+\/[^/]+?(?=(?:\.git)?\/?$)/, tree: '/tree/' },
  { repository: /^https:\/\/gitlab\.[^/]+\/(?:(?!\/-\/).)+?(?=(?:\.git)?\/?$)/, tree: '/-/tree/' },
]

const CHANGE_NOTES = { modified: 'mise à jour le', created: 'créée le' }

const CHANGE_TERMS = { modified: 'Dernière mise à jour', created: 'Date de création' }

const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })

export function toRecordCard(record: RegistryRecord): UiCard {
  return {
    title: record['dct:title'].fr,
    description: record['dct:description'].fr,
    to: recordPath(record['dct:identifier']),
    detail: record['cv:hasCompetentAuthority']['skos:prefLabel'],
    tags: [
      {
        label: facetLabel(record, 'cv:thematicArea'),
        icon: THEMATIC_AREA_ICONS[record['cv:thematicArea']],
      },
    ],
    features: toFeatures(record),
    badges: toBadges(record),
    ...toNote(record),
  }
}

export function toCataloguePage(records: RegistryRecord[]): CataloguePage {
  const ranks = toRanks(records)
  return {
    title: CATALOGUE_TITLE,
    lead: CATALOGUE_LEAD,
    filters: toFilters(records),
    sorts: SORT_OPTIONS,
    cards: records.map((record, index) => ({
      card: toRecordCard(record),
      values: toFacetValues(record),
      text: toSearchedText(record),
      ranks: ranks[index],
    })),
  }
}

function toSearchedText(record: RegistryRecord): string {
  return [
    record['dct:title'].fr,
    record['dct:description'].fr,
    record['cv:hasCompetentAuthority']['skos:prefLabel'],
    facetLabel(record, 'cv:thematicArea'),
    ...(record['dct:subject'] ?? []),
  ].join(' ')
}

export function toRecordDetail(record: RegistryRecord, actions: UiLink[] = []): RecordDetail {
  const title = record['dct:title'].fr
  return {
    title,
    breadcrumb: catalogueBreadcrumb(title),
    details: [
      record['cv:hasCompetentAuthority']['skos:prefLabel'],
      facetLabel(record, 'cv:thematicArea'),
    ],
    badges: toBadges(record),
    description: record['dct:description'].fr,
    inputs: toFields(record.input_schema),
    sampleInput: toSampleInput(record),
    outputs: toFields(record.output_schema),
    legalResources: (record['cprmv:isBasedOn'] ?? []).map(resource => externalLink(resource['schema:url'], resource['eli:title'])),
    summary: toSummary(record),
    actions: actions.map(action => ({
      label: action.label,
      to: withIdentifier(action.to, record['dct:identifier']),
    })),
  }
}

function toSampleInput(record: RegistryRecord): string | null {
  const sample = record.sample_input ?? null
  return sample === null
    ? null
    : JSON.stringify(sample, null, 2)
}

function toBadges(record: RegistryRecord): UiBadge[] {
  return [
    {
      qualifier: 'code',
      label: SOURCE_OPENNESS_BADGE_LABELS[record.source_openness],
      tone: SOURCE_OPENNESS_TONES[record.source_openness],
    },
    {
      qualifier: 'moteur',
      label: METHOD_BADGE_LABELS[record['cprmv:method']],
      tone: 'neutral',
    },
  ]
}

function toFeatures(record: RegistryRecord): UiLabel[] {
  const features: UiLabel[] = []
  if (toFields(record.input_schema).length + toFields(record.output_schema).length > 0) {
    features.push({ label: 'Entrées et sorties', icon: 'exchange' })
  }
  if (record['dct:source'] !== null) {
    features.push({ label: 'Code source', icon: 'code' })
  }
  if ((record['cprmv:isBasedOn'] ?? []).length > 0) {
    features.push({ label: 'Base légale', icon: 'scales' })
  }
  return features
}

function toNote(record: RegistryRecord): Pick<UiCard, 'note'> {
  const change = lastChange(record)
  const parts = [
    /^\d/.test(record['schema:version'])
      ? `v${record['schema:version']}`
      : null,
    change === null
      ? null
      : `${CHANGE_NOTES[change.kind]} ${unbreakable(formatDate(change.date) ?? '')}`,
  ].filter(part => part !== null)
  return parts.length === 0
    ? {}
    : {
        note: parts.join(' · '),
      }
}

function toSummary(record: RegistryRecord): UiDefinition[] {
  const change = lastChange(record)
  const authority = record['cv:hasCompetentAuthority']
  return [
    {
      term: 'Autorité compétente',
      values: [
        linkValue(authority['@id'], authority['skos:prefLabel']),
      ],
    },
    {
      term: 'Identifiant',
      values: [
        { label: record['dct:identifier'], code: true },
      ],
    },
    {
      term: 'Version',
      values: textValues(record['schema:version']),
    },
    {
      term: 'Validité',
      values: textValues(describeValidity(record['cprmv:validFrom'], record['cprmv:validUntil'])),
    },
    {
      term: 'Code source',
      values: sourceValues(record['dct:source'], record.source_commit),
    },
    {
      term: 'Thématiques',
      values: (record['dct:subject'] ?? []).flatMap(textValues),
    },
    {
      term: CHANGE_TERMS[change?.kind ?? 'modified'],
      values: textValues(formatDate(change?.date ?? null)),
    },
  ].filter(definition => definition.values.length > 0)
}

function textValues(label: string | null): UiDefinitionValue[] {
  return label === null
    ? []
    : [
        { label },
      ]
}

function sourceValues(repository: string | null, commit: string | null): UiDefinitionValue[] {
  if (repository === null) {
    return []
  }
  const address = linkValue(repository, repository.replace(/^https?:\/\//, ''))
  return commit === null
    ? [address]
    : [
        address,
        commitValue(repository, commit),
      ]
}

// a repository outside the known forges keeps the commit as text
function commitValue(repository: string, commit: string): UiDefinitionValue {
  const value = {
    label: commit.slice(0, 7),
    code: true,
  }
  for (const forge of FORGES) {
    const [address] = repository.match(forge.repository) ?? []
    if (address !== undefined) {
      return { ...value, href: `${address}${forge.tree}${encodeURIComponent(commit)}` }
    }
  }
  return value
}

export function catalogueBreadcrumb(current: string): UiBreadcrumbProps {
  return {
    links: [
      { label: CATALOGUE_TITLE, to: routes.catalogue },
    ],
    current,
  }
}

// the schema accepts any URI scheme, javascript: included, so only web addresses become links
function externalLink(url: string, label = url): ExternalLink {
  const href = WEB_PROTOCOLS.has(URL.parse(url)?.protocol ?? '')
    ? url
    : null
  return { label, href }
}

function linkValue(url: string, label: string): UiDefinitionValue {
  const { href } = externalLink(url)
  return href === null
    ? { label }
    : { label, href }
}

function describeValidity(from: string | null, to: string | null): string | null {
  if (from && to) {
    return `Du ${formatDate(from)} au ${formatDate(to)}`
  }
  if (from) {
    return `Depuis le ${formatDate(from)}`
  }
  if (to) {
    return `Jusqu'au ${formatDate(to)}`
  }
  return null
}

// the narrow column of a card wraps its note: a date stays on one line
function unbreakable(text: string): string {
  return text.replaceAll(' ', '\u00A0')
}

function formatDate(date: string | null): string | null {
  // Intl writes the first day of a month as « 1 », French typography writes « 1er »
  return date === null
    ? null
    : DATE_FORMAT.format(new Date(date)).replace(/^1 /, '1er ')
}
