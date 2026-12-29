<script lang="ts">
  import type { Course, Passage, PassageToken } from '../lib/course.ts'
  import { MARKS, markOf, verseName } from './format.ts'
  import WordSheet from './WordSheet.svelte'

  let { passage, course, colors = false, tappable = false, highlight = [], pick, known, size = 'big' }: {
    passage: Passage; course: Course; colors?: boolean; tappable?: boolean; highlight?: number[]
    pick?: (index: number) => void; known?: Set<string>; size?: 'big' | 'huge'
  } = $props()
  let open: PassageToken | null = $state(null)
  const mark = (t: PassageToken) => (colors ? markOf(t.form) : null)
  const used = $derived([...new Set(passage.tokens.map(mark))].filter(m => m !== null))
  const pale = (t: PassageToken) => known !== undefined && !known.has(t.lemma) && !(t.lemma in course.names)
  const helps = $derived(passage.tokens.filter(t => passage.help[t.index]))
</script>

<div class="verse g {size}" lang="grc">
  {#each passage.tokens as t (t.index)}
    {#if pick || tappable}
      <button class="word" class:hl={highlight.includes(t.index)} data-token={t.index} data-case={mark(t)}
        onclick={() => (pick ? pick(t.index) : (open = t))}>{t.text}</button>{' '}
    {:else}
      <span class="word" class:hl={highlight.includes(t.index)} class:pale={pale(t)} data-case={mark(t)}>{t.text}</span>{' '}
    {/if}
  {/each}
</div>
<p class="soft ref">{verseName(passage.ref)}</p>
{#if used.length}
  <p class="key small">{#each used as m (m)}<span data-case={m}>{MARKS[m]}</span>{/each}</p>
{/if}
{#if helps.length && !known}
  <p class="small help">{#each helps as t (t.index)}<span><span class="g" lang="grc">{t.text.replace(/[.,·;]$/, '')}</span> {passage.help[t.index]}</span>{/each}</p>
{/if}
{#if open}<WordSheet token={open} {passage} {course} close={() => (open = null)} />{/if}

<style>
  .verse { font-size: 2.1rem; line-height: 1.62; margin: 1rem 0 .3rem; }
  .huge { font-size: 2.6rem; line-height: 1.45; text-align: center; margin-top: 2rem; }
  .huge + .ref { text-align: center; }
  .word { font: inherit; border-radius: 9px 4px 11px 3px; padding: 0 .15em; margin: 0 -.05em; min-width: 0; }
  .word.pale { color: var(--pale); }
  .word.hl { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: .22em; }
  .key, .help { display: flex; flex-wrap: wrap; gap: .35rem .6rem; }
  .key span { padding: 0 .5em; border-radius: 9px 4px 11px 3px; }
  .help > span { border-bottom: 1px solid var(--line); } .help .g { font-size: 1.2em; }
</style>
