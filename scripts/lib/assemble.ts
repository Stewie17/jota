import { z } from 'zod'
import type { Course, Exercise, ItemId, Letter, Passage, Token, Unit, UnitId, Word } from '../../src/lib/course.ts'
import { isName } from '../../src/lib/course.ts'
import { describeMorph } from './morph.ts'

const nfc = z.string().transform(s => s.normalize('NFC').trim())
const passageS = z.strictObject({
  ref: z.string(), from: z.int().positive(), to: z.int().positive(), de: nfc,
  help: z.record(z.coerce.number(), nfc).default({}),
})
const checkS = z.strictObject({
  lexicon: z.boolean().default(true),
  second: z.strictObject({ source: z.string().min(3), date: z.string() }).nullable().default(null),
  human: z.string().nullable().default(null),
}).prefault({})
export const lettersS = z.array(z.strictObject({
  id: nfc, upper: nfc, name: nfc, sound: nfc, example: nfc, word: nfc, wordDe: nfc, options: z.array(nfc).length(4),
}))
export const wordsS = z.strictObject({
  check: checkS,
  words: z.array(z.strictObject({ lemma: nfc, de: z.array(nfc).min(1).max(6), hint: nfc.optional(), human: z.string().optional() })),
})
export const namesS = z.record(nfc, nfc)
const options = z.array(nfc).min(2).max(5)
export const unitS = z.strictObject({
  id: z.string().regex(/^u\d\d$/), stage: z.literal([1, 2]), title: nfc, bookLesson: z.array(z.int()), intro: nfc,
  letters: z.array(nfc).default([]), words: z.array(nfc).default([]), topic: nfc.optional(),
  example: passageS.nullable().default(null),
  exercises: z.array(z.union([
    z.strictObject({ form: passageS, token: z.int(), options, answer: nfc, why: nfc, item: nfc.optional() }),
    z.strictObject({ refersTo: passageS, token: z.int(), answerToken: z.int(), also: z.array(z.int()).optional(), why: nfc, item: nfc.optional() }),
    z.strictObject({ understand: passageS, item: nfc.optional() }),
  ])).default([]),
  reading: passageS.nullable().default(null),
  question: z.union([
    z.strictObject({ observe: nfc, options, answer: nfc, why: nfc }),
    z.strictObject({ interpret: nfc, hints: z.array(nfc).min(1) }),
  ]).nullable().default(null),
  check: checkS,
})
export const finalS = z.strictObject({ check: checkS, passages: z.array(passageS) })
export type RawPassage = z.input<typeof passageS>

export function passage(raw: RawPassage, tokens: Token[], elb: Map<string, string>): Passage {
  const verse = tokens.filter(t => t.ref === raw.ref)
  if (!verse.length) throw new Error(`Vers nicht gefunden: ${raw.ref}`)
  if (raw.from > raw.to || raw.to > verse.length) throw new Error(`${raw.ref}: hat nur ${verse.length} Wörter`)
  return {
    ref: raw.ref, from: raw.from, to: raw.to, de: raw.de, help: (raw.help ?? {}) as Record<number, string>,
    tokens: verse.slice(raw.from - 1, raw.to).map(t => ({ ...t, form: describeMorph(t.morph) })),
    verseDe: elb.get(raw.ref) ?? '',
  }
}

export interface RawContent { letters: unknown; words: unknown; names: unknown; units: unknown[]; finalTest: unknown }

export function assemble(raw: RawContent, tokens: Token[], elb: Map<string, string>): Course {
  const letters: Letter[] = lettersS.parse(raw.letters)
  const names = namesS.parse(raw.names)
  const w = wordsS.parse(raw.words)
  const counts = new Map<string, number>()
  const strongs = new Map<string, number>()
  for (const t of tokens) {
    counts.set(t.lemma, (counts.get(t.lemma) ?? 0) + 1)
    if (!strongs.has(t.lemma)) strongs.set(t.lemma, t.strong)
  }
  const words: Word[] = w.words.map(({ human, ...x }) => ({
    ...x, strong: strongs.get(x.lemma) ?? 0, count: counts.get(x.lemma) ?? 0,
    check: { ...w.check, data: counts.has(x.lemma), human: human ?? w.check.human },
  }))
  const pas = (p: RawPassage) => passage(p, tokens, elb)
  const units: Unit[] = raw.units.map(r => {
    const u = unitS.parse(r)
    const topic = (u.topic ? `form:${u.topic}` : undefined) as ItemId | undefined
    const itemOf = (x?: string): ItemId => {
      const i = (x ?? topic) as ItemId | undefined
      if (!i) throw new Error(`${u.id}: Übung ohne Thema`)
      return i
    }
    const auto: Exercise[] = [
      ...u.letters.map((id): Exercise => {
        const l = letters.find(l => l.id === id)
        if (!l) throw new Error(`${u.id}: Buchstabe ${id} fehlt in letters.yaml`)
        return { kind: 'letterSound', item: `letter:${id}`, options: l.options, answer: l.sound }
      }),
      ...u.words.map((l): Exercise => ({ kind: 'recall', item: `word:${l}` })),
    ]
    const own = u.exercises.map((e): Exercise => {
      if ('form' in e) return { kind: 'form', item: itemOf(e.item), passage: pas(e.form), token: e.token, options: e.options, answer: e.answer, why: e.why }
      if ('refersTo' in e) return { kind: 'refersTo', item: itemOf(e.item), passage: pas(e.refersTo), token: e.token, answerToken: e.answerToken, ...(e.also && { also: e.also }), why: e.why }
      return { kind: 'understand', item: itemOf(e.item), passage: pas(e.understand) }
    })
    return {
      id: u.id as UnitId, stage: u.stage, title: u.title, bookLesson: u.bookLesson, intro: u.intro,
      newItems: [...u.letters.map((l): ItemId => `letter:${l}`), ...u.words.map((l): ItemId => `word:${l}`), ...(topic ? [topic] : [])],
      example: u.example && pas(u.example), exercises: [...auto, ...own], reading: u.reading && pas(u.reading),
      question: !u.question ? null : 'observe' in u.question
        ? { kind: 'observe', text: u.question.observe, options: u.question.options, answer: u.question.answer, why: u.question.why }
        : { kind: 'interpret', text: u.question.interpret, hints: u.question.hints },
      check: { ...u.check, data: true },
    }
  })
  const f = finalS.parse(raw.finalTest)
  if (f.passages.length && !f.check.second) throw new Error('Abschlusstest: zweite Prüfung fehlt')
  return {
    version: '', letters, words, names, units, finalTest: f.passages.map(pas),
    readable: readableVerses(tokens, new Set(words.map(x => x.lemma))), totalTokens: tokens.length,
  }
}

/** Verse nur aus Kurswörtern und Eigennamen, ohne reine Namenslisten (mindestens drei verschiedene Kurswörter). */
function readableVerses(tokens: Token[], known: Set<string>): string[][] {
  const verses = new Map<string, Token[]>()
  for (const t of tokens) verses.set(t.ref, [...(verses.get(t.ref) ?? []), t])
  return [...verses.values()]
    .filter(v => v.every(t => known.has(t.lemma) || isName(t.lemma)))
    .map(v => [...new Set(v.map(t => t.lemma).filter(l => !isName(l)))])
    .filter(l => l.length >= 3)
}
