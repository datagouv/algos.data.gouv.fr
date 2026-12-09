import type { RegistryRecord } from '@datagouv/algos-core'
import type { UiBadge, UiBreadcrumbProps, UiCard, UiDefinition, UiDefinitionValue, UiField, UiFilter, UiFilterableCard } from '../shared/types/ui'
import { recordPath, routes } from '../routes'
import { facetLabel, toFacetValues, toFilters } from './facets'
import { toFields } from './fields'

export interface CataloguePage {
  title: string
  filters: UiFilter[]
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
  outputs: UiField[]
  legalResources: ExternalLink[]
  summary: UiDefinition[]
}

const CATALOGUE_TITLE = 'Catalogue d\'algorithmes publics'

const WEB_PROTOCOLS = new Set(['http:', 'https:'])

// the address of a repository, without the .git suffix or the final slash that may follow it
const GITHUB_REPOSITORY = /^https:\/\/github\.com\/[^/]+\/[^/]+?(?=(?:\.git)?\/?$)/

const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })

export function toRecordCard(record: RegistryRecord): UiCard {
  return {
    title: record['dct:title'].fr,
    description: record['dct:description'].fr,
    to: recordPath(record['dct:identifier']),
    detail: record['cv:hasCompetentAuthority']['skos:prefLabel'],
    tags: [
      facetLabel(record, 'cv:thematicArea'),
      facetLabel(record, 'cprmv:method'),
      facetLabel(record, 'source_openness'),
    ],
  }
}

export function toCataloguePage(records: RegistryRecord[]): CataloguePage {
  return {
    title: CATALOGUE_TITLE,
    filters: toFilters(records),
    cards: records.map(record => ({
      card: toRecordCard(record),
      values: toFacetValues(record),
    })),
  }
}

export function toRecordDetail(record: RegistryRecord): RecordDetail {
  const title = record['dct:title'].fr
  return {
    title,
    breadcrumb: catalogueBreadcrumb(title),
    details: [
      record['cv:hasCompetentAuthority']['skos:prefLabel'],
      facetLabel(record, 'cv:thematicArea'),
    ],
    badges: [
      {
        label: facetLabel(record, 'cprmv:method'),
        tone: 'neutral',
      },
      {
        label: facetLabel(record, 'source_openness'),
        tone: record.source_openness === 'open'
          ? 'success'
          : 'neutral',
      },
    ],
    description: record['dct:description'].fr,
    inputs: toFields(record.input_schema),
    outputs: toFields(record.output_schema),
    legalResources: (record['cprmv:isBasedOn'] ?? []).map(resource => externalLink(resource['schema:url'], resource['eli:title'])),
    summary: toSummary(record),
  }
}

function toSummary(record: RegistryRecord): UiDefinition[] {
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
      term: 'Dernière mise à jour',
      values: textValues(formatDate(record['dct:modified'] ?? record['dct:created'])),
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

// GitHub serves the tree of a repository at a commit under /tree/<hash>; any other address keeps the commit as text
function commitValue(repository: string, commit: string): UiDefinitionValue {
  const value = {
    label: commit.slice(0, 7),
    code: true,
  }
  const [address] = repository.match(GITHUB_REPOSITORY) ?? []
  return address === undefined
    ? value
    : { ...value, href: `${address}/tree/${encodeURIComponent(commit)}` }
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

function formatDate(date: string | null): string | null {
  // Intl writes the first day of a month as « 1 », French typography writes « 1er »
  return date === null
    ? null
    : DATE_FORMAT.format(new Date(date)).replace(/^1 /, '1er ')
}
