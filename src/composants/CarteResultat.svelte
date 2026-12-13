<script lang="ts">
  import { fiche } from '../lib/fiche.svelte';
  import Etoile from './Etoile.svelte';
  import type { Segment } from '../lib/resultat';

  /* La carte de résultat, reliée de cuir, au-dessus de la barre du bas. */
  const r = $derived(fiche.resultat);

  /** Les boutons tiennent toujours sur une ligne : le texte rétrécit s'il déborde. */
  function ajuster(bouton: HTMLButtonElement) {
    let taille = 15.5;
    while (bouton.scrollWidth > bouton.clientWidth + 1 && taille > 11) {
      taille -= 0.5;
      bouton.style.fontSize = `${taille}px`;
    }
  }

  /** Deux boutons par rangée ; un bouton qui resterait seul prend toute la largeur. */
  const boutons = $derived.by(() => {
    const actions = r?.actions ?? [];
    let colonne = 0;
    return actions.map((a, i) => {
      const suivant = actions[i + 1];
      const large = !!a.large || (colonne === 0 && (!suivant || !!suivant.large));
      colonne = large ? 0 : 1 - colonne;
      return { a, large };
    });
  });

  const prefixe = (s: Segment, i: number): string => (s.t === 'part' ? (s.v < 0 ? ' − ' : ' + ') : s.t === 'de' && i ? ' + ' : '');
</script>

