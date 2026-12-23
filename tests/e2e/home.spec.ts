import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

/** Collects script errors, hydration errors and Content-Security-Policy violations. */
function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

async function waitForHydration(page: Page) {
  await page.waitForFunction(() => !('$_TSR' in window))
}

test('loads without errors and without horizontal scrolling', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await waitForHydration(page)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect(errors).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
})

for (const path of ['/', '/404']) {
  test(`${path} has no detectable accessibility problems`, async ({ page }) => {
    await page.goto(path)
    await waitForHydration(page)
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(', ')}`)).toEqual([])
  })
}

test('gives search engines the content without JavaScript', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toMatch(/<h1[^>]*>[^<]+<\/h1>/)
  expect(html).toContain('<link rel="canonical"')
})

test('lets keyboard users skip to the content', async ({ page }) => {
  await page.goto('/')
  await waitForHydration(page)
  await page.keyboard.press('Tab')
  const link = page.getByRole('link', { name: 'Skip to content' })
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport()
})

test('shows the not-found page for unknown addresses', async ({ page }) => {
  const errors = collectErrors(page)
  const response = await page.goto('/missing')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  // The browser logs the 404 response itself.
  expect(errors.filter((error) => !error.includes('status of 404'))).toEqual([])
})
