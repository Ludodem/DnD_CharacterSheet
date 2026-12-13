<script lang="ts">
  import { actionRapide, disponible, iconeSorts } from '../lib/combat';
  import FeuilleRaccourci from '../feuilles/FeuilleRaccourci.svelte';
  import { fiche, ouvrirFeuille, p } from '../lib/fiche.svelte';
  import { GLYPHES } from '../lib/glyphes';
  import { ICONES } from '../lib/icones';
  import { coutSort, effetEnCours, gratuitDisponible, reste } from '../moteur/actions';
  import type { Mode } from '../moteur/d20';
  import type { ActionDef } from '../moteur/types';
  import Etoile from './Etoile.svelte';

  /* Barre du bas, une seule ligne : Dés. à gauche, Ava. à droite, les actions rapides entre les deux. */
  const basculer = (m: Mode) => (fiche.mode = fiche.mode === m ? 'n' : m);
  const e = $derived(fiche.e);
  const rapides = $derived(e.barreRapide.map((id) => p.actions.find((a) => a.id === id)).filter((a): a is ActionDef => !!a));
  const icone = (a: ActionDef) => {
    const r = a.cout && p.ressources.find((x) => x.id === a.cout!.ressource);
    return r && r.icone ? ICONES[r.icone] : null;
  };
  const initiales = (a: ActionDef) =>
    a.nom
      .split(' ')
      .filter((m) => /^[A-Z]/.test(m))
      .slice(0, 2)
      .map((m) => m[0])
      .join('');

  /* Le bandeau au-dessus de la barre : ce qu'il reste des ressources à surveiller, d'un coup d'œil. */
  const enVue = p.ressources.filter((r) => r.enVue);
  const MAX_PASTILLES = 5;

  /* Appui long sur un raccourci : sa description et de quoi le retirer. L'appui court lance l'action. */
  const DUREE_APPUI_LONG = 500;
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  let appuiLong = false;
  function debutAppui(a: ActionDef) {
    appuiLong = false;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => {
      appuiLong = true;
      navigator.vibrate?.(15);
      ouvrirFeuille(a.nom, FeuilleRaccourci, { id: a.id });
    }, DUREE_APPUI_LONG);
  }
  const finAppui = () => clearTimeout(minuteur);
  function toucher(a: ActionDef) {
    if (appuiLong) return void (appuiLong = false);
    actionRapide(a.id);
  }
</script>

