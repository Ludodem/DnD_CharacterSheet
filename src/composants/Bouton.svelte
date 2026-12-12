<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  /* Tous les boutons : une plaque de bronze peinte. `principal` = bouton rouge d'action principale. */
  let {
    principal = false,
    ton = null,
    etire = false,
    plein = false,
    children,
    ...reste
  }: HTMLButtonAttributes & {
    principal?: boolean;
    ton?: 'bon' | 'mauvais' | null;
    /** Partage la largeur d'une rangée. */
    etire?: boolean;
    plein?: boolean;
    children: Snippet;
  } = $props();
</script>

<button class="bouton" class:principal class:bon={ton === 'bon'} class:mauvais={ton === 'mauvais'} class:etire class:plein {...reste}>
  {@render children()}
</button>

<style>
  .bouton {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: var(--bouton-h, 44px);
    min-width: var(--bouton-l, 0);
    padding: var(--bouton-marge, 8px 14px);
    font-size: var(--bouton-taille, inherit);
    line-height: var(--bouton-interligne, inherit);
    font-weight: 700;
    text-align: center;
    border: 1px solid transparent;
    border-image: url(../kit/plaque.webp) 18 fill / 8px stretch;
    filter: drop-shadow(0 2px 1px var(--ombre));
  }
  .bouton:active {
    transform: translateY(2px);
    filter: none;
  }
  .bouton:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .etire {
    flex: 1 1 auto;
  }
  .plein {
    width: 100%;
  }
  .bon {
    color: var(--vert);
  }
  .mauvais {
    color: var(--rouge);
  }
  .principal {
    border-image: none;
    border: 1px solid #4c0e08;
    border-radius: 3px;
    background: linear-gradient(#a63021, #7b1c12);
    color: var(--rubrique-encre);
    box-shadow: inset 0 0 0 1px rgba(235, 208, 131, 0.65);
  }
</style>
