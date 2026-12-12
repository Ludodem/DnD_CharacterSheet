<script lang="ts">
  /* Rainure sombre cerclée de bronze, remplissage en émail rouge. */
  let { valeur, max }: { valeur: number; max: number } = $props();
</script>

<span class="jauge"><i style:width="{max > 0 ? Math.min(100, (100 * valeur) / max) : 0}%"></i></span>

<style>
  .jauge {
    display: block;
    padding: 5px 6px;
    border: 1px solid transparent;
    background: #2b1a0e;
    background-clip: padding-box;
    border-image: url(../kit/plaque.webp) 18 / 6px stretch;
    filter: drop-shadow(0 2px 1px rgba(45, 25, 6, 0.45));
  }
  i {
    display: block;
    height: 10px;
    min-width: 0;
    border-radius: 2px;
    background: linear-gradient(180deg, #f0705e 0, #c0281b 38%, #8e1710 100%);
    box-shadow:
      inset 0 2px 0 rgba(255, 235, 215, 0.45),
      inset 0 -2px 2px rgba(60, 0, 0, 0.5),
      0 0 6px rgba(224, 80, 60, 0.55);
    transition: width 0.25s;
  }
</style>
