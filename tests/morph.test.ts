import { expect, test } from 'vitest'
import { describeMorph } from '../scripts/lib/morph.ts'
import { loadNestle } from '../scripts/lib/load.ts'

test.each([
  ['N-GSM', 'Nomen, Genitiv, Einzahl, männlich'],
  ['V-PAI-3S', 'Verb, Gegenwart, aktiv, Aussageform, 3. Person Einzahl'],
  ['T-NSM', 'Artikel, Nominativ, Einzahl, männlich'],
  ['P-1NS', 'Personalpronomen, 1. Person, Nominativ, Einzahl'],
  ['PREP', 'Präposition'],
  ['V-2AAP-NPM', 'Verb, Aorist, aktiv, Partizip, Nominativ, Mehrzahl, männlich'],
  ['PRT-N', 'Partikel, verneinend'],
])('%s', (c, d) => expect(describeMorph(c)).toBe(d))

test('jeder Code im NT wird erklärt', () => {
  const codes = new Set(loadNestle().map(t => t.morph))
  for (const c of codes) {
    expect(() => describeMorph(c), c).not.toThrow()
    expect(describeMorph(c), c).not.toContain('undefined')
  }
})
test('unbekannter Code bricht ab', () => expect(() => describeMorph('Y-ABC')).toThrow('Y-ABC'))
