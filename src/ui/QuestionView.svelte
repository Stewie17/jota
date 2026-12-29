<script lang="ts">
  import type { Question } from '../lib/course.ts'
  import type { Store } from '../lib/store.ts'

  let { question, noteKey, store }: { question: Question; noteKey: string; store: Store } = $props()
  let chosen: string | null = $state(null)
  let hints = $state(false)
  let note = $state('')
  $effect(() => { void store.note(noteKey).then(n => { note = n }) })
</script>

<section>
  <h2>{question.text}</h2>
  {#if question.kind === 'observe'}
    <div class="options">
      {#each question.options as o (o)}
        <button class="option" class:right={chosen !== null && o === question.answer} class:wrong={chosen === o && o !== question.answer}
          disabled={chosen !== null} onclick={() => (chosen = o)}>{o}</button>
      {/each}
    </div>
    {#if chosen !== null}<p aria-live="polite">{question.why}</p>{/if}
  {:else}
    <label for="note">Deine Notiz</label>
    <textarea id="note" rows="3" bind:value={note} oninput={() => store.setNote(noteKey, note)}></textarea>
    {#if hints}
      <div aria-live="polite">
        <p class="soft">Zum Weiterdenken. Hier gibt es keine Punkte.</p>
        <ul>{#each question.hints as h (h)}<li>{h}</li>{/each}</ul>
      </div>
    {:else}<button class="second" onclick={() => (hints = true)}>Hinweise ansehen</button>{/if}
  {/if}
</section>

<style>
  section { border-top: 1px solid var(--line); margin-top: 1.6rem; padding-top: 1.4rem; }
  textarea { width: 100%; margin-top: .3rem; padding: .7rem .9rem; background: transparent; border: 2px solid var(--edge); border-radius: 12px; }
  ul { padding-left: 1.2rem; } li { margin-bottom: .5rem; } .option:disabled { opacity: 1; cursor: default; }
</style>
