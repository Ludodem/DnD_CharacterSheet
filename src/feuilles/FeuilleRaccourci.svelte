<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { fermerFeuille, fiche, maj, p } from '../lib/fiche.svelte';
  import { action, coutSort } from '../moteur/actions';

  /* Appui long sur un raccourci de la barre : ce que fait l'action, et de quoi le retirer. */
  let { id }: { id: string } = $props();
  const a = $derived(action(p, id));
  const precision = $derived(
    [
      a.sort ? `Sort niv. ${a.sort.niveau}` : null,
      a.sort?.concentration ? 'Concentration' : null,
      a.sort && p.magie ? `${coutSort(p, a.sort.niveau)} ${p.ressources.find((r) => r.id === p.magie!.ressource)?.nom.toLowerCase() ?? ''}` : null,
      a.precision,
    ]
      .filter(Boolean)
      .join(' · '),
  );

  function retirer() {
    maj({ ...fiche.e, barreRapide: fiche.e.barreRapide.filter((x) => x !== id) });
    fermerFeuille();
  }
</script>

{#if precision}<p class="discret">{precision}</p>{/if}
<p>{a.texte}</p>
<Rangee>
  <Bouton etire ton="mauvais" onclick={retirer}>Retirer de la barre</Bouton>
  <Bouton etire onclick={fermerFeuille}>Fermer</Bouton>
</Rangee>

<style>
  p {
    margin: 0;
  }
  .discret {
    font-style: italic;
  }
</style>
