<script lang="ts">
  import { syllables } from '../lib/sound.ts'
  // Lautschrift Silbe für Silbe unter dem griechischen Wort
  let { words }: { words: string[] } = $props()
  const all = $derived(words.map(syllables))
  const has = (test: (sound: string) => boolean) => all.flat().some(s => test(s.sound))
  const notes = $derived([
    'Fett: betont',
    ...(has(s => s.includes('ō')) ? ['ō: langes o'] : []),
    ...(has(s => /ä(?!u)/.test(s)) ? ['ä: immer lang'] : []),
    ...(has(s => /^s[tp]/.test(s)) ? ['st, sp: nie „scht“ oder „schp“'] : []),
  ])
</script>

<div class="sounds" data-sounds>
  {#each all as word, w (w)}
    <span class="word">{#each word as s, i (i)}<span class="syllable"><span class="g" lang="grc">{s.greek}</span><span class:stress={s.stress}>{s.sound}</span></span>{/each}</span>
  {/each}
</div>
<p class="soft small">{notes.join('. ')}.</p>

<style>
  .sounds { display: flex; flex-wrap: wrap; gap: .9rem 1.1rem; margin: 1.4rem 0 .6rem; }
  .word { display: inline-flex; gap: 3px; }
  .syllable { display: flex; flex-direction: column; align-items: center; min-width: 1.6em; padding: 0 .3em; border-top: 3px solid var(--line); }
  .g { font-size: 1.7rem; line-height: 1.4; } .stress { font-weight: 600; }
  .syllable:has(.stress) { border-top-color: var(--fill); }
</style>
