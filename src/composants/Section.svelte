<script lang="ts">
  import type { Snippet } from 'svelte';
  import { enregistrerPreferences, fiche } from '../lib/fiche.svelte';

  /* Une section repliable : lettrine peinte sur la première lettre du titre. */
  let { titre, cle, children }: { titre: string; cle: string; children: Snippet } = $props();
  const ouverte = $derived(!fiche.ui.fermees[cle]);

  function basculer() {
    fiche.ui.fermees[cle] = ouverte;
    enregistrerPreferences();
  }
</script>

<section>
  <h2>
    <button aria-expanded={ouverte} aria-label={titre} onclick={basculer}>
      <span class="lettrine" aria-hidden="true">{titre[0]}</span><span aria-hidden="true">{titre.slice(1)}</span>
      <i class="chevron" class:replie={!ouverte}></i>
    </button>
  </h2>
  {#if ouverte}<div class="corps">{@render children()}</div>{/if}
</section>

<style>
  section {
    margin-top: 28px;
    padding: 0 16px;
  }
  h2 {
    margin: 0;
  }
  h2 button {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    padding: 0 0 8px;
    font: 400 22px/1 var(--capitales);
    letter-spacing: 0.02em;
    border-bottom: 1px solid var(--regle);
  }
  h2 button::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: -4px;
    border-bottom: 1px solid var(--filet);
  }
  .lettrine {
    flex: none;
    width: 44px;
    height: 44px;
    margin-right: 1px;
    display: grid;
    place-items: center;
    font: 600 28px/1 var(--gothique);
    color: #fbe9b8;
    text-shadow:
      0 1px 0 #3b0a05,
      0 0 6px rgba(60, 10, 5, 0.7);
    background: url(../kit/lettrine.webp) center / 100% 100% no-repeat;
    filter: drop-shadow(0 2px 2px var(--ombre));
  }
  .chevron {
    width: 10px;
    height: 10px;
    margin-left: auto;
    margin-right: 4px;
    border-right: 2px solid var(--regle);
    border-bottom: 2px solid var(--regle);
    transform: rotate(45deg) translate(-2px, -2px);
    transition: transform 0.2s;
  }
  .chevron.replie {
    transform: rotate(-45deg);
  }
  .corps {
    display: grid;
    gap: 18px;
    padding-top: 18px;
  }
</style>
