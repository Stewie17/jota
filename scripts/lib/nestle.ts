import type { Token } from '../../src/lib/course.ts'

export function parseNestle(csv: string): Token[] {
  const out: Token[] = []
  let ref = '', index = 0
  for (const line of csv.replace(/^\uFEFF/, '').split(/\r?\n/).slice(1)) {
    const f = line.split('\t')
    if (f.length < 7) continue
    index = f[0] === ref ? index + 1 : 1
    ref = f[0]
    out.push({
      ref, index,
      text: f[1].normalize('NFC'),
      morph: f[2],
      strong: Number.parseInt(f[4], 10), // "1510&5719": hinter & steht nur die Zeitform
      lemma: f[5].normalize('NFC'),
    })
  }
  return out
}
