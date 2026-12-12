import type { Component } from 'svelte';
import type { Mode } from '../moteur/d20';
import { normaliser } from '../moteur/etat';
import type { Etat } from '../moteur/types';
import { FICHES } from '../personnages';
import { texteSegments, type Resultat } from './resultat';

/* La fiche ouverte : le personnage (fixe) et son état (enregistré sur ce téléphone à chaque changement). */

const id = FICHES[location.hash.slice(1)] ? location.hash.slice(1) : Object.keys(FICHES)[0];
export const p = FICHES[id].personnage;
export const portraitParDefaut = FICHES[id].portrait;
/** Prénom, pour les phrases : « Korgun tombe ». */
export const prenom = p.identite.nom.split(' ')[0];

const CLE = `fiche.${id}.`;

function lire(cle: string): string | null {
  try {
    return localStorage.getItem(CLE + cle);
  } catch {
    return null;
  }
}

function ecrire(cle: string, valeur: string): boolean {
  try {
    localStorage.setItem(CLE + cle, valeur);
    return true;
  } catch {
    return false;
  }
}

function lireEtat(): Etat {
  try {
    return normaliser(p, JSON.parse(lire('etat') ?? 'null'));
  } catch {
    return normaliser(p, null);
  }
}

export interface Jet {
  titre: string;
  total: number;
  texte: string;
}

export interface FeuilleOuverte {
  titre: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  composant: Component<any>;
  props?: Record<string, unknown>;
}

interface Preferences {
  /** Sections repliées. */
  fermees: Record<string, boolean>;
  /** Caractéristique dont le panneau est ouvert. */
  carac: string | null;
}

function lirePreferences(): Preferences {
  try {
    const d = JSON.parse(lire('ui') ?? 'null') ?? {};
    return { fermees: typeof d.fermees === 'object' && d.fermees ? d.fermees : {}, carac: typeof d.carac === 'string' ? d.carac : null };
  } catch {
    return { fermees: {}, carac: null };
  }
}

export const fiche = $state({
  ui: lirePreferences(),
  e: lireEtat(),
  /** Bascule Dés./Ava. de la barre du bas, remise à zéro après chaque d20. */
  mode: 'n' as Mode,
  resultat: null as Resultat | null,
  /** Change à chaque nouveau résultat, pour rejouer l'animation de la carte. */
  resultatN: 0,
  feuille: null as FeuilleOuverte | null,
  historique: [] as Jet[],
  portrait: lire('portrait') ?? portraitParDefaut,
});

/** Remplace l'état et l'enregistre. */
export function maj(e: Etat): void {
  fiche.e = { ...e, modifieLe: Date.now() };
  ecrire('etat', JSON.stringify(fiche.e));
}

export const enregistrerPreferences = (): void => void ecrire('ui', JSON.stringify(fiche.ui));

/** Un résultat sans jet : une phrase. */
export function annoncer(titre: string, texte: string, drapeau?: string): void {
  afficher({ titre, lignes: [{ drapeau, detail: [{ t: 'txt', s: texte }] }], notes: [], actions: [] }, false);
}

export function changerPortrait(dataUrl: string): void {
  fiche.portrait = dataUrl;
  ecrire('portrait', dataUrl);
}

export function afficher(r: Resultat, journal = true): void {
  fiche.resultat = r;
  fiche.resultatN++;
  if (!journal) return;
  for (const l of r.lignes) {
    if (l.total == null) continue;
    fiche.historique.unshift({ titre: r.titre + (l.label ? ` · ${l.label}` : ''), total: l.total, texte: texteSegments(l.detail ?? []) });
  }
  fiche.historique.length = Math.min(fiche.historique.length, 30);
}

export function ouvrirFeuille(titre: string, composant: Component<any>, props: Record<string, unknown> = {}): void {
  fiche.feuille = { titre, composant, props };
}

export const fermerFeuille = (): void => {
  fiche.feuille = null;
};
