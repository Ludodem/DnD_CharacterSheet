<script lang="ts">
  /* Un détail au toucher : quelques lignes de texte. */
  let { lignes }: { lignes: string[] } = $props();
</script>

{#each lignes as l}<p>{l}</p>{/each}
