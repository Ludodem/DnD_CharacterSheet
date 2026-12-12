<script lang="ts">
  import Encart from '../composants/Encart.svelte';
  import { fiche, p } from '../lib/fiche.svelte';
  import { classeArmure } from '../moteur/calculs';

  const ca = $derived(classeArmure(p, fiche.e));
</script>

<Encart>
  <dl>
    {#each ca.lignes as l, i}
      <dt>{l.label}</dt>
      <dd>{i ? (l.v < 0 ? '−' : '+') + Math.abs(l.v) : l.v}</dd>
    {/each}
    <dt>Total</dt>
    <dd><b>{ca.total}</b></dd>
  </dl>
</Encart>
<p class="note">
  {ca.armureLourde
    ? 'Armure lourde : la Dextérité ne s’ajoute pas à la CA, et les tests de Stealth se font avec un désavantage.'
    : 'La CA suit ce qui est équipé dans la section Équipement.'}
</p>

<style>
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px 16px;
    margin: 0;
    font-size: 16.5px;
  }
  dt {
    font: 400 14.5px/1.5 var(--capitales);
    letter-spacing: 0.04em;
    color: var(--rubrique);
  }
  dd {
    margin: 0;
  }
  .note {
    font-size: 15px;
    font-style: italic;
    color: var(--sourd);
  }
</style>
