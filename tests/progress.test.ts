import { expect, test } from 'vitest'
import type { Course } from '../src/lib/course.ts'
import { knownWords, progress } from '../src/lib/progress.ts'
import type { LearnEvent } from '../src/lib/scheduler.ts'

const check = { lexicon: true, data: true, second: null, human: null }
const course: Course = {
  version: '', letters: [], names: {}, units: [], finalTest: [], totalTokens: 137779, readable: [['ὁ', 'καί'], ['ὁ', 'θεός']],
  words: [['ὁ', 19783], ['καί', 8978], ['θεός', 1311]].map(([lemma, count]) => ({ lemma: lemma as string, count: count as number, strong: 1, de: ['x'], check })),
}
let n = 0
const a = (w: string, rating: 'again' | 'hard' | 'good'): LearnEvent => ({ id: String(++n), at: new Date(1.8e12 + n * 1000).toISOString(), type: 'answer', item: `word:${w}`, rating })

test('nur ὁ und καί gelernt', () => {
  const p = progress([a('ὁ', 'good'), a('καί', 'hard')], course)
  expect(p.textShare).toBeCloseTo((19783 + 8978) / 137779, 10)
  expect(p).toMatchObject({ knownWords: 2, readableVerses: 1 })
})
test('letzte Antwort zählt, unabhängig von der Listenreihenfolge', () => {
  const e = [a('ὁ', 'good'), a('ὁ', 'again')]
  expect(progress(e, course).knownWords).toBe(0)
  expect(progress(e.reverse(), course).knownWords).toBe(0)
})
test('unbekannte Einträge zählen nicht', () => expect([...knownWords([a('weg', 'good')], course)]).toEqual([]))
