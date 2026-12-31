// Erzeugt aus dem fertigen Kurs ein Dokument zum Gegenlesen, ohne technische Angaben.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { wordsOf, type Course, type Passage } from '../src/lib/course.ts'
import { syllables } from '../src/lib/sound.ts'
import { verseName } from '../src/ui/format.ts'

const course: Course = JSON.parse(readFileSync('src/generated/course.json', 'utf8'))
const text = (p: Passage) => p.tokens.map(t => t.text).join(' ')
// Betonte Silbe in Großbuchstaben
const spoken = (words: string[]) => words.map(w => syllables(w).map(s => (s.stress ? s.sound.toUpperCase() : s.sound)).join('-')).join(' ')
const help = (p: Passage) => {
  const h = p.tokens.filter(t => p.help[t.index]).map(t => `${t.text.replace(/[.,·;]/g, '')} = ${p.help[t.index]}`)
  return h.length ? ` (Hilfe: ${h.join('; ')})` : ''
}
const line = (p: Passage) => `${text(p)} (${verseName(p.ref)})\n  Übersetzung: ${p.de}${help(p)}`
const space = '\nAnmerkungen:\n\n\n---\n'
const out: string[] = [
  '# Jota: Einheiten 1 bis 26 zum Gegenlesen', '',
  'Danke fürs Gegenlesen! Bitte achte auf falsche oder missverständliche Bedeutungen, Übersetzungen und Grammatikerklärungen.',
  'Die Lautschrift folgt der deutschen Schulaussprache, betonte Silben stehen in Großbuchstaben. ō ist ein langes o, ä ist immer lang.',
  'Zu jeder Einheit ist Platz für Anmerkungen. Der griechische Text ist Nestle 1904.', '',
]
for (const u of course.units) {
  out.push(`## Einheit ${Number(u.id.slice(1))}: ${u.title}`, '', u.intro, '')
  if (u.example) out.push(`**Beispiel:** ${line(u.example)}`, '')
  const letters = u.newItems.filter(i => i.startsWith('letter:')).map(i => course.letters.find(l => l.id === i.slice(7))!)
  if (letters.length) out.push('**Zeichen**', '', ...letters.map(l => `- ${l.id} (${l.name}): klingt wie ${l.sound}, zum Beispiel in ${l.example}. Lesewort: ${l.word} (${l.wordDe}), gesprochen: ${spoken([l.word])}`), '')
  const words = wordsOf(u).map(x => course.words.find(w => w.lemma === x)!)
  if (words.length) out.push('**Neue Wörter**', '', ...words.map(w => `- ${w.lemma} (${spoken([w.lemma])}): ${w.de.join(', ')}${w.hint ? `. ${w.hint}` : ''}`), '')
  const ex = u.exercises.flatMap(e => {
    if (!('passage' in e)) return []
    const word = (n: number) => e.passage.tokens.find(t => t.index === n)!.text.replace(/[.,·;]/g, '')
    if (e.kind === 'form') return [`- ${line(e.passage)}\n  Welche Form hat ${word(e.token)}? Auswahl: ${e.options.join(', ')}. Lösung: ${e.answer}. ${e.why}`]
    if (e.kind === 'refersTo') return [`- ${line(e.passage)}\n  Wozu gehört ${word(e.token)}? Lösung: ${word(e.answerToken)}. ${e.why}`]
    return [`- ${line(e.passage)}`]
  })
  if (ex.length) out.push('**Übungen**', '', ...ex, '')
  if (u.reading) out.push(`**Lesen:** ${line(u.reading)}\n  Gesprochen: ${spoken(u.reading.tokens.map(t => t.text))}`, '')
  const q = u.question
  if (q?.kind === 'observe') out.push(`**Frage:** ${q.text}`, `Auswahl: ${q.options.join(' / ')}. Lösung: ${q.answer}. ${q.why}`, '')
  if (q?.kind === 'interpret') out.push(`**Frage ohne feste Lösung:** ${q.text}`, '', ...q.hints.map(h => `- ${h}`), '')
  out.push(space)
}
out.push('## Abschlusstest', '', ...course.finalTest.map(p => `- ${line(p)}`), space)
mkdirSync('docs/gegenlesen', { recursive: true })
writeFileSync('docs/gegenlesen/jota-etappe-1-2.md', out.join('\n'))
console.log(`docs/gegenlesen/jota-etappe-1-2.md: ${course.units.length} Einheiten`)
