import { expect, test } from '@playwright/test'

test('a second tab does not touch the notes of the first', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.getByLabel('Repositório')).toBeVisible()
  const second = await context.newPage()
  await second.goto('/')
  await expect(second.getByText('já está aberto em outra aba')).toBeVisible()
  await page.close()
  await second.getByRole('button', { name: 'Tentar de novo' }).click()
  await expect(second.getByLabel('Repositório')).toBeVisible()
})

test('only git paths of GitHub pass through the site', async ({ request }) => {
  for (const path of ['/git/a/b/settings', '/git/a/b.git/info/lfs', '/git/a']) expect((await request.get(path)).status(), path).toBe(404)
})
