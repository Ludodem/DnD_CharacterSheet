<script lang="ts">
  /* Étoile : allumée tant que c'est disponible. */
  let { allumee, couleur = '#e0a419', taille = 22 }: { allumee: boolean; couleur?: string; taille?: number } = $props();
</script>

<i class:eteinte={!allumee} style:--c={couleur} style:width="{taille}px" style:height="{taille}px"></i>

<style>
  i {
    flex: none;
    display: inline-block;
    background: var(--c);
    clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  }
  .eteinte {
    background: #000;
    opacity: 0.24;
  }
</style>
