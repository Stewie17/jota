import { expect, test } from '@playwright/test'
import { click, seed, solve, unitDone } from './helpers.ts'
import { serve } from './serve.ts'

const units = (n: number) => Array.from({ length: n }, (_, i) => unitDone(`u${String(i + 1).padStart(2, '0')}`))

test('App bleibt über Nacht offen → am Morgen gibt es die neue Einheit ohne Neuladen', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-05T20:00:00') })
  await seed(page, [unitDone('u01', '2027-01-05T18:00:00.000Z')])
  await expect(page.getByRole('heading', { name: 'Für heute geschafft' })).toBeVisible()
  await page.clock.setSystemTime(new Date('2027-01-06T07:00:00'))
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByRole('button', { name: 'Einheit starten' })).toBeVisible()
})

test('Verbfrage nennt das Subjekt, zugehörige Wörter zählen auch als richtig; danach steht die Übersetzung da', async ({ page }) => {
  const server = await serve('real')
  await seed(page, units(14), server.url)
  await click(page, 'Einheit starten'); await click(page, 'Zum Üben')
  while ((await page.locator('[data-exercise]').getAttribute('data-exercise')) !== 'refersTo') await solve(page)
  await expect(page.getByRole('heading', { name: 'Wer oder was tut das?' })).toBeVisible()
  await page.locator('.word', { hasText: /^ὁ$/ }).click()
  await expect(page.getByText('Richtig.')).toBeVisible()
  await expect(page.getByText('oder sagt das nicht auch das Gesetz?')).toBeVisible()
  await server.close()
})

test('Notiz, Versteil und Frage sind nach der Einheit im Nachschlagen zu finden', async ({ page }) => {
  await seed(page, [unitDone('u01')])
  await click(page, 'Einheit starten'); await click(page, 'Zum Üben')
  const end = page.getByRole('button', { name: 'Übersetzung zeigen' })
  for (;;) { await page.locator('[data-exercise]').or(end).first().waitFor(); if (await end.count()) break; await solve(page) }
  await end.click()
  await page.getByLabel('Deine Notiz').fill('Zwei und doch eins')
  await click(page, 'Einheit abschließen'); await click(page, 'Zur Übersicht')
  await page.getByRole('link', { name: 'Nachschlagen' }).click()
  await click(page, 'Ich und du')
  await expect(page.getByText('Was lässt der Satz offen?')).toBeVisible()
  await expect(page.getByLabel('Deine Notiz')).toHaveValue('Zwei und doch eins')
})

test('unterbrochener Abschlusstest wird fortgesetzt, nicht als fertig gezeigt', async ({ page }) => {
  await seed(page, [...units(3), { type: 'finalTest', ref: 'John 1:1', understood: true }])
  await expect(page.getByRole('button', { name: 'Abschlusstest fortsetzen' })).toBeVisible()
  await expect(page.getByText('Mit den Wiederholungen bleibt')).toHaveCount(0)
})
