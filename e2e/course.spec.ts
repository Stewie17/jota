// Spielt den echten Kurs von der ersten Einheit bis zum Abschlusstest durch, in vier Abschnitten nebeneinander.
import { expect, test } from '@playwright/test'
import { click, seed, solve, unitDone } from './helpers.ts'
import { serve } from './serve.ts'

for (const [from, to] of [[1, 7], [8, 14], [15, 20], [21, 26]]) {
  test(`echter Kurs, Einheit ${from} bis ${to}${to === 26 ? ' und Abschlusstest' : ''}`, async ({ page }) => {
    test.setTimeout(50_000)
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    const server = await serve('real')
    await seed(page, Array.from({ length: from - 1 }, (_, i) => unitDone(`u${String(i + 1).padStart(2, '0')}`)), server.url)
    const fits = async (where: string) =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where}: Breite`).toBe(true)
    for (let n = from; n <= to; n++) {
      await click(page, /^(Einheit starten|Noch eine Einheit)$/)
      await fits(`Einheit ${n}, Entdecken`)
      await click(page, 'Zum Üben')
      const exercise = page.locator('[data-exercise]')
      const end = page.getByRole('button', { name: /^(Übersetzung zeigen|Einheit abschließen)$/ })
      for (;;) {
        await exercise.or(end).first().waitFor()
        if (await end.count()) break
        await solve(page)
      }
      if (n > 6) await click(page, 'Übersetzung zeigen')
      await fits(`Einheit ${n}, Lesen`)
      await click(page, 'Einheit abschließen')
      await expect(page.getByText(`Einheit ${n} ist abgeschlossen.`)).toBeVisible()
      await click(page, 'Zur Übersicht')
    }
    if (to === 26) {
      await expect(page.getByRole('heading', { name: 'Alle Einheiten geschafft' })).toBeVisible()
      await page.goto(`${server.url}#/test`)
      for (let i = 1; i <= 10; i++) {
        await expect(page.getByText(`Versteil ${i} von 10`)).toBeVisible()
        await click(page, 'Lösung zeigen'); await click(page, 'Sinn getroffen')
      }
      await expect(page.getByRole('heading', { name: '10 von 10' })).toBeVisible()
    }
    expect(errors).toEqual([])
    await server.close()
  })
}
