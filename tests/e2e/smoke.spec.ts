import { expect, test } from '@playwright/test'

test.describe('Application smoke tests', () => {
  test('renders overview, checks /health and /login, and has no console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    const failedResponses: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })
    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedResponses.push(`${res.status()} ${res.url()}`)
      }
    })

    await page.goto('/')
    await expect(
      page.getByRole('heading', {
        name: /home for Desi Hip Hop/i,
      }),
    ).toBeVisible()

    // Ensure excluded private messaging navigation is not present
    await expect(page.getByRole('link', { name: /messages|inbox|chat/i })).toHaveCount(0)

    await page.getByRole('link', { name: 'Status', exact: true }).click()
    await expect(page).toHaveURL(/\/health$/)
    await expect(page.getByRole('heading', { name: 'System Status' })).toBeVisible()
    await expect(page.getByText(/^(not configured|reachable)$/)).toBeVisible()

    await page.getByRole('link', { name: 'Sign in', exact: true }).click()
    await expect(page).toHaveURL(/\/login$/)
    await expect(
      page.getByRole('heading', { name: /^(Sign in|Authentication not configured)$/ }),
    ).toBeVisible()

    expect(failedResponses).toEqual([])
    expect(consoleErrors).toEqual([])
  })

  test('renders custom 404 view for unknown route', async ({ page }) => {
    await page.goto('/does-not-exist-foundation-check')
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Back to overview' })).toBeVisible()
  })
})
