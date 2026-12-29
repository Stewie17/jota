const CASE: Record<string, string> = { N: 'Nominativ', G: 'Genitiv', D: 'Dativ', A: 'Akkusativ', V: 'Vokativ' }
const NUM: Record<string, string> = { S: 'Einzahl', P: 'Mehrzahl' }
const GEN: Record<string, string> = { M: 'männlich', F: 'weiblich', N: 'sächlich' }
const TENSE: Record<string, string> = { P: 'Gegenwart', I: 'Imperfekt', F: 'Futur', A: 'Aorist', R: 'Perfekt', L: 'Plusquamperfekt' }
const VOICE: Record<string, string> = {
  A: 'aktiv', M: 'medium', P: 'passiv', E: 'medium oder passiv',
  D: 'mediale Form mit aktiver Bedeutung', O: 'passive Form mit aktiver Bedeutung', N: 'mediale oder passive Form mit aktiver Bedeutung',
}
const MOOD: Record<string, string> = { I: 'Aussageform', S: 'Konjunktiv', O: 'Optativ', M: 'Befehlsform', N: 'Infinitiv', P: 'Partizip' }
const KIND: Record<string, string> = {
  N: 'Nomen', A: 'Adjektiv', T: 'Artikel', P: 'Personalpronomen', D: 'Demonstrativpronomen', R: 'Relativpronomen',
  I: 'Fragepronomen', X: 'unbestimmtes Pronomen', Q: 'Pronomen der Menge', K: 'Pronomen der Menge oder Art',
  C: 'Pronomen der Gegenseitigkeit', F: 'Reflexivpronomen', S: 'besitzanzeigendes Pronomen',
}
const FIXED: Record<string, string> = {
  ADV: 'Adverb', CONJ: 'Konjunktion', COND: 'Bedingungswort', PRT: 'Partikel', PREP: 'Präposition',
  INJ: 'Ausruf', HEB: 'hebräisches Wort', ARAM: 'aramäisches Wort',
  'N-PRI': 'Eigenname, unveränderlich', 'N-LI': 'Buchstabe', 'N-OI': 'Fremdwort, unveränderlich', 'A-NUI': 'Zahlwort, unveränderlich',
}
const EXTRA: Record<string, string> = {
  C: 'Steigerungsform', S: 'Höchststufe', N: 'verneinend', I: 'fragend', K: 'mit καί verschmolzen', P: 'mit Partikel', ATT: 'attische Form',
}

/** Robinson-Formcode in deutschem Klartext. Unbekanntes wirft einen Fehler. */
export function describeMorph(code: string): string {
  const fail = () => { throw new Error(`Unbekannter Formcode: ${code}`) }
  const pick = (m: Record<string, string>, k: string) => m[k] ?? fail()
  const cng = (s: string) => {
    if (s.length !== 3) fail()
    return [pick(CASE, s[0]), pick(NUM, s[1]), pick(GEN, s[2])]
  }
  const clean = code.split('@@')[0].replace(/^(V-\d?[A-Z]{3})(\d[SP])$/, '$1-$2')
  if (FIXED[clean]) return FIXED[clean]
  const [kind, a = '', ...rest] = clean.split('-')
  if (FIXED[kind]) return [FIXED[kind], ...(a ? [pick(EXTRA, a)] : [])].join(', ')

  if (kind === 'V') {
    const f = a.replace(/^2/, '')
    if (f.length !== 3) fail()
    const out = ['Verb', pick(TENSE, f[0]), pick(VOICE, f[1]), pick(MOOD, f[2])]
    for (const r of rest) {
      if (/^[123][SP]$/.test(r)) out.push(`${r[0]}. Person ${NUM[r[1]]}`)
      else if (r === 'ATT') out.push(EXTRA.ATT)
      else out.push(...cng(r))
    }
    return out.join(', ')
  }
  const out = [pick(KIND, kind)]
  let m: RegExpExecArray | null
  if (kind === 'S' && (m = /^([12])([SP])(\w{3})$/.exec(a))) out.push(`${m[1]}. Person ${NUM[m[2]]}`, ...cng(m[3]))
  else if (kind === 'P' && (m = /^([12])([NGDA])([SP])$/.exec(a))) out.push(`${m[1]}. Person`, CASE[m[2]], NUM[m[3]])
  else if (kind === 'F' && (m = /^([123])(\w{3})$/.exec(a))) out.push(`${m[1]}. Person`, ...cng(m[2]))
  else out.push(...cng(a))
  return [...out, ...rest.map(r => pick(EXTRA, r))].join(', ')
}
