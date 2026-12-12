import { etatInitial } from '../src/moteur/etat';
import type { Etat, Personnage } from '../src/moteur/types';
import { PERSONNAGES } from '../src/personnages';

export const korgun: Personnage = PERSONNAGES.korgun;
export const frais = (): Etat => etatInitial(korgun);
export const formule = (cs: { v: number; label: string }[]): string => cs.map((c) => `${c.v} ${c.label}`).join(' + ');
