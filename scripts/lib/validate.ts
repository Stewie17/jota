import type { Course, Passage, PassageToken, Token } from '../../src/lib/course.ts'
import { complete, isName, passagesOf, plain, wordsOf } from '../../src/lib/course.ts'
import { describeMorph } from './morph.ts'

/** Ab welcher Einheit eine Form ohne Hilfe vorkommen darf; null = in diesem Kurs nie. */
export function introducedIn(t: PassageToken): number | null {
  const [kind, a = ''] = t.morph.split('-')
  if (kind === 'V') {
    if (t.lemma === 'εἰμί') return t.morph === 'V-PAI-3S' || t.morph === 'V-PAI-3P' ? 8 : t.morph.startsWith('V-PAI') ? 10 : null
    // οἶδα ist der Form nach Perfekt, hat aber Gegenwartsbedeutung
    if (t.lemma === 'οἶδα' && /^V-2?RAI-3/.test(t.morph)) return 16
    const m = /^V-P.I-3([SP])$/.exec(t.morph)
    return m ? (m[1] === 'S' ? 15 : 16) : null
  }
  if (t.form.includes('Genitiv') && a) return 13
  if (t.form.includes('Dativ')) return 17
  if (t.form.includes('Akkusativ')) return 11
  return 0
}

/** Nomen, zu dem ein Artikel oder Adjektiv gehört: das nächste mit gleichem Fall, gleicher Zahl und gleichem Geschlecht, bei Artikeln nur dahinter. */
function nearestNoun(p: Passage, token: number): PassageToken | null {
  const t = p.tokens.find(x => x.index === token)
  const m = /^([TA])-([NGDA][SP][MFN])/.exec(t?.morph ?? '')
  if (!t || !m) return null
  return p.tokens
    .filter(n => /^N-/.test(n.morph) && (n.morph === 'N-PRI' || n.morph.slice(2, 5) === m[2]) && (m[1] === 'A' || n.index > token))
    .sort((a, b) => Math.abs(a.index - token) - Math.abs(b.index - token))[0] ?? null
}

export function validate(course: Course, tokens: Token[]): string[] {
  const msgs = new Set<string>()
  const byRef = new Map<string, Token[]>()
  for (const t of tokens) byRef.set(t.ref, [...(byRef.get(t.ref) ?? []), t])
  const learned = new Set<string>()

  const checkPassage = (where: string, nr: number, p: Passage, maxHelp: number) => {
    const src = byRef.get(p.ref) ?? []
    const at = `${where}, ${p.ref}`
    if (Object.keys(p.help).length > maxHelp) msgs.add(`${at}: mehr als ${maxHelp} Hilfen`)
    if (!p.verseDe) msgs.add(`${at}: Elberfelder-Text fehlt`)
    p.tokens.forEach((t, i) => {
      const s = src[p.from - 1 + i]
      if (!s || s.text !== t.text || s.morph !== t.morph || s.lemma !== t.lemma) msgs.add(`${at}, Wort ${t.index}: Text weicht ab`)
      if (isName(t.lemma) && !course.names[t.lemma] && !p.help[t.index]) msgs.add(`${at}: Eigenname ${t.lemma} fehlt in names.yaml`)
      if (p.help[t.index]) return
      if (!learned.has(t.lemma) && !isName(t.lemma)) { msgs.add(`${at}: ${t.lemma} ist noch nicht gelernt`); return }
      const from = introducedIn(t)
      if (from === null || from > nr) msgs.add(`${at}: Form von ${t.text} (${t.form}) ist noch nicht eingeführt`)
    })
  }

  for (const u of course.units) {
    const nr = Number(u.id.slice(1))
    const words = wordsOf(u)
    if (words.length > 5) msgs.add(`${u.id}: ${words.length} neue Wörter, erlaubt sind 5`)
    for (const w of words) {
      learned.add(w)
      if (!course.words.some(x => x.lemma === w)) msgs.add(`${u.id}: ${w} fehlt in words.yaml`)
    }
    if (!complete(u.check)) msgs.add(`${u.id}: nicht vollständig geprüft`)
    for (const i of u.newItems) if (!u.exercises.some(e => e.item === i)) msgs.add(`${u.id}: ${i} hat keine Übung`)

    if (u.example) checkPassage(u.id, nr, u.example, 99)
    if (u.reading) checkPassage(u.id, nr, u.reading, 2)
    u.exercises.forEach((e, k) => {
      const at = `${u.id}, Übung ${k + 1}`
      if ('passage' in e) checkPassage(u.id, nr, e.passage, 2)
      if ('options' in e && !e.options.includes(e.answer)) { msgs.add(`${at}: Lösung fehlt in der Auswahl`); return }
      if ('options' in e && new Set(e.options).size !== e.options.length) msgs.add(`${at}: doppelte Auswahl`)
      if (e.kind === 'form') {
        const t = e.passage.tokens.find(t => t.index === e.token)
        if (!t) { msgs.add(`${at}: Wort ${e.token} liegt nicht im Versteil`); return }
        const facts = new Set(describeMorph(t.morph).split(/, | Person |(?<=Person) /).concat(describeMorph(t.morph).split(', ')))
        const holds = (o: string) => o.split(', ').every(x => facts.has(x))
        if (!holds(e.answer)) { msgs.add(`${at}: Lösung "${e.answer}" widerspricht ${t.form}`); return }
        for (const o of e.options) if (o !== e.answer && holds(o)) msgs.add(`${at}: Auswahl "${o}" trifft auch zu`)
      }
      if (e.kind === 'refersTo') {
        const near = nearestNoun(e.passage, e.token)
        if (near && near.index !== e.answerToken) msgs.add(`${at}: Wort ${e.token} gehört zu ${near.text}, nicht zu Wort ${e.answerToken}`)
      }
      if (e.kind === 'refersTo' && ![e.token, e.answerToken, ...(e.also ?? [])].every(n => e.passage.tokens.some(t => t.index === n))) msgs.add(`${at}: Wort liegt nicht im Versteil`)
    })
    if (u.question?.kind === 'observe' && !u.question.options.includes(u.question.answer)) msgs.add(`${u.id}, Frage: Lösung fehlt in der Auswahl`)
  }
  for (const w of course.words) if (!complete(w.check)) msgs.add(`Wort ${w.lemma}: nicht vollständig geprüft`)

  const used = course.units.flatMap(passagesOf)
  for (const f of course.finalTest) {
    checkPassage('Abschlusstest', 26, f, 0)
    if (used.some(p => p.ref === f.ref)) msgs.add(`Abschlusstest: ${f.ref} kommt schon in einer Einheit vor`)
    else if (used.some(p => plain(p).includes(plain(f)) || plain(f).includes(plain(p)) && p.tokens.length > 3)) msgs.add(`Abschlusstest: ${f.ref} ist wortgleich mit einem geübten Versteil`)
  }
  return [...msgs]
}
