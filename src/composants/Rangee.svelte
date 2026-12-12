<script lang="ts">
  import type { Snippet } from 'svelte';
  /* Une rangée de boutons qui se partagent la largeur. */
  let { children }: { children: Snippet } = $props();
</script>

<div class="rangee">{@render children()}</div>

<style>
  .rangee {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
