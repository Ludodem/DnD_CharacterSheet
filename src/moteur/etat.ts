import { pvMax } from './calculs';
import { VERSION_ETAT, type Etat, type ObjetEtat, type Personnage, type Tour, type TypeObjet } from './types';

export const MAX_OBJETS = 60;
export const MAX_LIES = 3;
export const MAX_BARRE = 6;
const TYPES: TypeObjet[] = ['armure', 'bouclier', 'arme', 'porte', 'divers'];
const DES_BARDIQUES = [6, 8, 10, 12];

export const tourVierge = (): Tour => ({ action: false, bonus: false, reaction: false, attaques: 0 });

/** État d'un personnage frais et dispos. */
export function etatInitial(p: Personnage): Etat {
  return {
    v: VERSION_ETAT,
    pv: p.pvMax,
    pvTemp: 0,
    desDeVie: p.identite.niveau,
    ressources: Object.fromEntries(p.ressources.map((r) => [r.id, r.max])),
    inspiration: false,
    bardique: 0,
    mortReussites: 0,
    mortEchecs: 0,
    effets: [],
    concentration: null,
    objets: p.objets.map(({ id, nom, type, equipe, lie, desc }) => ({ id, nom, type, equipe, lie, desc })),
    xp: p.depart.xp,
    po: p.depart.po,
    notes: '',
    barreRapide: [...p.depart.barreRapide],
    tour: tourVierge(),
    compagnons: {},
    modifieLe: 0,
  };
}

const entier = (v: unknown, min: number, max: number, defaut: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : defaut;

function normaliserObjets(brut: unknown, defaut: ObjetEtat[]): ObjetEtat[] {
  if (!Array.isArray(brut)) return defaut;
  const out: ObjetEtat[] = [];
  for (const x of brut.slice(0, MAX_OBJETS)) {
    if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !x.id || out.some((o) => o.id === x.id)) continue;
    out.push({
      id: x.id,
      nom: String(x.nom || 'Objet').slice(0, 60),
      type: TYPES.includes(x.type) ? x.type : 'divers',
      equipe: !!x.equipe,
      lie: !!x.lie,
      desc: String(x.desc || '').slice(0, 2000),
    });
  }
  let lies = 0;
  for (const o of out) if (o.lie && ++lies > MAX_LIES) o.lie = false;
  return out;
}

/**
 * Remet d'aplomb un état lu sur le téléphone : un état d'une ancienne version, incomplet
 * ou abîmé doit toujours se charger. Tout champ absent ou invalide prend sa valeur par défaut.
 */
export function normaliser(p: Personnage, brut: unknown): Etat {
  const base = etatInitial(p);
  if (!brut || typeof brut !== 'object') return base;
  const d = brut as Record<string, any>;
  const e: Etat = { ...base };

  e.objets = normaliserObjets(d.objets, base.objets);
  e.effets = Array.isArray(d.effets) ? [...new Set(d.effets.filter((id: unknown): id is string => typeof id === 'string' && !!p.effets[id]))] : [];
  e.concentration =
    typeof d.concentration === 'string' && e.effets.includes(d.concentration) && p.effets[d.concentration].concentration ? d.concentration : null;

  const res = d.ressources && typeof d.ressources === 'object' ? d.ressources : {};
  e.ressources = Object.fromEntries(p.ressources.map((r) => [r.id, entier(res[r.id], 0, r.max, r.max)]));

  e.pv = entier(d.pv, 0, pvMax(p, e), Math.min(base.pv, pvMax(p, e)));
  e.pvTemp = entier(d.pvTemp, 0, 999, 0);
  e.desDeVie = entier(d.desDeVie, 0, p.identite.niveau, base.desDeVie);
  e.inspiration = !!d.inspiration;
  e.bardique = DES_BARDIQUES.includes(d.bardique) ? d.bardique : 0;
  e.mortReussites = entier(d.mortReussites, 0, 3, 0);
  e.mortEchecs = entier(d.mortEchecs, 0, 3, 0);
  e.xp = entier(d.xp, 0, 9_999_999, base.xp);
  e.po = entier(d.po, 0, 9_999_999, base.po);
  e.notes = typeof d.notes === 'string' ? d.notes.slice(0, 20000) : '';
  e.barreRapide = Array.isArray(d.barreRapide)
    ? [...new Set(d.barreRapide.filter((id: unknown): id is string => typeof id === 'string' && p.actions.some((a) => a.id === id)))].slice(0, MAX_BARRE)
    : base.barreRapide;
  const t = d.tour && typeof d.tour === 'object' ? d.tour : {};
  e.tour = { action: !!t.action, bonus: !!t.bonus, reaction: !!t.reaction, attaques: entier(t.attaques, 0, 99, 0) };
  const cs = d.compagnons && typeof d.compagnons === 'object' ? d.compagnons : {};
  e.compagnons = {};
  for (const c of p.compagnons ?? []) {
    const x = cs[c.id];
    if (!x || typeof x !== 'object') continue;
    const niveau = entier(x.niveau, 1, 9, 1);
    const max = c.pv.base + c.pv.parNiveau * niveau;
    e.compagnons[c.id] = { niveau, pv: entier(x.pv, 1, max, max) };
  }
  e.modifieLe = typeof d.modifieLe === 'number' && Number.isFinite(d.modifieLe) ? d.modifieLe : 0;
  return e;
}
