import { MAX_LIES, MAX_OBJETS } from './etat';
import type { Etat, ObjetEtat } from './types';

const maj = (e: Etat, id: string, f: (o: ObjetEtat) => ObjetEtat): Etat => ({ ...e, objets: e.objets.map((o) => (o.id === id ? f(o) : o)) });

/** Équiper une armure ou un bouclier range celui qui était porté. */
export function equiper(e: Etat, id: string, equipe: boolean): Etat {
  const cible = e.objets.find((o) => o.id === id);
  if (!cible) return e;
  const exclusif = equipe && (cible.type === 'armure' || cible.type === 'bouclier');
  return {
    ...e,
    objets: e.objets.map((o) => (o.id === id ? { ...o, equipe } : exclusif && o.type === cible.type ? { ...o, equipe: false } : o)),
  };
}

export const nombreLies = (e: Etat): number => e.objets.filter((o) => o.lie).length;

/** Trois objets liés au plus : rend null si la limite est atteinte. */
export function lier(e: Etat, id: string, lie: boolean): Etat | null {
  const cible = e.objets.find((o) => o.id === id);
  if (!cible) return e;
  if (lie && !cible.lie && nombreLies(e) >= MAX_LIES) return null;
  return maj(e, id, (o) => ({ ...o, lie }));
}

export function ajouterObjet(e: Etat, id: string): Etat | null {
  if (e.objets.length >= MAX_OBJETS || e.objets.some((o) => o.id === id)) return null;
  return { ...e, objets: [...e.objets, { id, nom: 'Nouvel objet', type: 'divers', equipe: false, lie: false, desc: '' }] };
}

export function modifierObjet(e: Etat, id: string, champs: { nom?: string; desc?: string }): Etat {
  return maj(e, id, (o) => ({
    ...o,
    ...(champs.nom !== undefined ? { nom: champs.nom.trim().slice(0, 60) || 'Objet' } : {}),
    ...(champs.desc !== undefined ? { desc: champs.desc.slice(0, 2000) } : {}),
  }));
}

export const supprimerObjet = (e: Etat, id: string): Etat => ({ ...e, objets: e.objets.filter((o) => o.id !== id) });
