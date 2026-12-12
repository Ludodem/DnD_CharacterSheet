<script lang="ts">
  import Encart from '../composants/Encart.svelte';
  import ZoneTexte from '../composants/ZoneTexte.svelte';
  import { fiche, maj, p, prenom } from '../lib/fiche.svelte';
  import { signe } from '../lib/format';
  import phylactere from '../kit/phylactere.webp';
  import { attaqueSorts, CARACS, ddSorts } from '../moteur/calculs';

  const i = p.identite;

  /** Le serment suit la courbe du ruban sur deux lignes : coupé à l'espace le plus proche du milieu. */
  function deuxLignes(texte: string): [string, string] {
    const t = texte.replace(/\.$/, '');
    let coupe = -1;
    for (let k = t.indexOf(' '); k !== -1; k = t.indexOf(' ', k + 1)) {
      if (coupe === -1 || Math.abs(k - t.length / 2) < Math.abs(coupe - t.length / 2)) coupe = k;
    }
    return coupe === -1 ? [t, ''] : [t.slice(0, coupe), t.slice(coupe + 1)];
  }
  const serment = i.serment ? deuxLignes(i.serment) : null;

  const lignes = [
    i.histoire ? ['Histoire', i.histoire] : null,
    i.langues.length ? ['Langues', i.langues.join(', ')] : null,
    i.taille ? ['Taille', i.taille] : null,
    p.magie ? ['Magie', `${CARACS[p.magie.caracteristique].nom} · DD ${ddSorts(p)} · attaque de sort ${signe(attaqueSorts(p)!)}`] : null,
  ].filter((l): l is string[] => !!l);

  let notes = $state(fiche.e.notes);
</script>

{#if serment}
  <figure>
    <figcaption class="libelle">Serment</figcaption>
    <svg viewBox="0 0 1200 315" role="img" aria-label={i.serment}>
      <image href={phylactere} width="1200" height="315" />
      <path id="serment-a" d="M236,129 Q597.5,41 959,129" fill="none" />
      <path id="serment-b" d="M236,188 Q597.5,100 959,188" fill="none" />
      <text><textPath href="#serment-a" startOffset="50%" text-anchor="middle">{serment[0]}</textPath></text>
      <text><textPath href="#serment-b" startOffset="50%" text-anchor="middle">{serment[1]}</textPath></text>
    </svg>
  </figure>
{/if}

<Encart>
  <dl>
    {#each lignes as [nom, valeur]}
      <dt>{nom}</dt>
      <dd>{valeur}</dd>
    {/each}
  </dl>
</Encart>

<div>
  <label class="libelle" for="notes">Notes de session</label>
  <ZoneTexte id="notes" maxlength={20000} placeholder="Ce que {prenom} doit retenir…" bind:value={notes} oninput={() => maj({ ...fiche.e, notes })} />
</div>

<style>
  figure {
    margin: 0 -12px;
  }
  figcaption {
    margin: 0 12px 2px;
    text-align: center;
    font-size: 15px;
    color: var(--rubrique);
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    filter: drop-shadow(0 3px 3px rgba(45, 25, 6, 0.45));
  }
  text {
    font: italic 400 41px var(--texte);
    fill: var(--encre);
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px 16px;
    margin: 0;
    font-size: 16.5px;
  }
  dt {
    font: 400 14.5px/1.5 var(--capitales);
    letter-spacing: 0.04em;
    color: var(--rubrique);
  }
  dd {
    margin: 0;
  }
  label {
    display: block;
    margin-bottom: 8px;
  }
</style>
