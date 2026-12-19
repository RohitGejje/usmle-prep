import { test, expect } from '@playwright/test'

test('home page links to exam and dashboard', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Start Mock Exam' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'View Dashboard' })).toBeVisible()
})

test('answer, flag and finish a block, then see results', async ({ page }) => {
  await page.goto('/exam')
  await expect(page.getByRole('timer')).toBeVisible()

  await page.getByRole('radio').first().click()
  await page.getByRole('button', { name: 'Flag for review' }).click()
  await page.getByRole('button', { name: 'End Block' }).click()
  await page.getByRole('button', { name: 'Yes, end block' }).click()

  await expect(page).toHaveURL(/dashboard/)
  await expect(page.getByText('Overall score')).toBeVisible()
})

test('lab values panel opens and closes', async ({ page }) => {
  await page.goto('/exam')
  await page.getByRole('button', { name: 'Lab Values' }).click()
  await expect(page.getByRole('dialog', { name: 'Lab values' })).toBeVisible()
  await page.getByRole('button', { name: 'Close lab values' }).click()
  await expect(page.getByRole('dialog', { name: 'Lab values' })).toBeHidden()
})
