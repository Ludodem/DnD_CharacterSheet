<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import ChampNombre from '../composants/ChampNombre.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { changerPv } from '../lib/compagnon';
  import { fermerFeuille, fiche, p } from '../lib/fiche.svelte';
  import { defCompagnon, pvMaxCompagnon } from '../moteur/compagnon';

  let { id }: { id: string } = $props();
  const present = $derived(fiche.e.compagnons[id]);
  let saisie = $state('');
  const montant = () => Math.max(0, parseInt(saisie, 10) || 0);

  function puis(signe: 1 | -1) {
    const n = montant();
    fermerFeuille();
    changerPv(id, signe * n);
  }
</script>

{#if present}
  <p class="discret">{present.pv} / {pvMaxCompagnon(defCompagnon(p, id), present.niveau)} PV</p>
{/if}
<ChampNombre placeholder="0" aria-label="Montant" bind:value={saisie} />
<Rangee>
  {#each [1, 5, 10] as n}
    <Bouton etire onclick={() => (saisie = String(montant() + n))}>+{n}</Bouton>
  {/each}
  <Bouton etire onclick={() => (saisie = '')}>Effacer</Bouton>
</Rangee>
<Rangee>
  <Bouton etire ton="mauvais" onclick={() => puis(1)}>Dégâts</Bouton>
  <Bouton etire ton="bon" onclick={() => puis(-1)}>Soins</Bouton>
</Rangee>
