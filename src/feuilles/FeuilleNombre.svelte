<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import ChampNombre from '../composants/ChampNombre.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { fermerFeuille } from '../lib/fiche.svelte';
  import { borner } from '../lib/format';

  let { valeur, max, titre, ok }: { valeur: number; max: number; titre: string; ok: (n: number) => void } = $props();
  // svelte-ignore state_referenced_locally
  let saisie = $state(String(valeur));

  function valider() {
    ok(borner(parseInt(saisie, 10) || 0, 0, max));
    fermerFeuille();
  }
</script>

<ChampNombre {max} aria-label={titre} bind:value={saisie} onkeydown={(e) => e.key === 'Enter' && valider()} />
<Rangee>
  <Bouton principal etire onclick={valider}>Enregistrer</Bouton>
  <Bouton etire onclick={fermerFeuille}>Annuler</Bouton>
</Rangee>
