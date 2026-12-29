import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { answer, click, seed, unitDone } from './helpers.ts'

const nav = (page: import('@playwright/test').Page, name: string) => page.getByRole('navigation').getByRole('link', { name }).click()
const allDone = [unitDone('u01'), unitDone('u02'), unitDone('u03')]

test('Sicherung speichern und auf anderem Gerät einlesen → gleicher Fortschritt', async ({ page, browser }) => {
  await seed(page, [unitDone('u01'), unitDone('u02'), answer('word:ἐγώ', 1), answer('word:καί', 1)])
  await nav(page, 'Einstellungen')
  const [dl] = await Promise.all([page.waitForEvent('download'), click(page, 'Sicherung speichern')])
  expect(dl.suggestedFilename()).toMatch(/^jota-sicherung-\d{4}-\d\d-\d\d\.json$/)
  const file = await dl.path()
  const other = await (await browser.newContext()).newPage()
  await other.goto(new URL('/', page.url()).href + '#/einstellungen')
  await other.getByLabel('Sicherung einlesen').setInputFiles({ name: 's.json', mimeType: 'application/json', buffer: readFileSync(file) })
  const box = other.getByRole('dialog')
  await expect(box.getByText('2 Einheiten, 2 Antworten')).toBeVisible()
  await expect(box.getByText('Noch nichts gelernt')).toBeVisible()
  await click(other, 'Stand ersetzen')
  await nav(other, 'Fortschritt')
  await expect(other.getByText('2 von 6 Wörtern')).toBeVisible()
})
test('kaputte Datei: Meldung, Stand bleibt', async ({ page }) => {
  await seed(page, [unitDone('u01'), answer('word:ἐγώ', 1)])
  await nav(page, 'Einstellungen')
  await page.getByLabel('Sicherung einlesen').setInputFiles({ name: 's.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"jo') })
  await expect(page.getByText('Die Datei ist beschädigt oder unvollständig.')).toBeVisible()
  await nav(page, 'Fortschritt')
  await expect(page.getByText('1 von 6 Wörtern')).toBeVisible()
})
test('Erinnerung an die Sicherung nach einer Woche', async ({ page }) => {
  await seed(page, [unitDone('u01'), answer('letter:α', 8)])
  await expect(page.getByText('Zeit für eine Sicherung')).toBeVisible()
})
test('Abschlusstest erst nach der letzten Einheit; kein Antippen; Ergebnis', async ({ page }) => {
  await seed(page, [unitDone('u01')])
  await expect(page.getByRole('button', { name: 'Abschlusstest starten' })).toHaveCount(0)
  await seed(page, allDone)
  await click(page, 'Abschlusstest starten')
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Versteil ${i + 1} von 10`)).toBeVisible()
    await expect(page.locator('.verse button')).toHaveCount(0)
    await expect(page.getByText(`Lösung ${i + 1}`, { exact: true })).toHaveCount(0)
    await click(page, 'Lösung zeigen')
    await expect(page.getByText(`Lösung ${i + 1}`, { exact: true })).toBeVisible()
    await click(page, i < 8 ? 'Sinn getroffen' : 'Nicht getroffen')
  }
  await expect(page.getByRole('heading', { name: '8 von 10' })).toBeVisible()
})
test('Nachschlagen zeigt nur Gelerntes', async ({ page }) => {
  await seed(page, [unitDone('u01'), answer('word:ἐγώ', 1)])
  await nav(page, 'Nachschlagen')
  await expect(page.getByText('ἐγώ')).toBeVisible()
  await expect(page.getByText('πατήρ')).toHaveCount(0)
  await expect(page.getByText('Alpha und Beta')).toBeVisible()
  await expect(page.getByText('Ich und du')).toHaveCount(0)
  await page.getByLabel('Suchen').fill('vater')
  await expect(page.getByText('ἐγώ')).toHaveCount(0)
})
test('Quellenangaben vollständig', async ({ page }) => {
  await page.goto('/#/einstellungen')
  for (const s of JSON.parse(readFileSync('data/sources.json', 'utf8'))) {
    await expect(page.getByText(s.title)).toBeVisible()
    await expect(page.getByText(s.license).first()).toBeVisible()
  }
})
test('Schriftgröße wirkt sofort und bleibt', async ({ page }) => {
  await page.goto('/#/einstellungen')
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))
  const before = await size()
  await page.getByLabel('Groß', { exact: true }).check()
  expect(await size()).toBeGreaterThan(before)
  const now = await size()
  await page.reload()
  await page.getByRole('navigation').waitFor()
  expect(await size()).toBe(now)
})
