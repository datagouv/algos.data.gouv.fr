import { expect, test } from '@playwright/test'
import { findViolations } from './axe.ts'

test('the catalogue has no axe violation of WCAG 2.1 AA', async ({ page }) => {
  await page.goto('/')
  expect(await findViolations(page)).toEqual([])
})

test('a record page has no axe violation of WCAG 2.1 AA', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('main').getByRole('heading', { level: 2 }).first().getByRole('link').click()
  await expect(page).toHaveURL(/\/regles\//)
  expect(await findViolations(page)).toEqual([])
})

test('the pages of the main navigation have no axe violation of WCAG 2.1 AA', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'white-label', 'the white-label site has no main navigation')
  await page.goto('/')
  const links = page.getByRole('navigation', { name: 'Menu principal' }).getByRole('link')
  const paths = await links.evaluateAll(anchors => anchors.map(anchor => (anchor as HTMLAnchorElement).pathname))
  expect(paths).not.toHaveLength(0)
  for (const path of paths) {
    await page.goto(path)
    expect(await findViolations(page), path).toEqual([])
  }
})

test('the mandatory legal pages of the footer open and have no axe violation of WCAG 2.1 AA', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'white-label', 'the white-label site has no DSFR legal footer')
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  const expected = [
    { link: 'Accessibilité : non conforme', heading: 'Déclaration d’accessibilité', path: '/accessibilite' },
    { link: 'Mentions légales', heading: 'Mentions légales', path: '/mentions-legales' },
    { link: 'Données personnelles', heading: 'Données personnelles', path: '/donnees-personnelles' },
    { link: 'Gestion des cookies', heading: 'Gestion des cookies', path: '/cookies' },
  ]
  for (const item of expected) {
    await page.goto('/')
    await footer.getByRole('link', { name: item.link }).click()
    await expect(page).toHaveURL(new RegExp(`${item.path}$`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.heading)
    expect(await findViolations(page), item.path).toEqual([])
  }
})
