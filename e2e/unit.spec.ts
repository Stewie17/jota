import { expect, test } from '@playwright/test'
import { answer, click, seed, solve, unitDone } from './helpers.ts'

const startU2 = async (page: import('@playwright/test').Page) => {
  await seed(page, [unitDone('u01')])
  await click(page, 'Einheit starten')
  await click(page, 'Zum Üben')
}
const until = async (page: import('@playwright/test').Page, kind: string) => {
  for (let i = 0; i < 12; i++) {
    if ((await page.locator('[data-exercise]').getAttribute('data-exercise')) === kind) return
    await solve(page)
  }
}

test('Heute zeigt Dauer und startet die Einheit; alle Teile bis "Geschafft"', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/Etwa \d+ Minuten/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Alpha und Beta' })).toBeVisible()
  await click(page, 'Einheit starten')
  await expect(page.getByText('Zwei Buchstaben.')).toBeVisible()
  await click(page, 'Zum Üben')
  await solve(page); await solve(page)
  await click(page, 'Einheit abschließen')
  await expect(page.getByRole('heading', { name: 'Geschafft' })).toBeVisible()
  await click(page, 'Zur Übersicht')
  await expect(page.getByRole('button', { name: 'Noch eine Einheit' })).toBeVisible()
})
test('fällige Wiederholungen kommen zuerst', async ({ page }) => {
  await seed(page, [unitDone('u01'), answer('letter:α', 30), answer('letter:β', 30)])
  await click(page, 'Einheit starten')
  await expect(page.getByText('Wiederholen, noch 2')).toBeVisible()
  await solve(page); await solve(page)
  await expect(page.getByText('Erster Absatz.')).toBeVisible()
})
test('Startbild: Bekanntes deutlich, Unbekanntes blass', async ({ page }) => {
  await seed(page, [unitDone('u01'), answer('word:ἐγώ', 0)])
  await expect(page.locator('.word:not(.pale)')).toHaveText(['ἐγὼ'])
  await expect(page.locator('.word.pale')).toHaveCount(5)
})
test('Recall: Lösung erst nach "Lösung zeigen"', async ({ page }) => {
  await startU2(page)
  await expect(page.getByText('ich', { exact: true })).toHaveCount(0)
  await click(page, 'Lösung zeigen')
  await expect(page.getByText('ich', { exact: true })).toBeVisible()
  for (const b of ['Nicht gewusst', 'Schwer', 'Gewusst']) await expect(page.getByRole('button', { name: b, exact: true })).toBeVisible()
})
test('falsche Auswahl zeigt den Grund und die richtige Antwort', async ({ page }) => {
  await startU2(page)
  await until(page, 'form')
  await expect(page.locator('[data-case]')).toHaveCount(0)
  await click(page, 'Genitiv')
  await expect(page.locator('.option.right')).toHaveText('Nominativ')
  await expect(page.locator('.option.wrong')).toHaveText('Genitiv')
  await expect(page.getByText('Der Artikel verrät es.')).toBeVisible()
  await expect(page.locator('[data-case="nom"]').first()).toBeVisible()
})
test('Wort antippen zeigt Grundform, Bedeutung, Form, Strong-Nummer und Prüfstand', async ({ page }) => {
  await seed(page, [unitDone('u01')])
  await click(page, 'Einheit starten')
  await click(page, 'ἕν')
  const sheet = page.getByRole('dialog')
  for (const t of ['εἷς', 'einer, eins', /Nominativ, Einzahl, sächlich/, /Strong 1520/, 'Noch nicht von einem Menschen gegengelesen']) await expect(sheet.getByText(t)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(sheet).toHaveCount(0)
  await click(page, 'καὶ')
  await expect(sheet.getByText('Gegengelesen von Testleser')).toBeVisible()
})
test('Deutungsfrage: Notiz und Hinweise, nirgends richtig oder falsch', async ({ page }) => {
  await startU2(page)
  for (let i = 0; i < 8; i++) await solve(page)
  await click(page, 'Übersetzung zeigen')
  await expect(page.getByText('Elberfelder 1905')).toBeVisible()
  await page.getByLabel('Deine Notiz').fill('Eins, nicht einer.')
  await click(page, 'Hinweise ansehen')
  await expect(page.getByText('Achte auf die Form von ἕν.')).toBeVisible()
  await expect(page.locator('main')).not.toContainText(/richtig|falsch/i)
  await page.reload()
  await click(page, 'Übersetzung zeigen')
  await expect(page.getByLabel('Deine Notiz')).toHaveValue('Eins, nicht einer.')
})
test('Seite mitten in der Übung neu laden → gleiche Übung', async ({ page }) => {
  await startU2(page)
  for (let i = 0; i < 3; i++) await solve(page)
  const before = await page.locator('main').innerText()
  await page.reload()
  await expect(page.getByText('Üben, 4 von 8')).toBeVisible()
  expect(await page.locator('main').innerText()).toBe(before)
})
test('catchup zeigt "Heute nur Wiederholung" ohne Vorwurf', async ({ page }) => {
  await page.route('**/scheduler.ts*', async r => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()).replace('DAILY_REVIEWS = 40', 'DAILY_REVIEWS = 1') })
  })
  await seed(page, [unitDone('u01'), answer('letter:α', 30), answer('letter:β', 30)])
  await expect(page.getByRole('heading', { name: 'Heute nur Wiederholung' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Einheit starten' })).toHaveCount(0)
  await click(page, 'Wiederholen')
  await solve(page)
  await expect(page.getByRole('heading', { name: 'Geschafft' })).toBeVisible()
})
test('nur mit Tastatur bedienbar', async ({ page }) => {
  await startU2(page)
  await page.getByRole('button', { name: 'Lösung zeigen' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Gewusst', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Üben, 2 von 8')).toBeVisible()
})
test('360 px: kein seitliches Scrollen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await seed(page, [unitDone('u01')])
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  expect(await fits()).toBe(true)
  await click(page, 'Einheit starten')
  expect(await fits()).toBe(true)
  await click(page, 'Zum Üben')
  for (let i = 0; i < 8; i++) { expect(await fits()).toBe(true); await solve(page) }
})
