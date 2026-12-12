<script lang="ts">
  import type { HTMLTextareaAttributes } from 'svelte/elements';
  /* Zone de texte réglée comme une page de cahier. */
  let { value = $bindable(''), ...reste }: HTMLTextareaAttributes & { value?: string } = $props();
</script>

<textarea bind:value {...reste}></textarea>

<style>
  textarea {
    display: block;
    width: 100%;
    min-height: var(--zone-h, 120px);
    padding: 6px 12px;
    font: inherit;
    line-height: 28px;
    color: inherit;
    resize: vertical;
    background: rgba(250, 241, 214, 0.72) repeating-linear-gradient(transparent 0 27px, rgba(124, 99, 56, 0.35) 27px 28px);
    background-attachment: local;
    border: 1px solid var(--regle);
    border-radius: 4px;
    box-shadow:
      inset 0 0 0 2px var(--velin),
      inset 0 0 0 3px var(--filet);
  }
</style>
