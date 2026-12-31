<script lang="ts">
  import { csvUrl, type Course, type Passage, type PassageToken } from '../lib/course.ts'
  import { count } from './format.ts'
  import Spoken from './Spoken.svelte'

  let { token, passage, course, close }: { token: PassageToken; passage: Passage; course: Course; close: () => void } = $props()
  const word = $derived(course.words.find(w => w.lemma === token.lemma))
  const meaning = $derived(word?.de.join(', ') ?? passage.help[token.index] ?? course.names[token.lemma] ?? '')
  const link = $derived(csvUrl(token.ref))
  let el: HTMLDialogElement
  $effect(() => { el.showModal() })
</script>

<dialog bind:this={el} onclose={close} onclick={e => e.target === el && el.close()} aria-label="Wort">
  <div class="inner">
    <p class="g lemma" lang="grc">{token.lemma}</p>
    <p class="soft">Gesprochen: <Spoken word={token.lemma} /></p>
    <h2>{meaning}</h2>
    {#if word?.hint}<p>{word.hint}</p>{/if}
    {#if word && passage.help[token.index]}<p>Hier: {passage.help[token.index]}</p>{/if}
    <p class="soft">{token.form}</p>
    <p class="soft">Strong {token.strong}{word ? `, ${count(word.count, 'Mal', 'Mal')} im NT` : ''}</p>
    {#if link}<p><a href={link} target="_blank" rel="noreferrer">In der CSV-Bibel ansehen</a></p>{/if}
    {#if word}<p class="soft small">{word.check.human ? `Gegengelesen von ${word.check.human}` : 'Noch nicht von einem Menschen gegengelesen'}</p>{/if}
    <button class="second" onclick={() => el.close()}>Schließen</button>
  </div>
</dialog>

<style>
  dialog { border: 0; border-top: 7px solid var(--nom); padding: 0; margin: auto auto 0; width: 100%; max-width: 680px; background: var(--bg); color: var(--ink); }
  dialog::backdrop { background: rgb(14 42 61 / .45); }
  .inner { padding: 1.2rem 1.5rem calc(1.5rem + env(safe-area-inset-bottom)); }
  .lemma { font-size: 2.1rem; line-height: 1.2; margin: 0; } h2 { margin-bottom: .6rem; } p { margin-bottom: .4rem; }
</style>
