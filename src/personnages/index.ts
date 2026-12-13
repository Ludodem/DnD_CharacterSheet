import type { Personnage } from '../moteur/types';
import korgun from './korgun.json';
import portraitKorgun from './korgun/portrait.jpg';
import valdyr from './korgun/valdyr.jpg';

export interface Fiche {
  personnage: Personnage;
  portrait: string;
  /** Illustrations des compagnons, par id. */
  compagnons?: Record<string, string>;
}

/** Les fiches préparées, une par joueur. */
export const FICHES: Record<string, Fiche> = {
  korgun: { personnage: korgun as Personnage, portrait: portraitKorgun, compagnons: { valdyr } },
};

export const PERSONNAGES: Record<string, Personnage> = Object.fromEntries(Object.entries(FICHES).map(([id, f]) => [id, f.personnage]));

const CLE_DERNIERE = 'fiche.derniere';

/**
 * La fiche à ouvrir : celle de l'adresse (#korgun), sinon la dernière ouverte sur cet appareil,
 * sinon l'unique fiche. Null s'il faut laisser choisir.
 */
export function ficheDemandee(hash: string, lireDerniere: () => string | null): string | null {
  const demandee = hash.replace(/^#/, '');
  if (FICHES[demandee]) return demandee;
  if (demandee) return null;
  const derniere = lireDerniere();
  if (derniere && FICHES[derniere]) return derniere;
  const ids = Object.keys(FICHES);
  return ids.length === 1 ? ids[0] : null;
}

export function lireDerniere(): string | null {
  try {
    return localStorage.getItem(CLE_DERNIERE);
  } catch {
    return null;
  }
}

export function retenirDerniere(id: string): void {
  try {
    localStorage.setItem(CLE_DERNIERE, id);
  } catch {
    /* sans importance */
  }
}
