import { avantageEffets, classeArmure, COMPETENCES, composantesCompetence, composantesSauvegarde, composantesTest, desEffets } from './calculs';
import type { Rng } from './des';
import type { Carac, CleJet, Composante, DeBonus, Etat, Personnage } from './types';

/** n = normal, a = avantage, d = désavantage. */
export type Mode = 'n' | 'a' | 'd';

export interface ReglesJet {
  /** Raison d'un avantage automatique (« Large Form »). */
  avantage?: string | null;
  /** Raison d'un désavantage automatique (« armure lourde »). */
  desavantage?: string | null;
}

export interface JetD20 {
  /** Les deux d20 sont toujours lancés ; `a` est le premier dé, celui qu'on garde en jet normal. */
  a: number;
  b: number;
  mode: Mode;
  /** Le mode vient d'une règle automatique et non du joueur : il peut être ignoré depuis le résultat. */
  force: boolean;
  /** Phrase expliquant le mode retenu, ou null. */
  note: string | null;
  fixes: Composante[];
  des: (DeBonus & { v: number })[];
}

/** Combine la bascule du joueur (Dés./Ava.) et les règles automatiques. Avantage et désavantage s'annulent. */
export function resoudreMode(demande: Mode, regles: ReglesJet = {}): { mode: Mode; force: boolean; note: string | null } {
  const adv = demande === 'a' || !!regles.avantage;
  const dis = demande === 'd' || !!regles.desavantage;
  if (adv && dis) {
    const raison = regles.desavantage ?? regles.avantage;
    return { mode: 'n', force: false, note: `Avantage et désavantage s’annulent${raison ? ` (${raison})` : ''}.` };
  }
  if (dis) {
    const force = demande !== 'd';
    return { mode: 'd', force, note: force ? `Désavantage appliqué : ${regles.desavantage}.` : null };
  }
  if (adv) {
    const force = demande !== 'a';
    return { mode: 'a', force, note: force ? `Avantage appliqué : ${regles.avantage}.` : null };
  }
  return { mode: 'n', force: false, note: null };
}

export function lancerD20(
  rng: Rng,
  o: { demande?: Mode; regles?: ReglesJet; fixes?: Composante[]; des?: DeBonus[] } = {},
): JetD20 {
  const a = rng(20);
  const b = rng(20);
  const m = resoudreMode(o.demande ?? 'n', o.regles);
  return { a, b, ...m, fixes: o.fixes ?? [], des: (o.des ?? []).map((x) => ({ ...x, v: rng(x.d) })) };
}

/** Le dé retenu. */
export function naturel(j: JetD20): number {
  return j.mode === 'a' ? Math.max(j.a, j.b) : j.mode === 'd' ? Math.min(j.a, j.b) : j.a;
}

/** Le dé écarté, en avantage ou désavantage. */
export function ecarte(j: JetD20): number | null {
  if (j.mode === 'n') return null;
  return naturel(j) === j.a ? j.b : j.a;
}

export function totalD20(j: JetD20): number {
  return naturel(j) + j.fixes.reduce((s, f) => s + f.v, 0) + j.des.reduce((s, d) => s + d.v, 0);
}

/** Annule un avantage ou désavantage automatique sans relancer : on garde le premier dé. */
export function ignorerModeForce(j: JetD20): JetD20 {
  return j.force ? { ...j, mode: 'n', force: false, note: null } : j;
}

/** Ajoute un dé au total (inspiration bardique). */
export function ajouterDe(j: JetD20, rng: Rng, de: DeBonus): JetD20 {
  return { ...j, des: [...j.des, { ...de, v: rng(de.d) }] };
}

// ---------- Préparation des jets de la fiche ----------

export interface JetPrepare {
  titre: string;
  fixes: Composante[];
  des: DeBonus[];
  regles: ReglesJet;
  /** Rappels à afficher sur le résultat. */
  notes: string[];
}

function rappels(p: Personnage, cles: CleJet[]): string[] {
  return p.rappels.filter((r) => r.sur.some((s) => cles.includes(s))).map((r) => r.texte);
}

export function preparerTest(p: Personnage, e: Etat, c: Carac, titre: string): JetPrepare {
  const cles = [`test:${c}`];
  return { titre, fixes: composantesTest(p, c), des: [], regles: { avantage: avantageEffets(p, e, cles) }, notes: rappels(p, cles) };
}

export function preparerSauvegarde(p: Personnage, e: Etat, c: Carac, titre: string): JetPrepare {
  const cles = [`sauvegarde:${c}`];
  return {
    titre,
    fixes: composantesSauvegarde(p, c),
    des: desEffets(p, e, 'sauvegarde'),
    regles: { avantage: avantageEffets(p, e, cles) },
    notes: rappels(p, cles),
  };
}

export function preparerCompetence(p: Personnage, e: Etat, id: string): JetPrepare {
  const comp = COMPETENCES.find((c) => c.id === id);
  if (!comp) throw new Error(`Compétence inconnue : ${id}`);
  const cles = [`competence:${id}`];
  return {
    titre: comp.nom,
    fixes: composantesCompetence(p, id),
    des: [],
    regles: {
      avantage: avantageEffets(p, e, cles),
      desavantage: id === 'stealth' ? classeArmure(p, e).desavantageDiscretion : null,
    },
    notes: rappels(p, cles),
  };
}

export function lancerPrepare(rng: Rng, jet: JetPrepare, demande: Mode = 'n'): JetD20 {
  return lancerD20(rng, { demande, regles: jet.regles, fixes: jet.fixes, des: jet.des });
}
