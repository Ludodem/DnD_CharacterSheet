import type { Personnage } from '../moteur/types';
import korgun from './korgun.json';
import portraitKorgun from './korgun/portrait.jpg';

export interface Fiche {
  personnage: Personnage;
  portrait: string;
}

/** Les fiches préparées, une par joueur. */
export const FICHES: Record<string, Fiche> = {
  korgun: { personnage: korgun as Personnage, portrait: portraitKorgun },
};

export const PERSONNAGES: Record<string, Personnage> = Object.fromEntries(Object.entries(FICHES).map(([id, f]) => [id, f.personnage]));
