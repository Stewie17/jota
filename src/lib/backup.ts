import { sorted, type LearnEvent } from './scheduler.ts'
import type { Store } from './store.ts'

export interface BackupFile { app: 'jota'; format: 1; savedAt: string; events: LearnEvent[]; notes: Record<string, string> }
export interface Summary { lastActivity: string | null; answers: number; unitsDone: number }

const WEEK = 7 * 86_400_000
const DAMAGED = 'Die Datei ist beschädigt oder unvollständig.'
const pad = (n: number) => String(n).padStart(2, '0')

export function summarize(events: LearnEvent[]): Summary {
  const learned = sorted(events).filter(e => e.type !== 'backup')
  return {
    lastActivity: learned.at(-1)?.at ?? null,
    answers: learned.filter(e => e.type === 'answer').length,
    unitsDone: new Set(learned.flatMap(e => (e.type === 'partDone' && e.part === 'read' ? [e.unit] : []))).size,
  }
}

export async function exportBackup(store: Store, now: Date): Promise<{ name: string; json: string }> {
  const file: BackupFile = { app: 'jota', format: 1, savedAt: now.toISOString(), events: await store.all(), notes: await store.notes() }
  return { name: `jota-sicherung-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`, json: JSON.stringify(file) }
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

function isEvent(e: unknown): e is LearnEvent {
  if (!isObject(e) || typeof e.id !== 'string' || !e.id || typeof e.at !== 'string' || Number.isNaN(Date.parse(e.at))) return false
  switch (e.type) {
    case 'answer': return typeof e.item === 'string' && ['again', 'hard', 'good'].includes(e.rating as string)
    case 'retry': return typeof e.ok === 'boolean' && (typeof e.item === 'string' || (typeof e.unit === 'string' && Number.isInteger(e.exercise)))
    case 'partDone': return typeof e.unit === 'string' && ['review', 'discover', 'practice', 'read'].includes(e.part as string)
    case 'finalTest': return typeof e.ref === 'string' && typeof e.understood === 'boolean'
    case 'backup': return true
    default: return false
  }
}

export function readBackup(json: string): { ok: true; file: BackupFile; summary: Summary } | { ok: false; message: string } {
  const no = (message: string) => ({ ok: false, message }) as const
  let f: unknown
  try { f = JSON.parse(json) } catch { return no(DAMAGED) }
  if (!isObject(f) || f.app !== 'jota' || typeof f.format !== 'number') return no('Das ist keine Jota-Sicherung.')
  if (f.format > 1) return no('Diese Sicherung stammt aus einer neueren Version von Jota. Bitte aktualisiere die App.')
  if (!Array.isArray(f.events) || !f.events.every(isEvent) || !isObject(f.notes) || !Object.values(f.notes).every(n => typeof n === 'string')) return no(DAMAGED)
  const file = f as unknown as BackupFile
  return { ok: true, file, summary: summarize(file.events) }
}

/** Eine Woche nach der letzten Sicherung oder, wenn es noch keine gibt, nach der ersten Antwort. */
export function backupDue(events: LearnEvent[], now: Date): boolean {
  const s = sorted(events)
  const since = s.findLast(e => e.type === 'backup') ?? s.find(e => e.type === 'answer')
  return since !== undefined && +now - Date.parse(since.at) >= WEEK
}
