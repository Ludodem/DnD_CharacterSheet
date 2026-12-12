import type { Personnage } from '../moteur/types';
import korgun from './korgun.json';

/** Les fiches préparées. Une adresse par personnage viendra avec le reste du groupe. */
export const PERSONNAGES: Record<string, Personnage> = {
  korgun: korgun as Personnage,
};
