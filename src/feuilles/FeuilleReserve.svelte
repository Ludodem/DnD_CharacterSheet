<script lang="ts">
  import Bouton from '../composants/Bouton.svelte';
  import Rangee from '../composants/Rangee.svelte';
  import { annoncer, fermerFeuille, fiche, maj, p, prenom } from '../lib/fiche.svelte';
  import { borner } from '../lib/format';
  import { action, depenser, reste } from '../moteur/actions';
  import { pvMax } from '../moteur/calculs';
  import { soinReserve } from '../moteur/pv';
  import { marquer } from '../moteur/tour';

  /* Soins puisés dans une réserve (Lay on Hands). */
  let { id }: { id: string } = $props();
  const a = $derived(action(p, id));
  const def = $derived(p.ressources.find((r) => r.id === a.cout!.ressource)!);
  const dispo = $derived(reste(fiche.e, def.id));
  const GROUPES = { action: 'Action', bonus: 'Action bonus', reaction: 'Réaction', passive: 'Passif' };

  // svelte-ignore state_referenced_locally
  let n = $state(Math.min(5, dispo));
  const regler = (x: number) => (n = borner(x, 0, dispo));
  const bilan = () => `Réserve : ${reste(fiche.e, def.id)} / ${def.max}.`;

  function soigner(surSoi: boolean) {
    const r = soinReserve(p, fiche.e, id, n, surSoi);
    if (!r) return;
    maj(r.etat);
    fermerFeuille();
    annoncer(a.nom, `${surSoi ? `${prenom} récupère ${r.rendu} PV` : `${n} PV rendus à un allié`}. ${bilan()}`);
  }

  function autre(u: { nom: string; n: number }) {
    const etat = depenser(fiche.e, def.id, u.n);
    if (!etat) return;
    maj(marquer(etat, a.groupe));
    fermerFeuille();
    annoncer(a.nom, `${u.nom}. ${bilan()}`);
  }
</script>

<p class="discret">Réserve : {dispo} / {def.max}. {GROUPES[a.groupe]}{a.precision ? `, ${a.precision.toLowerCase()}` : ''}.</p>
<div class="reglage">
  <Bouton --bouton-l="56px" --bouton-taille="24px" aria-label="Moins" onclick={() => regler(n - 1)}>−</Bouton>
  <b class="chiffre">{n}</b>
  <Bouton --bouton-l="56px" --bouton-taille="24px" aria-label="Plus" onclick={() => regler(n + 1)}>+</Bouton>
</div>
<Rangee>
  {#each [5, 10] as q}<Bouton etire onclick={() => regler(q)}>{q}</Bouton>{/each}
  <Bouton etire onclick={() => regler(pvMax(p, fiche.e) - fiche.e.pv)}>Ce qu’il me manque</Bouton>
  <Bouton etire onclick={() => regler(dispo)}>Tout</Bouton>
</Rangee>
<Rangee>
  <Bouton principal etire disabled={!n} onclick={() => soigner(true)}>Me soigner</Bouton>
  <Bouton etire disabled={!n} onclick={() => soigner(false)}>Soigner un allié</Bouton>
</Rangee>
{#each a.autresUsages ?? [] as u}
  <Rangee>
    <Bouton etire disabled={dispo < u.n} onclick={() => autre(u)}>{u.nom} · {u.n} points</Bouton>
  </Rangee>
{/each}

<style>
  .reglage {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
  }
  .reglage b {
    min-width: 76px;
    text-align: center;
    font-size: 46px;
    color: var(--rubrique);
  }
</style>
