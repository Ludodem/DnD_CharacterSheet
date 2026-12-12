<script lang="ts">
  import { attaquesDisponibles, resumeAttaque } from './moteur/attaques';
  import { classeArmure, ddSorts, enMetres, perceptionPassive, pvMax, vitesseFt } from './moteur/calculs';
  import { etatInitial } from './moteur/etat';
  import { PERSONNAGES } from './personnages';

  // Page provisoire : prouve que la fiche se calcule depuis le fichier du personnage.
  // L'interface du grimoire arrive à l'étape suivante.
  const p = PERSONNAGES.korgun;
  const e = etatInitial(p);
  const signe = (n: number) => (n < 0 ? '−' : '+') + Math.abs(n);
</script>

<main>
  <h1>{p.identite.nom}</h1>
  <p>{p.identite.classe} {p.identite.niveau} · {p.identite.espece}</p>
  <ul>
    <li>PV {e.pv} / {pvMax(p, e)}</li>
    <li>CA {classeArmure(p, e).total}</li>
    <li>Vitesse {String(enMetres(vitesseFt(p, e))).replace('.', ',')} m</li>
    <li>DD des sorts {ddSorts(p)}</li>
    <li>Perception passive {perceptionPassive(p)}</li>
    {#each attaquesDisponibles(p, e) as a (a.id)}
      {@const r = resumeAttaque(p, e, a)}
      <li>{a.nom} : {signe(r.bonus)}, {a.de.n}d{a.de.d}+{r.bonusDegats}</li>
    {/each}
  </ul>
</main>
