<script lang="ts">
  import BarreBas from './composants/BarreBas.svelte';
  import CarteResultat from './composants/CarteResultat.svelte';
  import Feuille from './composants/Feuille.svelte';
  import Section from './composants/Section.svelte';
  import EffetsActifs from './composants/EffetsActifs.svelte';
  import Frise from './composants/Frise.svelte';
  import Combat from './sections/Combat.svelte';
  import Compagnon from './sections/Compagnon.svelte';
  import Equipement from './sections/Equipement.svelte';
  import Personnage from './sections/Personnage.svelte';
  import Caracteristiques from './sections/Caracteristiques.svelte';
  import EnTete from './sections/EnTete.svelte';
  import Ressources from './sections/Ressources.svelte';
  import Tuiles from './sections/Tuiles.svelte';
  import Vitaux from './sections/Vitaux.svelte';
  import FeuilleSauvegarde from './feuilles/FeuilleSauvegarde.svelte';
  import { fiche, ouvrirFeuille, p } from './lib/fiche.svelte';
</script>

<main>
  <EffetsActifs />
  <EnTete />
  <section>
    <Vitaux />
    <Tuiles />
  </section>
  <Section titre="Caractéristiques et jets" cle="carac"><Caracteristiques /></Section>
  <Section titre="Ressources" cle="ressources"><Ressources /></Section>
  <Section titre="Combat" cle="combat"><Combat /></Section>
  {#each p.compagnons ?? [] as c (c.id)}
    {#if fiche.e.compagnons[c.id]}
      <Section titre={c.nom} cle="compagnon-{c.id}"><Compagnon id={c.id} /></Section>
    {/if}
  {/each}
  <Section titre="Équipement" cle="equipement"><Equipement /></Section>
  <Section titre="Personnage" cle="personnage"><Personnage /></Section>
  <div class="fin"><Frise /></div>
  <footer>
    <button class:alerte={!fiche.enregistre} onclick={() => ouvrirFeuille('Sauvegarde', FeuilleSauvegarde)}>
      {fiche.enregistre ? 'Enregistré sur cet appareil.' : 'Enregistrement impossible sur cet appareil.'} <u>Sauvegarde</u>
    </button>
  </footer>
</main>
<CarteResultat />
<BarreBas />
<Feuille />

<style>
  main {
    max-width: 560px;
    margin: 0 auto;
    padding-bottom: calc(180px + env(safe-area-inset-bottom, 0px));
    background:
      linear-gradient(90deg, rgba(80, 48, 12, 0.3), transparent 24px, transparent calc(100% - 24px), rgba(80, 48, 12, 0.3)),
      var(--page) url(./kit/parchemin.jpg) top center / 100% auto repeat-y;
    box-shadow: 0 0 50px rgba(0, 0, 0, 0.6);
    min-height: 100vh;
  }
  .fin {
    margin-top: 26px;
  }
  footer {
    padding: 12px 16px 0;
    text-align: center;
  }
  footer button {
    min-height: 44px;
    padding: 0 12px;
    font-size: 14px;
    font-style: italic;
    color: var(--sourd);
  }
  footer .alerte {
    color: var(--rubrique);
    font-weight: 700;
  }
  section {
    display: grid;
    gap: 18px;
    margin-top: 30px;
    padding: 0 16px 18px;
  }
</style>
