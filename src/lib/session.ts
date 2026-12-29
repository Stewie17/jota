import type { Course, Exercise, ItemId, Part, Unit } from './course.ts'
import { isUnitDone, type LearnEvent } from './scheduler.ts'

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

/** Wo es weitergeht. Fällige Wiederholungen kommen immer zuerst; beantwortete fallen aus der Liste. */
export function nextStep(unit: Unit, reviews: ItemId[], events: LearnEvent[]): { part: Part; index: number } | 'finished' {
  if (isUnitDone(events, unit.id)) return 'finished'
  if (reviews.length) return { part: 'review', index: 0 }
  if (!events.some(e => e.type === 'partDone' && e.unit === unit.id && e.part === 'discover')) return { part: 'discover', index: 0 }
  const answered = events.filter(e => e.type === 'answer' && e.unit === unit.id).length
  return answered < unit.exercises.length ? { part: 'practice', index: answered } : { part: 'read', index: 0 }
}

/** Aufgabe für eine Wiederholung. Bei Formen wechseln die Beispiele aus schon begonnenen Einheiten. */
export function exerciseFor(item: ItemId, course: Course, events: LearnEvent[]): Exercise {
  const seen = events.filter(e => e.type === 'answer' && e.item === item).length
  const fits = course.units.flatMap(u => u.exercises).filter(e => e.item === item)
  return fits[seen % fits.length]
}
