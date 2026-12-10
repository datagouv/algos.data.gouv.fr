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

test('the page of a record shows its sample input as code, right after its inputs', async ({ page, request }) => {
  const registry = await (await request.get('/registry.json')).json() as { records: Record<string, unknown>[] }
  const record = registry.records.find(item => item['dct:identifier'] === 'prestagri-aide-scolarite')
  expect(record?.sample_input).toBeTruthy()
  await page.goto('/regles/prestagri-aide-scolarite')
  const main = page.getByRole('main')
  const headings = await main.getByRole('heading', { level: 2 }).allTextContents()
  expect(headings[headings.indexOf('Entrées') + 1]).toBe('Exemple d\'entrées')
  // toHaveText would compare without the line breaks and the indentation
  const code = await main.locator('pre').evaluate(element => element.textContent)
  expect(code).toBe(JSON.stringify(record?.sample_input, null, 2))
})

test('a record opened from the catalogue shows its sample input as code', async ({ page, request }) => {
  const registry = await (await request.get('/registry.json')).json() as { records: Record<string, unknown>[] }
  const record = registry.records.find(item => item['dct:identifier'] === 'prestagri-aide-scolarite')
  // a link clicked before Vue has hydrated the catalogue loads the generated page: the mark on the window tells the two apart
  await expect(async () => {
    await page.goto('/')
    await page.evaluate(() => Object.assign(window, { openedFromCatalogue: true }))
    await page.getByRole('link', { name: 'Calcul de l\'aide à la scolarité' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calcul de l\'aide à la scolarité', { timeout: 1000 })
    expect(await page.evaluate(() => 'openedFromCatalogue' in window)).toBe(true)
  }).toPass()
  const block = page.getByRole('main').locator('pre')
  await expect(block).toBeVisible()
  expect(await block.evaluate(element => element.textContent)).toBe(JSON.stringify(record?.sample_input, null, 2))
  expect(await block.locator('span').first().evaluate(element => element.style.color)).not.toBe('')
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
      ['sample_input', 'Exemple d\'entrées'],
    ] as const) {
      const expected = record[schema]
        ? 1
        : 0
      await expect(main.getByRole('heading', { name, exact: true }), `${identifier}, ${schema}`).toHaveCount(expected)
    }
  }
})
