<script lang="ts">
  import type { Course } from '../lib/course.ts'
  import type { LearnEvent } from '../lib/scheduler.ts'
  import type { NewEvent } from '../lib/store.ts'
  import PassageView from './PassageView.svelte'
  let { course, events, add }: { course: Course; events: LearnEvent[]; add: (e: NewEvent) => Promise<void> } = $props()
  const results = $derived(events.filter(e => e.type === 'finalTest'))
  const index = $derived(results.length)
  const passage = $derived(course.finalTest[index])
  const hits = $derived(results.filter(e => e.understood).length)
  let shown = $state(false)
  let busy = false
  async function rate(understood: boolean) {
    if (busy) return
    busy = true
    await add({ type: 'finalTest', ref: passage.ref, understood })
    shown = false; busy = false; scrollTo(0, 0)
  }
</script>

<header><a href="#/">Beenden</a><span>{passage ? `Versteil ${index + 1} von ${course.finalTest.length}` : 'Abschlusstest'}</span></header>
<main>
  {#if passage}
    <h2>Was heißt dieser Versteil?</h2>
    <p class="soft">Übersetze im Kopf oder auf Papier, bevor du die Lösung ansiehst.</p>
    <PassageView {passage} {course} />
    {#if shown}
      <p class="de">{passage.de}</p>
      <p>Hast du den Sinn getroffen? Andere Worte sind in Ordnung.</p>
      <button class="main" onclick={() => rate(true)}>Sinn getroffen</button>
      <button class="second" onclick={() => rate(false)}>Nicht getroffen</button>
    {:else}<button class="main" onclick={() => (shown = true)}>Lösung zeigen</button>{/if}
  {:else}
    <h1>{hits} von {course.finalTest.length}</h1>
    <p>{hits >= 8 ? 'Ziel erreicht: Du verstehst Versteile, die du vorher nie gesehen hast. Damit bist du bereit für Etappe 3.' : 'Das Ziel sind 8. Wiederhole noch einige Tage weiter. Welche Versteile schwer waren, zeigt, was wir vor Etappe 3 verbessern sollten.'}</p>
    <button class="main" onclick={() => { location.hash = '#/' }}>Zur Übersicht</button>
  {/if}
</main>
<style>.de { font-weight: 600; font-size: 1.25rem; }</style>
