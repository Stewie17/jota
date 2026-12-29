import { readFileSync, readdirSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { assemble } from '../scripts/lib/assemble.ts'
import { loadElberfelder, loadNestle } from '../scripts/lib/load.ts'
import { validate } from '../scripts/lib/validate.ts'
import { isName, wordsOf, type Course, type Token } from '../src/lib/course.ts'

const yaml = (f: string) => parse(readFileSync(f, 'utf8'))
let tokens: Token[], course: Course
beforeAll(() => {
  tokens = loadNestle()
  course = assemble({
    letters: yaml('content/letters.yaml'), words: yaml('content/words.yaml'), names: yaml('content/names.yaml'),
    units: readdirSync('content/units').sort().map(f => yaml(`content/units/${f}`)), finalTest: yaml('content/final-test.yaml'),
  }, tokens, loadElberfelder())
})

describe('Kursinhalte', () => {
  it('hat 26 Einheiten in fester Reihenfolge', () =>
    expect(course.units.map(u => u.id)).toEqual(Array.from({ length: 26 }, (_, i) => `u${String(i + 1).padStart(2, '0')}`)))

  it('lehrt genau die 100 häufigsten Grundwörter ohne Eigennamen', () => {
    const n = new Map<string, number>()
    for (const t of tokens) if (!isName(t.lemma)) n.set(t.lemma, (n.get(t.lemma) ?? 0) + 1)
    const top = [...n].sort((a, b) => b[1] - a[1]).slice(0, 100).map(x => x[0])
    const taught = course.units.flatMap(wordsOf)
    expect(taught).toHaveLength(100)
    expect(new Set(taught)).toEqual(new Set(top))
    expect(new Set(course.words.map(w => w.lemma))).toEqual(new Set(top))
  })

  it('jede Einheit ab u07 hat Versteil, Frage und genug Übungen', () => {
    for (const u of course.units.slice(6)) {
      expect(u.reading, u.id).not.toBeNull()
      expect(u.question, u.id).not.toBeNull()
      expect(u.exercises.length, u.id).toBeGreaterThanOrEqual(6)
    }
  })

  it('enthält alle 24 Buchstaben mit Beispielwörtern aus dem Neuen Testament', () => {
    const ids = course.letters.map(l => l.id)
    for (const c of 'αβγδεζηθικλμνξοπρστυφχψω') expect(ids).toContain(c)
    const forms = new Set(tokens.flatMap(t => [t.lemma, t.text.replace(/[.,·;]/g, '')]).map(x => x.normalize('NFD').replace(/\u0300/g, '\u0301').toLowerCase()))
    for (const l of course.letters) {
      expect(l.options, l.id).toContain(l.sound)
      expect(forms.has(l.word.normalize('NFD').replace(/\u0300/g, '\u0301').toLowerCase()), l.word).toBe(true)
    }
  })

  it('besteht alle Prüfregeln', () => expect(validate(course, tokens)).toEqual([]))

  it('hat einen Abschlusstest mit 10 Versteilen aus mindestens 5 Büchern', () => {
    expect(course.finalTest).toHaveLength(10)
    expect(new Set(course.finalTest.map(p => p.ref.split(' ')[0])).size).toBeGreaterThanOrEqual(5)
    for (const p of course.finalTest) expect(p.tokens.length, p.ref).toBeGreaterThanOrEqual(4)
    for (const p of course.finalTest) expect(p.tokens.length, p.ref).toBeLessThanOrEqual(10)
  })
})
