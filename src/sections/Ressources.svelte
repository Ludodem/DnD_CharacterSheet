<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Encart from '../composants/Encart.svelte';
  import Etoile from '../composants/Etoile.svelte';
  import Jauge from '../composants/Jauge.svelte';
  import Pastilles from '../composants/Pastilles.svelte';
  import FeuilleBardique from '../feuilles/FeuilleBardique.svelte';
  import FeuilleRepos from '../feuilles/FeuilleRepos.svelte';
  import FeuilleReserve from '../feuilles/FeuilleReserve.svelte';
  import { afficher, fiche, maj, ouvrirFeuille, p } from '../lib/fiche.svelte';
  import { signe } from '../lib/format';
  import { ICONES } from '../lib/icones';
  import { de } from '../lib/jets';
  import { fixerRessource, reste } from '../moteur/actions';
  import { mod, pvMax } from '../moteur/calculs';
  import { rngCrypto } from '../moteur/des';
  import { lancerDeDeVie } from '../moteur/pv';

  const e = $derived(fiche.e);
  const lignes = p.ressources.filter((r) => !r.gratuite);
  /** Au-delà, les symboles passent sur leur propre rangée, avec compteur et boutons − / +. */
  const LONGUE = 6;
  const regler = (id: string, n: number) => maj(fixerRessource(p, e, id, n));
  const reserve = (id: string) => p.actions.find((a) => a.soinReserve && a.cout?.ressource === id);

  function deDeVie() {
    const r = lancerDeDeVie(rngCrypto, p, e);
    if (!r) return;
    maj(r.etat);
    afficher({
      titre: 'Dé de vie',
      lignes: [{ total: r.total, drapeau: `+${r.rendu} PV`, ton: 'bon', detail: [de(`d${p.deDeVie}`, r.de), { t: 'part', v: mod(p, 'con'), label: 'CON' }] }],
      notes: [],
      actions: [],
    });
  }
</script>

{#snippet compteur(id: string, max: number, couleur: string | undefined)}
  <span class="compte chiffre" style:color={couleur}>{reste(e, id)}<i>{' '}/ {max}</i></span>
  <span class="reglage">
    <Bouton --bouton-h="36px" --bouton-l="40px" --bouton-marge="2px 10px" --bouton-taille="15.5px" aria-label="Retirer 1" disabled={reste(e, id) <= 0} onclick={() => regler(id, reste(e, id) - 1)}>−</Bouton>
    <Bouton --bouton-h="36px" --bouton-l="40px" --bouton-marge="2px 10px" --bouton-taille="15.5px" aria-label="Ajouter 1" disabled={reste(e, id) >= max} onclick={() => regler(id, reste(e, id) + 1)}>+</Bouton>
  </span>
{/snippet}

<Encart --encart-marge="4px">
  {#each lignes as r}
    {@const soin = reserve(r.id)}
    {#if r.affichage === 'jauge'}
      <div class="ligne">
        <span class="nom">{r.nom}{#if r.precision}<small>{r.precision}</small>{/if}</span>
        {@render compteur(r.id, r.max, r.couleur)}
      </div>
      <div class="ligne suite">
        <span class="jauge"><Jauge valeur={reste(e, r.id)} max={r.max} /></span>
        {#if soin}
          <Bouton --bouton-h="36px" --bouton-marge="2px 10px" --bouton-taille="15.5px" disabled={reste(e, r.id) <= 0} onclick={() => ouvrirFeuille(soin.nom, FeuilleReserve, { id: soin.id })}>Soigner</Bouton>
        {/if}
      </div>
    {:else if r.max > LONGUE}
      <div class="ligne">
        <span class="nom">{r.nom}{#if r.precision}<small>{r.precision}</small>{/if}</span>
        {@render compteur(r.id, r.max, r.couleur)}
      </div>
      <div class="ligne suite">
        <Pastilles petit nom={r.nom} valeur={reste(e, r.id)} max={r.max} icone={r.icone ? ICONES[r.icone] : null} change={(n) => regler(r.id, n)} />
      </div>
    {:else}
      <div class="ligne">
        <span class="nom">{r.nom}{#if r.precision}<small>{r.precision}</small>{/if}</span>
        <Pastilles nom={r.nom} valeur={reste(e, r.id)} max={r.max} icone={r.icone ? ICONES[r.icone] : null} change={(n) => regler(r.id, n)} />
      </div>
    {/if}
  {/each}

  <div class="ligne">
    <span class="nom">Dés de vie<small>1d{p.deDeVie} {signe(mod(p, 'con')).replace(/^(.)/, '$1 ')}</small></span>
    <Pastilles nom="Dés de vie" valeur={e.desDeVie} max={p.identite.niveau} change={(n) => maj({ ...e, desDeVie: n })} />
    <Bouton --bouton-h="36px" --bouton-marge="2px 10px" --bouton-taille="15.5px" disabled={e.desDeVie <= 0 || e.pv >= pvMax(p, e)} onclick={deDeVie}>Lancer</Bouton>
  </div>
  <button class="ligne" aria-pressed={e.inspiration} onclick={() => maj({ ...e, inspiration: !e.inspiration })}>
    <Etoile allumee={e.inspiration} />
    <span class="nom">Inspiration héroïque</span>
    <small>{e.inspiration ? 'disponible' : 'aucune'}</small>
  </button>
  <button class="ligne" onclick={() => ouvrirFeuille('Inspiration bardique', FeuilleBardique)}>
    <Etoile allumee={!!e.bardique} couleur="#7a4fb5" />
    <span class="nom">Inspiration bardique</span>
    <small>{e.bardique ? `d${e.bardique} en réserve` : 'aucune'}</small>
  </button>
</Encart>

<div class="repos">
  <Bouton etire onclick={() => ouvrirFeuille('Repos court', FeuilleRepos, { long: false })}>Repos court</Bouton>
  <Bouton etire onclick={() => ouvrirFeuille('Repos long', FeuilleRepos, { long: true })}>Repos long</Bouton>
</div>

<style>
  /* Une ligne par ressource, dans un seul encart. */
  .ligne {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 50px;
    padding: 6px 11px;
    border-top: 1px solid var(--filet);
  }
  .ligne:first-child,
  .ligne.suite {
    border-top: 0;
  }
  .ligne.suite {
    min-height: 0;
    padding-top: 0;
    padding-bottom: 11px;
  }
  .nom {
    flex: 1 1 auto;
    min-width: 0;
    font-weight: 700;
    line-height: 1.15;
  }
  small {
    font-size: 14px;
    font-style: italic;
    font-weight: 400;
    color: var(--sourd);
  }
  .nom small {
    display: block;
  }
  .compte {
    flex: none;
    font-size: 19px;
    white-space: nowrap;
  }
  .compte i {
    font: 400 15px var(--texte);
    color: var(--sourd);
  }
  .reglage {
    flex: none;
    display: flex;
    gap: 6px;
  }
  .jauge {
    flex: 1;
  }
  .repos {
    display: flex;
    gap: 8px;
  }
</style>
