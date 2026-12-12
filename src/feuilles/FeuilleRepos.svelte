<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { annoncer, fermerFeuille, fiche, maj, p, prenom } from '../lib/fiche.svelte';
  import { reste } from '../moteur/actions';
  import { reposCourt, reposLong } from '../moteur/repos';

  let { long }: { long: boolean } = $props();

  const rendues = p.ressources.filter((r) => r.reposCourt != null);
  const persistants = Object.values(p.effets).filter((ef) => ef.persisteReposCourt).map((ef) => ef.nom);
  const texteCourt = [
    rendues.length ? `Rend ${rendues.map((r) => (r.reposCourt === 'tout' ? `tout ${r.nom}` : `${r.reposCourt} utilisation de ${r.nom}`)).join(', ')} et met` : 'Met',
    ` fin aux effets actifs${persistants.length ? `, sauf ${persistants.join(', ')}` : ''}. Pour récupérer des PV, dépense des dés de vie depuis leur ligne.`,
  ].join('');

  function confirmer() {
    maj(long ? reposLong(p, fiche.e) : reposCourt(p, fiche.e));
    fermerFeuille();
    if (long) annoncer('Repos long', `${prenom} est frais et dispos.`);
    else annoncer('Repos court', rendues.map((r) => `${r.nom} : ${reste(fiche.e, r.id)} / ${r.max}.`).join(' ') || 'Les effets actifs ont pris fin.');
  }
</script>

<p>
  {long ? 'Remet à fond les points de vie, les dés de vie et toutes les ressources, utilisations gratuites comprises. Met fin aux effets actifs.' : texteCourt}
</p>
<Rangee>
  <Bouton principal etire onclick={confirmer}>Confirmer</Bouton>
  <Bouton etire onclick={fermerFeuille}>Annuler</Bouton>
</Rangee>
