import { attaqueSorts } from './calculs';
import { lancerD20, type JetD20, type Mode } from './d20';
import { lancerDegats, totalDegats, type GroupeDegats } from './degats';
import type { Rng } from './des';
import type { CompagnonDef, Composante, Etat, Personnage } from './types';

/* Un compagnon invoqué par un sort (la monture de Find Steed) : ses chiffres dépendent du niveau du sort. */

export function defCompagnon(p: Personnage, id: string): CompagnonDef {
  const c = p.compagnons?.find((x) => x.id === id);
  if (!c) throw new Error(`Compagnon inconnu : ${id}`);
  return c;
}

export const caCompagnon = (c: CompagnonDef, niveau: number): number => c.ca.base + c.ca.parNiveau * niveau;
export const pvMaxCompagnon = (c: CompagnonDef, niveau: number): number => c.pv.base + c.pv.parNiveau * niveau;
export const voleCompagnon = (c: CompagnonDef, niveau: number): boolean => c.volDesNiveau != null && niveau >= c.volDesNiveau;

/** Niveau du sort qui l'a invoqué ; s'il n'est pas présent, le niveau de base du sort d'invocation. */
export function niveauCompagnon(p: Personnage, e: Etat, id: string): number {
  return e.compagnons[id]?.niveau ?? p.actions.find((a) => a.invoque === id)?.sort?.niveau ?? 1;
}

/** Fait apparaître le compagnon, frais et dispos. Une nouvelle invocation remplace l'ancienne. */
export function invoquer(p: Personnage, e: Etat, id: string, niveau: number): Etat {
  const c = defCompagnon(p, id);
  return { ...e, compagnons: { ...e.compagnons, [id]: { niveau, pv: pvMaxCompagnon(c, niveau) } } };
}

export function renvoyer(e: Etat, id: string): Etat {
  const { [id]: _, ...reste } = e.compagnons;
  return { ...e, compagnons: reste };
}

/** Dégâts (n > 0) ou soins (n < 0). À 0 PV, le compagnon disparaît. */
export function changerPvCompagnon(p: Personnage, e: Etat, id: string, n: number): { etat: Etat; disparu: boolean } {
  const present = e.compagnons[id];
  if (!present) return { etat: e, disparu: false };
  const pv = Math.min(pvMaxCompagnon(defCompagnon(p, id), present.niveau), Math.max(0, present.pv - n));
  if (pv === 0) return { etat: renvoyer(e, id), disparu: true };
  return { etat: { ...e, compagnons: { ...e.compagnons, [id]: { ...present, pv } } }, disparu: false };
}

export interface AttaqueCompagnon {
  jet: JetD20;
  groupes: GroupeDegats[];
  fixes: Composante[];
  critique: boolean;
}

/** L'attaque du compagnon : bonus d'attaque de sort de son maître, dégâts = dés + niveau du sort. */
export function attaqueCompagnon(rng: Rng, p: Personnage, e: Etat, id: string, demande: Mode = 'n'): AttaqueCompagnon {
  const c = defCompagnon(p, id);
  const jet = lancerD20(rng, { demande, fixes: [{ v: attaqueSorts(p) ?? 0, label: 'attaque de sort' }] });
  return {
    jet,
    groupes: lancerDegats(rng, [{ ...c.attaque.des, label: c.attaque.type }]),
    fixes: [{ v: niveauCompagnon(p, e, id), label: 'niveau du sort' }],
    critique: false,
  };
}

export const degatsCompagnon = (a: AttaqueCompagnon): number => totalDegats(a.groupes, a.fixes, a.critique);
