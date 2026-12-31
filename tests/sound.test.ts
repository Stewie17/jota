import { expect, test } from 'vitest'
import course from '../src/generated/course.json'
import { passagesOf, type Course } from '../src/lib/course.ts'
import { syllables } from '../src/lib/sound.ts'

/** Betonte Silbe groß, damit die Erwartung lesbar bleibt. */
const say = (w: string) => syllables(w).map(s => (s.stress ? s.sound.toUpperCase() : s.sound)).join('-')

test.each([
  ['λόγος', 'LO-gos'], ['κόσμος', 'KOS-mos'], ['Χριστός', 'chris-TOS'], ['ἐγώ', 'e-GŌ'], ['γῆ', 'GÄ'],
  ['ἅγιος', 'HA-gi-os'], ['ἀδελφός', 'a-del-FOS'], ['υἱός', 'hüi-OS'], ['οὗτοι', 'HU-teu'], ['αὐτός', 'au-TOS'],
  ['πνεῦμα', 'PNEU-ma'], ['ἄγγελος', 'ANG-ge-los'], ['Ἰησοῦ.', 'i-ä-SU'], ['Ῥώμη', 'RŌ-mä'], ['Κυρίῳ', 'kü-RI-ō'],
  ['ψυχή', 'psü-CHÄ'], ['δόξα', 'DO-xa'], ['Ζεβεδαῖος', 'ze-be-DAI-os'], ['Ἀβραάμ', 'a-bra-AM'], ['Μωϋσῆς', 'mō-ü-SÄS'],
  ['ἐστιν', 'es-tin'], ['δι’', 'di'], ['ὁ', 'ho'], ['Ὦ', 'Ō'], ['οὐρανοῖς·', 'u-ra-NEUS'], ['Δαυεὶδ', 'da-WID'], ['ἄνθρωπός', 'AN-thrō-POS'],
])('%s klingt wie %s', (word, sound) => expect(say(word)).toBe(sound))

test('jedes Wort im Kurs: vollständig, kein griechischer Rest, höchstens zwei Betonungen', () => {
  const c = course as unknown as Course
  const all = new Set([...c.letters.map(l => l.word), ...c.words.map(w => w.lemma),
    ...[...c.units.flatMap(passagesOf), ...c.finalTest].flatMap(p => p.tokens.map(t => t.text))])
  for (const w of all) {
    const s = syllables(w)
    expect(s.map(x => x.greek).join(''), w).toBe(w.normalize('NFC').replace(/[.,·;]/g, ''))
    expect(s.map(x => x.sound).join(''), w).toMatch(/^[a-zäüō]+$/)
    expect(s.filter(x => x.stress).length, w).toBeLessThanOrEqual(2)
  }
})
