<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import FeuilleNombre from '../feuilles/FeuilleNombre.svelte';
  import { changerPortrait, fiche, maj, ouvrirFeuille, p, prenom } from '../lib/fiche.svelte';
  import { borner, milliers } from '../lib/format';
  import { seuilsXp } from '../moteur/calculs';

  const i = p.identite;
  const seuils = seuilsXp(i.niveau);
  const part = $derived(seuils.suivant ? borner((100 * (fiche.e.xp - seuils.actuel)) / (seuils.suivant - seuils.actuel), 0, 100) : 100);
  const origine = [i.espece, i.historique, i.alignement].filter(Boolean).join(' · ');

  let agrandi = $state(false);
  let erreur = $state(false);
  let choix = $state<HTMLInputElement>();

  /** L'image choisie est réduite puis gardée sur ce téléphone. */
  async function choisir(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const fichier = input.files?.[0];
    input.value = '';
    if (!fichier) return;
    try {
      const image = await createImageBitmap(fichier);
      const k = Math.min(1, 900 / Math.max(image.width, image.height));
      const toile = document.createElement('canvas');
      toile.width = Math.round(image.width * k);
      toile.height = Math.round(image.height * k);
      toile.getContext('2d')!.drawImage(image, 0, 0, toile.width, toile.height);
      changerPortrait(toile.toDataURL('image/jpeg', 0.85));
      erreur = false;
    } catch {
      erreur = true;
    }
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (agrandi = false)} />

<header>
  <button class="portrait" aria-label="Agrandir l’illustration de {prenom}" onclick={() => (agrandi = true)}>
    <img src={fiche.portrait} alt={i.nom} />
  </button>
  <div class="qui">
    <h1>{i.nom}</h1>
    {#if i.surnom}<div class="surnom">« {i.surnom} »</div>{/if}
    <div class="ligne">
      <b>{i.classe} {i.niveau}</b>{#if i.sousClasse}{' '}· {i.sousClasse}{/if}<br />{origine}
    </div>
    <button
      class="xp"
      aria-label="Modifier les points d’expérience"
      onclick={() => ouvrirFeuille('Points d’expérience', FeuilleNombre, { titre: 'Points d’expérience', valeur: fiche.e.xp, max: 9_999_999, ok: (n: number) => maj({ ...fiche.e, xp: n }) })}
    >
      Niveau {i.niveau} · {milliers(fiche.e.xp)}{#if seuils.suivant}{' '}/ {milliers(seuils.suivant)}{/if} XP
      <i><b style:width="{part}%"></b></i>
    </button>
  </div>
</header>
<div class="frise"></div>

{#if agrandi}
  <div class="plein-ecran" role="dialog" aria-modal="true" aria-label="Illustration de {prenom}">
    <div class="image">
      <img src={fiche.portrait} alt={i.nom} />
    </div>
    {#if erreur}<p class="erreur">Cette image n’a pas pu être lue. Essaie un JPEG ou un PNG.</p>{/if}
    <div class="boutons">
      <Bouton principal etire onclick={() => choix?.click()}>Changer l’image</Bouton>
      <Bouton etire onclick={() => (agrandi = false)}>Fermer</Bouton>
    </div>
    <input type="file" accept="image/*" hidden bind:this={choix} onchange={choisir} />
  </div>
{/if}

<style>
  header {
    display: grid;
    grid-template-columns: 156px minmax(0, 1fr);
    gap: 14px;
    align-items: center;
    padding: calc(20px + env(safe-area-inset-top, 0px)) 16px 4px;
  }
  /* Le portrait est glissé sous l'arche gothique. */
  .portrait {
    position: relative;
    display: block;
    width: 156px;
    height: 208px;
  }
  .portrait img {
    position: absolute;
    left: 11%;
    top: 8.3%;
    width: 78%;
    height: 88.4%;
    object-fit: cover;
    object-position: 50% 0;
    border-radius: 50% 50% 0 0 / 34% 34% 0 0;
  }
  .portrait::after {
    content: '';
    position: absolute;
    inset: 0;
    background: url(../kit/arche.webp) center / 100% 100% no-repeat;
    filter: drop-shadow(0 4px 5px rgba(45, 25, 6, 0.55));
    pointer-events: none;
  }
  .qui {
    min-width: 0;
  }
  h1 {
    margin: 0;
    font: 600 38px/0.95 var(--gothique);
    text-wrap: balance;
  }
  h1::first-letter {
    color: var(--rubrique);
  }
  .surnom {
    margin-top: 7px;
    font-size: 18px;
    font-style: italic;
    line-height: 1.15;
    color: var(--rubrique);
  }
  .ligne {
    margin-top: 9px;
    font-size: 15.5px;
    line-height: 1.3;
    color: var(--sourd);
  }
  .ligne b {
    color: var(--encre);
  }
  .xp {
    display: block;
    width: 100%;
    margin-top: 10px;
    font: 400 13px/1.1 var(--capitales);
    letter-spacing: 0.04em;
    color: var(--sourd);
  }
  .xp i {
    display: block;
    height: 5px;
    margin-top: 5px;
    overflow: hidden;
    background: var(--creux);
    border: 1px solid var(--regle);
    border-radius: 2px;
  }
  .xp i b {
    display: block;
    height: 100%;
    background: var(--or);
  }
  .frise {
    width: min(92%, 430px);
    aspect-ratio: 1200 / 204;
    margin: 8px auto 0;
    background: url(../kit/frise.webp) center / contain no-repeat;
    filter: drop-shadow(0 2px 2px rgba(45, 25, 6, 0.4));
  }

  .plein-ecran {
    position: fixed;
    inset: 0;
    z-index: 40;
    display: grid;
    grid-template-rows: 1fr auto auto;
    gap: 12px;
    padding: 16px 16px calc(16px + env(safe-area-inset-bottom, 0px));
    background: rgba(18, 10, 4, 0.95);
  }
  .image {
    min-height: 0;
    display: grid;
    place-items: center;
  }
  .image img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 4px;
    box-shadow:
      0 0 0 1px #4a3510,
      0 0 0 5px var(--or),
      0 0 0 6px #4a3510;
  }
  .erreur {
    text-align: center;
    color: var(--cuir-sourd);
  }
  .boutons {
    display: flex;
    gap: 8px;
    width: 100%;
    max-width: 536px;
    margin: 0 auto;
  }
</style>
