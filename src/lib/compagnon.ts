import { CARACS } from '../moteur/calculs';
import { attaqueCompagnon, changerPvCompagnon, defCompagnon, degatsCompagnon, type AttaqueCompagnon } from '../moteur/compagnon';
import { naturel, totalD20 } from '../moteur/d20';
import { rngCrypto } from '../moteur/des';
import type { Carac } from '../moteur/types';
import { afficher, annoncer, fiche, maj, p } from './fiche.svelte';
import { actionsD20, de, detailD20, jetD20, suffixeMode } from './jets';
import type { ActionCarte, Segment } from './resultat';

/** L'attaque du compagnon : jet et dégâts ensemble, critique au choix. */
export function attaquerAvecCompagnon(id: string): void {
  const c = defCompagnon(p, id);
  const demande = fiche.mode;
  fiche.mode = 'n';
  let a: AttaqueCompagnon | null = attaqueCompagnon(rngCrypto, p, fiche.e, id, demande);
  if (!a) return;
  let premier = true;

  const montrer = (): void => {
    const j = a!;
    const nat = naturel(j.jet);
    const detail: Segment[] = [];
    for (const g of j.groupes) {
      if (j.critique) detail.push(de(`max ${g.n}d${g.d}`, g.n * g.d));
      detail.push(de(`${g.n}d${g.d}`, g.r.join(' + '), g.label));
    }
    detail.push(...j.fixes.map((f): Segment => ({ t: 'part', v: f.v, label: f.label })));
    const actions: ActionCarte[] = [];
    if (!j.critique) {
      actions.push({
        label: 'Critique',
        fn: () => {
          a = { ...j, critique: true };
          montrer();
        },
      });
    }
    actions.push(
      ...actionsD20(
        j.jet,
        (jet) => {
          a = { ...j, jet };
          montrer();
        },
        () => attaquerAvecCompagnon(id),
      ),
    );
    afficher(
      {
        titre: `${c.nom} · ${c.attaque.nom}` + suffixeMode(j.jet),
        lignes: [
          { genre: 'atk', label: 'Attaque', total: totalD20(j.jet), drapeau: nat === 20 || nat === 1 ? `${nat} naturel` : null, ton: nat === 20 ? 'bon' : nat === 1 ? 'mauvais' : null, detail: detailD20(j.jet) },
          { genre: 'dmg', label: `Dégâts${j.critique ? ' critiques' : ''}`, total: degatsCompagnon(j), detail },
        ],
        notes: [j.jet.note].filter((n): n is string => !!n),
        actions,
      },
      premier,
    );
    premier = false;
  };
  montrer();
}

/** Test ou sauvegarde du compagnon : d20 + son modificateur. */
export function jetCompagnon(id: string, carac: Carac): void {
  const c = defCompagnon(p, id);
  jetD20({ titre: `${c.nom} · ${CARACS[carac].nom}`, regles: {}, fixes: [{ v: c.mods[carac], label: CARACS[carac].abrege }], des: [], notes: [] });
}

/** Dégâts (n > 0) ou soins (n < 0) sur le compagnon. */
export function changerPv(id: string, n: number): void {
  if (!n) return;
  const c = defCompagnon(p, id);
  const r = changerPvCompagnon(p, fiche.e, id, n);
  maj(r.etat);
  if (r.disparu) annoncer(c.nom, `${c.nom} tombe à 0 PV et disparaît. Find Steed le rappelle.`, 'Disparu');
}
