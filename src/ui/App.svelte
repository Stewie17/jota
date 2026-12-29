<script lang="ts">
  import type { Course } from '../lib/course.ts'
  import { extraUnit, localDay, planDay, type LearnEvent } from '../lib/scheduler.ts'
  import type { NewEvent, Store } from '../lib/store.ts'
  import FinalTest from './FinalTest.svelte'
  import Lookup from './Lookup.svelte'
  import Progress from './Progress.svelte'
  import Settings from './Settings.svelte'
  import Today from './Today.svelte'
  import UnitView from './UnitView.svelte'
  import { watchUpdates } from '../lib/update.ts'

  let { course, store, initial }: { course: Course; store: Store; initial: LearnEvent[] } = $props()
  // svelte-ignore state_referenced_locally
  let events: LearnEvent[] = $state.raw(initial)
  let route = $state(location.hash.slice(2))
  let error = $state('')
  let update = $state.raw<(() => void) | null>(null)
  watchUpdates(apply => { update = apply })

  const reload = async () => { events = await store.all() }
  async function add(e: NewEvent) {
    try { const full = await store.add(e); events = [...events, full]; error = '' }
    catch { error = 'Die letzte Antwort konnte nicht gespeichert werden. Prüfe, ob auf dem Gerät noch Speicherplatz frei ist.' }
  }
  // Beim Öffnen festgelegt, damit die Einheit nach dem Abschluss nicht zur nächsten springt.
  const unitNow = () => course.units.find(u => u.id === (planDay(events, course.units, new Date()).nextUnit ?? extraUnit(events, course.units))) ?? null
  let current = $state.raw(unitNow())
  // Als installierte App bleibt Jota oft über Nacht offen. Am neuen Tag wird neu geplant, aber nie mitten in einer Einheit.
  let now = $state.raw(new Date())
  const learning = () => ['einheit', 'wiederholen', 'test'].includes(route)
  function newDay() {
    if (document.hidden || learning() || localDay(new Date()) === localDay(now)) return
    now = new Date(); current = unitNow()
  }
  $effect(() => { const t = setInterval(newDay, 60_000); return () => clearInterval(t) })
  const change = async () => { await reload(); now = new Date(); current = unitNow(); route = location.hash.slice(2); scrollTo(0, 0) }
  const links = [['', 'Heute'], ['fortschritt', 'Fortschritt'], ['nachschlagen', 'Nachschlagen'], ['einstellungen', 'Einstellungen']]
</script>

<svelte:window onhashchange={change} onfocus={newDay} onpageshow={newDay} />
<svelte:document onvisibilitychange={newDay} />
<div class="app" class:tabs={links.some(l => l[0] === route)}>
  {#if error}<p class="error" role="alert">{error}</p>{/if}
  {#if route === 'einheit'}<UnitView unit={current} {course} {store} {events} {add} />
  {:else if route === 'wiederholen'}<UnitView unit={null} {course} {store} {events} {add} />
  {:else if route === 'test'}<FinalTest {course} {events} {add} />
  {:else}
    {#if update}<p class="update" role="status">Neue Version verfügbar <button onclick={update}>Jetzt laden</button></p>{/if}
    {#if route === 'fortschritt'}<Progress {course} {events} />
    {:else if route === 'nachschlagen'}<Lookup {course} {events} {store} />
    {:else if route === 'einstellungen'}<Settings {store} {events} {add} {reload} />
    {:else}<Today {course} {events} {now} />{/if}
    <nav aria-label="Hauptmenü">{#each links as [to, name] (to)}<a href="#/{to}" aria-current={route === to ? 'page' : undefined}>{name}</a>{/each}</nav>
  {/if}
</div>

<style>
  .app { min-height: 100dvh; padding-top: env(safe-area-inset-top); } .tabs { padding-bottom: calc(4.6rem + env(safe-area-inset-bottom)); }
  .app :global(header) { display: flex; justify-content: space-between; gap: 1rem; padding: 1.2rem 1.4rem 0; color: var(--soft); }
  .app :global(header a) { color: inherit; text-decoration: none; padding: .5rem 1rem .5rem 0; margin: -.5rem 0; }
  .app :global(main) { max-width: calc(var(--wide) + 2.8rem); margin: 0 auto; padding: 1.8rem 1.4rem 2.5rem; }
  nav { position: fixed; bottom: 0; left: 0; right: 0; display: flex; justify-content: center; background: var(--bg); border-top: 1px solid var(--line); padding-bottom: env(safe-area-inset-bottom); }
  nav a { flex: 0 1 10rem; min-width: 0; text-align: center; padding: 1rem .1rem; font-size: clamp(11px, 3.4vw, .9rem); color: var(--soft); text-decoration: none; }
  nav a[aria-current] { color: var(--ink); font-weight: 600; box-shadow: inset 0 3px var(--fill); }
  .update { margin: 0; padding: .6rem 1.4rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; border-bottom: 1px solid var(--line); }
  .update button { min-height: 44px; font-weight: 600; text-decoration: underline; }
  .error { margin: 0; padding: .8rem 1.4rem; background: var(--bad-bg); color: var(--bad); }
</style>
