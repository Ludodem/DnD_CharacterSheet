<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Encart from '../composants/Encart.svelte';
  import FeuilleNombre from '../feuilles/FeuilleNombre.svelte';
  import FeuilleObjet from '../feuilles/FeuilleObjet.svelte';
  import { fiche, maj, ouvrirFeuille, p } from '../lib/fiche.svelte';
  import { milliers, TYPES_OBJET } from '../lib/format';
  import { GLYPHES } from '../lib/glyphes';
  import { defObjet } from '../moteur/calculs';
  import { ajouterObjet } from '../moteur/equipement';
  import { MAX_LIES, MAX_OBJETS } from '../moteur/etat';
  import type { ObjetEtat } from '../moteur/types';

  const e = $derived(fiche.e);
  const ORDRE = { armure: 0, bouclier: 1, arme: 2, porte: 3, divers: 4 };
  const lies = $derived(e.objets.filter((o) => o.lie));
  const equipes = $derived(e.objets.filter((o) => o.equipe).sort((a, b) => ORDRE[a.type] - ORDRE[b.type]));
  const sac = $derived(e.objets.filter((o) => !o.equipe));

  const ouvrir = (o: ObjetEtat) => ouvrirFeuille(o.nom, FeuilleObjet, { id: o.id });
  const glyphe = (o: ObjetEtat) => GLYPHES[defObjet(p, o.id)?.glyphe ?? ''];
  const initiales = (o: ObjetEtat) =>
    o.nom
      .replace(/[«»"’']/g, ' ')
      .split(/\s+/)
      .filter((m) => /^[A-Za-zÀ-ÿ]/.test(m))
      .slice(0, 2)
      .map((m) => m[0].toUpperCase())
      .join('');
  function resume(o: ObjetEtat): string {
    const d = o.desc.split(/[.\n]/)[0].trim();
    return d ? (d.length > 52 ? d.slice(0, 50) + '…' : d) : TYPES_OBJET[o.type];
  }

  function ajouter() {
    const id = 'o' + Date.now().toString(36);
    const etat = ajouterObjet(e, id);
    if (!etat) return;
    maj(etat);
    ouvrirFeuille('Nouvel objet', FeuilleObjet, { id });
  }
</script>

{#snippet liste(objets: ObjetEtat[])}
  <Encart --encart-marge="4px">
    {#each objets as o (o.id)}
      <button class="objet" onclick={() => ouvrir(o)}>
        <span class="nom">{o.nom}<small>{resume(o)}</small></span>
        {#if o.lie}<span class="lie">lié</span>{/if}
        <i class="chevron"></i>
      </button>
    {/each}
  </Encart>
{/snippet}

<div>
  <div class="libelle titre">Objets liés · {lies.length} / {MAX_LIES}</div>
  <div class="lies">
    {#each { length: MAX_LIES } as _, n}
      {@const o = lies[n]}
      {#if o}
        <button class="emplacement" onclick={() => ouvrir(o)}>
          <span class="medaillon">
            {#if glyphe(o)}<svg viewBox="0 0 24 24" aria-hidden="true">{@html glyphe(o)}</svg>{:else}<b>{initiales(o)}</b>{/if}
          </span>
          <span class="legende">{o.nom}</span>
        </button>
      {:else}
        <div class="emplacement libre"><span class="medaillon"></span><span class="legende">Libre</span></div>
      {/if}
    {/each}
  </div>
</div>

<div>
  <div class="libelle titre">Équipé</div>
  {#if equipes.length}{@render liste(equipes)}{:else}<p class="vide">Rien d’équipé.</p>{/if}
</div>

<div>
  <div class="libelle titre">Sac à dos</div>
  {#if sac.length}{@render liste(sac)}{:else}<p class="vide">Le sac est vide.</p>{/if}
  <div class="ajout"><Bouton plein disabled={e.objets.length >= MAX_OBJETS} onclick={ajouter}>Ajouter un objet</Bouton></div>
</div>

<Encart>
  <button
    class="or"
    aria-label="Modifier les pièces d’or"
    onclick={() => ouvrirFeuille('Pièces d’or', FeuilleNombre, { titre: 'Pièces d’or', valeur: e.po, max: 9_999_999, ok: (n: number) => maj({ ...fiche.e, po: n }) })}
  >
    <span class="libelle">Pièces d’or</span><span class="chiffre">{milliers(e.po)}</span>
  </button>
</Encart>

<style>
  .titre {
    margin-bottom: 8px;
  }
  .lies {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    justify-items: center;
    align-items: start;
  }
  .emplacement {
    display: grid;
    justify-items: center;
    gap: 5px;
    width: 100%;
  }
  .medaillon {
    width: 86px;
    height: 86px;
    display: grid;
    place-items: center;
    color: #4a2f10;
    background: url(../kit/medaillon.webp) center / contain no-repeat;
    filter: drop-shadow(0 3px 3px var(--ombre));
  }
  .emplacement:active .medaillon {
    transform: translateY(2px);
  }
  .medaillon svg {
    width: 38px;
    height: 38px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .medaillon b {
    font: 600 27px/1 var(--gothique);
  }
  .legende {
    font-size: 14.5px;
    font-weight: 700;
    line-height: 1.15;
    text-align: center;
    text-wrap: balance;
  }
  .libre .medaillon {
    opacity: 0.38;
    filter: grayscale(0.7);
  }
  .libre .legende {
    font-weight: 400;
    font-style: italic;
    color: var(--sourd);
  }
  .objet {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 50px;
    padding: 11px;
    border-bottom: 1px solid var(--filet);
  }
  .objet:last-child {
    border-bottom: 0;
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
  .lie {
    flex: none;
    margin-left: auto;
    padding: 3px 7px;
    font: 400 13px/1 var(--capitales);
    letter-spacing: 0.05em;
    color: var(--rubrique);
    border: 1px solid var(--rubrique);
    border-radius: 3px;
  }
  .chevron {
    flex: none;
    width: 10px;
    height: 10px;
    margin: 0 2px 0 6px;
    border-right: 2px solid var(--regle);
    border-bottom: 2px solid var(--regle);
    transform: rotate(45deg) translate(-2px, -2px);
  }
  .nom + .chevron {
    margin-left: auto;
  }
  .vide {
    font-size: 15px;
    font-style: italic;
    color: var(--sourd);
  }
  .ajout {
    margin-top: 12px;
  }
  .or {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
  }
  .or .libelle {
    font-size: 16px;
  }
  .or .chiffre {
    margin-left: auto;
    font-size: 24px;
    color: #9a7420;
  }
</style>
