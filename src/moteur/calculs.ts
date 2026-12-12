import type { Carac, CleJet, Composante, DeBonus, EffetDef, Etat, Modificateur, ObjetDef, Personnage } from './types';

export const CARACS: Record<Carac, { abrege: string; nom: string }> = {
  str: { abrege: 'STR', nom: 'Strength' },
  dex: { abrege: 'DEX', nom: 'Dexterity' },
  con: { abrege: 'CON', nom: 'Constitution' },
  int: { abrege: 'INT', nom: 'Intelligence' },
  wis: { abrege: 'WIS', nom: 'Wisdom' },
  cha: { abrege: 'CHA', nom: 'Charisma' },
};

export const COMPETENCES: { id: string; nom: string; carac: Carac }[] = [
  { id: 'acrobatics', nom: 'Acrobatics', carac: 'dex' },
  { id: 'animal', nom: 'Animal Handling', carac: 'wis' },
  { id: 'arcana', nom: 'Arcana', carac: 'int' },
  { id: 'athletics', nom: 'Athletics', carac: 'str' },
  { id: 'deception', nom: 'Deception', carac: 'cha' },
  { id: 'history', nom: 'History', carac: 'int' },
  { id: 'insight', nom: 'Insight', carac: 'wis' },
  { id: 'intimidation', nom: 'Intimidation', carac: 'cha' },
  { id: 'investigation', nom: 'Investigation', carac: 'int' },
  { id: 'medicine', nom: 'Medicine', carac: 'wis' },
  { id: 'nature', nom: 'Nature', carac: 'int' },
  { id: 'perception', nom: 'Perception', carac: 'wis' },
  { id: 'performance', nom: 'Performance', carac: 'cha' },
  { id: 'persuasion', nom: 'Persuasion', carac: 'cha' },
  { id: 'religion', nom: 'Religion', carac: 'int' },
  { id: 'sleight', nom: 'Sleight of Hand', carac: 'dex' },
  { id: 'stealth', nom: 'Stealth', carac: 'dex' },
  { id: 'survival', nom: 'Survival', carac: 'wis' },
];

