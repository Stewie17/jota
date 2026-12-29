const BOOKS: Record<string, string> = {
  Matt: 'Matthäus', Mark: 'Markus', Luke: 'Lukas', John: 'Johannes', Acts: 'Apostelgeschichte', Rom: 'Römer', '1Cor': '1. Korinther', '2Cor': '2. Korinther',
  Gal: 'Galater', Eph: 'Epheser', Phil: 'Philipper', Col: 'Kolosser', '1Thess': '1. Thessalonicher', '2Thess': '2. Thessalonicher', '1Tim': '1. Timotheus',
  '2Tim': '2. Timotheus', Titus: 'Titus', Phlm: 'Philemon', Heb: 'Hebräer', Jas: 'Jakobus', '1Pet': '1. Petrus', '2Pet': '2. Petrus', '1John': '1. Johannes',
  '2John': '2. Johannes', '3John': '3. Johannes', Jude: 'Judas', Rev: 'Offenbarung',
}
/** "John 10:30" → "Johannes 10,30" */
export const verseName = (ref: string) => {
  const [book, nr] = ref.split(' ')
  return `${BOOKS[book]} ${nr.replace(':', ',')}`
}
export const day = (iso: string) => new Date(iso).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
/** Fall oder Verb eines Wortes für die Markierung */
export const markOf = (form: string): 'nom' | 'gen' | 'dat' | 'akk' | 'verb' | null =>
  form.startsWith('Verb') && !form.includes('Partizip') ? 'verb'
  : /Nominativ/.test(form) ? 'nom' : /Genitiv/.test(form) ? 'gen' : /Dativ/.test(form) ? 'dat' : /Akkusativ/.test(form) ? 'akk' : null
export const MARKS = { nom: 'Nominativ', gen: 'Genitiv', dat: 'Dativ', akk: 'Akkusativ', verb: 'Verb' } as const
