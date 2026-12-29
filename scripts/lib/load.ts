import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { parseElberfelder } from './elberfelder.ts'
import { parseNestle } from './nestle.ts'
import { parseTbesg } from './tbesg.ts'

export const loadNestle = () => parseNestle(readFileSync('data/raw/Nestle1904.csv', 'utf8'))
export const loadTbesg = () => parseTbesg(readFileSync('data/raw/tbesg.txt', 'utf8'))
export const loadElberfelder = () =>
  parseElberfelder(strFromU8(unzipSync(readFileSync('data/raw/deuelo_vpl.zip'))['deuelo_vpl.txt']))
