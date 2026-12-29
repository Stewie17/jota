import { openDB, type DBSchema } from 'idb'
import type { LearnEvent } from './scheduler.ts'

type WithoutMeta<T> = T extends unknown ? Omit<T, 'id' | 'at'> : never
export type NewEvent = WithoutMeta<LearnEvent>

export interface Store {
  all(): Promise<LearnEvent[]>
  add(e: NewEvent): Promise<LearnEvent>
  replaceAll(events: LearnEvent[], notes: Record<string, string>): Promise<void>
  note(ref: string): Promise<string>
  setNote(ref: string, text: string): Promise<void>
  notes(): Promise<Record<string, string>>
}

interface Schema extends DBSchema {
  events: { key: string; value: LearnEvent }
  notes: { key: string; value: string }
}

export async function openStore(): Promise<Store> {
  const db = await openDB<Schema>('jota', 1, {
    upgrade(db) {
      db.createObjectStore('events', { keyPath: 'id' })
      db.createObjectStore('notes')
    },
  })
  let asked = false
  return {
    all: () => db.getAll('events'),
    async add(e) {
      if (!asked) { asked = true; void globalThis.navigator?.storage?.persist?.() } // schützt vor dem Aufräumen durch den Browser
      const full = { ...e, id: crypto.randomUUID(), at: new Date().toISOString() } as LearnEvent
      await db.add('events', full)
      return full
    },
    async replaceAll(events, notes) {
      // Ein Vorgang für alles: Schlägt ein Eintrag fehl, bleibt der alte Stand vollständig erhalten.
      const tx = db.transaction(['events', 'notes'], 'readwrite')
      const finished = tx.done.catch(() => undefined)
      try {
        const ev = tx.objectStore('events'), no = tx.objectStore('notes')
        const results = await Promise.allSettled([
          ev.clear(), no.clear(),
          ...events.map(async e => ev.put(e)), ...Object.entries(notes).map(async ([k, v]) => no.put(v, k)),
        ])
        const failed = results.find(r => r.status === 'rejected')
        if (failed) throw failed.reason
      } catch (err) {
        try { tx.abort() } catch { /* schon abgebrochen */ }
        await finished
        throw err
      }
      await tx.done
    },
    note: async ref => (await db.get('notes', ref)) ?? '',
    async setNote(ref, text) { await db.put('notes', text, ref) },
    async notes() {
      const [keys, values] = await Promise.all([db.getAllKeys('notes'), db.getAll('notes')])
      return Object.fromEntries(keys.map((k, i) => [k, values[i]]))
    },
  }
}
