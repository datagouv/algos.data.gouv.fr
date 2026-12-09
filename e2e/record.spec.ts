import { expect, test } from '@playwright/test'
import { findViolations } from './axe.ts'

test('the page of a record shows its inputs, its outputs and its summary', async ({ page }) => {
  await page.goto('/regles/prestagri-aide-scolarite')
  const main = page.getByRole('main')
  for (const name of ['Entrées', 'Sorties', 'Informations']) {
    await expect(main.getByRole('heading', { name, exact: true })).toBeVisible()
  }
  await expect(main.getByText('obligatoire', { exact: true }).first()).toBeVisible()
  expect(await findViolations(page)).toEqual([])
})

test('the page of a record without schema shows its legal resources as links, without inputs', async ({ page }) => {
  await page.goto('/regles/civique-droit-vote')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { name: 'Base légale', exact: true })).toBeVisible()
  await expect(main.getByRole('link', { name: /^(Code électoral|Constitution), article/ })).toHaveCount(4)
  await expect(main.getByRole('heading', { name: 'Entrées', exact: true })).toHaveCount(0)
  expect(await findViolations(page)).toEqual([])
})

test('the page of each record shows the fields that its schemas describe', async ({ page, request }) => {
  const registry = await (await request.get('/registry.json')).json() as { records: Record<string, unknown>[] }
  expect(registry.records).not.toHaveLength(0)
  for (const record of registry.records) {
    const identifier = String(record['dct:identifier'])
    await page.goto(`/regles/${encodeURIComponent(identifier)}`)
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1 })).toBeVisible()
    for (const [schema, name] of [
      ['input_schema', 'Entrées'],
      ['output_schema', 'Sorties'],
    ] as const) {
      const expected = record[schema]
        ? 1
        : 0
      await expect(main.getByRole('heading', { name, exact: true }), `${identifier}, ${schema}`).toHaveCount(expected)
    }
  }
})
