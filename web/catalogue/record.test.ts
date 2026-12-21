import type { RegistryRecord } from '@datagouv/algos-core'
import { describe, expect, it } from 'vitest'
import { exampleRecord } from './fixtures/record.ts'
import { toCataloguePage, toRecordCard, toRecordDetail } from './record.ts'

describe('toRecordCard', () => {
  it('shows the French title and description, the authority, the thematic area and the badges of the record, and links to it', () => {
    expect(toRecordCard(exampleRecord)).toEqual({
      title: 'Calcul de l\'aide à la scolarité',
      description: expect.stringMatching(/^Calcule le montant de l'aide à la scolarité/),
      to: '/regles/prestagri-aide-scolarite',
      detail: 'Ministère de l\'Agriculture',
      tags: [
        { label: 'Solidarité', icon: 'heart' },
      ],
      features: [
        { label: 'Code source', icon: 'code' },
      ],
      badges: [
        { qualifier: 'code', label: 'ouvert', tone: 'success' },
        { qualifier: 'moteur', label: 'Catala', tone: 'neutral' },
      ],
      note: 'v0.1.0',
    })
  })

  it('lists what the page of the record shows: its fields, its source and its legal resources', () => {
    const card = toRecordCard({
      ...exampleRecord,
      'input_schema': {
        type: 'object',
        properties: {
          income: { type: 'number' },
        },
      },
      'cprmv:isBasedOn': [
        { 'eli:title': 'Code électoral, article L.2', 'schema:url': 'https://www.legifrance.gouv.fr/codes/id/LEGITEXT000006070239/' },
      ],
    })
    expect(card.features?.map(feature => feature.label)).toEqual(['Entrées et sorties', 'Code source', 'Base légale'])
    expect(toRecordCard({ ...exampleRecord, 'dct:source': null, 'source_commit': null }).features).toEqual([])
  })

  it('mentions the inputs and outputs only when the page of the record shows a field', () => {
    const card = toRecordCard({
      ...exampleRecord,
      input_schema: { type: 'object' },
      output_schema: null,
    })
    expect(card.features?.map(feature => feature.label)).toEqual(['Code source'])
  })

  it('shows the same badges as the page of the record', () => {
    expect(toRecordCard(exampleRecord).badges).toEqual(toRecordDetail(exampleRecord).badges)
  })

  it.each([
    ['2026-06-26', '2026-01-10', 'v0.1.0 · mise à jour le 26\u00A0juin\u00A02026'],
    [null, '2026-07-07', 'v0.1.0 · créée le 7\u00A0juillet\u00A02026'],
    [null, '2026-07-01', 'v0.1.0 · créée le 1er\u00A0juillet\u00A02026'],
  ])('notes the version, then the date of the last update %s, or else of the creation %s', (modified, created, note) => {
    expect(toRecordCard({ ...exampleRecord, 'dct:modified': modified, 'dct:created': created }).note).toBe(note)
  })

  it('notes the date alone for a version that is not a number, and nothing without version nor date', () => {
    expect(toRecordCard({ ...exampleRecord, 'schema:version': 'latest', 'dct:modified': '2026-06-26' }).note).toBe('mise à jour le 26\u00A0juin\u00A02026')
    expect(toRecordCard({ ...exampleRecord, 'schema:version': 'latest' })).not.toHaveProperty('note')
  })
})

describe('toCataloguePage', () => {
  it('titles the catalogue and shows a card per record', () => {
    expect(toCataloguePage([exampleRecord])).toEqual({
      title: 'Catalogue d\'algorithmes publics',
      lead: expect.stringMatching(/^Les règles de calcul/),
      filters: [],
      sorts: [
        { value: 'recent', label: 'Mise à jour récente' },
        { value: 'alpha', label: 'Ordre alphabétique' },
      ],
      cards: [
        {
          card: toRecordCard(exampleRecord),
          values: expect.any(Object),
          text: expect.any(String),
          ranks: { recent: 0, alpha: 0 },
        },
      ],
    })
  })

  it('gives each card the value of its record for each filter', () => {
    const otherRecord: RegistryRecord = { ...exampleRecord, 'dct:identifier': 'autre', 'cprmv:method': 'openfisca' }
    const page = toCataloguePage([exampleRecord, otherRecord])
    expect(page.cards.map(({ values }) => values.moteur)).toEqual(['catala', 'openfisca'])
  })

  it('gives each card the text to search: its title, its description, its authority, its thematic area and its subjects', () => {
    const [card] = toCataloguePage([
      {
        ...exampleRecord,
        'dct:subject': ['bourse', 'lycée agricole'],
      },
    ]).cards
    expect(card?.text).toBe('Calcul de l\'aide à la scolarité Calcule le montant de l\'aide à la scolarité à partir du quotient familial du foyer. Ministère de l\'Agriculture Solidarité bourse lycée agricole')
  })

  it('gives each card its rank for each sort', () => {
    const laterRecord: RegistryRecord = {
      ...exampleRecord,
      'dct:identifier': 'autre',
      'dct:title': { fr: 'Aide au logement' },
      'dct:modified': '2026-12-01',
    }
    expect(toCataloguePage([exampleRecord, laterRecord]).cards.map(({ ranks }) => ranks)).toEqual([
      { recent: 1, alpha: 1 },
      { recent: 0, alpha: 0 },
    ])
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

  it('shows no action when the project declares none', () => {
    expect(toRecordDetail(exampleRecord).actions).toEqual([])
  })

  it('leads each action of the project to the record, by its encoded identifier', () => {
    const record = { ...exampleRecord, 'dct:identifier': 'aide scolarité' }
    expect(toRecordDetail(record, [
      { label: 'Calculer avec mes données', to: '/calculer/:identifier' },
    ]).actions).toEqual([
      { label: 'Calculer avec mes données', to: '/calculer/aide%20scolarit%C3%A9' },
    ])
  })

  it('details the authority and the thematic area under the title', () => {
    expect(toRecordDetail(exampleRecord).details).toEqual(['Ministère de l\'Agriculture', 'Solidarité'])
  })

  it.each([
    ['open', 'ouvert', 'success'],
    ['hybrid', 'partiel', 'warning'],
    ['closed', 'fermé', 'muted'],
  ] as const)('shows a %s code as the badge « code %s » of tone %s, then the engine as a neutral badge', (openness, label, tone) => {
    expect(toRecordDetail({ ...exampleRecord, source_openness: openness }).badges).toEqual([
      { qualifier: 'code', label, tone },
      { qualifier: 'moteur', label: 'Catala', tone: 'neutral' },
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

  it('gives the sample input as JSON indented by two spaces, as a list too, without escaping its HTML', () => {
    expect(toRecordDetail({
      ...exampleRecord,
      sample_input: {
        texte: '<b>gras</b>',
        liste: [1, true, null],
      },
    }).sampleInput).toBe('{\n  "texte": "<b>gras</b>",\n  "liste": [\n    1,\n    true,\n    null\n  ]\n}')
    expect(toRecordDetail({
      ...exampleRecord,
      sample_input: [
        { age: 18 },
      ],
    }).sampleInput).toBe('[\n  {\n    "age": 18\n  }\n]')
  })

  it('gives no sample input for a record whose sample input is null or missing', () => {
    expect(toRecordDetail({ ...exampleRecord, sample_input: null }).sampleInput).toBeNull()
    expect(exampleRecord).not.toHaveProperty('sample_input')
    expect(toRecordDetail(exampleRecord).sampleInput).toBeNull()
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

  it('dates the record by its creation when it gives no update', () => {
    expect(summaryValues({ ...exampleRecord, 'dct:created': '2026-10-21' }, 'Date de création')).toEqual([
      { label: '21 octobre 2026' },
    ])
    expect(summaryValues({ ...exampleRecord, 'dct:created': '2026-10-21' }, 'Dernière mise à jour')).toBeUndefined()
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
    'https://gitlab.example/group/rules.git',
  ])('links the commit of the GitLab repository %s to its tree', (repository) => {
    expect(summaryValues({ ...exampleRecord, 'dct:source': repository }, 'Code source')?.[1]?.href)
      .toBe('https://gitlab.example/group/rules/-/tree/478b3cc2ab28299c73b94fdd192b0559ae5873b8')
  })

  it.each([
    'https://forge.example/group/rules',
    'https://github.com/betagouv/prestagri/tree/main',
    'https://gitlab.example/group/rules/-/tree/main',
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
