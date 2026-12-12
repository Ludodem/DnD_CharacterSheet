<script lang="ts">
  import BarreBas from './composants/BarreBas.svelte';
  import CarteResultat from './composants/CarteResultat.svelte';
  import Feuille from './composants/Feuille.svelte';
  import EnTete from './sections/EnTete.svelte';
  import Tuiles from './sections/Tuiles.svelte';
  import Vitaux from './sections/Vitaux.svelte';
</script>

<main>
  <EnTete />
  <section>
    <Vitaux />
    <Tuiles />
  </section>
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
  section {
    display: grid;
    gap: 18px;
    margin-top: 30px;
    padding: 0 16px;
  }
</style>
