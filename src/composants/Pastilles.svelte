<script lang="ts">
  /* Une rangée de symboles à dépenser : symbole peint, ou pastille ronde de couleur.
     Dépensé = la même silhouette sombre pour tous. */
  let {
    valeur,
    max,
    icone = null,
    couleur = 'var(--vert)',
    petit = false,
    nom,
    change,
  }: { valeur: number; max: number; icone?: string | null; couleur?: string; petit?: boolean; nom: string; change: (n: number) => void } = $props();
</script>

<div class="pastilles" class:petit>
  {#each { length: max } as _, i}
    {@const pleine = i < valeur}
    <button class="pastille" class:vide={!pleine} class:ronde={!icone} aria-label="{nom} : {pleine ? 'dépenser' : 'récupérer'}" onclick={() => change(pleine ? i : i + 1)}>
      <i style:background-image={icone ? `url(${icone})` : null} style:--c={couleur}></i>
    </button>
  {/each}
</div>

<style>
  .pastilles {
    display: flex;
    flex: none;
  }
  .pastilles.petit {
    flex: 1;
    justify-content: space-between;
  }
  .pastille {
    width: 30px;
    height: 34px;
    display: grid;
    place-items: center;
  }
  .petit .pastille {
    width: 21px;
    height: 28px;
  }
  i {
    display: block;
    width: 28px;
    height: 28px;
    background: center / contain no-repeat;
    filter: drop-shadow(0 1px 1px rgba(45, 25, 6, 0.55));
  }
  .petit i {
    width: 20px;
    height: 20px;
  }
  .vide i {
    opacity: 0.26;
    filter: brightness(0);
  }
  .ronde i {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background:
      radial-gradient(circle at 34% 30%, rgba(255, 255, 255, 0.6), transparent 44%),
      var(--c);
    box-shadow:
      0 0 0 2px #9c7a2e,
      0 1px 2px var(--ombre);
    filter: none;
  }
  .ronde.vide i {
    background: #000;
    box-shadow: none;
    opacity: 0.24;
    filter: none;
  }
</style>
