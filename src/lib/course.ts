export interface Token { ref: string; index: number; text: string; morph: string; strong: number; lemma: string }

export type UnitId = `u${string}`
export type ItemId = `letter:${string}` | `word:${string}` | `form:${string}`
export type Part = 'review' | 'discover' | 'practice' | 'read'

/** lexicon: gegen TBESG verglichen; data: gegen Nestle geprüft (setzt der Kursbau); second: zweite Prüfung; human: Name des Gegenlesers. */
export interface Check { lexicon: boolean; data: boolean; second: { source: string; date: string } | null; human: string | null }

export interface Word { lemma: string; strong: number; de: string[]; hint?: string; count: number; check: Check }
export interface Letter { id: string; upper: string; name: string; sound: string; example: string; word: string; wordDe: string; options: string[] }
export interface PassageToken extends Token { form: string }
export interface Passage {
  ref: string; from: number; to: number; tokens: PassageToken[]; de: string; verseDe: string
  help: Record<number, string> // Token-Nummer → Bedeutung
}

export type Exercise =
  | { kind: 'letterSound'; item: ItemId; options: string[]; answer: string }
  | { kind: 'recall'; item: ItemId }
  | { kind: 'form'; item: ItemId; passage: Passage; token: number; options: string[]; answer: string; why: string }
  | { kind: 'refersTo'; item: ItemId; passage: Passage; token: number; answerToken: number; also?: number[]; why: string } // also: weitere richtige Wörter, etwa der Artikel dazu
  | { kind: 'understand'; item: ItemId; passage: Passage }

export type Question =
  | { kind: 'observe'; text: string; options: string[]; answer: string; why: string }
  | { kind: 'interpret'; text: string; hints: string[] } // bewusst ohne Feld für eine Lösung

export interface Unit {
  id: UnitId; stage: 1 | 2; title: string; bookLesson: number[]; intro: string; newItems: ItemId[]
  example: Passage | null; exercises: Exercise[]; reading: Passage | null; question: Question | null; check: Check
}

export interface Course {
  version: string; letters: Letter[]; words: Word[]; names: Record<string, string>; units: Unit[]
  finalTest: Passage[]; readable: string[][]; totalTokens: number
}

export const isName = (lemma: string) => lemma[0] !== lemma[0].toLowerCase()
export const wordsOf = (u: Unit) => u.newItems.filter(i => i.startsWith('word:')).map(i => i.slice(5))
export const passagesOf = (u: Unit): Passage[] => [
  ...(u.example ? [u.example] : []),
  ...u.exercises.flatMap(e => ('passage' in e ? [e.passage] : [])),
  ...(u.reading ? [u.reading] : []),
]
export const plain = (p: Passage) =>
  p.tokens.map(t => t.text.normalize('NFD').replace(/[^\p{L}\s]/gu, '').toLowerCase()).join(' ')
export const complete = (c: Check) => c.lexicon && c.data && c.second !== null

/** Link zur CSV-Bibel. Bleibt aus, bis Linkaufbau und Nutzungsregeln von Hand geprüft sind. */
export const csvUrl = (_ref: string): string | null => null
