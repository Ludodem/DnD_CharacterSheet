import { reste } from '../moteur/actions';
import { mod, pvMax, CARACS } from '../moteur/calculs';
import { rngCrypto } from '../moteur/des';
import { concentrationMenacee, perdreConcentration, preparerConcentration, reduireDegats, sauvegardeMort, soigner, subirDegats, type Blessure, type IssueMort } from '../moteur/pv';
import { afficher, fiche, maj, p, prenom } from './fiche.svelte';
import { de, jetD20 } from './jets';
import type { ActionCarte, Segment } from './resultat';

const pvTexte = (): string => `${fiche.e.pv} / ${pvMax(p, fiche.e)} PV`;

/** Dégâts saisis d'un coup. */
export function blesser(n: number): void {
  if (n <= 0) return;
  const b = subirDegats(p, fiche.e, n);
  maj(b.etat);
  apresDegats(n, b, b.exces, null);
}

export function soignerDe(n: number): void {
  if (n <= 0) return;
  const { etat, rendu } = soigner(p, fiche.e, n);
  maj(etat);
  afficher({ titre: 'Soins', lignes: [{ detail: [{ t: 'txt', s: `+${rendu} PV · ${pvTexte()}` }] }], notes: [], actions: [] }, false);
}

// Les appuis sur −1 / −5 sont cumulés un instant avant le rappel (Stone's Endurance, concentration).
let cumul = 0;
let exces = 0;
let premiere: Blessure | null = null;
let minuterie: ReturnType<typeof setTimeout> | undefined;

export function pvRapide(n: number): void {
  if (n > 0) {
    maj(soigner(p, fiche.e, n).etat);
    return;
  }
  const b = subirDegats(p, fiche.e, -n);
  if (!cumul) premiere = b;
  cumul += -n;
  exces += b.exces;
  maj(b.etat);
  clearTimeout(minuterie);
  minuterie = setTimeout(() => {
    const total = cumul;
    const depart = premiere!;
    const perdu = exces;
    cumul = 0;
    exces = 0;
    premiere = null;
    apresDegats(total, depart, perdu, null);
  }, 1300);
}

function apresDegats(n: number, b: Blessure, perdu: number, reduit: { de: number[]; faces: number; reduction: number; nom: string; carac: number; abrege: string } | null): void {
  const e = fiche.e;
  const conc = b.concentration;
  const menacee = concentrationMenacee(e, b, n);
  const prep = menacee ? preparerConcentration(p, e, n) : null;
  const notes = [
    `${reduit ? `Dégâts ramenés à ${n}` : `${n} dégâts subis`} · ${pvTexte()}.`,
    e.pv === 0 ? `${prenom} est à 0 PV : les sauvegardes contre la mort sont sous les points de vie.${conc ? ' Concentration perdue.' : ''}` : null,
    prep ? `Concentration sur ${p.effets[conc!].nom} : sauvegarde de CON DD ${prep.dd}.` : null,
  ].filter((x): x is string => !!x);

  const actions: ActionCarte[] = [];
  if (!reduit && n > 0) {
    for (const a of p.actions) {
      if (!a.reduction || !a.cout || reste(e, a.cout.ressource) < a.cout.n) continue;
      actions.push({
        label: a.nom,
        fn: () => {
          const r = reduireDegats(rngCrypto, p, fiche.e, a.id, n, perdu);
          if (!r) return;
          maj(r.etat);
          apresDegats(r.degatsRestants, b, 0, { de: r.de, faces: a.reduction!.des.d, reduction: r.reduction, nom: a.nom, carac: mod(p, a.reduction!.carac), abrege: CARACS[a.reduction!.carac].abrege });
        },
      });
    }
  }
  if (prep) {
    actions.push({
      label: 'Sauvegarde de concentration',
      principal: true,
      large: true,
      fn: () =>
        jetD20(prep, {
          dd: prep.dd,
          issue: (ok) => {
            if (!ok) maj(perdreConcentration(p, fiche.e));
          },
        }),
    });
  }

  if (reduit) {
    const detail: Segment[] = [de(`${reduit.de.length}d${reduit.faces}`, reduit.de.join(' + ')), { t: 'part', v: reduit.carac, label: reduit.abrege }];
    afficher({ titre: `${reduit.nom} · dégâts réduits de`, lignes: [{ total: reduit.reduction, detail }], notes, actions });
  } else {
    afficher({ titre: e.pv === 0 ? `${prenom} tombe` : 'Dégâts subis', lignes: [], notes, actions }, false);
  }
}

const ISSUES: Record<IssueMort, [string, 'bon' | 'mauvais']> = {
  releve: [`20 naturel : ${prenom} se relève avec 1 PV`, 'bon'],
  reussite: ['Réussite', 'bon'],
  stabilise: ['Réussite : stabilisé', 'bon'],
  echec: ['Échec', 'mauvais'],
  deuxEchecs: ['1 naturel : deux échecs', 'mauvais'],
  mort: [`Échec : ${prenom} meurt`, 'mauvais'],
};

export function lancerSauvegardeMort(): void {
  const r = sauvegardeMort(rngCrypto, fiche.e);
  if (!r) return;
  maj(r.etat);
  const [drapeau, ton] = ISSUES[r.issue];
  afficher({ titre: 'Sauvegarde contre la mort', lignes: [{ total: r.d20, drapeau, ton, detail: [de('d20', r.d20)] }], notes: [], actions: [] });
}
