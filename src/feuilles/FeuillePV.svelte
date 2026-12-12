<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import ChampNombre from '../composants/ChampNombre.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { blesser, soignerDe } from '../lib/blessures';
  import { fermerFeuille, fiche, maj, p } from '../lib/fiche.svelte';
  import { pvMax } from '../moteur/calculs';
  import { fixerPvTemp } from '../moteur/pv';

  let saisie = $state('');
  const montant = () => Math.max(0, parseInt(saisie, 10) || 0);

  function puis(f: (n: number) => void) {
    const n = montant();
    fermerFeuille();
    f(n);
  }
</script>

<p class="discret">{fiche.e.pv} / {pvMax(p, fiche.e)} PV{fiche.e.pvTemp ? ` · ${fiche.e.pvTemp} temporaires` : ''}</p>
<ChampNombre placeholder="0" aria-label="Montant" bind:value={saisie} />
<Rangee>
  {#each [1, 5, 10] as n}
    <Bouton etire onclick={() => (saisie = String(montant() + n))}>+{n}</Bouton>
  {/each}
  <Bouton etire onclick={() => (saisie = '')}>Effacer</Bouton>
</Rangee>
<Rangee>
  <Bouton etire ton="mauvais" onclick={() => puis(blesser)}>Dégâts</Bouton>
  <Bouton etire ton="bon" onclick={() => puis(soignerDe)}>Soins</Bouton>
</Rangee>
<Rangee>
  <Bouton etire onclick={() => puis((n) => maj(fixerPvTemp(fiche.e, n)))}>Fixer les PV temporaires à ce montant</Bouton>
</Rangee>
