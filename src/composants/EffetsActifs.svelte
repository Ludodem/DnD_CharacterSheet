<script lang="ts">
  import FeuilleEffets from '../feuilles/FeuilleEffets.svelte';
  import { fiche, ouvrirFeuille, p } from '../lib/fiche.svelte';
  import { effetsActifs } from '../moteur/calculs';

  /* Les effets actifs doivent se voir partout : bandeau collé en haut, halo coloré autour de l'écran. */
  const actifs = $derived(effetsActifs(p, fiche.e));
  const couleur = (i: number) => actifs[i % actifs.length].def.couleur + 'B0';
</script>

{#if actifs.length}
  <div class="bandeau">
    <button aria-label="Effets actifs : voir et arrêter" onclick={() => ouvrirFeuille('Effets actifs', FeuilleEffets)}>
      {#each actifs as { id, def }}
        <span style:--c={def.couleur}><i></i>{def.nom}{#if fiche.e.concentration === id}<em>concentration</em>{/if}</span>
      {/each}
    </button>
  </div>
  <div class="halo" style:--a0={couleur(0)} style:--a1={couleur(1)} style:--a2={couleur(2)} style:--a3={couleur(3)}></div>
{/if}

<style>
  .bandeau {
    position: sticky;
    top: 0;
    z-index: 15;
    padding-top: env(safe-area-inset-top, 0px);
    background: #2a190e url(../kit/cuir.jpg) center 38% / 100% auto;
    border-bottom: 2px solid var(--or);
    box-shadow: 0 4px 12px rgba(40, 20, 5, 0.4);
  }
  button {
    display: flex;
    align-items: center;
    gap: 16px;
    width: 100%;
    min-height: 44px;
    padding: 8px 16px;
    overflow-x: auto;
    white-space: nowrap;
    font: 400 16px/1 var(--capitales);
    letter-spacing: 0.04em;
    color: var(--cuir-encre);
  }
  span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  i {
    flex: none;
    width: 11px;
    height: 11px;
    transform: rotate(45deg);
    background: var(--c);
    box-shadow: 0 0 9px 3px var(--c);
  }
  em {
    font: italic 400 14px var(--texte);
    letter-spacing: 0;
    color: var(--cuir-sourd);
  }
  .halo {
    position: fixed;
    inset: 0;
    z-index: 30;
    pointer-events: none;
    box-shadow: inset 0 0 0 3px var(--a0);
    background:
      linear-gradient(180deg, var(--a0), transparent) top / 100% 54px no-repeat,
      linear-gradient(0deg, var(--a2), transparent) bottom / 100% 54px no-repeat,
      linear-gradient(90deg, var(--a1), transparent) left / 34px 100% no-repeat,
      linear-gradient(270deg, var(--a3), transparent) right / 34px 100% no-repeat;
    animation: pulse 2.6s ease-in-out infinite alternate;
  }
  @keyframes pulse {
    from {
      opacity: 0.5;
    }
    to {
      opacity: 1;
    }
  }
</style>
