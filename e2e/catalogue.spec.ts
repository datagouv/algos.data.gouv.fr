import { expect, test } from '@playwright/test'
import { findViolations } from './axe.ts'

test('the filters of the catalogue restrict the cards, combine and count the cards of each choice', async ({ page }) => {
  await page.goto('/')
  const main = page.getByRole('main')
  const cards = main.getByRole('heading', { level: 2 })
  const status = main.getByRole('status')
  const areas = main.getByRole('group', { name: 'Domaine' })
  const engines = main.getByRole('group', { name: 'Moteur de calcul' })
  await expect(cards).toHaveCount(3)
  await expect(areas.locator('label', { hasText: /^Solidarité/ })).toHaveText(/^Solidarité\s*1$/)
  await expect(engines.locator('label', { hasText: /^OpenFisca/ })).toHaveText(/^OpenFisca\s*1$/)

  // the generated page answers a choice once Vue has hydrated it: the click is tried again, where check() would skip a radio that is already checked
  await expect(async () => {
    await areas.locator('label', { hasText: /^Solidarité/ }).click()
    await expect(status).toHaveText('1 règle', { timeout: 500 })
  }).toPass()
  await expect(cards).toHaveCount(1)
  await expect(engines.locator('label', { hasText: /^OpenFisca/ })).toHaveText(/^OpenFisca\s*0$/)
  await expect(engines.getByRole('radio', { name: /^OpenFisca/ })).toBeDisabled()

  await engines.locator('label', { hasText: /^Catala/ }).click()
  await expect(status).toHaveText('1 règle')
  expect(await findViolations(page)).toEqual([])

  await areas.locator('label', { hasText: 'Tous les domaines' }).click()
  await engines.locator('label', { hasText: 'Tous les moteurs' }).click()
  await expect(cards).toHaveCount(3)
})

test('on a phone, a button shows the filters of the catalogue', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const main = page.getByRole('main')
  const areas = main.getByRole('group', { name: 'Domaine' })
  const toggle = main.getByRole('button', { name: /les filtres$/ })
  await expect(areas).toBeHidden()

  // the generated page answers the button once Vue has hydrated it
  await expect(async () => {
    if (await toggle.getAttribute('aria-expanded') !== 'true') {
      await toggle.click()
    }
    await expect(toggle).toHaveAttribute('aria-expanded', 'true', { timeout: 500 })
  }).toPass()
  await expect(areas).toBeVisible()
  expect(await findViolations(page)).toEqual([])
})
