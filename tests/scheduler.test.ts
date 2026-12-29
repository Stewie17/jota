import { expect, test } from 'vitest'
import type { ItemId, Unit } from '../src/lib/course.ts'
import { DAILY_REVIEWS, extraUnit, planDay, type LearnEvent, type Rating } from '../src/lib/scheduler.ts'

process.env.TZ = 'Europe/Berlin'
const DAY = 86_400_000
let n = 0
const id = () => String(++n).padStart(6, '0')
const answer = (item: ItemId, at: Date, rating: Rating = 'good'): LearnEvent => ({ id: id(), at: at.toISOString(), type: 'answer', item, rating })
const done = (unit: Unit['id'], at: Date): LearnEvent => ({ id: id(), at: at.toISOString(), type: 'partDone', unit, part: 'read' })
const items = Array.from({ length: 100 }, (_, i) => `word:w${i}` as ItemId)
const unit = (id: Unit['id'], newItems: ItemId[]): Unit => ({
  id, stage: 2, title: id, bookLesson: [], intro: '', newItems, example: null, exercises: [], reading: null, question: null,
  check: { lexicon: true, data: true, second: null, human: null },
})
const units = [unit('u01', items), unit('u02', []), unit('u03', [])]
const d = (s: string) => new Date(s)
/** Tage, bis das Wort wieder drankommt */
const gap = (ev: LearnEvent[], from: Date) => {
  for (let k = 0; k < 2000; k++) if (planDay(ev, units, new Date(+from + k * DAY)).reviews.length) return k
  return Infinity
}

test('leerer Stand → u01, keine Wiederholungen', () => {
  expect(planDay([], units, d('2027-01-05T18:00'))).toMatchObject({ mode: 'normal', reviews: [], nextUnit: 'u01' })
})
test('gewusst → Abstand wächst mit jeder richtigen Antwort', () => {
  const ev: LearnEvent[] = []
  const gaps: number[] = []
  let now = d('2027-01-05T18:00')
  for (let i = 0; i < 4; i++) {
    ev.push(answer('word:w0', now))
    gaps.push(gap(ev, now))
    now = new Date(+now + gaps[i] * DAY)
  }
  expect(gaps[0]).toBeGreaterThanOrEqual(1)
  for (let i = 1; i < 4; i++) expect(gaps[i]).toBeGreaterThan(gaps[i - 1])
})
test('nicht gewusst → spätestens am nächsten Tag wieder fällig', () => {
  const now = d('2027-01-05T18:00')
  expect(gap([answer('word:w0', now, 'again')], now)).toBeLessThanOrEqual(1)
})
test('100 fällige → 40 am Tag ohne Neues, danach wieder normal', () => {
  const ev = items.map(i => answer(i, d('2027-01-05T18:00')))
  let now = d('2027-03-01T18:00')
  expect(planDay(ev, units, now)).toMatchObject({ mode: 'catchup', nextUnit: null })
  expect(planDay(ev, units, now).reviews).toHaveLength(DAILY_REVIEWS)
  for (let k = 0; k < 3; k++) {
    for (const i of planDay(ev, units, now).reviews) ev.push(answer(i, now))
    now = new Date(+now + DAY)
  }
  expect(planDay(ev, units, now)).toMatchObject({ mode: 'normal', nextUnit: 'u01' })
})
test('nach 40 erledigten bleibt der Tag ein Aufholtag ohne weitere Wiederholungen', () => {
  const ev = items.map(i => answer(i, d('2027-01-05T18:00')))
  const now = d('2027-03-01T18:00')
  for (const i of planDay(ev, units, now).reviews) ev.push(answer(i, now))
  expect(planDay(ev, units, now)).toMatchObject({ mode: 'catchup', reviews: [], nextUnit: null })
})
test('heute schon eine Einheit fertig → nextUnit null, extraUnit u02', () => {
  const ev = [done('u01', d('2027-01-05T08:00'))]
  expect(planDay(ev, units, d('2027-01-05T18:00')).nextUnit).toBeNull()
  expect(extraUnit(ev, units)).toBe('u02')
  expect(planDay(ev, units, d('2027-01-06T08:00')).nextUnit).toBe('u02')
})
test('30 Wiederholungen heute erledigt → höchstens 10 weitere', () => {
  const ev = items.slice(0, 60).map(i => answer(i, d('2027-01-05T18:00')))
  const now = d('2027-03-01T18:00')
  for (const i of planDay(ev, units, now).reviews.slice(0, 30)) ev.push(answer(i, now))
  expect(planDay(ev, units, now).reviews).toHaveLength(10)
})
test('Zeitumstellung: 23:30 und 00:30 sind zwei Kalendertage', () => {
  const ev = [done('u01', d('2027-03-27T23:30'))]
  expect(planDay(ev, units, d('2027-03-27T23:45')).nextUnit).toBeNull()
  expect(planDay(ev, units, d('2027-03-28T00:30')).nextUnit).toBe('u02')
  const w = [answer('word:w0', d('2027-03-27T23:30'), 'again')]
  expect(planDay(w, units, d('2027-03-28T00:30')).reviews).toEqual(['word:w0'])
})
test('Uhr springt zurück: kein Fehler, kein Eintrag verloren', () => {
  const ev = [answer('word:w0', d('2027-01-05T18:00')), answer('word:w1', d('2027-01-05T09:00')), done('u01', d('2027-01-05T18:10'))]
  expect(planDay(ev, units, d('2027-01-05T10:00')).nextUnit).toBeNull()
  expect(planDay(ev, units, d('2027-06-01T10:00')).reviews.sort()).toEqual(['word:w0', 'word:w1'])
})
test('Reihenfolge der Ereignisse in der Liste ändert das Ergebnis nicht', () => {
  const ev = items.slice(0, 20).flatMap((i, k) => [answer(i, new Date(+d('2027-01-05T18:00') + k * 1000)), answer(i, new Date(+d('2027-01-08T18:00') + k * 1000), k % 3 ? 'good' : 'again')])
  const now = d('2027-01-12T18:00')
  expect(planDay([...ev].reverse(), units, now)).toEqual(planDay(ev, units, now))
})
test('Einträge zu nicht mehr vorhandenen Inhalten werden ignoriert', () => {
  expect(planDay([answer('word:weg', d('2027-01-05T18:00'))], units, d('2027-06-01T10:00')).reviews).toEqual([])
})
test('nach mehreren Erfolgen vergessen → trotzdem am nächsten Tag wieder fällig', () => {
  const ev: LearnEvent[] = []
  let now = d('2027-01-05T18:00')
  for (let i = 0; i < 5; i++) { ev.push(answer('word:w0', now)); now = new Date(+now + gap(ev, now) * DAY) }
  ev.push(answer('word:w0', now, 'again'))
  expect(gap(ev, now)).toBe(1)
})
