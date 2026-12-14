import { expect, test } from '@playwright/test'

test('parcours complet, puis hors connexion', async ({ page, context }) => {
  page.on('dialog', (d) => d.accept())
  await page.goto('/')
  await page.getByLabel('Code postal').fill('65000')
  await page.getByText('Plan vierge').click()
  await page.getByLabel('Largeur (m)').fill('6')
  await page.getByLabel('Longueur (m)').fill('4')
  await page.getByRole('button', { name: 'Dessiner mon jardin' }).click()

  await page.getByRole('button', { name: '+ Structure' }).click()
  await page.getByRole('button', { name: /Planche de culture/ }).click()
  await page.getByRole('button', { name: 'Fermer les réglages' }).click()
  await page.getByRole('button', { name: '+ Culture' }).click()
  await page.getByRole('button', { name: 'Tomate' }).click()
  const pl = (await page.locator('.element').first().boundingBox())!
  await page.mouse.click(pl.x + pl.width / 2, pl.y + pl.height / 3)
  await expect(page.getByRole('dialog', { name: 'Tomate' })).toBeVisible()
  await page.getByRole('button', { name: 'Fermer' }).click()
  await expect(page.locator('[data-culture]')).toHaveCount(1)

  await page.getByRole('button', { name: 'Récoltes' }).click()
  await page.getByRole('button', { name: '+ Noter une récolte' }).click()
  await page.getByLabel('Légume').selectOption('tomate')
  await page.getByLabel('Poids').fill('1,5')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByTestId('total-kg')).toHaveText('1,5 kg')

  await page.reload()
  await expect(page.getByTestId('total-kg')).toHaveText('1,5 kg')

  // le service worker doit contrôler la page avant de couper le réseau
  await page.waitForFunction(() => navigator.serviceWorker?.controller !== null, null, { timeout: 15000 })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByTestId('total-kg')).toHaveText('1,5 kg')
  await page.getByRole('button', { name: 'Jardin' }).click()
  await expect(page.locator('[data-culture]')).toHaveCount(1)
})

test('modèle bacs en palettes jusqu\'au récapitulatif', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Code postal').fill('65000')
  await page.getByRole('button', { name: 'Dessiner mon jardin' }).click()
  await expect(page.locator('.element')).toHaveCount(7)
  await page.getByRole('button', { name: 'Récapitulatif' }).click()
  await expect(page.getByText('8 palettes · 64 planches')).toBeVisible()
  await expect(page.getByText('1224 L de terreau, soit 31 sacs de 40 L')).toBeVisible()
})
