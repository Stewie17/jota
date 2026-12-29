<script lang="ts">
  import type { Course } from '../lib/course.ts'
  import { isUnitDone, type LearnEvent } from '../lib/scheduler.ts'
  import type { Store } from '../lib/store.ts'
  import Discover from './Discover.svelte'
  import PassageView from './PassageView.svelte'
  import QuestionView from './QuestionView.svelte'
  let { course, events, store }: { course: Course; events: LearnEvent[]; store: Store } = $props()
  let q = $state('')
  let open: string | null = $state(null)
  const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const seen = $derived(new Set(events.flatMap(e => (e.type === 'answer' ? [e.item] : []))))
  const hit = (...texts: string[]) => texts.some(t => plain(t).includes(plain(q)))
  const words = $derived(course.words.filter(w => seen.has(`word:${w.lemma}`) && hit(w.lemma, ...w.de)))
  const units = $derived(course.units.filter(u => isUnitDone(events, u.id) && hit(u.title, u.intro)))
</script>

<header><span>Nachschlagen</span></header>
<main>
  <label for="q">Suchen</label>
  <input id="q" type="search" bind:value={q} autocomplete="off" />
  {#if words.length}
    <h2>Wörter</h2>
    <dl>{#each words as w (w.lemma)}<dt class="g" lang="grc">{w.lemma}</dt><dd>{w.de.join(', ')}{#if w.hint}<br /><span class="soft small">{w.hint}</span>{/if}</dd>{/each}</dl>
  {/if}
  {#if units.length}
    <h2>Themen</h2>
    {#each units as u (u.id)}
      <button class="topic" aria-expanded={open === u.id} onclick={() => (open = open === u.id ? null : u.id)}>{u.title}</button>
      {#if open === u.id}<div class="body"><Discover unit={u} {course} />
        {#if u.reading}<PassageView passage={u.reading} {course} colors tappable /><p>{u.reading.de}</p>{/if}
        {#if u.question}<QuestionView question={u.question} noteKey={u.reading?.ref ?? u.id} {store} />{/if}</div>{/if}
    {/each}
  {/if}
  {#if !words.length && !units.length}<p>{q ? 'Dazu ist unter dem Gelernten nichts zu finden.' : 'Hier findest du alles, was du schon gelernt hast. Starte dafür deine erste Einheit.'}</p>{/if}
</main>

<style>
  input { width: 100%; min-height: 50px; margin: .3rem 0 1.6rem; padding: .5rem 1rem; background: transparent; border: 2px solid var(--edge); border-radius: 12px; }
  dl { display: grid; grid-template-columns: max-content 1fr; gap: .4rem 1.2rem; align-items: baseline; margin: 0 0 1.8rem; } dt { font-size: 1.4rem; } dd { margin: 0; }
  .topic { display: block; width: 100%; text-align: left; min-height: 50px; border-top: 1px solid var(--line); } .body { padding: 1rem 0 1.4rem; }
</style>
