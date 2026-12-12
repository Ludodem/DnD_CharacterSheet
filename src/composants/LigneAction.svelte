<script lang="ts">
  import { attaquerAvec, iconeSorts, lancerSort, utiliserCapacite } from '../lib/combat';
  import { fiche, maj, p } from '../lib/fiche.svelte';
  import { signe } from '../lib/format';
  import { ICONES } from '../lib/icones';
  import { coutSort, fixerRessource, gratuitDisponible, niveauxPossibles, peutPayer, reste } from '../moteur/actions';
  import { attaqueDeLAction, resumeAttaque } from '../moteur/attaques';
  import { mod } from '../moteur/calculs';
  import { MAX_BARRE } from '../moteur/etat';
  import type { ActionDef } from '../moteur/types';
  import Bouton from './Bouton.svelte';
  import Etoile from './Etoile.svelte';
  import Rangee from './Rangee.svelte';

  /* Une action de la liste : une ligne qui se déplie (texte, coût, bouton, niveau, épinglage). */
  let { a, ouverte, basculer }: { a: ActionDef; ouverte: boolean; basculer: () => void } = $props();

  const e = $derived(fiche.e);
  const precision = $derived([a.sort ? `Sort niv. ${a.sort.niveau}` : null, a.sort?.concentration ? 'Concentration' : null, a.precision].filter(Boolean).join(' · '));
  const res = $derived(a.cout ? p.ressources.find((r) => r.id === a.cout!.ressource) : undefined);
  const dispo = $derived(a.cout ? reste(e, a.cout.ressource) >= a.cout.n : true);
  const niveaux = $derived(niveauxPossibles(p, a));
  const epinglee = $derived(e.barreRapide.includes(a.id));
  const pleine = $derived(e.barreRapide.length >= MAX_BARRE);
  const att = $derived(a.attaque ? attaqueDeLAction(p, e, a) : null);

  // svelte-ignore state_referenced_locally
  let niveau = $state(a.sort?.niveau ?? 1);
  let contre = $state(false);
  let critique = $state(false);
  const cout = $derived(a.sort ? coutSort(p, niveau) : 0);
  const payable = $derived(a.sort ? peutPayer(p, e, a, niveau, 'points') : false);

  const lancer = (o: { allie?: boolean; gratuit?: boolean } = {}) => lancerSort(a, { niveau, mode: o.gratuit ? 'gratuit' : 'points', allie: o.allie, critique, contre });
  const retablir = (id: string) => maj(fixerRessource(p, e, id, reste(e, id) ? 0 : 1));

  function epingler() {
    if (epinglee) maj({ ...e, barreRapide: e.barreRapide.filter((x) => x !== a.id) });
    else if (!pleine) maj({ ...e, barreRapide: [...e.barreRapide, a.id] });
  }
</script>

