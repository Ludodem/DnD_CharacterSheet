<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { annoncer, fermerFeuille, fiche, portraitChoisi, p, restaurer } from '../lib/fiche.svelte';
  import { exporter, importer, nomFichier, type Sauvegarde } from '../moteur/sauvegarde';

  let erreur = $state('');
  let lue = $state<Sauvegarde | null>(null);
  let champ: HTMLInputElement | undefined = $state();

  const jour = (ms: number) => (ms ? new Date(ms).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) : 'date inconnue');

  async function exporterFichier() {
    const maintenant = Date.now();
    const fichier = new File([exporter(p, fiche.e, portraitChoisi(), maintenant)], nomFichier(p, maintenant), { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [fichier] })) {
        await navigator.share({ files: [fichier] });
        fermerFeuille();
        return;
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
    const url = URL.createObjectURL(fichier);
    const lien = document.createElement('a');
    lien.href = url;
    lien.download = fichier.name;
    lien.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    fermerFeuille();
  }

  async function choisir() {
    const f = champ?.files?.[0];
    if (champ) champ.value = '';
    if (!f) return;
    const s = f.size > 8_000_000 ? 'Ce fichier n’est pas une sauvegarde de fiche.' : importer(p, await f.text());
    erreur = typeof s === 'string' ? s : '';
    lue = typeof s === 'string' ? null : s;
  }

  function remplacer() {
    if (!lue) return;
    restaurer(lue.etat, lue.portrait);
    fermerFeuille();
    annoncer('Sauvegarde importée', `Fiche du ${jour(lue.exporteLe)}.`);
  }
</script>

<input bind:this={champ} type="file" accept="application/json,.json" hidden onchange={choisir} />

{#if lue}
  <p>Remplacer la fiche de cet appareil par celle du <b>{jour(lue.exporteLe)}</b> ? {lue.etat.pv} PV, {lue.etat.po} po, {lue.etat.xp} XP.</p>
  <Rangee>
    <Bouton principal etire onclick={remplacer}>Remplacer</Bouton>
    <Bouton etire onclick={() => (lue = null)}>Annuler</Bouton>
  </Rangee>
{:else}
  {#if erreur}<p class="erreur">{erreur}</p>{/if}
  <Rangee>
    <Bouton etire onclick={exporterFichier}>Exporter</Bouton>
    <Bouton etire onclick={() => champ?.click()}>Importer</Bouton>
  </Rangee>
{/if}

<style>
  p {
    margin: 0;
  }
  .erreur {
    color: var(--rubrique);
  }
</style>
