import { test, expect } from '@playwright/test'

async function switchRole(page, name) {
  await page.getByRole('button', { name: /Account menu/ }).click()
  await page.getByRole('button', { name, exact: true }).click()
}

test('student registers, switches portals and logs out without storing a password', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Register' }).click()
  await page.locator('[name=name]').fill('Test Student')
  await page.locator('[name=email]').fill('sample@example.edu')
  await page.locator('[name=country]').selectOption({ label: 'Sri Lanka' })
  await page.locator('[name=university]').selectOption({ label: 'University of Colombo' })
  await page.locator('input[type=password]').fill('discard-me-123')
  await page.locator('#agree').check()
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL(/#\/student$/)
  await expect(page.locator('h1').first()).toContainText('Test Student')
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('discard-me-123')
  await switchRole(page, 'Mentor')
  await expect(page.locator('h1').first()).toHaveText('Mentor Dashboard')
  await switchRole(page, 'Log out')
  await expect(page.getByRole('link', { name: 'Login' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('link', { name: 'Login' })).toBeVisible()
})

test('a request becomes a two-way chat after mentor acceptance', async ({ page }) => {
  await page.goto('/#/mentors/anjali?request=1')
  await page.locator('select[name=area]').selectOption({ index: 1 })
  await page.locator('input[name=topic]').fill('Urban wetland study')
  await page.locator('textarea[name=question]').fill('How should I select sample sites?')
  await page.locator('textarea[name=support]').fill('Please review my design.')
  await page
    .locator('#guidance-files')
    .setInputFiles({
      name: 'draft.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n%%EOF'),
    })
  await page.getByRole('button', { name: 'Send Request' }).click()
  await expect(page.getByText('Request pending', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'View My Requests' }).click()
  const id = await page.evaluate(
    () => JSON.parse(localStorage.getItem('researchconnect-demo-v1')).requests[0].id,
  )
  await page.goto('/#/messages/' + id)
  await expect(page.getByPlaceholder('Type a message...')).toHaveCount(0)
  await switchRole(page, 'Mentor')
  const row = page.locator('.db-incoming').filter({ hasText: 'Urban wetland study' })
  await row.getByRole('button', { name: 'Request Details' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('draft.pdf')
  await dialog.getByRole('button', { name: 'Accept', exact: true }).click()
  await expect(row).toHaveCount(0)
  await page.goto('/#/messages/' + id)
  await page.getByPlaceholder('Type a message...').fill('Please share the site map.')
  await page.getByRole('button', { name: 'Send message' }).click()
  await switchRole(page, 'Student')
  await page.goto('/#/messages/' + id)
  await page.reload()
  await expect(page.getByText('Please share the site map.', { exact: true }).last()).toBeVisible()
  await page.getByPlaceholder('Type a message...').fill('I will send it tomorrow.')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByText('I will send it tomorrow.', { exact: true }).last()).toBeVisible()
})

test('resource search, saving and workshop registration persist locally', async ({ page }) => {
  await page.goto('/#/resources')
  await page.getByRole('searchbox').fill('DOAJ')
  await page.getByRole('searchbox').press('Enter')
  await expect(page.locator('.rs-sites article')).toHaveCount(1)
  await page.getByRole('button', { name: 'Save resource · DOAJ' }).click()
  await page.goto('/#/resources?saved=1')
  await expect(page.getByText('DOAJ', { exact: true })).toBeVisible()
  await page.goto('/#/')
  await page.getByRole('link', { name: /Academic Writing for Research/ }).click()
  await page.getByRole('button', { name: 'Register for workshop' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Cancel registration' })).toBeVisible()
})

test('mentor application reaches admin review', async ({ page }) => {
  await page.goto('/#/register?role=mentor')
  await page.locator('[name=name]').fill('Test Mentor')
  await page.locator('[name=email]').fill('mentor@example.edu')
  for (const key of ['university', 'country', 'area'])
    await page.locator('select[name=' + key + ']').selectOption({ index: 1 })
  await page.locator('input[type=password]').fill('only-a-test')
  await page.locator('#agree').check()
  await page.getByRole('button', { name: 'Submit mentor application' }).click()
  await expect(page).toHaveURL(/#\/mentor$/)
  await switchRole(page, 'Admin')
  const row = page.getByRole('row').filter({ hasText: 'Test Mentor' })
  await row.getByRole('button', { name: 'Review', exact: true }).click()
  await page.getByRole('button', { name: 'Verify mentor' }).click()
  await expect(row).toContainText('Verified')
})

for (const width of [360, 768, 1280, 1672]) {
  test('core screens fit width ' + width, async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.setViewportSize({ width, height: 900 })
    for (const route of [
      '',
      'areas',
      'mentors',
      'mentors/anjali',
      'resources',
      'register',
      'login',
      'student',
      'mentor',
      'messages',
      'admin',
    ]) {
      await page.goto('/#/' + route)
      await expect(page.locator('main, .db-page').first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(100)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route,
      ).toBeLessThanOrEqual(width)
      expect(
        await page.evaluate(
          () => Array.from(document.images).filter((i) => i.complete && !i.naturalWidth).length,
        ),
        route,
      ).toBe(0)
    }
    expect(errors).toEqual([])
  })
}

test('mentor search and filters survive profile navigation', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Find Your Mentor' }).click()
  await page.getByRole('searchbox', { name: 'Search mentors' }).fill('machine learning')
  await page.getByRole('searchbox', { name: 'Search mentors' }).press('Enter')
  await expect(page.getByRole('heading', { name: '1 mentor found' })).toBeVisible()
  await page.getByRole('button', { name: 'List view' }).click()
  await page.getByRole('link', { name: 'View Profile' }).click()
  await expect(page.getByText('Dr. Rohan Perera', { exact: true }).first()).toBeVisible()
  await page.getByRole('link', { name: 'Back to Mentors' }).click()
  await expect(page.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Clear All' }).click()
  await page.getByLabel('Available soon', { exact: true }).check()
  await page.getByRole('button', { name: 'Apply Filters' }).click()
  await expect(page.getByRole('heading', { name: '2 mentors found' })).toBeVisible()
})
