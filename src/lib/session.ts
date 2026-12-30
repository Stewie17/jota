import type { Course, Exercise, ItemId, Part, Unit } from './course.ts'
import { isUnitDone, sorted, type LearnEvent } from './scheduler.ts'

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
    } else if (e.type === 'retry' && e.unit === unit.id) {
      const at = open.indexOf(e.exercise)
      if (at < 0) continue
      open.splice(at, 1)
      if (!e.ok) open.push(e.exercise)
    }
  }
  return open.filter(i => i < unit.exercises.length)
}

/** Wo es weitergeht. Fällige Wiederholungen kommen immer zuerst; beantwortete fallen aus der Liste. */
export function nextStep(unit: Unit, reviews: ItemId[], events: LearnEvent[]): { part: Part; index: number } | { part: 'retry'; index: number; left: number } | 'finished' {
  if (isUnitDone(events, unit.id)) return 'finished'
  if (reviews.length) return { part: 'review', index: 0 }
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
