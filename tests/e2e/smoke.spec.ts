import { expect, test } from '@playwright/test'

test.describe('Application smoke tests', () => {
  test('renders overview, /songs, /artists, /health, /login, and protects /admin', async ({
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
    await expect(page.getByRole('link', { name: /messages|inbox|chat|battles/i })).toHaveCount(0)

    await page.getByRole('link', { name: 'Songs', exact: true }).click()
    await expect(page).toHaveURL(/\/songs/)
    await expect(page.getByRole('heading', { name: 'Discover Songs' })).toBeVisible()

    await page.getByRole('link', { name: 'Artists', exact: true }).click()
    await expect(page).toHaveURL(/\/artists/)
    await expect(page.getByRole('heading', { name: 'DHH Artist Directory' })).toBeVisible()

    await page.getByRole('link', { name: 'Community', exact: true }).click()
    await expect(page).toHaveURL(/\/community/)
    await expect(page.getByRole('heading', { name: /DHH Feed/i })).toBeVisible()

    await page.getByRole('link', { name: 'Beefs', exact: true }).click()
    await expect(page).toHaveURL(/\/beefs/)
    await expect(page.getByRole('heading', { name: /Documented DHH Rivalries/i })).toBeVisible()

    await page.getByRole('link', { name: 'Rankings', exact: true }).click()
    await expect(page).toHaveURL(/\/rankings/)
    await expect(page.getByRole('heading', { name: /Community Charts/i })).toBeVisible()

    await page.getByRole('link', { name: 'Status', exact: true }).click()
    await expect(page).toHaveURL(/\/health$/)
    await expect(page.getByRole('heading', { name: 'System Status' })).toBeVisible()
    await expect(page.getByText(/^(not configured|reachable)$/)).toBeVisible()

    // Guests attempting to open /admin must redirect to /login
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/login/)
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
