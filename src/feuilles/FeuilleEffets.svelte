<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Encart from '../composants/Encart.svelte';
  import { fermerFeuille, fiche, maj, p } from '../lib/fiche.svelte';
  import { terminerEffet } from '../moteur/actions';
  import { effetsActifs } from '../moteur/calculs';

  function finir(id: string) {
    maj(terminerEffet(p, fiche.e, id));
    fermerFeuille();
  }
</script>

<Encart --encart-marge="4px">
  {#each effetsActifs(p, fiche.e) as { id, def }}
    <div class="effet">
      <span><b>{def.nom}</b><small>{def.note}{fiche.e.concentration === id ? ' · concentration' : ''}</small></span>
      <Bouton onclick={() => finir(id)}>Mettre fin</Bouton>
    </div>
  {/each}
</Encart>

<style>
  .effet {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 11px;
    border-bottom: 1px solid var(--filet);
  }
  .effet:last-child {
    border-bottom: 0;
  }
  b {
    display: block;
  }
  small {
    font-size: 15px;
    font-style: italic;
    color: var(--sourd);
  }
</style>
