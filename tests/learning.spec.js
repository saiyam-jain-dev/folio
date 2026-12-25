import { test, expect } from '@playwright/test'

test('preview stale compiled text then compile and run the edit', async ({ page: p }) => {
  await p.goto('/#java/1')
  await p.getByLabel('Source message').fill('My first app')
  await p.getByRole('button', { name: 'Run', exact: true }).click()
  await expect(p.getByText(/Run used the old class/)).toBeVisible()
  await p.getByRole('button', { name: 'Compile', exact: true }).click()
  await p.getByRole('button', { name: 'Run', exact: true }).click()
  await expect(p.getByText('My first app', { exact: true })).toHaveCount(2)
  await p.getByText('I have a prediction').click()
  await p.getByRole('button', { name: /The old message/ }).click()
  await p.getByText('Review in 1 day').click()
  await p.reload()
  await expect(p.getByText('1 / 28', { exact: true })).toBeVisible()
})
test('share a reference, write a study page, and return through the diagram on mobile', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto('/#java/6')
  await p.getByText('b.hit()', { exact: true }).click()
  await expect(p.getByText(/^Object Alevel/)).toContainText('level = 1')
  await p.getByText('b = other', { exact: true }).click()
  await p.getByText('b.hit()', { exact: true }).click()
  await expect(p.getByText(/^Object Blevel/)).toContainText('level = 1')
  await p.getByLabel('My explanation').fill('Two names can reach one object.')
  await p.getByText('Save as note').click()
  await expect(p.getByLabel('Note body')).toContainText('Two names can reach one object.')
  await p.reload()
  await expect(p.getByLabel('Note body')).toContainText('Progress b = a;')
  await p.getByTitle('Reopen interactive lesson').click()
  await expect(p.getByRole('heading', { name: 'References and shared objects' })).toBeVisible()
})
test('walk through all lessons and simulate a rollback', async ({ page: p }) => {
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('/#java/1')
  for (let i = 1; i <= 28; i++) {
    await expect(p.getByRole('heading', { level: 1 })).toBeVisible()
    await p.getByTitle('Next step').click()
    await expect(p.getByText('STEP 2 OF 3')).toBeVisible()
    await p.getByTitle('Next lesson', { exact: true }).click()
  }
  await p.getByLabel('Review outcome').selectOption('fail')
  await p.getByText('Run', { exact: true }).click()
  await expect(p.getByText(/The log insert failed/)).toBeVisible()
  await p.getByLabel('Project file').selectOption({ label: 'ApiTest.java' })
  await expect(p.getByText(/failedLogInsertRollsBackLevelChange/)).toBeVisible()
  expect(errors).toEqual([])
})
