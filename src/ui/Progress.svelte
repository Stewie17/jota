<script lang="ts">
  import type { Course } from '../lib/course.ts'
  import { progress } from '../lib/progress.ts'
  import { isUnitDone, type LearnEvent } from '../lib/scheduler.ts'
  let { course, events }: { course: Course; events: LearnEvent[] } = $props()
  const p = $derived(progress(events, course))
  const units = $derived(course.units.filter(u => isUnitDone(events, u.id)).length)
</script>

<header><span>Fortschritt</span></header>
<main>
  <h1>Du erkennst {(p.textShare * 100).toLocaleString('de-DE', { maximumFractionDigits: 0 })} % aller Wörter im Neuen Testament.</h1>
  <div class="text" aria-hidden="true">{#each { length: 100 }, i}<i class:on={i < Math.round(p.textShare * 100)}></i>{/each}</div>
  <p>{p.knownWords} von {course.words.length} Wörtern gelernt</p>
  <p>{p.readableVerses} von {course.readable.length} Versen, die nur aus Kurswörtern bestehen, enthalten für dich kein unbekanntes Wort mehr.</p>
  <p>{units} von {course.units.length} Einheiten abgeschlossen</p>
  <p class="soft small">Wörter zu erkennen ist der erste Schritt. Zum flüssigen Lesen braucht es auch die Formen aus den späteren Etappen.</p>
</main>

<style>
  /* 100 "Wörter" einer Textseite; die bekannten sind markiert */
  .text { display: flex; flex-wrap: wrap; gap: 7px 5px; margin: 1.6rem 0; }
  .text i { height: 11px; width: 30px; border-radius: 4px 2px 5px 2px; background: var(--line); } .text i:nth-child(3n) { width: 18px; } .text i:nth-child(5n) { width: 44px; }
  .text i.on { background: var(--fill); }
</style>
