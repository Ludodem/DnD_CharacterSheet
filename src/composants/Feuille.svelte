<script lang="ts">
  import { fermerFeuille, fiche } from '../lib/fiche.svelte';

  /* Le panneau qui monte du bas : saisies, détails au toucher. */
  const f = $derived(fiche.feuille);

  /* À la fermeture, le contenu relit ses propriétés une dernière fois :
     on lui garde celles de la feuille qui se ferme. */
  let gardees: Record<string, unknown> = {};
  const proprietes = $derived.by(() => {
    if (fiche.feuille) gardees = fiche.feuille.props ?? {};
    return gardees;
  });
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && fermerFeuille()} />

{#if f}
  {@const Contenu = f.composant}
  <div class="feuille">
    <button class="fond" aria-label="Fermer" onclick={fermerFeuille}></button>
    <div class="panneau" role="dialog" aria-modal="true" aria-labelledby="feuille-titre">
      <button class="fermer" aria-label="Fermer" onclick={fermerFeuille}>×</button>
      <h3 id="feuille-titre">{f.titre}</h3>
      <div class="corps"><Contenu {...proprietes} /></div>
    </div>
  </div>
{/if}

<style>
  .feuille {
    position: fixed;
    inset: 0;
    z-index: 40;
  }
  .fond {
    position: absolute;
    inset: 0;
    width: 100%;
    background: rgba(25, 14, 6, 0.62);
  }
  .panneau {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    max-width: 560px;
    max-height: 88%;
    margin: 0 auto;
    overflow: auto;
    display: grid;
    gap: 12px;
    padding: 16px 16px calc(22px + env(safe-area-inset-bottom, 0px));
    background: var(--page) url(../kit/parchemin.jpg) top center / 100% auto;
    border-top: 4px double var(--or);
    border-radius: 10px 10px 0 0;
    animation: monte 0.2s ease-out;
  }
  @keyframes monte {
    from {
      transform: translateY(30px);
      opacity: 0.5;
    }
  }
  h3 {
    margin: 0;
    padding-right: 44px;
    font: 400 23px/1.15 var(--capitales);
    letter-spacing: 0.03em;
  }
  h3::first-letter {
    color: var(--rubrique);
  }
  .fermer {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    font-size: 28px;
    line-height: 1;
    color: var(--sourd);
  }
  .corps {
    display: grid;
    gap: 12px;
  }
</style>
