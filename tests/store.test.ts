import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { openStore } from '../src/lib/store.ts'

beforeEach(() => { globalThis.indexedDB = new IDBFactory() })
const good = (item: `word:${string}`) => ({ type: 'answer', item, rating: 'good' }) as const

test('Antwort ist nach erneutem Öffnen noch da', async () => {
  await (await openStore()).add(good('word:λόγος'))
  const all = await (await openStore()).all()
  expect(all).toHaveLength(1)
  expect(all[0]).toMatchObject(good('word:λόγος'))
  expect(all[0].id).toBeTruthy()
  expect(Number.isNaN(Date.parse(all[0].at))).toBe(false)
})
test('replaceAll ist ganz oder gar nicht', async () => {
  const s = await openStore()
  await s.add(good('word:λόγος'))
  await s.setNote('John 1:1', 'alt')
  const broken = [{ id: 'a', at: '2027-01-01T00:00:00Z', ...good('word:θεός') }, { at: 'ohne id' } as never]
  await expect(s.replaceAll(broken, { 'John 1:1': 'neu' })).rejects.toThrow()
  expect((await s.all()).map(e => e.type === 'answer' && e.item)).toEqual(['word:λόγος'])
  expect(await s.note('John 1:1')).toBe('alt')
})
test('zwei offene Tabs schreiben: beide Antworten bleiben', async () => {
  const [a, b] = await Promise.all([openStore(), openStore()])
  await Promise.all([a.add(good('word:λόγος')), b.add(good('word:θεός'))])
  expect(await a.all()).toHaveLength(2)
})
test('Notizen', async () => {
  const s = await openStore()
  expect(await s.note('x')).toBe('')
  await s.setNote('John 10:30', 'eins')
  expect(await s.notes()).toEqual({ 'John 10:30': 'eins' })
})
