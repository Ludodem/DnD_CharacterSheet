import { pvMax } from './calculs';
import { tourVierge } from './etat';
import type { Etat, Personnage } from './types';

/**
 * Repos court : chaque ressource récupère ce que prévoit sa fiche (Channel Divinity : +1),
 * les effets prennent fin sauf ceux qui tiennent des heures (Aid), le dé bardique s'efface.
 * L'inspiration héroïque reste.
 */
export function reposCourt(p: Personnage, e: Etat): Etat {
  const effets = e.effets.filter((id) => p.effets[id]?.persisteReposCourt);
  const ressources = { ...e.ressources };
  for (const r of p.ressources) {
    if (r.reposCourt == null) continue;
    ressources[r.id] = r.reposCourt === 'tout' ? r.max : Math.min(r.max, (ressources[r.id] ?? 0) + r.reposCourt);
  }
  const etat: Etat = {
    ...e,
    effets,
    concentration: e.concentration && effets.includes(e.concentration) ? e.concentration : null,
    ressources,
    bardique: 0,
    tour: tourVierge(),
  };
  return { ...etat, pv: Math.min(etat.pv, pvMax(p, etat)) };
}

/** Repos long : tout est restauré, tous les effets prennent fin. L'inspiration héroïque reste. */
export function reposLong(p: Personnage, e: Etat): Etat {
  return {
    ...e,
    pv: p.pvMax,
    pvTemp: 0,
    desDeVie: p.identite.niveau,
    ressources: Object.fromEntries(p.ressources.map((r) => [r.id, r.max])),
    effets: [],
    concentration: null,
    bardique: 0,
    mortReussites: 0,
    mortEchecs: 0,
    tour: tourVierge(),
  };
}
