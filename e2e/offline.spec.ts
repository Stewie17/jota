import { expect, test, type Page } from '@playwright/test'
import { click, solve } from './helpers.ts'
import { serve } from './serve.ts'

const ready = (page: Page) => page.evaluate(async () => { await navigator.serviceWorker.ready })
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true })
async function finishUnit(page: Page) {
  await click(page, 'Zum Üben')
  await solve(page); await solve(page) // Üben
  await solve(page); await solve(page) // Lesen
  await click(page, 'Einheit abschließen')
  await expect(heading(page, 'Geschafft')).toBeVisible()
}

test('einmal geladen, dann offline: Neustart und ganze Einheit funktionieren, griechische Schrift geladen', async ({ page, context }) => {
  const server = await serve('a')
  await page.goto(server.url)
  await ready(page)
  await server.close()
  await context.setOffline(true)
  await page.goto(server.url)
  await click(page, 'Einheit starten')
  await finishUnit(page)
  await click(page, 'Zur Übersicht')
  await expect(page.locator('.word').first()).toBeVisible()
  expect(await page.evaluate(async () => {
    const f = await document.fonts.load("40px 'Gentium Plus'", 'ἐγώ')
    return f.length > 0 && f.every(x => x.status === 'loaded')
  })).toBe(true)
})

test('neue Version während einer Einheit: kein Neuladen; danach Hinweis "Neue Version verfügbar"', async ({ page }) => {
  const server = await serve('a')
  await page.goto(server.url)
  await ready(page)
  await page.reload() // ab dem zweiten Öffnen steuert der Service Worker die Seite
  await click(page, 'Einheit starten')
  await page.evaluate(() => { (window as unknown as { mark: number }).mark = 1 })
  server.use('b')
  await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready
    await r.update()
    while (!r.waiting) await new Promise(ok => setTimeout(ok, 50))
  })
  await expect(page.getByText('Neue Version verfügbar')).toHaveCount(0)
  await finishUnit(page)
  expect(await page.evaluate(() => (window as unknown as { mark?: number }).mark)).toBe(1)
  await click(page, 'Zur Übersicht')
  await expect(page.getByText('Neue Version verfügbar')).toBeVisible()
  await click(page, 'Jetzt laden')
  await page.waitForFunction(() => !(window as unknown as { mark?: number }).mark)
  await expect(page.getByText('Neue Version verfügbar')).toHaveCount(0)
  await click(page, 'Noch eine Einheit')
  await expect(heading(page, 'Ich und du, neue Fassung')).toBeVisible()
  await server.close()
})

test('keine Anfrage an fremde Adressen während einer Einheit', async ({ page, context }) => {
  const server = await serve('a')
  const foreign: string[] = []
  context.on('request', r => { if (!r.url().startsWith(server.url) && !/^(data|blob):/.test(r.url())) foreign.push(r.url()) })
  await page.goto(server.url)
  await ready(page)
  await click(page, 'Einheit starten')
  await finishUnit(page)
  expect(foreign).toEqual([])
  await server.close()
})

test('lässt sich installieren: Manifest und Symbole', async ({ page, request }) => {
  const server = await serve('a')
  await page.goto(server.url)
  const href = await page.locator('link[rel=manifest]').getAttribute('href')
  const m = await (await request.get(new URL(href!, server.url).href)).json()
  expect(m).toMatchObject({ name: 'Jota – Bibelgriechisch in kleinen Schritten', short_name: 'Jota', lang: 'de', display: 'standalone' })
  for (const s of ['192x192', '512x512']) expect(m.icons.some((i: { sizes: string }) => i.sizes === s)).toBe(true)
  const icons: string[] = [...m.icons.map((i: { src: string }) => i.src), await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')]
  for (const i of icons) expect((await request.get(new URL(i, server.url).href)).status(), i).toBe(200)
  await server.close()
})
