<script lang="ts">
  import { fiche } from '../lib/fiche.svelte';
  import type { Mode } from '../moteur/d20';

  /* Barre du bas, une seule ligne : Dés. à gauche, Ava. à droite, les actions rapides entre les deux. */
  const basculer = (m: Mode) => (fiche.mode = fiche.mode === m ? 'n' : m);
</script>

<nav class="barre" aria-label="Actions rapides">
  <div class="ligne">
    <button class="mode des" aria-pressed={fiche.mode === 'd'} aria-label="Désavantage au prochain d20" onclick={() => basculer('d')}>Dés.</button>
    <div class="rapides"></div>
    <button class="mode ava" aria-pressed={fiche.mode === 'a'} aria-label="Avantage au prochain d20" onclick={() => basculer('a')}>Ava.</button>
  </div>
</nav>

<style>
  .barre {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
    padding: 6px 10px calc(6px + env(safe-area-inset-bottom, 0px));
    background: #2a190e url(../kit/cuir.jpg) center 55% / 100% auto;
    border-top: 2px solid var(--or);
    box-shadow: 0 -4px 14px rgba(40, 20, 5, 0.4);
  }
  .ligne {
    max-width: 536px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .rapides {
    flex: 1;
    min-width: 0;
    min-height: 61px;
  }
  .mode {
    flex: none;
    width: 54px;
    height: 46px;
    text-align: center;
    font: 700 15.5px/1 var(--texte);
    color: var(--encre);
    border: 1px solid transparent;
    border-image: url(../kit/plaque.webp) 18 fill / 8px stretch;
    filter: drop-shadow(0 2px 1px rgba(0, 0, 0, 0.55));
  }
  .mode:active {
    transform: translateY(2px);
  }
  .mode[aria-pressed='true'] {
    border-image: none;
    border-radius: 4px;
    color: #fff6dc;
    box-shadow: inset 0 0 0 1px rgba(235, 208, 131, 0.7);
  }
  .des[aria-pressed='true'] {
    border-color: #4c0e08;
    background: linear-gradient(#b8382a, #7b1c12);
    filter: drop-shadow(0 0 7px #e0503c);
  }
  .ava[aria-pressed='true'] {
    border-color: #1f3a0c;
    background: linear-gradient(#5e8e30, #33591a);
    filter: drop-shadow(0 0 7px #8ccb4e);
  }
</style>