<nav class="barre" aria-label="Actions rapides">
  {#if enVue.length}
    <div class="vue">
      {#each enVue as r (r.id)}
        {@const n = reste(e, r.id)}
        <span class="compteur" class:vide={n === 0} role="img" aria-label="{r.nom} : {n} sur {r.max}">
          {#if r.max <= MAX_PASTILLES && r.icone && ICONES[r.icone]}
            {#each { length: r.max } as _, i}<img class:depense={i >= n} src={ICONES[r.icone]} alt="" />{/each}
          {:else}
            {#if r.icone && ICONES[r.icone]}<img src={ICONES[r.icone]} alt="" />{/if}
            <b>{n}</b><small>/ {r.max}</small>
          {/if}
        </span>
      {/each}
    </div>
  {/if}
  <div class="ligne">
    <button class="mode des" aria-pressed={fiche.mode === 'd'} aria-label="Désavantage au prochain d20" onclick={() => basculer('d')}>Dés.</button>
    <div class="rapides">
      {#each rapides as a (a.id)}
        {@const actif = effetEnCours(e, a)}
        <button
          class="medaillon"
          class:actif
          class:indisponible={!actif && !disponible(a)}
          style:--c={actif ? p.effets[actif].couleur : null}
          aria-label="{a.nom}{actif ? ' (actif)' : ''}"
          title={a.nom}
          onclick={() => toucher(a)}
          onpointerdown={() => debutAppui(a)}
          onpointerup={finAppui}
          onpointerleave={finAppui}
          onpointercancel={finAppui}
          oncontextmenu={(ev) => ev.preventDefault()}
        >
          {#if a.glyphe && GLYPHES[a.glyphe]}
            <svg viewBox="0 0 24 24" aria-hidden="true">{@html GLYPHES[a.glyphe]}</svg>
          {:else if icone(a)}
            <img class="symbole" src={icone(a)} alt="" />
          {:else}
            <b>{initiales(a)}</b>
          {/if}
          {#if !actif}
            {#if a.soinReserve && a.cout}
              <span class="pastille">{reste(e, a.cout.ressource)}</span>
            {:else if a.sort}
              <span class="pastille">{#if gratuitDisponible(e, a)}<Etoile allumee taille={12} />{:else}{coutSort(p, a.sort.niveau)}{/if}</span>
            {:else if a.glyphe && icone(a)}
              <span class="pastille"><img src={icone(a)} alt="" /></span>
            {/if}
          {/if}
        </button>
      {/each}
    </div>
    <button class="mode ava" aria-pressed={fiche.mode === 'a'} aria-label="Avantage au prochain d20" onclick={() => basculer('a')}>Ava.</button>
  </div>
</nav>

<style>
  .barre {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
    padding: 6px 10px calc(6px + env(safe-area-inset-bottom, 0px));
    background: #2a190e url(../kit/cuir.jpg) center 55% / 100% auto;
    border-top: 2px solid var(--or);
    box-shadow: 0 -4px 14px rgba(40, 20, 5, 0.4);
  }
  /* Onglet posé sur le bord de la barre, au centre : il ne prend pas de place dans la page. */
  .vue {
    position: absolute;
    left: 50%;
    bottom: 100%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 14px;
    height: 26px;
    padding: 0 14px;
    color: #ebd083;
    background: #2a190e url(../kit/cuir.jpg) center 55% / 400px auto;
    border: 2px solid var(--or);
    border-bottom: 0;
    border-radius: 13px 13px 0 0;
    box-shadow: 0 -3px 8px rgba(40, 20, 5, 0.35);
    pointer-events: none;
  }
  .compteur {
    display: flex;
    align-items: center;
    gap: 4px;
    font: 700 15px/1 var(--texte);
  }
  .compteur img {
    width: 15px;
    height: 15px;
  }
  .compteur img.depense {
    opacity: 0.4;
    filter: grayscale(1);
  }
  .compteur small {
    font-size: 12px;
    font-weight: 400;
    color: var(--cuir-sourd);
  }
  .compteur.vide b {
    color: var(--degats);
  }
  .ligne {
    max-width: 536px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  /* Les actions rapides : la rangée défile au-delà de l'écran. */
  .rapides {
    flex: 1;
    min-width: 0;
    min-height: 61px;
    display: flex;
    gap: 9px;
    padding: 7px 5px 8px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .rapides::-webkit-scrollbar {
    display: none;
  }
  .rapides::before,
  .rapides::after {
    content: '';
    flex: 1;
  }
  .medaillon {
    position: relative;
    -webkit-touch-callout: none;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    flex: none;
    width: 46px;
    height: 46px;
    display: grid;
    place-items: center;
    color: #ebd083;
    background: radial-gradient(circle at 35% 28%, #5e4027, #1b100a 74%);
    border: 2px solid #a8822a;
    border-radius: 50%;
    box-shadow:
      inset 0 0 0 2px #1a0f08,
      0 2px 3px rgba(0, 0, 0, 0.55);
  }
  .medaillon:active {
    transform: translateY(2px);
  }
  .medaillon svg {
    display: block;
    width: 27px;
    height: 27px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .medaillon svg :global(.p) {
    fill: currentColor;
    stroke: none;
  }
  .symbole {
    width: 29px;
    height: 29px;
  }
  .medaillon b {
    font: 600 20px/1 var(--gothique);
  }
  /* Actif = médaillon illuminé, de la couleur de l'effet. */
  .medaillon.actif {
    color: #fff8e2;
    background: radial-gradient(circle at 35% 28%, #7a5632, #2a190e 74%);
    border-color: var(--c);
    box-shadow:
      inset 0 0 0 2px #1a0f08,
      0 0 11px 4px var(--c);
  }
  .medaillon.indisponible {
    opacity: 0.42;
  }
  .pastille {
    position: absolute;
    right: -6px;
    bottom: -5px;
    min-width: 20px;
    height: 20px;
    padding: 0 4px;
    display: grid;
    place-items: center;
    font: 700 12.5px/1 var(--texte);
    color: #ebd083;
    background: #160d07;
    border: 1px solid #a8822a;
    border-radius: 10px;
  }
  .pastille img {
    width: 13px;
    height: 13px;
  }
  .mode {
    flex: none;
    width: 54px;
    height: 46px;
    text-align: center;
    font: 700 15.5px/1 var(--texte);
    color: var(--encre);
    border: 1px solid transparent;
    border-image: url(../kit/plaque.webp) 18 fill / 8px stretch;
    filter: drop-shadow(0 2px 1px rgba(0, 0, 0, 0.55));
  }
  .mode:active {
    transform: translateY(2px);
  }
  .mode[aria-pressed='true'] {
    border-image: none;
    border-radius: 4px;
    color: #fff6dc;
    box-shadow: inset 0 0 0 1px rgba(235, 208, 131, 0.7);
  }
  .des[aria-pressed='true'] {
    border-color: #4c0e08;
    background: linear-gradient(#b8382a, #7b1c12);
    filter: drop-shadow(0 0 7px #e0503c);
  }
  .ava[aria-pressed='true'] {
    border-color: #1f3a0c;
    background: linear-gradient(#5e8e30, #33591a);
    filter: drop-shadow(0 0 7px #8ccb4e);
  }
</style>
