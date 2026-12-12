<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { afficher, fermerFeuille, fiche } from '../lib/fiche.svelte';
  import { de } from '../lib/jets';
  import { rngCrypto } from '../moteur/des';

  function lancer(faces: number) {
    fermerFeuille();
    const r = rngCrypto(faces);
    afficher({ titre: `d${faces}`, lignes: [{ total: r, detail: [de(`d${faces}`, r)] }], notes: [], actions: [] });
  }
</script>

<Rangee>
  {#each [4, 6, 8, 10, 12, 20, 100] as faces}
    <Bouton etire onclick={() => lancer(faces)}>d{faces}</Bouton>
  {/each}
</Rangee>
<div class="libelle">Derniers jets</div>
{#if fiche.historique.length}
  <div class="jets">
    {#each fiche.historique as j}
      <div><b class="chiffre">{j.total}</b><span>{j.titre}<small> · {j.texte}</small></span></div>
    {/each}
  </div>
{:else}
  <p class="discret">Aucun jet pour l’instant.</p>
{/if}

<style>
  .jets {
    display: grid;
    font-size: 15.5px;
  }
  .jets div {
    display: flex;
    gap: 10px;
    align-items: baseline;
    padding: 8px 0;
    border-bottom: 1px solid var(--filet);
  }
  .jets b {
    min-width: 34px;
    font-size: 19px;
  }
  .jets small {
    color: var(--sourd);
  }
</style>
