import { expect, test } from '@playwright/test'
import { findViolations } from './axe.ts'

test('the reference page explains the benefits, the steps and the required properties of a record', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'white-label', 'the white-label site has no reference page')
  await page.goto('/referencer-ses-regles')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Référencer un algorithme')
  await expect(main.getByRole('heading', { name: 'Pourquoi référencer votre algorithme ?' })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Les informations à réunir' })).toBeVisible()
  await expect(main.getByRole('table')).toBeVisible()
  await expect(main.getByRole('columnheader', { name: 'Information' })).toBeVisible()
  expect(await findViolations(page)).toEqual([])
})
