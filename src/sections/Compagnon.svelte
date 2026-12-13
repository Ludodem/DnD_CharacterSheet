<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Encart from '../composants/Encart.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import FeuillePVCompagnon from '../feuilles/FeuillePVCompagnon.svelte';
  import { attaquerAvecCompagnon, jetCompagnon } from '../lib/compagnon';
  import { annoncer, fiche, imagesCompagnons, maj, ouvrirFeuille, p } from '../lib/fiche.svelte';
  import { signe, virgule } from '../lib/format';
  import { attaqueSorts, CARACS, enMetres } from '../moteur/calculs';
  import { caCompagnon, defCompagnon, niveauCompagnon, pvMaxCompagnon, renvoyer, voleCompagnon } from '../moteur/compagnon';
  import type { Carac } from '../moteur/types';

  /* La fiche d'un compagnon (la monture de Find Steed), toujours consultable ; ses PV ne se suivent qu'une fois invoqué. */
  let { id }: { id: string } = $props();
  const c = $derived(defCompagnon(p, id));
  const present = $derived(fiche.e.compagnons[id]);
  const niveau = $derived(niveauCompagnon(p, fiche.e, id));
  const pvMax = $derived(pvMaxCompagnon(c, niveau));
  const image = $derived(imagesCompagnons[id]);
  const ordre = Object.keys(CARACS) as Carac[];
  let agrandi = $state(false);
  let confirme = $state(false);

  function renvoi() {
    confirme = false;
    maj(renvoyer(fiche.e, id));
  }
</script>

  <div class="tete">
    {#if image}
      <button class="portrait" aria-label="Agrandir l’illustration de {c.nom}" onclick={() => (agrandi = true)}><img src={image} alt={c.nom} /></button>
    {/if}
    <div class="identite">
      <span class="discret sous-titre">{c.sousTitre} · {present ? `niv. ${niveau}` : 'absent'}</span>
      <div class="chiffres">
        <div><b class="chiffre">{caCompagnon(c, niveau)}</b><span class="libelle">CA</span></div>
        {#if present}
          <button aria-label="Points de vie de {c.nom}" onclick={() => ouvrirFeuille(`Points de vie de ${c.nom}`, FeuillePVCompagnon, { id })}>
            <b class="chiffre souligne">{present.pv}<small> / {pvMax}</small></b><span class="libelle">PV</span>
          </button>
        {:else}
          <div><b class="chiffre">{pvMax}</b><span class="libelle">PV</span></div>
        {/if}
        <div>
          <b class="chiffre">{virgule(enMetres(c.vitesseFt))}<small> m</small></b><span class="libelle">{voleCompagnon(c, niveau) ? 'Vitesse · vol' : 'Vitesse'}</span>
        </div>
      </div>
    </div>
  </div>

  <div class="mods">
    {#each ordre as k}
      <Bouton --bouton-marge="6px 4px" aria-label="{c.nom} : {CARACS[k].nom}" onclick={() => jetCompagnon(id, k)}>
        <span class="mod"><span class="libelle">{CARACS[k].abrege}</span><b class="chiffre">{signe(c.mods[k])}</b></span>
      </Bouton>
    {/each}
  </div>

  <Encart>
    <dl>
      {#each c.traits as t}
        <dt class="libelle">{t.nom}</dt>
        <dd>{t.texte}</dd>
      {/each}
      <dt class="libelle">Actions</dt>
      <dd>{c.autresActions.join(', ')}</dd>
    </dl>
  </Encart>

  <Rangee>
    <Bouton principal etire onclick={() => attaquerAvecCompagnon(id)}>
      <span class="attaque"
        ><b>{c.attaque.nom}</b><small>{signe(attaqueSorts(p) ?? 0)} · {c.attaque.des.n}d{c.attaque.des.d}+{niveau} {c.attaque.type}{c.attaque.precision ? ` · ${c.attaque.precision.toLowerCase()}` : ''}</small></span
      >
    </Bouton>
  </Rangee>
  <Rangee>
    {#each c.bonus as b}
      <Bouton etire onclick={() => annoncer(`${c.nom} · ${b.nom}`, b.texte, 'Action bonus')}>{b.nom}</Bouton>
    {/each}
    {#if present}
      {#if confirme}
        <Bouton etire ton="mauvais" onclick={renvoi}>Confirmer le renvoi</Bouton>
      {:else}
        <Bouton etire onclick={() => (confirme = true)}>Renvoyer</Bouton>
      {/if}
    {/if}
  </Rangee>

  {#if agrandi && image}
    <button class="grand" aria-label="Fermer l’illustration" onclick={() => (agrandi = false)}><img src={image} alt={c.nom} /></button>
  {/if}

<style>
  .tete {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .portrait {
    flex: none;
    width: 96px;
    height: 124px;
    border-radius: 48px 48px 6px 6px;
    overflow: hidden;
    border: 2px solid var(--or);
    box-shadow:
      0 0 0 1px var(--regle),
      0 3px 6px var(--ombre);
  }
  .portrait img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 35% 20%;
  }
  .identite {
    flex: 1;
    display: grid;
    gap: 10px;
    min-width: 0;
  }
  .chiffres {
    display: grid;
    grid-template-columns: repeat(3, auto);
    justify-content: space-between;
    gap: 8px;
  }
  .chiffres > * {
    display: grid;
    justify-items: start;
    gap: 2px;
  }
  .chiffres b {
    font-size: 28px;
    line-height: 1;
  }
  .chiffres small {
    font-size: 15px;
    color: var(--sourd);
  }
  .chiffres .libelle {
    font-size: 12px;
    color: var(--rubrique);
  }
  .sous-titre {
    font-size: 15px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chiffres .souligne {
    border-bottom: 1px dotted var(--regle);
  }
  .mods {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 6px;
  }
  .mod {
    display: grid;
    justify-items: center;
    gap: 2px;
  }
  .mod .libelle {
    font-size: 11px;
  }
  .mod b {
    font-size: 19px;
    line-height: 1;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 6px 12px;
    margin: 0;
  }
  dt {
    font-size: 13px;
    color: var(--rubrique);
    padding-top: 3px;
  }
  dd {
    margin: 0;
  }
  .attaque {
    display: grid;
    justify-items: center;
    line-height: 1.15;
  }
  .attaque small {
    font-size: 13px;
    font-weight: 400;
    opacity: 0.9;
  }
  .grand {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgba(25, 14, 6, 0.86);
  }
  .grand img {
    max-width: 100%;
    max-height: 100%;
    border: 3px double var(--or);
    border-radius: 6px;
  }
</style>
