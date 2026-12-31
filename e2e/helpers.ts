import type { Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

export const fixture = JSON.parse(readFileSync('e2e/fixtures/course.json', 'utf8'))
type E = Record<string, unknown>
let n = 0
/** Lernstand vor dem Start der App eintragen. */
export async function seed(page: Page, events: E[], url = '/') {
  await page.goto(url)
  await page.getByRole('navigation').waitFor()
  await page.evaluate(async list => {
    const db: IDBDatabase = await new Promise((ok, no) => { const r = indexedDB.open('jota'); r.onsuccess = () => ok(r.result); r.onerror = no })
    const tx = db.transaction('events', 'readwrite')
    for (const e of list) tx.objectStore('events').put(e)
    await new Promise(ok => { tx.oncomplete = ok })
    db.close()
  }, events.map(e => ({ id: `s${++n}`, at: new Date(Date.now() - 86_400_000).toISOString(), ...e })))
  await page.reload()
  await page.getByRole('navigation').waitFor()
}
export const unitDone = (unit: string, at?: string): E => ({ type: 'partDone', unit, part: 'read', ...(at && { at }) })
export const answer = (item: string, daysAgo: number, rating = 'good'): E =>
  ({ type: 'answer', item, rating, at: new Date(Date.now() - daysAgo * 86_400_000).toISOString() })
export const click = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' }).click()

/** Beantwortet die gerade sichtbare Übung richtig und geht weiter. */
export async function solve(page: Page) {
  const show = page.getByRole('button', { name: 'Lösung zeigen', exact: true })
  const view = page.locator('[data-exercise]')
  const old = await view.elementHandle()
  const gone = () => page.waitForFunction(el => !el!.isConnected, old)
  const kind = await view.getAttribute('data-exercise')
  if (kind === 'recall' || kind === 'understand') { await show.click(); await click(page, 'Gewusst'); await gone(); return }
  if (kind === 'read') { await click(page, 'Aussprache prüfen'); await click(page, 'Richtig gelesen'); await gone(); return }
  const answer = await view.getAttribute('data-answer')
  if (kind === 'refersTo') await view.locator(`[data-token="${answer}"]`).click()
  else await view.locator('.option').filter({ hasText: new RegExp(`^${answer!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).click()
  await click(page, 'Weiter')
  await gone()
}
