import { pvMax } from './calculs';
import { marquer } from './tour';
import type { ActionDef, Des, Etat, Personnage } from './types';

export function action(p: Personnage, id: string): ActionDef {
  const a = p.actions.find((x) => x.id === id);
  if (!a) throw new Error(`Action inconnue : ${id}`);
  return a;
}

export const reste = (e: Etat, ressource: string): number => e.ressources[ressource] ?? 0;

export function depenser(e: Etat, ressource: string, n: number): Etat | null {
  if (n < 0 || reste(e, ressource) < n) return null;
  return { ...e, ressources: { ...e.ressources, [ressource]: reste(e, ressource) - n } };
}

/** Règle la valeur d'une ressource à la main (pastilles, +/−), bornée à son maximum. */
export function fixerRessource(p: Personnage, e: Etat, ressource: string, n: number): Etat {
  const def = p.ressources.find((r) => r.id === ressource);
  if (!def) return e;
  return { ...e, ressources: { ...e.ressources, [ressource]: Math.min(def.max, Math.max(0, Math.round(n))) } };
}

// ---------- Coût des sorts ----------

export function coutSort(p: Personnage, niveau: number): number {
  const c = p.magie?.coutParNiveau[String(niveau)];
  if (c == null) throw new Error(`Pas de coût pour un sort de niveau ${niveau}`);
  return c;
}

export const gratuitDisponible = (e: Etat, a: ActionDef): boolean => !!a.gratuit && reste(e, a.gratuit) > 0;

/** Niveaux auxquels le sort peut être lancé. */
export function niveauxPossibles(p: Personnage, a: ActionDef): number[] {
  if (!a.sort || !p.magie) return [];
  if (!a.sort.surclassable) return [a.sort.niveau];
  return Array.from({ length: p.magie.niveauMax - a.sort.niveau + 1 }, (_, i) => a.sort!.niveau + i);
}

export type Paiement = 'auto' | 'gratuit' | 'points';

export function peutPayer(p: Personnage, e: Etat, a: ActionDef, niveau = a.sort?.niveau, mode: Paiement = 'auto'): boolean {
  if (!a.sort) return a.cout ? reste(e, a.cout.ressource) >= a.cout.n : true;
  const gratuit = gratuitDisponible(e, a);
  const points = !!p.magie && reste(e, p.magie.ressource) >= coutSort(p, niveau!);
  return mode === 'gratuit' ? gratuit : mode === 'points' ? points : gratuit || points;
}

export interface Paye {
  etat: Etat;
  /** Vrai si l'utilisation gratuite a été consommée. */
  gratuit: boolean;
  /** Niveau auquel le sort est lancé (niveau de base si gratuit). */
  niveau: number | null;
}

/**
 * Paie une action. Gratuit d'abord : en mode auto, l'utilisation gratuite passe avant les points de sort,
 * et le sort part alors à son niveau de base.
 */
export function payer(p: Personnage, e: Etat, a: ActionDef, niveau = a.sort?.niveau, mode: Paiement = 'auto'): Paye | null {
  if (!a.sort) {
    if (!a.cout) return { etat: e, gratuit: false, niveau: null };
    const etat = depenser(e, a.cout.ressource, a.cout.n);
    return etat && { etat, gratuit: false, niveau: null };
  }
  if (mode !== 'points' && gratuitDisponible(e, a)) {
    return { etat: depenser(e, a.gratuit!, 1)!, gratuit: true, niveau: a.sort.niveau };
  }
  if (mode === 'gratuit' || !p.magie) return null;
  const etat = depenser(e, p.magie.ressource, coutSort(p, niveau!));
  return etat && { etat, gratuit: false, niveau: niveau! };
}

// ---------- Effets ----------

/**
 * Active un effet. Un seul sort de concentration : le nouveau remplace l'ancien (`remplace` le signale).
 * Un effet qui augmente les PV maximum augmente aussi les PV actuels (Aid).
 */
export function demarrerEffet(p: Personnage, e: Etat, id: string): { etat: Etat; remplace: string | null } {
  const def = p.effets[id];
  if (!def) throw new Error(`Effet inconnu : ${id}`);
  let etat = e;
  let remplace: string | null = null;
  if (def.concentration && e.concentration && e.concentration !== id) {
    remplace = e.concentration;
    etat = terminerEffet(p, etat, e.concentration);
  }
  for (const autre of def.exclut ?? []) etat = terminerEffet(p, etat, autre);
  const dejaActif = etat.effets.includes(id);
  etat = { ...etat, effets: dejaActif ? etat.effets : [...etat.effets, id], concentration: def.concentration ? id : etat.concentration };
  if (!dejaActif) {
    const gain = (def.mods ?? []).reduce((s, m) => s + (m.cible === 'pvMax' ? m.valeur : 0), 0);
    if (gain) etat = { ...etat, pv: Math.min(pvMax(p, etat), etat.pv + gain) };
  }
  return { etat, remplace };
}

export function terminerEffet(p: Personnage, e: Etat, id: string): Etat {
  if (!e.effets.includes(id)) return e;
  const etat = { ...e, effets: e.effets.filter((x) => x !== id), concentration: e.concentration === id ? null : e.concentration };
  return { ...etat, pv: Math.min(etat.pv, pvMax(p, etat)) };
}

/** L'effet de cette action est en cours (sur soi ou sur un allié). */
export function effetEnCours(e: Etat, a: ActionDef): string | null {
  if (a.effet && e.effets.includes(a.effet)) return a.effet;
  if (a.effetSurAllie && e.effets.includes(a.effetSurAllie)) return a.effetSurAllie;
  return null;
}

// ---------- Utiliser une action ----------

export interface Utilisation {
  etat: Etat;
  gratuit: boolean;
  niveau: number | null;
  /** Effet activé, s'il y en a un. */
  effet: string | null;
  /** Sort de concentration interrompu par celui-ci. */
  remplace: string | null;
}

/**
 * Dépense le coût d'une action, coche le jeton du tour et active son effet.
 * Rend null si elle ne peut pas être payée. Les attaques, les smites sur une attaque,
 * les soins de réserve et les réductions de dégâts ont leur propre fonction.
 */
export function utiliser(
  p: Personnage,
  e: Etat,
  id: string,
  o: { niveau?: number; mode?: Paiement; allie?: boolean } = {},
): Utilisation | null {
  const a = action(p, id);
  const paye = payer(p, e, a, o.niveau ?? a.sort?.niveau, o.mode ?? 'auto');
  if (!paye) return null;
  let etat = marquer(paye.etat, a.groupe);
  const effet = o.allie && a.effetSurAllie !== undefined ? a.effetSurAllie : (a.effet ?? null);
  let remplace: string | null = null;
  if (effet) ({ etat, remplace } = demarrerEffet(p, etat, effet));
  return { etat, gratuit: paye.gratuit, niveau: paye.niveau, effet, remplace };
}

/** Dés d'un smite lancé à ce niveau : +1 dé par niveau au-dessus du niveau de base. */
export function desSmite(a: ActionDef, niveau: number): Des & { label: string } {
  if (!a.smite || !a.sort) throw new Error(`${a.id} n'est pas un smite`);
  return { n: a.smite.des.n + (niveau - a.sort.niveau), d: a.smite.des.d, label: a.smite.type };
}
