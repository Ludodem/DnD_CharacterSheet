<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import ZoneTexte from '../composants/ZoneTexte.svelte';
  import { fermerFeuille, fiche, maj, prenom } from '../lib/fiche.svelte';
  import { TYPES_OBJET } from '../lib/format';
  import { equiper, lier, modifierObjet, nombreLies, supprimerObjet } from '../moteur/equipement';
  import { MAX_LIES } from '../moteur/etat';

  let { id }: { id: string } = $props();
  const o = $derived(fiche.e.objets.find((x) => x.id === id));
  const complet = $derived(nombreLies(fiche.e) >= MAX_LIES);
  let arme = $state(false);

  // svelte-ignore state_referenced_locally
  let nom = $state(o?.nom ?? '');
  // svelte-ignore state_referenced_locally
  let desc = $state(o?.desc ?? '');

  function puis(e: typeof fiche.e | null) {
    if (e) maj(e);
    fermerFeuille();
  }

  function supprimer() {
    if (!arme) return void (arme = true);
    puis(supprimerObjet(fiche.e, id));
  }
</script>

{#if o}
  <p class="etat">{TYPES_OBJET[o.type]}{o.equipe ? ' · équipé' : ' · dans le sac'}{o.lie ? ' · lié' : ''}</p>
  <label class="libelle" for="objet-desc">Description</label>
  <ZoneTexte id="objet-desc" --zone-h="140px" maxlength={2000} placeholder="Description, effets, charges…" bind:value={desc} oninput={() => maj(modifierObjet(fiche.e, id, { desc }))} />
  <label class="libelle" for="objet-nom">Nom</label>
  <input id="objet-nom" type="text" maxlength="60" bind:value={nom} oninput={() => maj(modifierObjet(fiche.e, id, { nom }))} />
  <Rangee>
    <Bouton principal etire onclick={() => puis(equiper(fiche.e, id, !o.equipe))}>{o.equipe ? 'Ranger dans le sac' : 'Équiper'}</Bouton>
    <Bouton etire disabled={!o.lie && complet} onclick={() => puis(lier(fiche.e, id, !o.lie))}>
      {o.lie ? 'Délier' : complet ? `${MAX_LIES} objets déjà liés` : `Lier à ${prenom}`}
    </Bouton>
  </Rangee>
  <Bouton ton="mauvais" onclick={supprimer}>{arme ? 'Confirmer la suppression' : 'Supprimer l’objet'}</Bouton>
{/if}

<style>
  .etat {
    font-size: 15px;
    font-style: italic;
    color: var(--sourd);
  }
  input {
    width: 100%;
    padding: 8px 12px;
    font: 700 18px/1.3 var(--texte);
    color: inherit;
    background: var(--velin);
    border: 1px solid var(--regle);
    border-radius: 4px;
  }
</style>
