import type { RegistryRecord } from '@datagouv/algos-core'
import { describe, expect, it } from 'vitest'
import { toCataloguePage, toRecordCard, toRecordDetail } from './record.ts'

const exampleRecord: RegistryRecord = {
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

describe('toRecordCard', () => {
  it('shows the French title and description, the authority and the tags of the record, and links to it', () => {
    expect(toRecordCard(exampleRecord)).toEqual({
      title: 'Calcul de l\'aide à la scolarité',
      description: expect.stringMatching(/^Calcule le montant de l'aide à la scolarité/),
      to: '/regles/prestagri-aide-scolarite',
      detail: 'Ministère de l\'Agriculture',
      tags: ['Solidarité', 'Catala', 'Code ouvert'],
    })
  })
})

describe('toCataloguePage', () => {
  it('titles the catalogue and shows a card per record', () => {
    expect(toCataloguePage([exampleRecord])).toEqual({
      title: 'Catalogue d\'algorithmes publics',
      filters: [],
      cards: [
        {
          card: toRecordCard(exampleRecord),
          values: expect.any(Object),
        },
      ],
    })
  })

  it('gives each card the value of its record for each filter', () => {
    const otherRecord: RegistryRecord = { ...exampleRecord, 'dct:identifier': 'autre', 'cprmv:method': 'openfisca' }
    const page = toCataloguePage([exampleRecord, otherRecord])
    expect(page.cards.map(({ values }) => values['cprmv:method'])).toEqual(['catala', 'openfisca'])
  })
})

describe('toRecordDetail', () => {
  function summaryValues(record: RegistryRecord, term: string) {
    return toRecordDetail(record).summary.find(definition => definition.term === term)?.values
  }

  it('shows the French title and description', () => {
    expect(toRecordDetail(exampleRecord)).toMatchObject({
      title: 'Calcul de l\'aide à la scolarité',
      description: expect.stringMatching(/^Calcule le montant de l'aide à la scolarité/),
    })
  })

  it('leads back to the catalogue in the breadcrumb', () => {
    expect(toRecordDetail(exampleRecord).breadcrumb).toEqual({
      links: [
        { label: 'Catalogue d\'algorithmes publics', to: '/' },
      ],
      current: 'Calcul de l\'aide à la scolarité',
    })
  })

  it('details the authority and the thematic area under the title', () => {
    expect(toRecordDetail(exampleRecord).details).toEqual(['Ministère de l\'Agriculture', 'Solidarité'])
  })

  it.each([
    ['open', 'Code ouvert', 'success'],
    ['hybrid', 'Code partiellement ouvert', 'neutral'],
    ['closed', 'Code fermé', 'neutral'],
  ] as const)('shows the engine as a neutral badge and a %s code as a %s badge', (openness, label, tone) => {
    expect(toRecordDetail({ ...exampleRecord, source_openness: openness }).badges).toEqual([
      { label: 'Catala', tone: 'neutral' },
      { label, tone },
    ])
  })

  it('lists the inputs and the outputs that the schemas of the record describe', () => {
    const detail = toRecordDetail({
      ...exampleRecord,
      input_schema: {
        type: 'object',
        properties: {
          income: { type: 'number' },
        },
      },
      output_schema: {
        type: 'object',
        properties: {
          amount: { type: 'number' },
        },
      },
    })
    expect(detail.inputs.map(field => field.name)).toEqual(['income'])
    expect(detail.outputs.map(field => field.name)).toEqual(['amount'])
  })

  it('lists no input and no output for a record without schema', () => {
    expect(toRecordDetail(exampleRecord)).toMatchObject({ inputs: [], outputs: [] })
  })

  it('summarises the filled fields of the record, in a fixed order', () => {
    const detail = toRecordDetail({
      ...exampleRecord,
      'cprmv:validFrom': '2026-01-01',
      'dct:subject': ['aide-scolarite', 'quotient-familial'],
      'dct:modified': '2026-06-26',
    })
    expect(detail.summary.map(definition => definition.term)).toEqual([
      'Autorité compétente',
      'Identifiant',
      'Version',
      'Validité',
      'Code source',
      'Thématiques',
      'Dernière mise à jour',
    ])
    expect(summaryValues({
      ...exampleRecord,
      'dct:subject': ['aide-scolarite', 'quotient-familial'],
    }, 'Thématiques')).toEqual([
      { label: 'aide-scolarite' },
      { label: 'quotient-familial' },
    ])
  })

  it('leaves the empty fields of the record out of the summary', () => {
    const detail = toRecordDetail({ ...exampleRecord, 'dct:source': null, 'source_commit': null })
    expect(detail.summary.map(definition => definition.term)).toEqual(['Autorité compétente', 'Identifiant', 'Version'])
  })

  it('names the authority by its label and shows the identifier as code', () => {
    expect(summaryValues(exampleRecord, 'Autorité compétente')).toEqual([
      { label: 'Ministère de l\'Agriculture', href: 'https://github.com/betagouv/prestagri#organisation' },
    ])
    expect(summaryValues(exampleRecord, 'Identifiant')).toEqual([
      { label: 'prestagri-aide-scolarite', code: true },
    ])
  })

  it.each([
    ['2026-01-01', '2026-12-31', 'Du 1er janvier 2026 au 31 décembre 2026'],
    ['2026-01-01', null, 'Depuis le 1er janvier 2026'],
    [null, '2026-12-31', 'Jusqu\'au 31 décembre 2026'],
  ])('describes the validity from %s to %s', (validFrom, validThrough, validity) => {
    expect(summaryValues({ ...exampleRecord, 'cprmv:validFrom': validFrom, 'cprmv:validUntil': validThrough }, 'Validité')).toEqual([
      { label: validity },
    ])
  })

  it('links the commit of a GitHub repository to its tree, under its first seven characters', () => {
    expect(summaryValues(exampleRecord, 'Code source')).toEqual([
      { label: 'github.com/betagouv/prestagri', href: 'https://github.com/betagouv/prestagri' },
      { label: '478b3cc', code: true, href: 'https://github.com/betagouv/prestagri/tree/478b3cc2ab28299c73b94fdd192b0559ae5873b8' },
    ])
  })

  it.each([
    'https://github.com/betagouv/prestagri/',
    'https://github.com/betagouv/prestagri.git',
  ])('links the commit of %s to the tree of the repository', (repository) => {
    expect(summaryValues({ ...exampleRecord, 'dct:source': repository }, 'Code source')?.[1]?.href)
      .toBe('https://github.com/betagouv/prestagri/tree/478b3cc2ab28299c73b94fdd192b0559ae5873b8')
  })

  it.each([
    'https://gitlab.example/group/rules',
    'https://github.com/betagouv/prestagri/tree/main',
  ])('shows the commit of %s as text', (repository) => {
    expect(summaryValues({ ...exampleRecord, 'dct:source': repository }, 'Code source')?.[1]).toEqual({ label: '478b3cc', code: true })
  })

  it('shows the legal resources in the order of the record, without a link for an address outside the web', () => {
    const detail = toRecordDetail({
      ...exampleRecord,
      'cprmv:isBasedOn': [
        { 'eli:title': 'Code électoral, article L.2', 'schema:url': 'https://www.legifrance.gouv.fr/codes/id/LEGITEXT000006070239/' },
        { 'eli:title': 'Texte sans adresse web', 'schema:url': 'javascript:alert(1)' },
      ],
    })
    expect(detail.legalResources).toEqual([
      { label: 'Code électoral, article L.2', href: 'https://www.legifrance.gouv.fr/codes/id/LEGITEXT000006070239/' },
      { label: 'Texte sans adresse web', href: null },
    ])
  })

  it('shows no legal resource for a record that gives none', () => {
    expect(toRecordDetail(exampleRecord).legalResources).toEqual([])
  })

  it.each([
    'javascript:alert(1)',
    'data:text/html,test',
    'not a url',
  ])('shows %s as text, without a link', (url) => {
    const record = {
      ...exampleRecord,
      'cv:hasCompetentAuthority': { ...exampleRecord['cv:hasCompetentAuthority'], '@id': url },
      'dct:source': url,
      'source_commit': null,
    }
    expect(summaryValues(record, 'Autorité compétente')).toEqual([
      { label: 'Ministère de l\'Agriculture' },
    ])
    expect(summaryValues(record, 'Code source')).toEqual([
      { label: url },
    ])
  })
})
