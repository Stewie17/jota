import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import type { Unit } from '../src/lib/course.ts'
import { backupDue, exportBackup, readBackup } from '../src/lib/backup.ts'
import { planDay, type LearnEvent } from '../src/lib/scheduler.ts'
import { openStore } from '../src/lib/store.ts'

beforeEach(() => { globalThis.indexedDB = new IDBFactory() })
const now = new Date('2027-01-05T18:00:00')
const later = (days: number) => new Date(+now + days * 86_400_000)
const units: Unit[] = [{
  id: 'u01', stage: 1, title: '', bookLesson: [], intro: '', newItems: ['word:λόγος'], example: null, exercises: [], reading: null, question: null,
  check: { lexicon: true, data: true, second: null, human: null },
}]
const filled = async () => {
  const s = await openStore()
  await s.add({ type: 'answer', item: 'word:λόγος', rating: 'good' })
  await s.add({ type: 'answer', item: 'word:weg', rating: 'good' })
  await s.add({ type: 'partDone', unit: 'u01', part: 'read' })
  await s.setNote('John 10:30', 'Ich und der Vater')
  return s
}
const read = (json: string) => {
  const r = readBackup(json)
  if (!r.ok) throw new Error(r.message)
  return r
}

test('Export, dann Import auf leerem Gerät → gleicher Stand', async () => {
  const a = await filled()
  const { name, json } = await exportBackup(a, now)
  expect(name).toBe('jota-sicherung-2027-01-05.json')
  const events = await a.all(), notes = await a.notes()
  globalThis.indexedDB = new IDBFactory()
  const b = await openStore()
  const r = read(json)
  expect(r.summary).toMatchObject({ answers: 2, unitsDone: 1 })
  await b.replaceAll(r.file.events, r.file.notes)
  expect(await b.all()).toEqual(events)
  expect(await b.notes()).toEqual(notes)
  expect(planDay(await b.all(), units, later(30))).toEqual(planDay(events, units, later(30)))
  expect(planDay(await b.all(), units, later(300)).reviews).toEqual(['word:λόγος'])
})
test('abgeschnittene Datei wird abgelehnt', async () => {
  const { json } = await exportBackup(await filled(), now)
  expect(readBackup(json.slice(0, -20))).toEqual({ ok: false, message: 'Die Datei ist beschädigt oder unvollständig.' })
})
test.each(['{}', '[]', 'null', '{"app":"anders","format":1}'])('fremde Datei %s', json =>
  expect(readBackup(json)).toEqual({ ok: false, message: 'Das ist keine Jota-Sicherung.' }))
test('neueres Format', () =>
  expect(readBackup('{"app":"jota","format":2}')).toEqual({
    ok: false, message: 'Diese Sicherung stammt aus einer neueren Version von Jota. Bitte aktualisiere die App.' }))
test.each([
  { id: 'a', at: 'kein Datum', type: 'answer', item: 'word:x', rating: 'good' },
  { id: 'a', at: '2027-01-01T00:00:00Z', type: 'answer', item: 'word:x', rating: 'super' },
  { at: '2027-01-01T00:00:00Z', type: 'backup' },
])('kaputter Eintrag wird abgelehnt', e =>
  expect(readBackup(JSON.stringify({ app: 'jota', format: 1, savedAt: '2027-01-01T00:00:00Z', events: [e], notes: {} })))
    .toEqual({ ok: false, message: 'Die Datei ist beschädigt oder unvollständig.' }))

test('backupDue', () => {
  const at = now.toISOString()
  const first: LearnEvent = { id: '1', at, type: 'answer', item: 'word:λόγος', rating: 'good' }
  expect(backupDue([], later(30))).toBe(false)
  expect(backupDue([first], later(6))).toBe(false)
  expect(backupDue([first], later(7))).toBe(true)
  const saved: LearnEvent = { id: '2', at: later(7).toISOString(), type: 'backup' }
  expect(backupDue([first, saved], later(13))).toBe(false)
  expect(backupDue([first, saved], later(14))).toBe(true)
})
test('Sicherung mit Fehlerrunde wird angenommen, eine beschädigte abgelehnt', async () => {
  const s = await filled()
  await s.add({ type: 'retry', unit: 'u01', exercise: 0, ok: true })
  await s.add({ type: 'retry', item: 'word:λόγος', ok: true })
  const { json } = await exportBackup(s, now)
  expect(read(json).file.events).toHaveLength(5)
  expect(readBackup(json.replaceAll('"ok":true', '"ok":"ja"')).ok).toBe(false)
})
