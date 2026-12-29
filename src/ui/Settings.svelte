<script lang="ts">
  import sources from '../../data/sources.json'
  import { exportBackup, readBackup, summarize, type BackupFile, type Summary } from '../lib/backup.ts'
  import type { LearnEvent } from '../lib/scheduler.ts'
  import type { NewEvent, Store } from '../lib/store.ts'
  import { count, day } from './format.ts'
  import { SCALES, applyScale, currentScale } from './scale.ts'

  let { store, events, add, reload }: { store: Store; events: LearnEvent[]; add: (e: NewEvent) => Promise<void>; reload: () => Promise<void> } = $props()
  let message = $state('')
  let scale = $state(currentScale())
  let incoming: { file: BackupFile; summary: Summary } | null = $state.raw(null)
  let box: HTMLDialogElement | undefined = $state()
  $effect(() => { if (incoming) box?.showModal() })

  async function save() {
    const { name, json } = await exportBackup(store, new Date())
    const file = new File([json], name, { type: 'application/json' })
    const touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches
    try {
      if (touchOnly && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] })
      else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(file); a.download = name; a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
      }
      await add({ type: 'backup' })
      message = 'Sicherung gespeichert. Bewahre die Datei an einem Ort auf, den du auch ohne dieses Gerät erreichst.'
    } catch (e) {
      message = (e as Error).name === 'AbortError' ? 'Sicherung abgebrochen. Es wurde nichts gespeichert.' : 'Die Sicherung konnte nicht gespeichert werden. Versuche es noch einmal.'
    }
  }
  async function load(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    const f = input.files?.[0]
    if (!f) return
    const r = readBackup(await f.text())
    input.value = ''
    message = r.ok ? '' : r.message
    incoming = r.ok ? r : null
  }
  async function replace() {
    try {
      await store.replaceAll(incoming!.file.events, incoming!.file.notes)
      await reload()
      message = 'Der Lernstand aus der Sicherung ist jetzt auf diesem Gerät.'
    } catch { message = 'Das Einlesen hat nicht geklappt. Dein bisheriger Stand ist unverändert.' }
    box?.close()
  }
  const describe = (s: Summary) => (s.lastActivity ? `${count(s.unitsDone, 'Einheit', 'Einheiten')}, ${count(s.answers, 'Antwort', 'Antworten')}` : 'Noch nichts gelernt')
</script>

{#snippet state(title: string, s: Summary)}
  <h2>{title}</h2><p>{describe(s)}{#if s.lastActivity}<br /><span class="soft">Zuletzt gelernt am {day(s.lastActivity)}</span>{/if}</p>
{/snippet}

<header><span>Einstellungen</span></header>
<main>
  <h2>Sicherung</h2>
  <p>Dein Lernstand liegt nur auf diesem Gerät. Mit einer Sicherungsdatei schützt du ihn und nimmst ihn auf andere Geräte mit.</p>
  <button class="main" onclick={save}>Sicherung speichern</button>
  <label class="second file">Sicherung einlesen<input type="file" accept=".json,application/json" onchange={load} /></label>
  <p role="status" class="msg">{message}</p>

  <h2>Schriftgröße</h2>
  <fieldset>
    <legend class="soft small">Gilt für die ganze App</legend>
    {#each SCALES as [name, value] (name)}
      <label class="radio"><input type="radio" name="scale" {value} checked={scale === value} onchange={() => { scale = value; applyScale(value) }} />{name}</label>
    {/each}
  </fieldset>

  <h2>Quellen</h2>
  {#each sources as s (s.id)}<p><a href={s.home} target="_blank" rel="noreferrer">{s.title}</a><br />{s.credit}<br /><span class="soft">{s.license}</span></p>{/each}
  <p>Schriften: Gentium Plus und Fira Sans, <span class="soft">SIL Open Font License 1.1</span></p>
  <p>Deutsche Bedeutungen, Erklärungen und Fragen wurden mit KI erstellt und in zwei Durchgängen geprüft. Was noch kein Mensch gegengelesen hat, ist gekennzeichnet.</p>
</main>

{#if incoming}
  <dialog bind:this={box} onclose={() => (incoming = null)} aria-label="Stand ersetzen">
    {@render state('Auf diesem Gerät', summarize(events))}
    {@render state(`Sicherung vom ${day(incoming.file.savedAt)}`, incoming.summary)}
    <p>Die Sicherung ersetzt den Stand auf diesem Gerät vollständig.</p>
    <button class="main" onclick={replace}>Stand ersetzen</button>
    <button class="second" onclick={() => box?.close()}>Abbrechen</button>
  </dialog>
{/if}

<style>
  h2 { margin-top: 2rem; } h2:first-child { margin-top: 0; } a { color: inherit; }
  .file { position: relative; cursor: pointer; } .file input { position: absolute; inset: 0; opacity: 0; cursor: pointer; } .file:focus-within { outline: 3px solid var(--fill); outline-offset: 3px; }
  .msg { margin-top: 1rem; min-height: 1.5em; } fieldset { border: 0; padding: 0; margin: 0; } .radio { display: flex; align-items: center; gap: .7rem; min-height: 46px; } .radio input { width: 22px; height: 22px; accent-color: var(--fill); }
  dialog { border: 0; border-radius: 14px; padding: 1.5rem; width: min(92vw, 460px); background: var(--bg); color: var(--ink); } dialog::backdrop { background: rgb(14 42 61 / .55); } dialog h2 { margin: 0 0 .2rem; }
</style>
