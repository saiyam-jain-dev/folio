import { test, expect } from '@playwright/test'

test('the first page opens as notes with no controls or hidden answers', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'How a Java program starts' })).toBeInViewport()
  await expect(page.locator('button, input, textarea, select, [contenteditable], details')).toHaveCount(
    0,
  )
  await expect(page.getByRole('img', { name: 'The method declaration' })).toBeVisible()
  await expect(page.locator('#b3 table tbody tr')).toHaveCount(8)
  await expect(page.locator('#b3 pre, #b11 pre, #b2 pre')).toHaveCount(0)
  await expect(page.locator('#s32')).toContainText('rollbackFor')
  await expect(page.locator('#project-1')).toHaveCount(0)
  await expect(
    page.locator('article[id^=d]:not(#dispatch):not(#design)').filter({ hasText: 'static ' }),
  ).toHaveCount(40)
})
test('contents links reach every chapter and survive reload', async ({ page }) => {
  await page.goto('/')
  await page.locator('#b0').getByText('Contents').click()
  await expect(page.locator('#contents')).toBeInViewport()
  await page.getByText('JPA, Hibernate and consistency', { exact: true }).click()
  await expect(page.locator('#s25')).toBeInViewport()
  await page.reload()
  await expect(page.locator('#s25')).toBeInViewport()
  const broken = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .filter((a) => a.hash !== '#notes' && !document.getElementById(a.hash.slice(1)))
        .map((a) => a.hash),
    )
  expect(broken).toEqual([])
})
test('a written notebook remains separate from the reader', async ({ page }) => {
  await page.goto('/')
  await page.getByText('My notebooks').click()
  await expect(page.getByLabel('Note title')).toHaveValue('Neural Networks')
  await page.getByRole('button', { name: 'Java notes' }).click()
  await expect(page.locator('#b0')).toBeInViewport()
})
test('on a phone the text, diagrams and tables fit without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#b10')
  await expect(page.getByText('Mutation and reassignment')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  expect(
    await page
      .locator('pre,table,figure')
      .evaluateAll((nodes) =>
        nodes.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.closest('article').id),
      ),
  ).toEqual([])
})
test('the interview index links to illustrated explanations with visible outcomes', async ({ page }) => {
  await page.goto('/#contents')
  await page.getByText('30 interview topics in depth', { exact: true }).first().click()
  const links = page.locator('#interviews a[href]:not([href="#contents"])')
  await expect(links).toHaveCount(30)
  for (const id of await links.evaluateAll((items) => items.map((a) => a.hash))) {
    await expect(page.locator(id).locator('figure svg')).toBeVisible()
    await expect(page.locator(id).locator('pre')).toBeVisible()
  }
  await page.getByRole('link', { name: /Why a caught exception/ }).click()
  await expect(page.locator('#rollback')).toBeInViewport()
  await expect(page.locator('#rollback')).toContainText('UnexpectedRollbackException')
})
test('each topic fits a printed page', async ({ page }) => {
  await page.emulateMedia({ media: 'print' })
  await page.goto('/')
  await page.locator('#b0').waitFor()
  await page.evaluate(() => document.fonts.ready)
  expect(
    await page
      .locator('article')
      .evaluateAll((pages) => pages.filter((p) => p.offsetHeight > 1187).map((p) => p.id)),
  ).toEqual([])
})
