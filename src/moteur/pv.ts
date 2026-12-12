import { action, depenser, terminerEffet } from './actions';
import { composantesSauvegarde, desEffets, mod, pvMax } from './calculs';
import type { JetPrepare } from './d20';
import { lancer, somme, type Rng } from './des';
import { marquer } from './tour';
import type { Etat, Personnage } from './types';

export interface Blessure {
  etat: Etat;
  /** Sort sur lequel le personnage se concentrait avant les dégâts. */
  concentration: string | null;
  /** Le personnage vient de tomber à 0 PV. */
  tombe: boolean;
  /** Dégâts au-delà de ce qu'il restait de PV : perdus, ils ne se « remboursent » pas. */
  exces: number;
}

/** Dégâts subis : les PV temporaires d'abord. À 0 PV, la concentration tombe. */
export function subirDegats(p: Personnage, e: Etat, n: number): Blessure {
  if (n <= 0) return { etat: e, concentration: e.concentration, tombe: false, exces: 0 };
  const temp = Math.min(e.pvTemp, n);
  let etat: Etat = { ...e, pvTemp: e.pvTemp - temp, pv: Math.max(0, e.pv - (n - temp)) };
  const tombe = e.pv > 0 && etat.pv === 0;
  if (etat.pv === 0 && etat.concentration) etat = terminerEffet(p, etat, etat.concentration);
  return { etat, concentration: e.concentration, tombe, exces: Math.max(0, n - temp - e.pv) };
}

/** Soins. Se relever de 0 PV efface les sauvegardes contre la mort. `rendu` = PV réellement regagnés. */
export function soigner(p: Personnage, e: Etat, n: number): { etat: Etat; rendu: number } {
  if (n <= 0) return { etat: e, rendu: 0 };
  const pv = Math.min(pvMax(p, e), e.pv + n);
  const etat = { ...e, pv, ...(e.pv === 0 ? { mortReussites: 0, mortEchecs: 0 } : {}) };
  return { etat, rendu: pv - e.pv };
}

export const fixerPvTemp = (e: Etat, n: number): Etat => ({ ...e, pvTemp: Math.max(0, Math.round(n)) });

// ---------- Concentration ----------

/** DD = 10 ou la moitié des dégâts, le plus grand des deux (30 au plus). */
export const ddConcentration = (degats: number): number => Math.min(30, Math.max(10, Math.floor(degats / 2)));

/** La sauvegarde de concentration est due si le sort tenait avant les dégâts et tient toujours. */
export function concentrationMenacee(e: Etat, b: Blessure, degats: number): boolean {
  return degats > 0 && !!b.concentration && e.concentration === b.concentration;
}

export function preparerConcentration(p: Personnage, e: Etat, degats: number): JetPrepare & { dd: number } {
  return {
    titre: 'Concentration · sauvegarde de CON',
    fixes: composantesSauvegarde(p, 'con'),
    des: desEffets(p, e, 'sauvegarde'),
    regles: {},
    notes: [],
    dd: ddConcentration(degats),
  };
}

export function perdreConcentration(p: Personnage, e: Etat): Etat {
  return e.concentration ? terminerEffet(p, e, e.concentration) : e;
}

// ---------- Réduction de dégâts (Stone's Endurance) ----------

export interface Reduction {
  etat: Etat;
  de: number[];
  /** Dégâts effectivement annulés. */
  reduction: number;
  /** Dégâts restant après réduction : sert à recalculer le DD de concentration. */
  degatsRestants: number;
}

/**
 * Réduit des dégâts déjà retirés des PV : la part annulée est rendue, une fois déduit l'excès
 * (un coup de 70 sur 62 PV réduit de 8 laisse toujours à 0).
 * Dépense la ressource de l'action et prend la réaction.
 */
export function reduireDegats(rng: Rng, p: Personnage, e: Etat, idAction: string, degats: number, exces = 0): Reduction | null {
  const a = action(p, idAction);
  if (!a.reduction || !a.cout) return null;
  const paye = depenser(e, a.cout.ressource, a.cout.n);
  if (!paye) return null;
  const de = lancer(rng, a.reduction.des);
  const reduction = Math.max(0, Math.min(degats, somme(de) + mod(p, a.reduction.carac)));
  const { etat } = soigner(p, marquer(paye, a.groupe), reduction - exces);
  return { etat, de, reduction, degatsRestants: degats - reduction };
}

// ---------- Sauvegardes contre la mort ----------

export type IssueMort = 'releve' | 'reussite' | 'stabilise' | 'echec' | 'deuxEchecs' | 'mort';

/** 1 naturel = deux échecs ; 20 naturel = le personnage se relève avec 1 PV. */
export function sauvegardeMort(rng: Rng, e: Etat): { etat: Etat; d20: number; issue: IssueMort } | null {
  if (e.pv > 0 || e.mortReussites >= 3 || e.mortEchecs >= 3) return null;
  const d20 = rng(20);
  if (d20 === 20) return { etat: { ...e, pv: 1, mortReussites: 0, mortEchecs: 0 }, d20, issue: 'releve' };
  if (d20 >= 10) {
    const n = e.mortReussites + 1;
    return { etat: { ...e, mortReussites: n }, d20, issue: n >= 3 ? 'stabilise' : 'reussite' };
  }
  const n = Math.min(3, e.mortEchecs + (d20 === 1 ? 2 : 1));
  return { etat: { ...e, mortEchecs: n }, d20, issue: n >= 3 ? 'mort' : d20 === 1 ? 'deuxEchecs' : 'echec' };
}

// ---------- Dés de vie ----------

/** Dépense un dé de vie : dé + CON, au moins 1 PV. */
export function lancerDeDeVie(rng: Rng, p: Personnage, e: Etat): { etat: Etat; de: number; total: number; rendu: number } | null {
  if (e.desDeVie <= 0) return null;
  const de = rng(p.deDeVie);
  const total = Math.max(1, de + mod(p, 'con'));
  const { etat, rendu } = soigner(p, { ...e, desDeVie: e.desDeVie - 1 }, total);
  return { etat, de, total, rendu };
}

// ---------- Soins puisés dans une réserve (Lay on Hands) ----------

/** Puise n points dans la réserve. Sur soi, les PV sont rendus ; sur un allié, seule la réserve baisse. */
export function soinReserve(p: Personnage, e: Etat, idAction: string, n: number, surSoi: boolean): { etat: Etat; rendu: number } | null {
  const a = action(p, idAction);
  if (!a.soinReserve || !a.cout || n <= 0) return null;
  const paye = depenser(e, a.cout.ressource, n);
  if (!paye) return null;
  const marque = marquer(paye, a.groupe);
  return surSoi ? soigner(p, marque, n) : { etat: marque, rendu: n };
}
