export function parseTbesg(txt: string): Map<number, { lemma: string; gloss: string }> {
  const out = new Map<number, { lemma: string; gloss: string }>()
  for (const line of txt.split(/\r?\n/)) {
    if (!/^G\d{4}/.test(line)) continue
    const f = line.split('\t')
    const nr = Number(line.slice(1, 5))
    if (f.length >= 7 && !out.has(nr)) out.set(nr, { lemma: f[3].normalize('NFC').trim(), gloss: f[6].trim() })
  }
  return out
}
