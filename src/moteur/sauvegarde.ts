import { normaliser } from './etat';
import type { Etat, Personnage } from './types';

/* Le fichier de sauvegarde : l'état d'un personnage, à transporter d'un appareil à l'autre. */

const FORMAT = 'fiche-dnd';

export interface Sauvegarde {
  etat: Etat;
  /** Illustration choisie par le joueur, s'il y en a une. */
  portrait: string | null;
  /** Date de l'export (ms). */
  exporteLe: number;
}

export function exporter(p: Personnage, e: Etat, portrait: string | null, maintenant: number): string {
  return JSON.stringify({ format: FORMAT, v: 1, personnage: p.id, nom: p.identite.nom, exporteLe: maintenant, etat: e, portrait });
}

/** Lit un fichier de sauvegarde. Renvoie une phrase d'erreur s'il n'est pas utilisable. */
export function importer(p: Personnage, texte: string): Sauvegarde | string {
  let d: unknown;
  try {
    d = JSON.parse(texte);
  } catch {
    return 'Ce fichier n’est pas une sauvegarde de fiche.';
  }
  if (!d || typeof d !== 'object') return 'Ce fichier n’est pas une sauvegarde de fiche.';
  const s = d as Record<string, unknown>;
  if (s.format !== FORMAT || !s.etat || typeof s.etat !== 'object') return 'Ce fichier n’est pas une sauvegarde de fiche.';
  if (s.personnage !== p.id) return `Cette sauvegarde est celle de ${typeof s.nom === 'string' ? s.nom.slice(0, 60) : 'un autre personnage'}.`;
  const portrait = typeof s.portrait === 'string' && s.portrait.startsWith('data:image/') ? s.portrait : null;
  return { etat: normaliser(p, s.etat), portrait, exporteLe: typeof s.exporteLe === 'number' ? s.exporteLe : 0 };
}

export const nomFichier = (p: Personnage, maintenant: number): string =>
  `${p.id}-${new Date(maintenant).toISOString().slice(0, 10)}.json`;
