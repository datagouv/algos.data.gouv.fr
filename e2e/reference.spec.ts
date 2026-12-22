import { expect, test } from '@playwright/test'

test('the reference page explains the benefits, the steps and the properties of a record', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'white-label', 'the white-label site has no reference page')
  await page.goto('/referencer-ses-regles')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Référencer un algorithme')
  await expect(main.getByRole('heading', { name: 'Pourquoi référencer votre algorithme ?' })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Les informations à réunir' })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Champs obligatoires' })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Champs optionnels' })).toBeVisible()
  const tables = main.getByRole('table')
  await expect(tables).toHaveCount(2)
  await expect(tables.first()).toContainText('dct:title')
  await expect(tables.nth(1)).toContainText('input_schema')
  await expect(tables.first()).toContainText('https://algos.data.gouv.fr/regles/cnaf/prime-activite')
})
