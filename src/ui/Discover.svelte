<script lang="ts">
  import { wordsOf, type Course, type Unit } from '../lib/course.ts'
  import PassageView from './PassageView.svelte'
  let { unit, course }: { unit: Unit; course: Course } = $props()
  const words = $derived(wordsOf(unit).map(l => course.words.find(w => w.lemma === l)!))
  const letters = $derived(unit.newItems.filter(i => i.startsWith('letter:')).map(i => course.letters.find(l => l.id === i.slice(7))!))
</script>

<h1>{unit.title}</h1>
{#if unit.example}
  <PassageView passage={unit.example} {course} colors tappable />
  <p>{unit.example.de}</p>
{/if}
{#each unit.intro.split(/\n\s*\n/) as para, i (i)}<p>{para}</p>{/each}
{#if letters.length}
  <dl class="letters">
    {#each letters as l (l.id)}
      <dt class="g" lang="grc">{l.upper && l.upper !== l.id ? `${l.upper} ${l.id}` : l.id}</dt>
      <dd><strong>{l.name}</strong><br />klingt wie {l.sound}, zum Beispiel in {l.example}</dd>
    {/each}
  </dl>
{/if}
{#if words.length}
  <h2>{words.length === 1 ? 'Neues Wort' : 'Neue Wörter'}</h2>
  <dl>
    {#each words as w (w.lemma)}<dt class="g" lang="grc">{w.lemma}</dt><dd>{w.de.join(', ')}{#if w.hint}<br /><span class="soft small">{w.hint}</span>{/if}</dd>{/each}
  </dl>
{/if}
{#if unit.bookLesson.length}
  <p class="soft small">Passt zu „Bibelgriechisch leicht gemacht“, Lektion {unit.bookLesson.join(' und ')}.</p>
{/if}
<p class="soft small">{unit.check.human ? `Gegengelesen von ${unit.check.human}` : 'Noch nicht von einem Menschen gegengelesen'}</p>

<style>
  dl { display: grid; grid-template-columns: max-content 1fr; gap: .5rem 1.2rem; align-items: baseline; margin: 0 0 1.4rem; }
  dt { font-size: 1.6rem; line-height: 1.2; } dd { margin: 0; } .letters dt { font-size: 2.4rem; color: var(--fill); }
</style>
