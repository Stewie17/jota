// Hilfe beim Schreiben: passende Versteile je Einheit. Aufruf: node scripts/candidates.ts <Wörter-Datei>
import { readFileSync } from 'node:fs'
import { isName, type Token } from '../src/lib/course.ts'
import { loadNestle } from './lib/load.ts'
import { describeMorph } from './lib/morph.ts'
import { introducedIn } from './lib/validate.ts'

const units: string[][] = JSON.parse(readFileSync(process.argv[2], 'utf8')) // ab u07
const limit = Number(process.argv[3] ?? 25)
const segs: Token[][] = []
let cur: Token[] = []
for (const t of loadNestle()) {
  if (cur.length && cur[0].ref !== t.ref) { segs.push(cur); cur = [] }
  cur.push(t)
  if (/[.,·;]$/.test(t.text)) { segs.push(cur); cur = [] }
}
const learned = new Set<string>()
const seen = new Set<string>()
units.forEach((words, k) => {
  const nr = k + 7
  words.forEach(w => learned.add(w))
  const rows = segs.flatMap(s => {
    if (s.length < 2 || s.length > 11) return []
    const bad = s.filter(t => {
      const from = introducedIn({ ...t, form: describeMorph(t.morph) })
      return (!learned.has(t.lemma) && !isName(t.lemma)) || from === null || from > nr
    })
    const names = s.filter(t => isName(t.lemma)).length
    if (bad.length > (nr < 13 ? 2 : 1) || names > s.length / 2 || bad.length >= s.length / 2) return []
    const fresh = s.filter(t => words.includes(t.lemma)).length
    const verb = s.some(t => t.morph.startsWith('V-')) ? 1 : 0
    const text = s.map(t => (bad.includes(t) ? `*${t.text}` : t.text)).join(' ')
    if (seen.has(text)) return []
    return [{ score: fresh * 2 + verb * 2 - bad.length * 1.5 + Math.min(s.length, 7) / 3, text, s }]
  }).sort((a, b) => b.score - a.score)
  console.log(`\n## u${String(nr).padStart(2, '0')} ${words.join(' ')} (${rows.length})`)
  for (const r of rows.slice(0, limit)) { seen.add(r.text); console.log(`${r.s[0].ref} ${r.s[0].index}-${r.s.at(-1)!.index} ${r.text}`) }
})
