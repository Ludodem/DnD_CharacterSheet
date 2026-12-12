<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  /* Le cadre peint de tous les encarts. */
  let { children, ...reste }: HTMLAttributes<HTMLDivElement> & { children: Snippet } = $props();
</script>

<div class="encart" {...reste}>{@render children()}</div>

<style>
  .encart {
    padding: var(--encart-marge, 13px 15px);
    border: 1px solid transparent;
    background: rgba(255, 248, 226, 0.52);
    /* Le filet n'est pas au bord de l'image : d'où le débord. */
    border-image: url(../kit/cadre.webp) 125 / 30px / 8px 5px stretch;
  }
</style>
