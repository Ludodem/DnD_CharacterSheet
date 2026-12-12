<script lang="ts">
  import FeuilleTexte from '../feuilles/FeuilleTexte.svelte';
  import { fiche, ouvrirFeuille, p } from '../lib/fiche.svelte';
  import { signe, virgule } from '../lib/format';
  import { jetD20 } from '../lib/jets';
  import { attaqueSorts, bonusEffets, CARACS, composantesCompetence, ddSorts, enMetres, maitrise, mod, perceptionPassive, total, vitesseFt } from '../moteur/calculs';
  import { preparerTest } from '../moteur/d20';

  interface Tuile {
    nom: string;
    valeur: string;
    unite?: string;
    releve?: boolean;
    fn?: () => void;
  }

  const e = $derived(fiche.e);
  const tuiles = $derived.by((): Tuile[] => {
    const liste: Tuile[] = [
      { nom: 'Initiative', valeur: signe(mod(p, 'dex')), fn: () => jetD20({ ...preparerTest(p, e, 'dex', 'Initiative'), notes: [] }) },
      { nom: 'Vitesse', valeur: virgule(enMetres(vitesseFt(p, e))), unite: 'm', releve: total(bonusEffets(p, e, 'vitesseFt')) > 0 },
      { nom: 'Maîtrise', valeur: signe(maitrise(p)) },
    ];
    const dd = ddSorts(p);
    if (p.magie && dd != null) {
      const c = p.magie.caracteristique;
      liste.push({
        nom: 'DD des sorts',
        valeur: String(dd),
        fn: () =>
          ouvrirFeuille(`DD de sauvegarde des sorts ${dd}`, FeuilleTexte, {
            lignes: [`8 + maîtrise (${signe(maitrise(p))}) + ${CARACS[c].nom} (${signe(mod(p, c))}). Attaque de sort : ${signe(attaqueSorts(p)!)}.`],
          }),
      });
    }
    const pp = perceptionPassive(p);
    liste.push({
      nom: 'Perc. passive',
      valeur: String(pp),
      fn: () => ouvrirFeuille(`Perception passive ${pp}`, FeuilleTexte, { lignes: [`10 + Perception (${signe(total(composantesCompetence(p, 'perception')))}).`] }),
    });
    return liste;
  });
</script>

<div class="tuiles" class:quatre={tuiles.length === 4}>
  {#each tuiles as t}
    {#snippet contenu()}
      <span class="valeur chiffre">{t.valeur}{#if t.unite}<small> {t.unite}</small>{/if}</span>
      <span class="libelle">{t.nom}</span>
    {/snippet}
    {#if t.fn}
      <button class="tuile" class:releve={t.releve} onclick={t.fn}>{@render contenu()}</button>
    {:else}
      <div class="tuile" class:releve={t.releve}>{@render contenu()}</div>
    {/if}
  {/each}
</div>

<style>
  /* Trois tuiles sur la première rangée, deux plus larges dessous. */
  .tuiles {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 14px 10px;
  }
  .tuile {
    grid-column: span 2;
    display: grid;
    gap: 4px;
    justify-items: center;
    padding: 10px 6px 8px;
    text-align: center;
    border: 1px solid transparent;
    background: rgba(255, 248, 226, 0.52);
    border-image: url(../kit/cadre.webp) 125 / 22px / 6px 4px stretch;
  }
  .tuile:nth-child(n + 4),
  .quatre .tuile {
    grid-column: span 3;
  }
  button.tuile:active {
    transform: translateY(2px);
    background: rgba(255, 250, 234, 0.85);
  }
  .valeur {
    font-size: 25px;
    line-height: 1;
  }
  .valeur small {
    font: 400 15px var(--texte);
    color: var(--sourd);
  }
  .releve .valeur {
    color: var(--rubrique);
  }
</style>
