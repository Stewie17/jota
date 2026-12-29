const BOOKS: Record<string, string> = {
  MAT: 'Matt', MAR: 'Mark', LUK: 'Luke', JOH: 'John', ACT: 'Acts', ROM: 'Rom', '1CO': '1Cor', '2CO': '2Cor',
  GAL: 'Gal', EPH: 'Eph', PHI: 'Phil', COL: 'Col', '1TH': '1Thess', '2TH': '2Thess', '1TI': '1Tim', '2TI': '2Tim',
  TIT: 'Titus', PHM: 'Phlm', HEB: 'Heb', JAM: 'Jas', '1PE': '1Pet', '2PE': '2Pet', '1JO': '1John', '2JO': '2John',
  '3JO': '3John', JUD: 'Jude', REV: 'Rev',
}

/** Nur das NT; Schlüssel wie bei Nestle, z. B. "John 10:30". */
export function parseElberfelder(vpl: string): Map<string, string> {
  const out = new Map<string, string>()
  for (const line of vpl.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const m = /^(\S{3}) (\d+:\d+) (.*)$/.exec(line)
    if (m && BOOKS[m[1]]) out.set(`${BOOKS[m[1]]} ${m[2]}`, m[3].trim())
  }
  return out
}
