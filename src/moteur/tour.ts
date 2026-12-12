import { tourVierge } from './etat';
import type { Economie, Etat, Groupe, Personnage } from './types';

/*
 * Suivi du tour, version légère : trois jetons (action, action bonus, réaction) que les actions
 * cochent toutes seules. Rien n'est bloqué : le joueur peut décocher un jeton à la main.
 */

export const nouveauTour = (e: Etat): Etat => ({ ...e, tour: tourVierge() });

export function marquer(e: Etat, groupe: Groupe): Etat {
  return groupe === 'passive' ? e : { ...e, tour: { ...e.tour, [groupe]: true } };
}

/** Bascule manuelle d'un jeton. Décocher l'action remet le compte d'attaques à zéro. */
export function basculer(e: Etat, jeton: Economie): Etat {
  const tour = { ...e.tour, [jeton]: !e.tour[jeton] };
  if (jeton === 'action' && !tour.action) tour.attaques = 0;
  return { ...e, tour };
}

/** Une attaque d'arme : celles de l'action Attaque sont comptées (Extra Attack). */
export function noterAttaque(e: Etat, economie: Economie): Etat {
  if (economie !== 'action') return marquer(e, economie);
  return { ...e, tour: { ...e.tour, action: true, attaques: e.tour.attaques + 1 } };
}

/** Attaques restantes avec l'action Attaque de ce tour. */
export function attaquesRestantes(p: Personnage, e: Etat): number {
  return Math.max(0, p.attaquesParAction - e.tour.attaques);
}
