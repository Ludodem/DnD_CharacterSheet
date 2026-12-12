<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Economie from '../composants/Economie.svelte';
  import Encart from '../composants/Encart.svelte';
  import LigneAction from '../composants/LigneAction.svelte';
  import FeuilleTexte from '../feuilles/FeuilleTexte.svelte';
  import { attaquer } from '../lib/combat';
  import { fiche, maj, ouvrirFeuille, p } from '../lib/fiche.svelte';
  import { signe } from '../lib/format';
  import { attaquesDisponibles, resumeAttaque } from '../moteur/attaques';
  import { basculer, nouveauTour } from '../moteur/tour';
  import type { Economie as Eco, Groupe } from '../moteur/types';

  const e = $derived(fiche.e);
  const attaques = $derived(attaquesDisponibles(p, e));
  const JETONS: [Eco, string][] = [
    ['action', 'Action'],
    ['bonus', 'Bonus'],
    ['reaction', 'Réaction'],
  ];
  const GROUPES: [Groupe, string][] = [
    ['action', 'Action'],
    ['bonus', 'Action bonus'],
    ['reaction', 'Réaction'],
    ['passive', 'Passif'],
  ];
  const NOMBRES = ['aucune', 'une', 'deux', 'trois', 'quatre'];
  let ouverte = $state<string | null>(null);
</script>

<!-- Suivi du tour : un jeton s'éteint quand l'action correspondante est prise. -->
<div class="tour">
  {#each JETONS as [j, nom]}
    <button class="jeton" class:pris={e.tour[j]} aria-pressed={e.tour[j]} aria-label="{nom} : {e.tour[j] ? 'utilisée' : 'disponible'}" onclick={() => maj(basculer(e, j))}>
      <Economie groupe={j} eteint={e.tour[j]} /><span>{nom}</span>
    </button>
  {/each}
  <Bouton --bouton-h="36px" --bouton-marge="2px 12px" --bouton-taille="15.5px" onclick={() => maj(nouveauTour(e))}>Nouveau tour</Bouton>
</div>

<div>
  <div class="libelle">
    Attaques · {NOMBRES[p.attaquesParAction] ?? p.attaquesParAction} par action{p.attaquesParAction > 1 ? ' (Extra Attack)' : ''}{e.tour.attaques ? ` · ${e.tour.attaques} portée${e.tour.attaques > 1 ? 's' : ''}` : ''}
  </div>
  {#if attaques.length}
    <div class="armes">
      {#each attaques as a (a.id)}
        {@const r = resumeAttaque(p, e, a)}
        <div class="arme">
          {#if a.botte}
            <button class="botte" aria-label="Botte d’arme {a.botte}" onclick={() => ouvrirFeuille(a.botte!, FeuilleTexte, { lignes: [p.bottes[a.botte!].regle] })}>{a.botte}</button>
          {/if}
          <div class="titre"><b>{a.nom}</b><small>{a.sousTitre}</small></div>
          <button class="plaque" aria-label="Attaquer : {a.nom}" onclick={() => attaquer(a)}>
            <span class:releve={r.bonus !== r.base || r.desAttaque.length}>
              <b class="chiffre">{signe(r.bonus)}{#each r.desAttaque as d}{' '}+d{d.d}{/each}</b><small>attaque</small>
            </span>
            <span class:releve={r.desDegats.length}>
              <b class="chiffre">{a.de.n}d{a.de.d}+{r.bonusDegats}{#each r.desDegats as d}{' '}+d{d.d}{/each}</b><small>dégâts</small>
            </span>
          </button>
        </div>
      {/each}
    </div>
  {:else}
    <p class="aucune">Aucune arme équipée.</p>
  {/if}
</div>

{#each GROUPES as [g, nom]}
  {@const actions = p.actions.filter((a) => a.groupe === g)}
  {#if actions.length}
    <div>
      <div class="groupe"><Economie groupe={g} /><span class="libelle">{nom}</span></div>
      <Encart --encart-marge="4px">
        {#each actions as a (a.id)}
          <LigneAction {a} ouverte={ouverte === a.id} basculer={() => (ouverte = ouverte === a.id ? null : a.id)} />
        {/each}
      </Encart>
    </div>
  {/if}
{/each}

<style>
  .tour {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .jeton {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    font: 400 14.5px/1 var(--capitales);
    letter-spacing: 0.04em;
  }
  .jeton.pris span {
    color: var(--sourd);
    opacity: 0.6;
    text-decoration: line-through;
  }
  /* Attaques : deux cartes par ligne, une seule plaque par arme, botte d'arme en étiquette. */
  .armes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 12px;
    margin-top: 14px;
  }
  .arme {
    position: relative;
    display: grid;
    gap: 8px;
    padding: 20px 11px 11px;
    border: 1px solid transparent;
    background: rgba(255, 248, 226, 0.52);
    border-image: url(../kit/cadre.webp) 125 / 30px / 8px 5px stretch;
  }
  .botte {
    position: absolute;
    top: -12px;
    right: 12px;
    padding: 4px 8px;
    font: 400 13px/1 var(--capitales);
    letter-spacing: 0.05em;
    color: var(--rubrique);
    background: #f4e4be;
    border: 1px solid var(--rubrique);
    border-radius: 3px;
    box-shadow: 0 1px 2px rgba(45, 25, 6, 0.4);
  }
  .botte::after {
    content: '';
    position: absolute;
    inset: -10px -8px;
  }
  .titre b {
    display: block;
    font-size: 18px;
    line-height: 1.15;
  }
  .titre small {
    display: block;
    font-size: 14px;
    font-style: italic;
    color: var(--sourd);
  }
  .plaque {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-around;
    align-items: center;
    gap: 0 8px;
    width: 100%;
    min-height: 52px;
    padding: 6px 4px;
    border: 1px solid transparent;
    border-image: url(../kit/plaque.webp) 18 fill / 8px stretch;
    filter: drop-shadow(0 2px 1px var(--ombre));
  }
  .plaque:active {
    transform: translateY(2px);
    filter: none;
  }
  .plaque span {
    display: grid;
    justify-items: center;
    line-height: 1.05;
  }
  .plaque b {
    font-size: 18px;
  }
  .plaque small {
    font: 400 12px/1.1 var(--capitales);
    letter-spacing: 0.05em;
    color: var(--sourd);
  }
  .releve b {
    color: var(--rubrique);
  }
  .aucune {
    margin-top: 8px;
    font-size: 15px;
    font-style: italic;
    color: var(--sourd);
  }
  .groupe {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-bottom: 12px;
  }
  .groupe .libelle {
    font-size: 16px;
    color: var(--encre);
  }
</style>
