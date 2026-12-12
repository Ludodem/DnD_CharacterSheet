<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Encart from '../composants/Encart.svelte';
  import Jauge from '../composants/Jauge.svelte';
  import FeuilleCA from '../feuilles/FeuilleCA.svelte';
  import FeuilleDes from '../feuilles/FeuilleDes.svelte';
  import FeuillePV from '../feuilles/FeuillePV.svelte';
  import { lancerSauvegardeMort, pvRapide } from '../lib/blessures';
  import { fiche, maj, ouvrirFeuille, p } from '../lib/fiche.svelte';
  import { classeArmure, effetsActifs, pvMax } from '../moteur/calculs';

  const e = $derived(fiche.e);
  const max = $derived(pvMax(p, e));
  const ca = $derived(classeArmure(p, e));
  /** Effet actif qui renforce la CA : l'écu prend sa lueur. */
  const renfort = $derived(effetsActifs(p, e).find((x) => x.def.mods?.some((m) => m.cible === 'ca'))?.def ?? null);

  const RAPIDES = [-1, 1, -5, 5];
  const mort = [
    { cle: 'mortReussites', nom: 'Réussites', couleur: 'var(--vert)' },
    { cle: 'mortEchecs', nom: 'Échecs', couleur: 'var(--rouge)' },
  ] as const;
</script>

<div class="bloc">
<Bouton plein onclick={() => ouvrirFeuille('Dés libres', FeuilleDes)}>Lancer un dé</Bouton>

<Encart --encart-marge="10px 12px 12px 15px">
  <div class="vitaux">
    <button class="pv" aria-label="Points de vie : encaisser ou soigner" onclick={() => ouvrirFeuille('Points de vie', FeuillePV)}>
      <span class="libelle">Points de vie</span>
      <span class="compte">
        <span class="actuels chiffre">{e.pv}</span>
        <span class="sur chiffre">/ {max}</span>
        {#if e.pvTemp}<span class="temp">+{e.pvTemp}</span>{/if}
      </span>
    </button>
    <div class="rapides">
      {#each RAPIDES as n}
        <Bouton
          ton={n < 0 ? 'mauvais' : 'bon'}
          --bouton-h="34px"
          --bouton-l="44px"
          --bouton-marge="2px 0"
          --bouton-taille="16.5px"
          aria-label="{n < 0 ? 'Retirer' : 'Ajouter'} {Math.abs(n)} point{Math.abs(n) > 1 ? 's' : ''} de vie"
          onclick={() => pvRapide(n)}>{n < 0 ? '−' : '+'}{Math.abs(n)}</Bouton
        >
      {/each}
    </div>
    <div class="jauge"><Jauge valeur={e.pv} {max} /></div>
    <button
      class="ecu"
      class:renforce={renfort}
      style:--lueur={renfort?.couleur}
      aria-label="Classe d’armure {ca.total} : voir le détail"
      onclick={() => ouvrirFeuille(`Classe d’armure ${ca.total}`, FeuilleCA)}
    >
      <span class="blason"><b class="chiffre">{ca.total}</b></span>
      {#if renfort}<small>{renfort.nom}</small>{/if}
    </button>
  </div>
</Encart>
</div>

<!-- Toujours présent : il réserve l'espace entre l'encart et les tuiles. -->
<div>
{#if e.pv === 0}
  <Encart>
    <div class="libelle">Sauvegardes contre la mort</div>
    {#each mort as m}
      <div class="mort" style:--c={m.couleur}>
        <span class="nom">{m.nom}</span>
        {#each [1, 2, 3] as n}
          <button class="pastille" class:vide={e[m.cle] < n} aria-label="{m.nom} : {n}" onclick={() => maj({ ...e, [m.cle]: e[m.cle] >= n ? n - 1 : n })}><i></i></button>
        {/each}
      </div>
    {/each}
    <Bouton principal plein disabled={e.mortReussites >= 3 || e.mortEchecs >= 3} onclick={lancerSauvegardeMort}>
      {e.mortReussites >= 3 ? 'Stabilisé' : e.mortEchecs >= 3 ? 'Mort' : 'Lancer le d20'}
    </Bouton>
  </Encart>
{/if}
</div>

<style>
  .bloc {
    display: grid;
    gap: 14px;
  }
  .pv .libelle {
    display: block;
  }
  /* PV et CA réunis : total, boutons rapides collés au total, écu à droite, jauge dessous. */
  .vitaux {
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr) auto;
    grid-template-areas:
      'pv rapides . ecu'
      'jauge jauge jauge ecu';
    gap: 9px 14px;
    align-items: center;
  }
  .pv {
    grid-area: pv;
    display: block;
    text-align: left;
  }
  .compte {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-top: 7px;
  }
  .actuels {
    font-size: 46px;
    line-height: 0.92;
    color: var(--rubrique);
  }
  .sur {
    font-size: 19px;
    color: var(--sourd);
  }
  .temp {
    margin-left: 2px;
    font-size: 17px;
    font-weight: 700;
    color: var(--bleu);
  }
  .rapides {
    grid-area: rapides;
    display: grid;
    grid-template-columns: 44px 44px;
    gap: 7px 6px;
  }
  .jauge {
    grid-area: jauge;
  }
  .ecu {
    grid-area: ecu;
    display: grid;
    justify-items: center;
    gap: 2px;
  }
  .ecu:active {
    transform: translateY(2px);
  }
  .blason {
    width: 92px;
    height: 118px;
    display: grid;
    place-items: center;
    background: url(../kit/ecu.webp) center / contain no-repeat;
    filter: drop-shadow(0 4px 4px var(--ombre));
  }
  .blason b {
    margin-top: -12px;
    font-size: 42px;
    line-height: 1;
    color: #f4e7c6;
    text-shadow:
      0 2px 0 rgba(0, 0, 0, 0.6),
      0 0 8px rgba(0, 0, 0, 0.4);
  }
  .renforce .blason {
    filter: drop-shadow(0 0 9px var(--lueur)) drop-shadow(0 4px 4px var(--ombre));
  }
  .renforce .blason b {
    color: #cfe4ff;
  }
  .ecu small {
    max-width: 92px;
    font-size: 13px;
    font-style: italic;
    line-height: 1.1;
    text-align: center;
    color: var(--rubrique);
  }

  .mort {
    display: flex;
    align-items: center;
    gap: 4px;
    margin: 6px 0;
  }
  .mort .nom {
    min-width: 78px;
  }
  .pastille {
    width: 30px;
    height: 34px;
    display: grid;
    place-items: center;
  }
  .pastille i {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background:
      radial-gradient(circle at 34% 30%, rgba(255, 255, 255, 0.6), transparent 44%),
      var(--c);
    box-shadow:
      0 0 0 2px #9c7a2e,
      0 1px 2px var(--ombre);
  }
  .pastille.vide i {
    background: #000;
    box-shadow: none;
    opacity: 0.24;
  }
</style>
