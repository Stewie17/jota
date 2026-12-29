import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { parse } from 'yaml'
import { assemble } from './lib/assemble.ts'
import { loadElberfelder, loadNestle } from './lib/load.ts'
import { validate } from './lib/validate.ts'

if (!existsSync('data/raw/Nestle1904.csv')) throw new Error('Textquellen fehlen. Zuerst "npm run sources" ausführen.')
const yaml = (f: string) => parse(readFileSync(f, 'utf8'))
const tokens = loadNestle()
const course = assemble({
  letters: yaml('content/letters.yaml'), words: yaml('content/words.yaml'), names: yaml('content/names.yaml'),
  units: readdirSync('content/units').filter(f => f.endsWith('.yaml')).sort().map(f => yaml(`content/units/${f}`)),
  finalTest: yaml('content/final-test.yaml'),
}, tokens, loadElberfelder())
const msgs = validate(course, tokens)
if (msgs.length) {
  console.error(msgs.join('\n') + `\n${msgs.length} Meldungen, Kurs nicht erzeugt.`)
  process.exit(1)
}
course.version = createHash('sha256').update(JSON.stringify(course)).digest('hex').slice(0, 12)
mkdirSync('src/generated', { recursive: true })
writeFileSync('src/generated/course.json', JSON.stringify(course))
console.log(`Kurs ${course.version}: ${course.units.length} Einheiten, ${course.words.length} Wörter, ${course.readable.length} lesbare Verse`)
