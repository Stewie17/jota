import { beforeEach, expect, test } from 'vitest'
import type { Course, Exercise, Passage, Unit } from '../src/lib/course.ts'
import { validate } from '../scripts/lib/validate.ts'
import { passage } from '../scripts/lib/assemble.ts'
import { loadNestle } from '../scripts/lib/load.ts'

const tokens = loadNestle()
const p = (ref: string, from: number, to: number, help: Record<number, string> = {}): Passage =>
  passage({ ref, from, to, de: 'Übersetzung', help }, tokens, new Map([[ref, 'Elberfelder']]))
const ok = { lexicon: true, data: true, second: { source: 'Test', date: '2026-12-29' }, human: null }
let course: Course
let unit: Unit

beforeEach(() => {
  const read = p('John 10:30', 1, 6)
  const words = ['ἐγώ', 'καί', 'ὁ', 'πατήρ', 'εἷς']
  unit = {
    id: 'u10', stage: 2, title: 'Test', bookLesson: [9], intro: 'Text', newItems: [...words.map(w => `word:${w}` as const), 'form:sein'],
    example: null, reading: read, check: { ...ok },
    question: { kind: 'observe', text: '?', options: ['a', 'b'], answer: 'a', why: 'weil' },
    exercises: [
      ...words.map((w): Exercise => ({ kind: 'recall', item: `word:${w}` })),
      { kind: 'form', item: 'form:sein', passage: read, token: 4, options: ['Nominativ', 'Genitiv'], answer: 'Nominativ', why: 'weil' },
    ],
  }
  const word = (lemma: string) => ({ lemma, strong: 1, de: ['x'], count: 1, check: { ...ok } })
  course = {
    version: '1', letters: [], names: { 'Χριστός': 'Christus' }, readable: [], totalTokens: 137779,
    words: [...words, 'εἰμί', 'σύ', 'δέ', 'θεός'].map(word),
    units: [{ ...unit, check: { ...ok }, id: 'u08', newItems: ['word:εἰμί'], exercises: [{ kind: 'recall', item: 'word:εἰμί' }], reading: null, question: null }, unit],
    finalTest: [],
  }
})
const only = (part: string) => {
  const m = validate(course, tokens)
  expect(m).toHaveLength(1)
  expect(m[0]).toContain(part)
}
const form = () => unit.exercises.at(-1) as Extract<Exercise, { kind: 'form' }>

test('gültiger Kurs → keine Meldung', () => expect(validate(course, tokens)).toEqual([]))
test('mehr als 5 neue Wörter', () => {
  unit.newItems.push('word:σύ'); unit.exercises.push({ kind: 'recall', item: 'word:σύ' })
  only('u10: 6 neue Wörter')
})
test('Übungslösung fehlt in den Auswahlmöglichkeiten', () => { form().options = ['Genitiv', 'Dativ']; only('Lösung fehlt') })
test('Formangabe widerspricht den Nestle-Daten', () => { form().answer = 'Genitiv'; only('widerspricht') })
test('auch eine falsche Auswahl darf nicht zutreffen', () => { form().options = ['Nominativ', 'männlich']; only('trifft auch zu') })
test('Versteil enthält unbekanntes Wort', () => { unit.newItems = unit.newItems.filter(i => i !== 'word:πατήρ'); only('πατήρ') })
test('mit Hilfe ist das unbekannte Wort erlaubt', () => {
  unit.newItems = unit.newItems.filter(i => i !== 'word:πατήρ')
  unit.reading!.help = { 4: 'Vater' }
  expect(validate(course, tokens)).toEqual([])
})
test('griechischer Text weicht von Nestle ab', () => { unit.reading!.tokens[0] = { ...unit.reading!.tokens[0], text: 'ἐγώ' }; only('Text weicht ab') })
test('Eigenname ohne deutsche Form', () => {
  course.names = {}
  unit.example = p('1Cor 3:23', 4, 4)
  only('Χριστός')
})
test('zweite Prüfung fehlt', () => { unit.check.second = null; only('nicht vollständig geprüft') })
test('Lexikonvergleich fehlt', () => { course.words[0].check.lexicon = false; only('nicht vollständig geprüft') })
test('neuer Inhalt ohne Übung', () => { unit.newItems.push('form:neu'); only('form:neu') })
test('Vers des Abschlusstests kommt in einer Einheit vor', () => { course.finalTest = [p('John 10:30', 1, 2)]; only('John 10:30') })
test('Versteil des Abschlusstests ist wortgleich mit einem in einer Einheit', () => {
  // Mt 5,3 und 5,10 enden gleich
  unit.example = p('Matt 5:3', 6, 12, { 6: 'denn', 7: 'ihnen', 9: 'das', 10: 'Reich', 11: 'der', 12: 'Himmel' })
  const end = tokens.filter(t => t.ref === 'Matt 5:10').length
  course.finalTest = [p('Matt 5:10', end - 6, end)]
  expect(validate(course, tokens).some(m => m.includes('wortgleich'))).toBe(true)
})
test('Zuordnung zeigt auf das falsche von zwei gleich geformten Nomen (1 Kor 8,5)', () => {
  unit.exercises.push({ kind: 'refersTo', item: 'form:sein', passage: p('1Cor 8:5', 15, 19, { 15: 'x', 16: 'x', 17: 'x', 18: 'x', 19: 'x' }), token: 19, answerToken: 15, why: 'weil' })
  expect(validate(course, tokens).filter(m => m.includes('gehört zu'))).toEqual([expect.stringContaining('κύριοι')])
})
