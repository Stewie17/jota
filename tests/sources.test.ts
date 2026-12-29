import { expect, test } from 'vitest'
import { loadNestle, loadTbesg, loadElberfelder } from '../scripts/lib/load.ts'

const tokens = loadNestle()
const tbesg = loadTbesg()
const elb = loadElberfelder()
const verse = (ref: string) => tokens.filter(t => t.ref === ref)

test('Nestle vollständig', () => {
  expect(tokens.length).toBe(137779)
  expect(new Set(tokens.map(t => t.ref)).size).toBe(7943)
})
test('Strong ohne Zeitform-Zusatz, Zeilenende bereinigt', () => {
  const t = verse('John 10:30')
  expect(t.map(x => x.text).join(' ')).toBe('ἐγὼ καὶ ὁ Πατὴρ ἕν ἐσμεν.')
  expect(t[5]).toMatchObject({ index: 6, strong: 1510, lemma: 'εἰμί', morph: 'V-PAI-1P' })
})
test('Lexikon', () => expect(tbesg.get(26)).toEqual({ lemma: 'ἀγάπη', gloss: 'love' }))
test('Elberfelder', () => expect(elb.get('John 10:30')).toBe('Ich und der Vater sind eins.'))
test('Elberfelder deckt alle 27 Bücher ab', () => {
  const books = new Set(tokens.map(t => t.ref.split(' ')[0]))
  const elbBooks = new Set([...elb.keys()].map(k => k.split(' ')[0]))
  expect(books.size).toBe(27)
  expect([...books].filter(b => !elbBooks.has(b))).toEqual([])
})