/** XP nécessaires pour atteindre chaque niveau (indice = niveau). */
const XP_NIVEAU = [0, 0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

export const modDe = (score: number): number => Math.floor((score - 10) / 2);
export const bonusMaitrise = (niveau: number): number => 2 + Math.floor((niveau - 1) / 4);

export const mod = (p: Personnage, c: Carac): number => modDe(p.caracteristiques[c]);
export const maitrise = (p: Personnage): number => bonusMaitrise(p.identite.niveau);

/** Bornes de la barre d'XP : seuil du niveau actuel et du suivant (null au niveau 20). */
export function seuilsXp(niveau: number): { actuel: number; suivant: number | null } {
  return { actuel: XP_NIVEAU[niveau] ?? 0, suivant: XP_NIVEAU[niveau + 1] ?? null };
}

const compMaitrise = (p: Personnage): Composante => ({ v: maitrise(p), label: 'maîtrise' });

export function composantesTest(p: Personnage, c: Carac): Composante[] {
  return [{ v: mod(p, c), label: CARACS[c].abrege }];
}

export function composantesSauvegarde(p: Personnage, c: Carac): Composante[] {
  return p.sauvegardesMaitrisees.includes(c) ? [...composantesTest(p, c), compMaitrise(p)] : composantesTest(p, c);
}

export function composantesCompetence(p: Personnage, id: string): Composante[] {
  const comp = COMPETENCES.find((c) => c.id === id);
  if (!comp) throw new Error(`Compétence inconnue : ${id}`);
  return p.competencesMaitrisees.includes(id) ? [...composantesTest(p, comp.carac), compMaitrise(p)] : composantesTest(p, comp.carac);
}

export const total = (cs: Composante[]): number => cs.reduce((a, c) => a + c.v, 0);

export const perceptionPassive = (p: Personnage): number => 10 + total(composantesCompetence(p, 'perception'));

export function ddSorts(p: Personnage): number | null {
  return p.magie ? 8 + maitrise(p) + mod(p, p.magie.caracteristique) : null;
}

export function attaqueSorts(p: Personnage): number | null {
  return p.magie ? maitrise(p) + mod(p, p.magie.caracteristique) : null;
}

// ---------- Effets actifs ----------

export function effetsActifs(p: Personnage, e: Etat): { id: string; def: EffetDef }[] {
  return e.effets.filter((id) => p.effets[id]).map((id) => ({ id, def: p.effets[id] }));
}

function mods<C extends Modificateur['cible']>(p: Personnage, e: Etat, cible: C): { m: Extract<Modificateur, { cible: C }>; def: EffetDef }[] {
  const out: { m: Extract<Modificateur, { cible: C }>; def: EffetDef }[] = [];
  for (const { def } of effetsActifs(p, e))
    for (const m of def.mods ?? []) if (m.cible === cible) out.push({ m: m as Extract<Modificateur, { cible: C }>, def });
  return out;
}

/** Bonus fixes des effets pour une cible (« + 3 Sacred Weapon »). */
export function bonusEffets(p: Personnage, e: Etat, cible: 'attaque' | 'ca' | 'vitesseFt' | 'pvMax'): Composante[] {
  const out: Composante[] = [];
  for (const { m, def } of mods(p, e, cible)) {
    if (!('valeur' in m)) continue;
    out.push({ v: typeof m.valeur === 'number' ? m.valeur : mod(p, m.valeur), label: def.nom });
  }
  return out;
}

/** Dés ajoutés par les effets (« + d4 Bless »). */
export function desEffets(p: Personnage, e: Etat, cible: 'attaque' | 'sauvegarde' | 'degats'): DeBonus[] {
  const out: DeBonus[] = [];
  for (const { m, def } of mods(p, e, cible)) if ('de' in m) out.push({ d: m.de, label: def.nom });
  return out;
}

/** Nom de l'effet qui donne l'avantage automatique sur ce jet, s'il y en a un. */
export function avantageEffets(p: Personnage, e: Etat, cles: CleJet[]): string | null {
  for (const { m, def } of mods(p, e, 'avantage')) if (m.sur.some((s) => cles.includes(s))) return def.nom;
  return null;
}

// ---------- Valeurs dérivées ----------

export const pvMax = (p: Personnage, e: Etat): number => p.pvMax + total(bonusEffets(p, e, 'pvMax'));

export const vitesseFt = (p: Personnage, e: Etat): number => p.vitesseFt + total(bonusEffets(p, e, 'vitesseFt'));

/** 5 ft = 1,5 m. */
export const enMetres = (ft: number): number => Math.round(ft * 3) / 10;

/** Définition mécanique d'un objet de l'état, s'il vient du fichier du personnage. */
export function defObjet(p: Personnage, id: string): ObjetDef | undefined {
  return p.objets.find((o) => o.id === id);
}

export interface DetailCA {
  total: number;
  /** Lignes du calcul, affichées au toucher de l'écu. */
  lignes: Composante[];
  armureLourde: boolean;
  /** Raison du désavantage en Stealth, ou null. */
  desavantageDiscretion: string | null;
}

export function classeArmure(p: Personnage, e: Etat): DetailCA {
  const equipes = e.objets.filter((o) => o.equipe).map((o) => ({ o, def: defObjet(p, o.id) }));
  const armure = equipes.find((x) => x.o.type === 'armure' && x.def?.armure);
  const bouclier = equipes.find((x) => x.o.type === 'bouclier' && x.def?.bouclier);
  const dex = mod(p, 'dex');
  const lignes: Composante[] = [];
  if (armure) {
    const a = armure.def!.armure!;
    lignes.push({ v: a.ca, label: armure.o.nom });
    if (a.categorie === 'legere') lignes.push({ v: dex, label: 'DEX' });
    if (a.categorie === 'intermediaire') lignes.push({ v: Math.min(2, dex), label: 'DEX (max 2)' });
  } else {
    lignes.push({ v: 10, label: 'Sans armure' }, { v: dex, label: 'DEX' });
  }
  if (bouclier) lignes.push({ v: bouclier.def!.bouclier!.bonus, label: bouclier.o.nom });
  lignes.push(...bonusEffets(p, e, 'ca'));
  const a = armure?.def?.armure;
  return {
    total: total(lignes),
    lignes,
    armureLourde: a?.categorie === 'lourde',
    desavantageDiscretion: a?.desavantageDiscretion ? (a.categorie === 'lourde' ? 'armure lourde' : armure!.o.nom) : null,
  };
}
