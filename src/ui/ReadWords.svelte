<script lang="ts">
  import type { Letter } from '../lib/course.ts'
  import { syllables } from '../lib/sound.ts'
  import Sounds from './Sounds.svelte'
  import Spoken from './Spoken.svelte'

  // Lesewörter der Schrifteinheiten: erst laut lesen, dann vergleichen. learned: schon bekannte Buchstaben und Doppellaute
  let { letters, learned, done = $bindable(false) }: { letters: Letter[]; learned: Set<string>; done?: boolean } = $props()
  // svelte-ignore state_referenced_locally
  let open: Letter[] = $state.raw(letters)
  let shown = $state(false)
  let round = $state(0)
  const word = $derived(open[0])
  const signs = $derived(word ? syllables(word.word).flatMap(s => s.letters) : [])
  const known = (base: string) => learned.has(base.replace('ς', 'σ'))
  function rate(ok: boolean) {
    open = ok ? open.slice(1) : [...open.slice(1), word]
    shown = false; round++; done = open.length === 0
    scrollTo(0, 0)
  }
  const focus = (el: HTMLElement) => el.focus()
</script>

{#if word}
  {#key round}
    <div data-exercise="read">
      <h2>Lies dieses Wort laut</h2>
      <p class="g card" lang="grc">{#each signs as s, i (i)}<span class:pale={!known(s.base)}>{s.text}</span>{/each}</p>
      {#if signs.some(s => !known(s.base))}<p class="soft small">Blasse Buchstaben lernst du erst noch. Für die Kontrolle zählen nur die kräftigen.</p>{/if}
      {#if shown}
        <div aria-live="polite">
          <Sounds words={[word.word]} />
          <p class="solution">{word.wordDe}</p>
        </div>
        <button class="main" use:focus onclick={() => rate(true)}>Richtig gelesen</button>
        <button class="second" onclick={() => rate(false)}>Noch nicht</button>
      {:else}<button class="main" onclick={() => (shown = true)}>Aussprache prüfen</button>{/if}
      <p class="soft small left">Noch {open.length} von {letters.length}</p>
    </div>
  {/key}
{:else}
  <h2>Alle Wörter gelesen</h2>
  <ul>{#each letters as l (l.id)}<li><span><span class="g" lang="grc">{l.word}</span> <Spoken word={l.word} /></span><span>{l.wordDe}</span></li>{/each}</ul>
{/if}

<style>
  .card { font-size: 3.4rem; line-height: 1.3; margin: 1.6rem 0 1rem; } .pale { color: var(--pale); }
  .solution { font-weight: 600; font-size: 1.35rem; line-height: 1.3; } .left { margin-top: 1.2rem; }
  ul { list-style: none; padding: 0; } li { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; border-top: 1px solid var(--line); padding: .4rem 0; } li > :last-child { text-align: right; }
  li .g { font-size: 1.7rem; margin-right: .3rem; }
</style>
