/** Lautschrift in der deutschen Schulaussprache, wie sie die Einheiten 1 bis 6 lehren. */
export interface Letters { text: string; base: string } // base: Buchstabe oder Doppellaut ohne Zeichen, klein
export interface Syllable { greek: string; sound: string; stress: boolean; letters: Letters[] }

const VOWEL: Record<string, string> = {
  α: 'a', ε: 'e', η: 'ä', ι: 'i', ο: 'o', υ: 'ü', ω: 'ō',
  αι: 'ai', ει: 'ei', οι: 'eu', υι: 'üi', αυ: 'au', ευ: 'eu', ηυ: 'äu', ου: 'u',
}
const CONSONANT: Record<string, string> = {
  β: 'b', γ: 'g', δ: 'd', ζ: 'z', θ: 'th', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', φ: 'f', χ: 'ch', ψ: 'ps',
}
const ROUGH = '\u0314', SMOOTH = '\u0313', DIAERESIS = '\u0308', ACCENT = /[\u0300\u0301\u0342]/
// Hebräischer Name: Die Buchstabenregeln ergäben "dau-eid".
const EXCEPTIONS: Record<string, string[]> = { δαυειδ: ['da', 'wid'] }

interface Sound { text: string; base: string; sound: string; vowel: boolean; stress: boolean }

function sounds(word: string): Sound[] {
  const chars = [...word.normalize('NFC').replace(/[.,·;]/g, '')].map(text => {
    const [base, ...marks] = text.normalize('NFD').toLowerCase()
    return { text, base, marks: marks.join('') }
  })
  const out: Sound[] = []
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i], next = chars[i + 1]
    if (c.base in VOWEL) {
      // Hauch, Akzent oder Trennpunkte zeigen, dass zwei Vokale getrennt gesprochen werden.
      const pair = next && c.base + next.base in VOWEL && !next.marks.includes(DIAERESIS) && ![ROUGH, SMOOTH].some(m => c.marks.includes(m)) && !ACCENT.test(c.marks)
      const marks = c.marks + (pair ? next.marks : ''), base = pair ? c.base + next.base : c.base
      out.push({ text: c.text + (pair ? next.text : ''), base, sound: (marks.includes(ROUGH) ? 'h' : '') + VOWEL[base], vowel: true, stress: ACCENT.test(marks) })
      if (pair) i++
    } else if (c.base in CONSONANT) {
      const ng = c.base === 'γ' && next && 'γκξχ'.includes(next.base)
      out.push({ text: c.text, base: c.base, sound: ng ? 'ng' : CONSONANT[c.base], vowel: false, stress: false })
    } else if (out.length) out.at(-1)!.text += c.text // Auslassungszeichen wie in δι’
  }
  return out
}

/** Silben für deutsche Leser: "kos-mos" statt "ko-smos", damit niemand "schm" oder "scht" liest. */
export function syllables(word: string): Syllable[] {
  const all = sounds(word), groups: Sound[][] = [[]]
  for (let i = 0; i < all.length; i++) {
    const before = groups.at(-1)!
    if (before.some(s => s.vowel)) {
      const ahead = all.slice(i).findIndex(s => s.vowel) // Konsonanten bis zum nächsten Vokal
      const together = ahead === 2 && 'βγδθκπτφχ'.includes(all[i].base) && 'λρ'.includes(all[i + 1].base)
      if (ahead === 0 || ahead === 1 || together) groups.push([])
    }
    groups.at(-1)!.push(all[i])
  }
  const exception = EXCEPTIONS[all.map(s => s.base).join('')]
  return groups.map((g, i) => ({
    greek: g.map(s => s.text).join(''), sound: exception?.[i] ?? g.map(s => s.sound).join(''),
    stress: g.some(s => s.stress), letters: g.map(({ text, base }) => ({ text, base })),
  }))
}
