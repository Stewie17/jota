import { expect, test } from 'vitest'
import type { Exercise, Unit } from '../src/lib/course.ts'
import type { LearnEvent } from '../src/lib/scheduler.ts'
import { nextStep, practiceQueue } from '../src/lib/session.ts'

const words = ['a', 'b', 'c', 'd', 'e'].map(w => `word:${w}` as const)
const recall = (item: Exercise['item']): Exercise => ({ kind: 'recall', item })
const unit: Unit = {
  id: 'u07', stage: 2, title: '', bookLesson: [], intro: '', newItems: words, example: null, reading: null, question: null,
  exercises: [...words, ...words.slice(0, 3)].map(recall),
  check: { lexicon: true, data: true, second: null, human: null },
}
const now = new Date('2027-01-05T18:00:00Z')
let n = 0
const ev = (e: object): LearnEvent => ({ id: String(++n), at: new Date(+now - 60_000 + n).toISOString(), ...e }) as LearnEvent
const part = (p: string) => ev({ type: 'partDone', unit: 'u07', part: p })
const ans = (item: string, inUnit = true) => ev({ type: 'answer', item, rating: 'good', ...(inUnit && { unit: 'u07' }) })

test('Teil ohne Inhalt wird übersprungen', () => expect(nextStep(unit, [], [])).toEqual({ part: 'discover', index: 0 }))
test('mit Wiederholungen beginnt die Einheit dort', () => expect(nextStep(unit, ['word:x'], [])).toEqual({ part: 'review', index: 0 }))
test('nach 3 von 8 Übungen geschlossen → dort weiter', () => {
  const events = [part('discover'), ans('word:a'), ans('word:b'), ans('word:c')]
  expect(nextStep(unit, [], events)).toEqual({ part: 'practice', index: 3 })
})
test('Wiederholungen vor der Einheit zählen nicht als Übungen', () => {
  expect(nextStep(unit, [], [ans('word:x', false), part('discover')])).toEqual({ part: 'practice', index: 0 })
})
test('am nächsten Tag weiter: dazwischen Wiederholtes verschiebt die Übung nicht', () => {
  const events = [part('discover'), ans('word:a'), ans('word:b'), ans('word:c', false)]
  expect(nextStep(unit, [], events)).toEqual({ part: 'practice', index: 2 })
})
test('alle Übungen beantwortet → lesen; danach fertig', () => {
  const all = [part('discover'), ...unit.exercises.map(e => ans(e.item))]
  expect(nextStep(unit, [], all)).toEqual({ part: 'read', index: 0 })
  expect(nextStep(unit, [], [...all, part('read')])).toBe('finished')
})
test('Übungsfolge: neue Dinge zuerst dreimal am Stück, dann gemischt; jede genau einmal', () => {
  const q = practiceQueue(unit)
  expect(q.slice(0, 3)).toEqual(unit.exercises.slice(0, 3))
  expect(q).toHaveLength(8)
  expect(new Set(q)).toEqual(new Set(unit.exercises))
  expect(practiceQueue(unit)).toEqual(q)
})