{#snippet gratuite(id: string)}
  <button class="bascule" onclick={() => retablir(id)}>
    <Etoile allumee={reste(e, id) > 0} />
    {reste(e, id) > 0 ? 'Utilisation gratuite disponible' : 'Utilisation gratuite dépensée · toucher pour la rétablir'}
  </button>
{/snippet}

<div class="action" class:ouverte>
  <button class="tete" aria-expanded={ouverte} onclick={basculer}>
    <span class="nom">{a.nom}{#if precision}<small>{precision}</small>{/if}</span>
    <span class="cout chiffre">
      {#if a.sort}{coutSort(p, a.sort.niveau)}{#if iconeSorts()}<img src={iconeSorts()} alt="" />{/if}{/if}
      {#if a.gratuit}<Etoile allumee={gratuitDisponible(e, a)} taille={17} />{/if}
      {#if res?.gratuite}<Etoile allumee={dispo} taille={17} />{:else if res?.icone}<img src={ICONES[res.icone]} alt={res.nom} />{/if}
    </span>
    <i class="chevron"></i>
  </button>

  {#if ouverte}
    <div class="corps">
      <p>{a.texte}</p>

      {#if a.sort}
        {#if niveaux.length > 1}
          <div class="niveaux" role="group" aria-label="Niveau du sort">
            {#each niveaux as n}
              <button aria-pressed={niveau === n} onclick={() => (niveau = n)}>Niveau {n} · {coutSort(p, n)} points</button>
            {/each}
          </div>
        {/if}
        {#if a.smite}
          <Rangee>
            {#if a.smite.contre}<label><input type="checkbox" bind:checked={contre} />{a.smite.contre.label[0].toUpperCase() + a.smite.contre.label.slice(1)}</label>{/if}
            <label><input type="checkbox" bind:checked={critique} />Coup critique</label>
          </Rangee>
        {/if}
        <Rangee>
          {#if a.effetSurAllie !== undefined}
            <Bouton principal etire disabled={!payable} onclick={() => lancer()}>{a.effetSurAllie === null ? 'Avec moi' : 'Sur moi'} · {cout} points</Bouton>
            <Bouton etire disabled={!payable} onclick={() => lancer({ allie: true })}>{a.effetSurAllie === null ? 'Sans moi' : 'Sur un allié'} · {cout} points</Bouton>
          {:else}
            <Bouton principal etire disabled={!payable} onclick={() => lancer()}>Lancer · {cout} points</Bouton>
            {#if a.gratuit}
              <Bouton etire disabled={!gratuitDisponible(e, a)} onclick={() => lancer({ gratuit: true })}>{gratuitDisponible(e, a) ? 'Utilisation gratuite' : 'Gratuit déjà utilisé'}</Bouton>
            {/if}
          {/if}
        </Rangee>
        {#if a.gratuit}{@render gratuite(a.gratuit)}{/if}
        {#if !payable}<p class="manque">Pas assez de points ({reste(e, p.magie!.ressource)} restants).</p>{/if}
      {:else if a.soinReserve && res}
        <Bouton principal disabled={!dispo} onclick={() => utiliserCapacite(a)}>Ouvrir la réserve · {reste(e, res.id)} points</Bouton>
      {:else if a.reduction && res}
        <Bouton principal disabled={!dispo} onclick={() => utiliserCapacite(a)}>
          {dispo ? `Utiliser et lancer ${a.reduction.des.n}d${a.reduction.des.d} ${signe(mod(p, a.reduction.carac)).replace(/^(.)/, '$1 ')}` : 'Plus d’utilisation'}
        </Bouton>
      {:else if res}
        <Bouton principal disabled={!dispo} onclick={() => utiliserCapacite(a)}>
          {res.gratuite ? (dispo ? 'Utiliser · 1 par repos long' : 'Déjà utilisé') : dispo ? `Utiliser · ${a.cout!.n} ${res.nom}` : `${res.nom} épuisé`}
        </Bouton>
        {#if res.gratuite}{@render gratuite(res.id)}{/if}
      {/if}

      {#if a.attaque}
        {#if att}
          {@const r = resumeAttaque(p, e, att)}
          <Bouton principal onclick={() => attaquerAvec(a)}>Attaquer : {signe(r.bonus)} puis {att.de.n}d{att.de.d}+{r.bonusDegats}</Bouton>
        {:else}
          <p class="manque">Aucune arme équipée pour cette attaque.</p>
        {/if}
      {/if}

      {#if a.groupe !== 'passive'}
        <button class="bascule" onclick={epingler}>
          <i class="epingle" class:eteinte={!epinglee}></i>
          {epinglee ? 'Dans la barre rapide · toucher pour retirer' : pleine ? `Barre rapide pleine (${MAX_BARRE} actions)` : 'Ajouter à la barre rapide'}
        </button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .action {
    border-bottom: 1px solid var(--filet);
  }
  .action:last-child {
    border-bottom: 0;
  }
  .action.ouverte {
    background: rgba(255, 250, 232, 0.55);
  }
  .tete {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 50px;
    padding: 11px;
  }
  .nom {
    min-width: 0;
    font-weight: 700;
    line-height: 1.15;
  }
  .nom small {
    display: block;
    margin-top: 2px;
    font-size: 14.5px;
    font-style: italic;
    font-weight: 400;
    color: var(--sourd);
  }
  .cout {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 17px;
    white-space: nowrap;
  }
  .cout img {
    width: 19px;
    height: 19px;
  }
  .chevron {
    flex: none;
    width: 10px;
    height: 10px;
    margin: 0 2px 0 6px;
    border-right: 2px solid var(--regle);
    border-bottom: 2px solid var(--regle);
    transform: rotate(45deg) translate(-2px, -2px);
    transition: transform 0.2s;
  }
  .ouverte .chevron {
    transform: rotate(-135deg) translate(-2px, -2px);
  }
  .corps {
    display: grid;
    gap: 10px;
    padding: 0 11px 13px;
  }
  .corps > p:first-child {
    font-size: 16.5px;
  }
  .corps > p:first-child::first-letter {
    padding-right: 2px;
    font: 600 30px/0.8 var(--gothique);
    color: var(--rubrique);
  }
  .manque {
    font-size: 15px;
    font-style: italic;
    color: var(--sourd);
  }
  .niveaux {
    display: flex;
    overflow: hidden;
    background: var(--creux);
    border: 1px solid var(--regle);
    border-radius: 4px;
  }
  .niveaux button {
    flex: 1;
    min-height: 40px;
    padding: 4px 6px;
    text-align: center;
    font-size: 15px;
    color: var(--sourd);
  }
  .niveaux button[aria-pressed='true'] {
    background: var(--rubrique);
    color: var(--rubrique-encre);
    font-weight: 700;
  }
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    font-size: 16px;
  }
  label input {
    width: 20px;
    height: 20px;
    accent-color: var(--rubrique);
  }
  .bascule {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    text-align: left;
    font-size: 15.5px;
    font-style: italic;
    color: var(--sourd);
  }
  .epingle {
    flex: none;
    width: 11px;
    height: 11px;
    margin: 0 5px;
    background: #e0a419;
    transform: rotate(45deg);
  }
  .epingle.eteinte {
    background: #000;
    opacity: 0.26;
  }
</style>
