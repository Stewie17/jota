<script lang="ts">
  import { syllables } from '../lib/sound.ts'
  // Lautschrift eines einzelnen Wortes, betonte Silbe fett
  let { word }: { word: string } = $props()
  const parts = $derived(syllables(word))
</script>

<span class="spoken">{#each parts as s, i (i)}{i ? '-' : ''}{#if s.stress}<strong>{s.sound}</strong>{:else}{s.sound}{/if}{/each}</span>
