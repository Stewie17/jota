import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

// "--pin" trägt fehlende Prüfsummen ein; sonst ist jede Abweichung ein Fehler.
const pin = process.argv.includes('--pin')
const file = 'data/sources.json'
const sources = JSON.parse(readFileSync(file, 'utf8')) as { id: string; file: string; sha256: string; url: string }[]
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex')
mkdirSync('data/raw', { recursive: true })

await Promise.all(sources.map(async s => {
  const path = `data/raw/${s.file}`
  if (existsSync(path) && sha(readFileSync(path)) === s.sha256) return console.log(`${s.id}: vorhanden`)
  const res = await fetch(s.url)
  if (!res.ok) throw new Error(`${s.id}: Laden fehlgeschlagen (${res.status})`)
  const data = new Uint8Array(await res.arrayBuffer())
  const sum = sha(data)
  if (pin && !s.sha256) s.sha256 = sum
  if (sum !== s.sha256) throw new Error(`${s.id}: Prüfsumme weicht ab (${sum}). Quelle hat sich geändert.`)
  writeFileSync(path, data)
  console.log(`${s.id}: geladen`)
}))
if (pin) writeFileSync(file, JSON.stringify(sources, null, 2) + '\n')
