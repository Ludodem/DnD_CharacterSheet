<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  /* La grande saisie de nombre des panneaux. */
  let { value = $bindable(''), ...reste }: HTMLInputAttributes & { value?: string } = $props();
</script>

<input class="nombre" type="number" inputmode="numeric" min="0" bind:value {...reste} />

<style>
  .nombre {
    width: 100%;
    padding: 10px;
    font: 700 36px/1.2 var(--texte);
    text-align: center;
    color: inherit;
    background: var(--velin);
    border: 1px solid var(--regle);
    border-radius: 4px;
    box-shadow:
      inset 0 0 0 2px var(--velin),
      inset 0 0 0 3px var(--filet);
    appearance: textfield;
    -moz-appearance: textfield;
  }
  .nombre::-webkit-inner-spin-button,
  .nombre::-webkit-outer-spin-button {
    appearance: none;
    margin: 0;
  }
</style>
