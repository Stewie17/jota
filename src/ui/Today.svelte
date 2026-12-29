<script lang="ts">
  import { wordsOf, type Course } from '../lib/course.ts'
  import { backupDue } from '../lib/backup.ts'
  import { knownWords } from '../lib/progress.ts'
  import { extraUnit, planDay, type LearnEvent } from '../lib/scheduler.ts'
  import PassageView from './PassageView.svelte'
  import { count, verseName } from './format.ts'

  let { course, events, now }: { course: Course; events: LearnEvent[]; now: Date } = $props()
  const plan = $derived(planDay(events, course.units, now))
  const extra = $derived(extraUnit(events, course.units))
  const unit = $derived(course.units.find(u => u.id === (plan.nextUnit ?? extra)))
  const known = $derived(knownWords(events, course))
  const tried = $derived(events.filter(e => e.type === 'finalTest').length)
  const tested = $derived(course.finalTest.length > 0 && tried >= course.finalTest.length)
  const signs = $derived(unit?.newItems.filter(i => i.startsWith('letter:')).map(i => i.slice(7)) ?? [])
  const fresh = $derived(unit ? wordsOf(unit).length : 0)
  const go = (h: string) => () => { location.hash = h }
</script>

<header><span>Jota</span><span>{count(known.size, 'Wort', 'Wörter')} gelernt</span></header>
<main>
  {#if backupDue(events, now)}
    <p class="note"><strong>Zeit für eine Sicherung.</strong> Dein Lernstand liegt nur auf diesem Gerät. <a href="#/einstellungen">Jetzt sichern</a></p>
  {/if}
  {#if unit?.reading}<PassageView passage={unit.reading} {course} {known} size="huge" />
  {:else if signs.length}<p class="g signs" lang="grc">{signs.join(' ')}</p>{/if}

  {#if plan.nextUnit && unit}
    <h1>{unit.title}</h1>
    <p class="soft">Einheit {Number(unit.id.slice(1))} von {course.units.length}. Etwa {plan.minutes} Minuten.</p>
    <ul>
      {#if plan.reviews.length}<li>Wiederholen <span>{plan.reviews.length}</span></li>{/if}
      <li>Entdecken und üben <span>{fresh ? count(fresh, 'neues Wort', 'neue Wörter') : count(signs.length, 'Zeichen', 'Zeichen')}</span></li>
      <li>Lesen <span>{unit.reading ? verseName(unit.reading.ref) : 'erste Wörter'}</span></li>
    </ul>
    <button class="main" onclick={go('#/einheit')}>Einheit starten</button>
  {:else if plan.reviews.length}
    <h1>Heute nur Wiederholung</h1>
    <p class="soft">So sitzt das Gelernte, bevor Neues dazukommt. Etwa {count(plan.minutes, 'Minute', 'Minuten')}.</p>
    <button class="main" onclick={go('#/wiederholen')}>Wiederholen</button>
  {:else if extra}
    <h1>Für heute geschafft</h1>
    <p class="soft">Morgen geht es weiter. Im Schlaf festigt sich, was du heute geübt hast.</p>
    {#if plan.mode === 'normal'}<button class="second" onclick={go('#/einheit')}>Noch eine Einheit</button>{/if}
  {:else}
    <h1>Alle Einheiten geschafft</h1>
    <p class="soft">{tested ? 'Mit den Wiederholungen bleibt das Gelernte frisch.' : tried ? `Im Abschlusstest warten noch ${count(course.finalTest.length - tried, 'Versteil', 'Versteile')}.` : 'Zum Abschluss warten 10 Versteile, die du noch nie gesehen hast.'}</p>
  {/if}
  {#if !extra && course.finalTest.length}
    <button class={tested ? 'second' : 'main'} onclick={go('#/test')}>{tested ? 'Ergebnis des Abschlusstests' : tried ? 'Abschlusstest fortsetzen' : 'Abschlusstest starten'}</button>
  {/if}
</main>

<style>
  .signs { font-size: 5rem; line-height: 1.2; text-align: center; color: var(--fill); margin: 2.4rem 0; }
  h1 { margin-top: 2.2rem; }
  ul { list-style: none; margin: 1.2rem 0 0; padding: 0; } li { display: flex; justify-content: space-between; gap: 1rem; padding: .5rem 0; border-top: 1px solid var(--line); } li span { color: var(--soft); text-align: right; }
  .note { border-left: 7px solid var(--nom); padding: .2rem 0 .2rem 1rem; margin-top: .6rem; }
</style>
