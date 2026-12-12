import { ajouterDe, ecarte, ignorerModeForce, lancerD20, naturel, totalD20, type JetD20, type JetPrepare } from '../moteur/d20';
import { rngCrypto } from '../moteur/des';
import { afficher, fiche, maj } from './fiche.svelte';
import type { ActionCarte, Ligne, Segment } from './resultat';

export const de = (label: string, v: number | string, note?: string): Segment => ({ t: 'de', label, v, note });

export function detailD20(jet: JetD20): Segment[] {
  return [
    { t: 'de', label: 'd20', v: naturel(jet), ecarte: ecarte(jet) },
    ...jet.fixes.map((f): Segment => ({ t: 'part', v: f.v, label: f.label })),
    ...jet.des.map((d): Segment => ({ t: 'de', label: `d${d.d}`, v: d.v, note: d.label })),
  ];
}

export const suffixeMode = (jet: JetD20): string => (jet.mode === 'a' ? ' · avantage' : jet.mode === 'd' ? ' · désavantage' : '');

const BARDE = 'barde';

/** Boutons communs à tout d20 : ignorer un mode automatique, dé bardique, inspiration, relancer. */
export function actionsD20(jet: JetD20, change: (j: JetD20) => void, relancer: () => void): ActionCarte[] {
  const out: ActionCarte[] = [];
  if (jet.force) {
    out.push({ label: jet.mode === 'd' ? 'Ignorer le désavantage' : 'Ignorer l’avantage', large: true, fn: () => change(ignorerModeForce(jet)) });
  }
  const bardique = fiche.e.bardique;
  if (bardique && !jet.des.some((d) => d.label === BARDE)) {
    out.push({
      label: `+ d${bardique} bardique`,
      fn: () => {
        maj({ ...fiche.e, bardique: 0 });
        change(ajouterDe(jet, rngCrypto, { d: bardique, label: BARDE }));
      },
    });
  }
  if (fiche.e.inspiration) {
    out.push({
      label: 'Inspiration : relancer',
      fn: () => {
        maj({ ...fiche.e, inspiration: false });
        relancer();
      },
    });
  }
  out.push({ label: 'Relancer', fn: relancer });
  return out;
}

/**
 * Lance un d20 de la fiche et affiche son résultat. La bascule Dés./Ava. est consommée.
 * Avec un DD, le résultat annonce réussite ou échec, et `issue` reçoit le verdict du premier jet.
 */
export function jetD20(prep: JetPrepare, o: { dd?: number; issue?: (reussi: boolean) => void } = {}): void {
  const demande = fiche.mode;
  fiche.mode = 'n';
  let jet = lancerD20(rngCrypto, { demande, regles: prep.regles, fixes: prep.fixes, des: prep.des });
  let premier = true;

  const montrer = (): void => {
    const nat = naturel(jet);
    const total = totalD20(jet);
    const ligne: Ligne = { total, detail: detailD20(jet) };
    if (o.dd != null) {
      const ok = total >= o.dd;
      ligne.drapeau = `${ok ? 'Réussite' : 'Échec'} · DD ${o.dd}`;
      ligne.ton = ok ? 'bon' : 'mauvais';
    } else if (nat === 20 || nat === 1) {
      ligne.drapeau = `${nat} naturel`;
      ligne.ton = nat === 20 ? 'bon' : 'mauvais';
    }
    afficher(
      {
        titre: prep.titre + suffixeMode(jet),
        lignes: [ligne],
        notes: [jet.note, ...prep.notes].filter((n): n is string => !!n),
        actions: actionsD20(
          jet,
          (j) => {
            jet = j;
            montrer();
          },
          () => jetD20(prep, o),
        ),
      },
      premier,
    );
    premier = false;
  };

  montrer();
  if (o.dd != null) o.issue?.(totalD20(jet) >= o.dd);
}