{#if r}
  {#key fiche.resultatN}
    <div class="carte" role="status" aria-live="polite">
      <button class="fermer" aria-label="Fermer le résultat" onclick={() => (fiche.resultat = null)}>×</button>
      <div class="titre">{r.titre}</div>
      <div class="lignes">
        {#each r.lignes as l}
          <div class="ligne {l.genre ?? ''}" class:sans-total={l.total == null} class:bon={l.ton === 'bon'} class:mauvais={l.ton === 'mauvais'}>
            {#if l.total != null}<span class="total chiffre">{l.total}</span>{/if}
            <div>
              {#if l.label || l.drapeau}
                <div class="entete">
                  {#if l.label}<span class="label">{l.label}</span>{/if}
                  {#if l.drapeau}<span class="drapeau">{l.drapeau}</span>{/if}
                </div>
              {/if}
              <div class="detail">
                {#each l.detail ?? [] as s, i}{prefixe(s, i)}{#if s.t === 'txt'}{s.s}{:else if s.t === 'part'}<span class="part"><b>{Math.abs(s.v)}</b> {s.label}</span>{:else}<span class="de"
                      >{s.label} <b>{s.v}</b>{#if s.ecarte != null}<s>{' '}{s.ecarte}</s>{/if}{#if s.note}<em>{' '}{s.note}</em>{/if}</span
                    >{/if}{/each}
              </div>
            </div>
          </div>
        {/each}
        {#each r.notes as n}<p class="note">{n}</p>{/each}
      </div>
      {#if r.actions.length}
        <div class="actions">
          {#each boutons as { a, large }}
            <button class="action" class:principal={a.principal} class:large disabled={a.inactif} onclick={a.fn} use:ajuster
              >{a.label}{#if a.etoile}<Etoile allumee taille={15} />{:else if a.cout}<span>{a.cout.n}</span>{#if a.cout.icone}<img src={a.cout.icone} alt="" />{/if}{/if}</button
            >
          {/each}
        </div>
      {/if}
    </div>
  {/key}
{/if}

<style>
  .carte {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(108px + env(safe-area-inset-bottom, 0px));
    z-index: 21;
    max-width: 536px;
    max-height: calc(100% - 100px);
    margin: 0 auto;
    overflow: auto;
    display: grid;
    gap: 6px;
    /* Le filet doré du haut de l'image de cuir coiffe la carte. */
    padding: 36px 17px 17px;
    background: #2a190e url(../kit/cuir.jpg) top center / 100% auto;
    color: var(--cuir-encre);
    border: 1px solid #140b05;
    border-radius: 5px;
    box-shadow: 0 12px 34px rgba(30, 15, 5, 0.65);
    animation: surgit 0.22s ease-out;
  }
  @keyframes surgit {
    from {
      transform: translateY(14px) scale(0.97);
      opacity: 0.4;
    }
  }
  .fermer {
    position: absolute;
    top: 22px;
    right: 6px;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    font-size: 26px;
    line-height: 1;
    color: var(--cuir-sourd);
  }
  .titre {
    padding-right: 40px;
    font: 400 15px/1.2 var(--capitales);
    letter-spacing: 0.06em;
    color: var(--or-clair);
  }
  .lignes {
    display: grid;
    gap: 9px;
  }
  .ligne {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0 14px;
    align-items: center;
  }
  .sans-total {
    grid-template-columns: minmax(0, 1fr);
  }
  .total {
    min-width: 60px;
    text-align: center;
    font-size: 50px;
    line-height: 1;
    color: var(--or-clair);
    text-shadow: 0 2px 0 rgba(0, 0, 0, 0.45);
  }
  .entete {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    align-items: baseline;
  }
  .label {
    font: 400 14.5px/1.2 var(--capitales);
    letter-spacing: 0.06em;
    color: var(--or-clair);
  }
  .drapeau {
    font-weight: 700;
    font-size: 16px;
  }
  .bon .total,
  .bon .drapeau {
    color: #bfdd8e;
  }
  .mauvais .total,
  .mauvais .drapeau {
    color: #f3a092;
  }
  .detail {
    font-size: 16px;
    line-height: 1.65;
    color: var(--cuir-sourd);
  }
  .de {
    display: inline-block;
    padding: 0 6px;
    border: 1px solid rgba(235, 208, 131, 0.4);
    border-radius: 4px;
    color: var(--cuir-encre);
    white-space: nowrap;
  }
  .de s {
    opacity: 0.5;
  }
  .de em {
    color: var(--cuir-sourd);
  }
  .part {
    white-space: nowrap;
    font-style: italic;
  }
  .part b {
    font-style: normal;
    color: var(--cuir-encre);
  }

  /* Attaque : le jet dans un d20 doré. */
  .atk .total {
    width: 60px;
    height: 66px;
    display: grid;
    place-items: center;
    font-size: 30px;
    color: #f6ebcb;
    text-shadow: 0 1px 0 #000;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 66'%3E%3Cpath d='M30 2 57 17.5v31L30 64 3 48.5v-31z' fill='%23160D07' fill-opacity='.6' stroke='%23EBD083' stroke-width='2.5' stroke-linejoin='round'/%3E%3Cpath d='M30 2 13 42h34zM3 17.5 13 42 30 64 47 42 57 17.5' fill='none' stroke='%23EBD083' stroke-opacity='.22' stroke-width='1.2' stroke-linejoin='round'/%3E%3C/svg%3E")
      center / contain no-repeat;
  }
  /* Dégâts : gros chiffre rouge. */
  .dmg .total {
    font-size: 58px;
    color: var(--degats);
    text-shadow:
      0 2px 0 rgba(0, 0, 0, 0.55),
      0 0 16px rgba(255, 90, 55, 0.4);
  }
  .dmg .label {
    color: #ff9c84;
  }
  /* Composantes d'un total (arme, smite) : en petit dessous. */
  .cmp {
    margin-left: 28px;
    padding-left: 2px;
    border-left: 2px solid rgba(255, 127, 98, 0.45);
  }
  .cmp .total {
    min-width: 44px;
    font-size: 24px;
    color: var(--cuir-encre);
    text-shadow: none;
    opacity: 0.92;
  }
  .cmp .label {
    color: var(--cuir-sourd);
  }
  .note {
    font-size: 14.5px;
    font-style: italic;
    line-height: 1.3;
    color: var(--cuir-sourd);
  }
  .actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 4px;
  }
  .action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    min-width: 0;
    min-height: 40px;
    padding: 4px 8px;
    font-size: 15.5px;
    font-weight: 700;
    line-height: 1.1;
    white-space: nowrap;
    overflow: hidden;
    color: var(--encre);
    border: 1px solid transparent;
    border-image: url(../kit/plaque.webp) 18 fill / 8px stretch;
    filter: drop-shadow(0 2px 1px var(--ombre));
  }
  .action img {
    width: 17px;
    height: 17px;
  }
  .action:active {
    transform: translateY(2px);
    filter: none;
  }
  .action:disabled {
    opacity: 0.45;
  }
  .action.large {
    grid-column: 1 / -1;
  }
  .action.principal {
    border-image: none;
    border: 1px solid #4c0e08;
    border-radius: 3px;
    background: linear-gradient(#a63021, #7b1c12);
    color: var(--rubrique-encre);
    box-shadow: inset 0 0 0 1px rgba(235, 208, 131, 0.65);
  }
</style>
