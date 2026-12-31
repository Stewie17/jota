<script lang="ts">
  import type { Course, Exercise, ItemId, Unit } from '../lib/course.ts'
  import { planDay, type LearnEvent, type Rating } from '../lib/scheduler.ts'
  import { exerciseFor, nextStep, practiceQueue } from '../lib/session.ts'
  import { progress } from '../lib/progress.ts'
  import type { NewEvent, Store } from '../lib/store.ts'
  import Discover from './Discover.svelte'
  import ExerciseView from './ExerciseView.svelte'
  import PassageView from './PassageView.svelte'
  import QuestionView from './QuestionView.svelte'
  import ReadWords from './ReadWords.svelte'
  import Sounds from './Sounds.svelte'
  import { count } from './format.ts'

  // unit = null: nur Wiederholung
  let { unit, course, store, events, add }: { unit: Unit | null; course: Course; store: Store; events: LearnEvent[]; add: (e: NewEvent) => Promise<void> } = $props()

  type View =
    | { part: 'review'; left: number; exercise: Exercise; key: number }
    | { part: 'practice'; index: number; exercise: Exercise; key: number }
    | { part: 'retry'; index: number; left: number; exercise: Exercise; key: number }
    | { part: 'reviewRetry'; left: number; exercise: Exercise; key: number }
    | { part: 'discover' | 'read' | 'finished' }
  let key = 0
  // Wird nur bei "Weiter" neu berechnet, damit die Rückmeldung nach dem Speichern stehen bleibt.
  function compute(): View {
    const now = new Date()
    const reviews: ItemId[] = planDay(events, course.units, now).reviews
    const step = nextStep(unit, reviews, events, now)
    if (step === 'finished') return { part: 'finished' }
    if (step.part === 'review') return { part: 'review', left: reviews.length, exercise: exerciseFor(reviews[0], course, events), key: ++key }
    // Dieselbe Aufgabe wie beim Fehler: Der Beispielwechsel zählt nur Antworten davor.
    if (step.part === 'reviewRetry') return { part: 'reviewRetry', left: step.left, exercise: exerciseFor(step.failed.item, course, events.filter(e => Date.parse(e.at) < Date.parse(step.failed.at))), key: ++key }
    if (step.part === 'retry') return { ...step, exercise: practiceQueue(unit!)[step.index], key: ++key }
    if (step.part === 'practice') return { part: 'practice', index: step.index, exercise: practiceQueue(unit!)[step.index], key: ++key }
    return { part: step.part }
  }
  let view: View = $state.raw(compute())
  let translated = $state(false)
  let checked = $state(false) // Aussprache des Versteils ist aufgedeckt
  let wordsRead = $state(false)
  const advance = () => { view = compute(); translated = false; checked = false; scrollTo(0, 0) }
  const done = async (part: 'discover' | 'read') => { await add({ type: 'partDone', unit: unit!.id, part }); advance() }
  const save = (v: Extract<View, { exercise: Exercise }>) => (rating: Rating) =>
    v.part === 'retry' ? add({ type: 'retry', unit: unit!.id, exercise: v.index, ok: rating !== 'again' })
    : v.part === 'reviewRetry' ? add({ type: 'retry', item: v.exercise.item, ok: rating !== 'again' })
    : add({ type: 'answer', item: v.exercise.item, rating, ...(v.part === 'practice' && { unit: unit!.id }) })

  const total = $derived(unit?.exercises.length ?? 0)
  const label = $derived(
    view.part === 'review' ? `Wiederholen, noch ${view.left}` : view.part === 'discover' ? 'Entdecken'
    : view.part === 'practice' ? `Üben, ${view.index + 1} von ${total}` : view.part === 'retry' || view.part === 'reviewRetry' ? `Noch einmal, ${view.left} offen` : view.part === 'read' ? 'Lesen' : '')
  const filled = $derived(view.part === 'practice' ? 1 + view.index : view.part === 'retry' ? total : view.part === 'read' ? total + 1 : view.part === 'finished' ? total + 2 : 0)
  const stats = $derived(progress(events, course))
  const letters = $derived(unit?.newItems.filter(i => i.startsWith('letter:')).map(i => course.letters.find(l => l.id === i.slice(7))!) ?? [])
  const learned = $derived(new Set(unit ? course.units.slice(0, course.units.indexOf(unit) + 1).flatMap(u => u.newItems)
    .filter(i => i.startsWith('letter:')).map(i => i.slice(7).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()) : []))
</script>

<header><a href="#/">Beenden</a><span>{label}</span></header>
{#if unit}<div class="bar" aria-hidden="true">{#each { length: total + 2 }, i}<i class:on={i < filled}></i>{/each}</div>{/if}
<main>
  {#if 'exercise' in view}
    {#key view.key}<ExerciseView exercise={view.exercise} {course} answer={save(view)} next={advance} />{/key}
  {:else if view.part === 'discover' && unit}
    <Discover {unit} {course} />
    <button class="main" onclick={() => done('discover')}>Zum Üben</button>
  {:else if view.part === 'read' && unit}
    {#if unit.reading}
      <h2>Lies laut und überlege, was es heißt</h2>
      <PassageView passage={unit.reading} {course} colors={translated} tappable />
      {#if checked}
        <Sounds words={unit.reading.tokens.map(t => t.text)} />
        {#if !translated}<p>Vergleiche Silbe für Silbe. Wo du anders gelesen hast, lies das Wort noch einmal, danach den ganzen Versteil.</p>{/if}
      {:else}<button class="main" onclick={() => (checked = true)}>Aussprache prüfen</button>{/if}
      {#if translated}
        <p class="de">{unit.reading.de}</p>
        <p class="soft small">Ganzer Vers: {unit.reading.verseDe}<br />Elberfelder 1905</p>
        {#if unit.question}<QuestionView question={unit.question} noteKey={unit.reading.ref} {store} />{/if}
      {:else}<button class={checked ? 'main' : 'second'} onclick={() => (translated = true)}>Übersetzung zeigen</button>{/if}
    {:else}
      <ReadWords {letters} {learned} bind:done={wordsRead} />
      {#if wordsRead && unit.question}<QuestionView question={unit.question} noteKey={unit.id} {store} />{/if}
    {/if}
    {#if unit.reading ? translated : wordsRead}<button class="main" onclick={() => done('read')}>Einheit abschließen</button>{/if}
  {:else}
    <h1>Geschafft</h1>
    <p>{unit ? `Einheit ${Number(unit.id.slice(1))} ist abgeschlossen.` : 'Alle Wiederholungen für heute sind erledigt.'}</p>
    {#if stats.knownWords}<p>Du kennst jetzt {count(stats.knownWords, 'Wort', 'Wörter')}. Damit erkennst du {Math.round(stats.textShare * 100)} % aller Wörter im Neuen Testament.</p>{/if}
    <button class="main" onclick={() => { location.hash = '#/' }}>Zur Übersicht</button>
  {/if}
</main>

<style>
  .bar { display: flex; gap: 4px; padding: .9rem 1.4rem 0; } .bar i { flex: 1; height: 7px; border-radius: 4px; background: var(--line); } .bar i.on { background: var(--fill); }
  .de { font-weight: 600; font-size: 1.25rem; line-height: 1.35; }
</style>
