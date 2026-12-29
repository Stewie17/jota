import type { Course } from './course.ts'
import { sorted, type LearnEvent } from './scheduler.ts'

/** Gelernt ist ein Wort, wenn die letzte Antwort nicht "Nicht gewusst" war. */
export function knownWords(events: LearnEvent[], course: Course): Set<string> {
  const known = new Set<string>()
  for (const e of sorted(events)) {
    if (e.type !== 'answer' || !e.item.startsWith('word:')) continue
    const w = e.item.slice(5)
    if (e.rating === 'again') known.delete(w)
    else if (course.words.some(x => x.lemma === w)) known.add(w)
  }
  return known
}

export function progress(events: LearnEvent[], course: Course): { knownWords: number; readableVerses: number; textShare: number } {
  const known = knownWords(events, course)
  return {
    knownWords: known.size,
    readableVerses: course.readable.filter(v => v.every(w => known.has(w))).length,
    textShare: course.words.reduce((s, w) => s + (known.has(w.lemma) ? w.count : 0), 0) / course.totalTokens,
  }
}
