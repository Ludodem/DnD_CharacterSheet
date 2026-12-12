import { lancer, somme, type Rng } from './des';
import type { Composante, Des } from './types';

/** Un groupe de dés de dégâts déjà lancé. */
export interface GroupeDegats extends Des {
  label?: string;
  r: number[];
}

export function lancerDegats(rng: Rng, groupes: (Des & { label?: string })[]): GroupeDegats[] {
  return groupes.map((g) => ({ ...g, r: lancer(rng, g) }));
}

/**
 * Total des dégâts.
 * Critique de la table : chaque groupe de dés compte son maximum EN PLUS du jet déjà fait,
 * puis les bonus fixes une seule fois. 1d8 + 1d4 + 7 devient 8 + 4 + 7 + 1d8 + 1d4.
 * Passer un résultat en critique ne relance donc rien.
 */
export function totalDegats(groupes: GroupeDegats[], fixes: Composante[] = [], critique = false): number {
  let t = fixes.reduce((s, f) => s + f.v, 0);
  for (const g of groupes) t += somme(g.r) + (critique ? g.n * g.d : 0);
  return t;
}
