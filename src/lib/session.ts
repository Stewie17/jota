import type { Course, Exercise, ItemId, Part, Unit } from './course.ts'
import { isUnitDone, localDay, sorted, type LearnEvent } from './scheduler.ts'

/** Drei Übungen am Stück zur Einführung, danach Abfragen und Versübungen im Wechsel. Immer dieselbe Reihenfolge. */
export function practiceQueue(unit: Unit): Exercise[] {
  const start = unit.exercises.slice(0, 3)
  const rest = unit.exercises.slice(3)
  const cards = rest.filter(e => !('passage' in e))
  const verses = rest.filter(e => 'passage' in e)
  const mixed: Exercise[] = []
  while (cards.length || verses.length) {
    if (verses.length) mixed.push(verses.shift()!)
    if (cards.length) mixed.push(cards.shift()!)
  }
  return [...start, ...mixed]
}

/** Falsch beantwortete Übungen der Einheit, die noch nicht richtig waren. Wieder Falsches kommt ans Ende. */
function openMistakes(unit: Unit, events: LearnEvent[]): number[] {
  const open: number[] = []
  let answered = 0
  for (const e of sorted(events)) {
    if (e.type === 'answer' && e.unit === unit.id) {
      if (e.rating === 'again') open.push(answered)
      answered++
    } else if (e.type === 'retry' && 'unit' in e && e.unit === unit.id) {
      const at = open.indexOf(e.exercise)
      if (at < 0) continue
      open.splice(at, 1)
      if (!e.ok) open.push(e.exercise)
    }
  }
  return open.filter(i => i < unit.exercises.length)
}

type Answer = Extract<LearnEvent, { type: 'answer' }>
/** Heute falsch beantwortete Wiederholungen, die noch nicht richtig waren. Ältere sind ohnehin wieder fällig. */
function openReviewMistakes(events: LearnEvent[], now: Date): Answer[] {
  const open: Answer[] = []
  for (const e of sorted(events)) {
    if (localDay(new Date(e.at)) !== localDay(now)) continue
    if (e.type === 'answer' && !e.unit && e.rating === 'again') open.push(e)
    else if (e.type === 'retry' && 'item' in e) {
      const at = open.findIndex(a => a.item === e.item)
      if (at < 0) continue
      const [a] = open.splice(at, 1)
      if (!e.ok) open.push(a)
    }
  }
  return open
}

type Step = { part: Part; index: number } | { part: 'retry'; index: number; left: number } | { part: 'reviewRetry'; failed: Answer; left: number }
/** Wo es weitergeht. unit = null: nur Wiederholung. Fällige Wiederholungen kommen immer zuerst; beantwortete fallen aus der Liste. */
export function nextStep(unit: Unit | null, reviews: ItemId[], events: LearnEvent[], now = new Date()): Step | 'finished' {
  if (unit && isUnitDone(events, unit.id)) return 'finished'
  if (reviews.length) return { part: 'review', index: 0 }
  const mistakes = openReviewMistakes(events, now)
  if (mistakes.length) return { part: 'reviewRetry', failed: mistakes[0], left: mistakes.length }
  if (!unit) return 'finished'
  if (!events.some(e => e.type === 'partDone' && e.unit === unit.id && e.part === 'discover')) return { part: 'discover', index: 0 }
  const answered = events.filter(e => e.type === 'answer' && e.unit === unit.id).length
  if (answered < unit.exercises.length) return { part: 'practice', index: answered }
  const open = openMistakes(unit, events)
  return open.length ? { part: 'retry', index: open[0], left: open.length } : { part: 'read', index: 0 }
}

/** Aufgabe für eine Wiederholung. Bei Formen wechseln die Beispiele aus schon begonnenen Einheiten. */
export function exerciseFor(item: ItemId, course: Course, events: LearnEvent[]): Exercise {
  const seen = events.filter(e => e.type === 'answer' && e.item === item).length
  const fits = course.units.flatMap(u => u.exercises).filter(e => e.item === item)
  return fits[seen % fits.length]
}
