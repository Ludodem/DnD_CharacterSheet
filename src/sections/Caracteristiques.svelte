<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Encart from '../composants/Encart.svelte';
  import { enregistrerPreferences, fiche, p } from '../lib/fiche.svelte';
  import { signe } from '../lib/format';
  import { jetD20 } from '../lib/jets';
  import { CARACS, classeArmure, COMPETENCES, composantesCompetence, composantesSauvegarde, maitrise, mod, total } from '../moteur/calculs';
  import { preparerCompetence, preparerSauvegarde, preparerTest } from '../moteur/d20';
  import type { Carac } from '../moteur/types';

  const ordre = Object.keys(CARACS) as Carac[];
  const e = $derived(fiche.e);
  const ouverte = $derived(ordre.find((k) => k === fiche.ui.carac) ?? null);
  const discretionGenee = $derived(!!classeArmure(p, e).desavantageDiscretion);

  function basculer(k: Carac) {
    fiche.ui.carac = ouverte === k ? null : k;
    enregistrerPreferences();
  }
</script>

{#snippet jet(nom: string, bonus: number, maitrisee: boolean, fn: () => void, genee = false)}
  <Bouton --bouton-marge="8px 12px" onclick={fn}>
    <span class="ligne">
      <span class="nom"><i class="point" class:plein={maitrisee}></i>{nom}{#if genee}<small> désav.</small>{/if}</span>
      <b class="chiffre">{signe(bonus)}</b>
    </span>
  </Bouton>
{/snippet}

<div class="medaillons">
  {#each ordre as k}
    <button class="medaillon" class:ouvert={ouverte === k} aria-expanded={ouverte === k} aria-label="{CARACS[k].nom} {p.caracteristiques[k]}" onclick={() => basculer(k)}>
      <span class="abrege libelle">{CARACS[k].abrege}</span>
      <b class="bonus chiffre">{signe(mod(p, k))}</b>
      <span class="score chiffre">{p.caracteristiques[k]}</span>
    </button>
  {/each}
</div>

{#if ouverte}
  {@const k = ouverte}
  <Encart>
    <div class="panneau">
      <div class="titre">
        <b>{CARACS[k].nom} {p.caracteristiques[k]}</b>
        <span>modificateur {signe(mod(p, k))}, maîtrise {signe(maitrise(p))} sur les lignes marquées</span>
      </div>
      <div class="jets">
        {@render jet('Test', mod(p, k), false, () => jetD20(preparerTest(p, e, k, `${CARACS[k].nom} · test`)))}
        {@render jet('Sauvegarde', total(composantesSauvegarde(p, k)), p.sauvegardesMaitrisees.includes(k), () => jetD20(preparerSauvegarde(p, e, k, `${CARACS[k].nom} · sauvegarde`)))}
        {#each COMPETENCES.filter((c) => c.carac === k) as c}
          {@render jet(c.nom, total(composantesCompetence(p, c.id)), p.competencesMaitrisees.includes(c.id), () => jetD20(preparerCompetence(p, e, c.id)), c.id === 'stealth' && discretionGenee)}
        {/each}
      </div>
    </div>
  </Encart>
{/if}

<div>
  <div class="libelle rappel">Compétences maîtrisées</div>
  <div class="maitrisees">
    {#each COMPETENCES.filter((c) => p.competencesMaitrisees.includes(c.id)) as c}
      <Bouton --bouton-marge="8px 14px" onclick={() => jetD20(preparerCompetence(p, e, c.id))}>
        <span class="ligne"><span>{c.nom}</span><b class="chiffre">{signe(total(composantesCompetence(p, c.id)))}</b></span>
      </Bouton>
    {/each}
  </div>
</div>

<style>
  /* Double cadre peint : bonus dans le médaillon, score dans le cartouche du bas.
     Illisible sous 95 px de large : deux rangées de trois. */
  .medaillons {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px 6px;
    justify-items: center;
  }
  .medaillon {
    position: relative;
    display: block;
    width: 96px;
    aspect-ratio: 0.8359;
    background: url(../kit/carac.webp) center / 100% 100% no-repeat;
    filter: drop-shadow(0 3px 3px var(--ombre));
  }
  .medaillon.ouvert {
    filter: drop-shadow(0 0 8px #e9b429) drop-shadow(0 3px 3px var(--ombre));
  }
  .medaillon:active {
    transform: translateY(2px);
  }
  .medaillon > * {
    position: absolute;
    left: 0;
    right: 0;
    text-align: center;
    line-height: 1;
    transform: translateY(-50%);
  }
  .abrege {
    top: 25.5%;
    font-size: 13px;
    line-height: 1;
    color: var(--rubrique);
  }
  .bonus {
    top: 47%;
    font-size: 32px;
    text-shadow: 0 1px 0 rgba(255, 250, 230, 0.6);
  }
  .score {
    top: 84.3%;
    font-size: 15.5px;
  }

  .panneau {
    display: grid;
    gap: 10px;
  }
  .titre {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
  }
  .titre b {
    font: 400 20px/1.1 var(--capitales);
    letter-spacing: 0.03em;
    color: var(--rubrique);
  }
  .titre span {
    font-size: 15px;
    font-style: italic;
    color: var(--sourd);
  }
  .jets {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .ligne {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 7px;
  }
  .nom {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    text-align: left;
  }
  .nom small {
    font-size: 13px;
    font-style: italic;
    font-weight: 400;
    color: var(--rubrique);
  }
  .point {
    flex: none;
    width: 11px;
    height: 11px;
    border: 2px solid var(--sourd);
    border-radius: 50%;
  }
  .point.plein {
    background: var(--rubrique);
    border-color: var(--rubrique);
  }
  .rappel {
    margin-bottom: 8px;
  }
  .maitrisees {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
</style>
