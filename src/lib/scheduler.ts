import { createEmptyCard, fsrs, Rating as Grade, type Card } from 'ts-fsrs'
import type { ItemId, Part, Unit, UnitId } from './course.ts'

export type Rating = 'again' | 'hard' | 'good'
export type LearnEvent = { id: string; at: string } & (
  | { type: 'answer'; item: ItemId; rating: Rating; unit?: UnitId } // unit: Antwort aus dem Üben dieser Einheit
  | { type: 'retry'; unit: UnitId; exercise: number; ok: boolean } // Fehlerrunde: Stelle in practiceQueue; ändert keine Wiederholungstermine
  | { type: 'retry'; item: ItemId; ok: boolean } // dasselbe nach den Wiederholungen des Tages
  | { type: 'partDone'; unit: UnitId; part: Part }
  | { type: 'finalTest'; ref: string; understood: boolean }
  | { type: 'backup' }
)
export interface DayPlan { mode: 'normal' | 'catchup'; reviews: ItemId[]; nextUnit: UnitId | null; minutes: number }

export const DAILY_REVIEWS = 40
const SECONDS_PER_REVIEW = 9
const UNIT_MINUTES = 14

// Ganze Tage statt Minutenschritte: Wiederholt wird einmal am Tag.
const engine = fsrs({ request_retention: 0.9, enable_fuzz: false, enable_short_term: false })
const GRADE = { again: Grade.Again, hard: Grade.Hard, good: Grade.Good } as const

/** Lokaler Kalendertag als vergleichbare Zahl, z. B. 20270105. */
export const localDay = (d: Date) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()

/** Fälligkeit in Kalendertagen, damit Tage mit 23 oder 25 Stunden nichts verschieben. */
function dueDay(c: Card, last: Rating): number {
  const d = new Date(c.last_review ?? c.due)
  // Nicht Gewusstes kommt immer am nächsten Tag wieder, auch wenn das Wort vorher lange saß.
  d.setDate(d.getDate() + (last === 'again' ? Math.min(1, c.scheduled_days) : c.scheduled_days))
  return localDay(d)
}

export const sorted = (events: LearnEvent[]) =>
  [...events].sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))

export const isUnitDone = (events: LearnEvent[], unit: UnitId) =>
  events.some(e => e.type === 'partDone' && e.unit === unit && e.part === 'read')

/** Nächste offene Einheit, auch wenn heute schon eine fertig ist. */
export const extraUnit = (events: LearnEvent[], units: Unit[]): UnitId | null =>
  units.find(u => !isUnitDone(events, u.id))?.id ?? null

export function planDay(events: LearnEvent[], units: Unit[], now: Date): DayPlan {
  const today = localDay(now)
  const known = new Set(units.flatMap(u => u.newItems))
  const cards = new Map<ItemId, Card>()
  const last = new Map<ItemId, Rating>()
  const firstDay = new Map<ItemId, number>()
  const reviewedToday = new Set<ItemId>()

  for (const e of sorted(events)) {
    if (e.type !== 'answer' || !known.has(e.item)) continue
    const at = new Date(e.at)
    cards.set(e.item, engine.next(cards.get(e.item) ?? createEmptyCard(at), at, GRADE[e.rating]).card)
    last.set(e.item, e.rating)
    if (!firstDay.has(e.item)) firstDay.set(e.item, localDay(at))
    if (localDay(at) === today && firstDay.get(e.item) !== today) reviewedToday.add(e.item)
  }

  const due = [...cards]
    .filter(([i, c]) => dueDay(c, last.get(i)!) <= today)
    .sort(([a, x], [b, y]) => +x.due - +y.due || (a < b ? -1 : 1))
    .map(([i]) => i)
  const catchup = due.length + reviewedToday.size > DAILY_REVIEWS
  const reviews = due.slice(0, Math.max(0, DAILY_REVIEWS - reviewedToday.size))
  const unitToday = events.some(e => e.type === 'partDone' && e.part === 'read' && localDay(new Date(e.at)) === today)
  const nextUnit = catchup || unitToday ? null : extraUnit(events, units)
  const minutes = Math.ceil((reviews.length * SECONDS_PER_REVIEW) / 60 + (nextUnit ? UNIT_MINUTES : 0))
  return { mode: catchup ? 'catchup' : 'normal', reviews, nextUnit, minutes }
}
