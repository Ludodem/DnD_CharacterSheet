<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { afficher, fermerFeuille, fiche, maj } from '../lib/fiche.svelte';
  import { de } from '../lib/jets';
  import { rngCrypto } from '../moteur/des';

  const recu = $derived(fiche.e.bardique);

  function fixer(d: number) {
    maj({ ...fiche.e, bardique: d });
    fermerFeuille();
  }

  function lancer() {
    const d = recu;
    const r = rngCrypto(d);
    fixer(0);
    afficher({ titre: 'Inspiration bardique', lignes: [{ total: r, detail: [de(`d${d}`, r)] }], notes: [], actions: [] });
  }
</script>

<p class="discret">
  {recu ? `Tu as un d${recu} en réserve. Sur un résultat de d20, un bouton permet de l’ajouter.` : 'Quel dé le barde t’a-t-il donné ?'}
</p>
<Rangee>
  {#each [6, 8, 10, 12] as d}<Bouton etire principal={recu === d} onclick={() => fixer(d)}>d{d}</Bouton>{/each}
</Rangee>
{#if recu}
  <Rangee>
    <Bouton principal etire onclick={lancer}>Lancer et dépenser</Bouton>
    <Bouton etire onclick={() => fixer(0)}>Retirer</Bouton>
  </Rangee>
{/if}
