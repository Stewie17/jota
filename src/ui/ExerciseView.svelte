<script lang="ts">
  import type { Course, Exercise } from '../lib/course.ts'
  import type { Rating } from '../lib/scheduler.ts'
  import { markOf } from './format.ts'
  import PassageView from './PassageView.svelte'
  import Spoken from './Spoken.svelte'

  let { exercise, course, answer, next }: { exercise: Exercise; course: Course; answer: (r: Rating) => Promise<void>; next: () => void } = $props()
  const CASES = ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ']
  let chosen: string | number | null = $state(null)
  let shown = $state(false)
  let busy = $state(false)

  const id = $derived(exercise.item.slice(exercise.item.indexOf(':') + 1))
  const word = $derived(course.words.find(w => w.lemma === id))
  const letter = $derived(course.letters.find(l => l.id === id))
  const question = $derived(
    exercise.kind === 'letterSound' ? 'Wie klingt das?'
    : exercise.kind === 'recall' ? 'Was heißt das?'
    : exercise.kind === 'understand' ? 'Was heißt dieser Versteil?'
    : exercise.kind === 'refersTo' && exercise.passage.tokens.find(t => t.index === exercise.token)?.morph.startsWith('V-') ? 'Wer oder was tut das? Das Verb ist unterstrichen, tippe das passende Wort an.'
    : exercise.kind === 'refersTo' ? 'Welches Wort gehört zum unterstrichenen Wort? Tippe es an.'
    : exercise.options.every(o => CASES.includes(o)) ? 'In welchem Fall steht das unterstrichene Wort?'
    : 'Welche Form hat das unterstrichene Wort?')
  const solution = $derived(exercise.kind === 'refersTo' ? exercise.answerToken : 'answer' in exercise ? exercise.answer : undefined)

  const right = (v: string | number | null) => v === solution || (exercise.kind === 'refersTo' && typeof v === 'number' && !!exercise.also?.includes(v))

  const focus = (el: HTMLElement) => el.focus()
  async function rate(r: Rating) {
    if (busy) return
    busy = true
    await answer(r)
    next()
  }
  async function choose(value: string | number) {
    if (chosen !== null || value === (exercise.kind === 'refersTo' ? exercise.token : null)) return
    chosen = value // Erst sperren, dann speichern: Doppeltes Tippen zählt nicht doppelt.
    await answer(right(value) ? 'good' : 'again')
  }
</script>

<div data-exercise={exercise.kind} data-answer={solution}>
  <h2>{question}</h2>
  {#if exercise.kind === 'letterSound'}
    <p class="g sign" lang="grc">{id}</p>
  {:else if exercise.kind === 'recall'}
    <p class="g card" lang="grc">{id}</p>
  {:else}
    <PassageView passage={exercise.passage} {course} colors={exercise.kind === 'form' && chosen !== null}
      tappable={exercise.kind === 'understand' && shown} pick={exercise.kind === 'refersTo' ? choose : undefined}
      highlight={exercise.kind === 'refersTo' ? (chosen === null ? [exercise.token] : [exercise.token, exercise.answerToken]) : exercise.kind === 'form' ? [exercise.token] : []} />
  {/if}

  {#if 'options' in exercise}
    <div class="options">
      {#each exercise.options as o (o)}
        <button class="option" class:right={chosen !== null && o === exercise.answer} class:wrong={chosen === o && o !== exercise.answer}
          data-case={chosen !== null && o === exercise.answer ? markOf(o) : null} disabled={chosen !== null} onclick={() => choose(o)}>{o}</button>
      {/each}
    </div>
  {/if}

  {#if exercise.kind === 'recall' || exercise.kind === 'understand'}
    {#if !shown}
      <button class="main" onclick={() => (shown = true)}>Lösung zeigen</button>
    {:else}
      <div aria-live="polite">
        {#if exercise.kind === 'recall'}
          <p class="solution">{word?.de.join(', ')}</p>
          <p class="soft">Gesprochen: <Spoken word={id} /></p>
          {#if word?.hint}<p>{word.hint}</p>{/if}
        {:else}<p class="solution">{exercise.passage.de}</p>{/if}
      </div>
      <button class="main" use:focus onclick={() => rate('good')}>Gewusst</button>
      <button class="second" onclick={() => rate('hard')}>Schwer</button>
      <button class="second" onclick={() => rate('again')}>Nicht gewusst</button>
    {/if}
  {:else if chosen !== null}
    <div aria-live="polite">
      <p><strong>{right(chosen) ? 'Richtig.' : exercise.kind === 'refersTo' ? 'Nicht ganz. Das richtige Wort ist jetzt auch unterstrichen.' : 'Nicht ganz.'}</strong></p>
      {#if 'why' in exercise}<p>{exercise.why}</p><p class="soft">{exercise.passage.de}</p>
      {:else if letter}<p>{letter.name}, wie in <em>{letter.example}</em>.</p>{/if}
    </div>
    <button class="main" use:focus onclick={next}>Weiter</button>
  {/if}
</div>

<style>
  .sign { font-size: 8rem; line-height: 1.1; margin: .5rem 0; color: var(--fill); }
  .card { font-size: 3.4rem; line-height: 1.3; margin: 1.6rem 0; }
  .solution { font-weight: 600; font-size: 1.35rem; line-height: 1.3; }
  .option:disabled { opacity: 1; cursor: default; }
</style>
