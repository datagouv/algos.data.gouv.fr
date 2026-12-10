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

test('the search restricts the cards and the counts, and each active filter has a tag that removes it', async ({ page }) => {
  await page.goto('/')
  const main = page.getByRole('main')
  const cards = main.getByRole('heading', { level: 2 })
  const status = main.getByRole('status')
  const search = main.getByRole('searchbox', { name: 'Rechercher' })
  const areas = main.getByRole('group', { name: 'Domaine' })

  // the generated page answers the search once Vue has hydrated it; a page mounted again at each character would lose the focus
  await expect(async () => {
    await search.fill('')
    await search.pressSequentially('scolarite')
    await expect(status).toHaveText('1 règle', { timeout: 500 })
  }).toPass()
  await expect(search).toBeFocused()
  await expect(cards).toHaveText(['Calcul de l\'aide à la scolarité'])
  await expect(page).toHaveURL(/\?q=scolarite$/)
  await expect(areas.locator('label', { hasText: /^Culture/ })).toHaveText(/^Culture\s*0$/)
  await expect(main.getByRole('button', { name: 'Tout effacer (1)' })).toBeVisible()

  await areas.locator('label', { hasText: /^Solidarité/ }).click()
  await expect(main.getByRole('button', { name: 'Tout effacer (2)' })).toBeVisible()
  await expect(main.getByRole('button', { name: /^Retirer le filtre/ })).toHaveCount(2)
  expect(await findViolations(page)).toEqual([])

  await main.getByRole('button', { name: 'Retirer le filtre « scolarite »' }).click()
  await expect(search).toHaveValue('')
  await expect(page).toHaveURL(/\?domaine=solidarity$/)

  await search.pressSequentially('zzz')
  await expect(status).toHaveText('0 règle')
  await expect(main.getByText('Aucune règle ne correspond')).toBeVisible()
  expect(await findViolations(page)).toEqual([])

  await main.getByRole('button', { name: 'Tout effacer (2)' }).click()
  await expect(cards).toHaveCount(3)
  await expect(page).not.toHaveURL(/\?/)
})

test('the address of the catalogue follows the choice of a sort', async ({ page }) => {
  await page.goto('/')
  const sort = page.getByRole('main').getByRole('combobox', { name: 'Trier par' })

  // the generated page answers the choice once Vue has hydrated it
  await expect(async () => {
    await sort.selectOption({ label: 'Ordre alphabétique' })
    await expect(page).toHaveURL(/\?tri=alpha$/, { timeout: 500 })
  }).toPass()

  await sort.selectOption({ label: 'Mise à jour récente' })
  await expect(page).not.toHaveURL(/\?/)
})

test('an address with parameters shows the catalogue in that state, and keeps a parameter that the catalogue does not know', async ({ page }) => {
  await page.goto('/?domaine=solidarity&tri=alpha&utm=x')
  const main = page.getByRole('main')
  const areas = main.getByRole('group', { name: 'Domaine' })
  await expect(main.getByRole('status')).toHaveText('1 règle')
  await expect(areas.getByRole('radio', { name: /^Solidarité/ })).toBeChecked()
  await expect(main.getByRole('combobox', { name: 'Trier par' })).toHaveValue('alpha')

  await areas.locator('label', { hasText: 'Tous les domaines' }).click()
  await expect(main.getByRole('status')).toHaveText('3 règles')
  await expect(page).toHaveURL(/\?utm=x&tri=alpha$/)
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
