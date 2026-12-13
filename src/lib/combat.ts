import { action, coutSort, depenser, desSmite, effetEnCours, gratuitDisponible, peutPayer, reste, utiliser, type Paiement } from '../moteur/actions';
import { ajouterBonusContre, ajouterSmite, attaqueDeLAction, lancerAttaque, passerEnCritique, rappelsAttaque, smitesProposables, totauxAttaque, type Attaque, type AttaqueJouee } from '../moteur/attaques';
import { CARACS, mod } from '../moteur/calculs';
import { caCompagnon, defCompagnon, invoquer, pvMaxCompagnon } from '../moteur/compagnon';
import { naturel, totalD20 } from '../moteur/d20';
import { lancerDegats, totalDegats, type GroupeDegats } from '../moteur/degats';
import { lancer, rngCrypto, somme } from '../moteur/des';
import { marquer } from '../moteur/tour';
import type { ActionDef, Composante } from '../moteur/types';
import FeuilleEffets from '../feuilles/FeuilleEffets.svelte';
import FeuilleReserve from '../feuilles/FeuilleReserve.svelte';
import { afficher, annoncer, fiche, maj, ouvrirFeuille, p } from './fiche.svelte';
import { ICONES } from './icones';
import { actionsD20, de, detailD20, suffixeMode } from './jets';
import type { ActionCarte, Ligne, Segment } from './resultat';

/** Symbole peint de la ressource des sorts (le carré des spell points). */
export const iconeSorts = (): string | null => {
  const r = p.ressources.find((x) => x.id === p.magie?.ressource);
  return r?.icone ? ICONES[r.icone] : null;
};

const majuscule = (s: string): string => s[0].toUpperCase() + s.slice(1);

function detailDegats(groupes: GroupeDegats[], fixes: Composante[], critique: boolean): Segment[] {
  const out: Segment[] = [];
  for (const g of groupes) {
    if (critique) out.push(de(`max ${g.n}d${g.d}`, g.n * g.d));
    out.push(de(`${g.n}d${g.d}`, g.r.join(' + '), g.label));
  }
  return [...out, ...fixes.map((f): Segment => ({ t: 'part', v: f.v, label: f.label }))];
}

/**
 * Une attaque : jet et dégâts ensemble, puis on décide (critique, smite, bonus contre fiélon).
 * `rejoue` = relance du même coup : il ne compte pas comme une attaque de plus dans le tour.
 */
export function attaquer(att: Attaque, reaction = false, rejoue = false): void {
  const demande = fiche.mode;
  fiche.mode = 'n';
  const tourAvant = fiche.e.tour;
  const r = lancerAttaque(rngCrypto, p, fiche.e, att, { demande, reaction });
  maj(rejoue ? { ...r.etat, tour: tourAvant } : r.etat);
  let j: AttaqueJouee = r.jouee;
  let premier = true;

  const montrer = (): void => {
    const nat = naturel(j.jet);
    const t = totauxAttaque(j);
    const lignes: Ligne[] = [
      {
        genre: 'atk',
        label: 'Attaque',
        total: totalD20(j.jet),
        drapeau: nat === 20 || nat === 1 ? `${nat} naturel` : null,
        ton: nat === 20 ? 'bon' : nat === 1 ? 'mauvais' : null,
        detail: detailD20(j.jet),
      },
    ];
    const arme = detailDegats(j.groupes, j.attaque.degats, j.critique);
    if (!j.smite) {
      lignes.push({ genre: 'dmg', label: `Dégâts${j.critique ? ' critiques' : ''}`, total: t.arme, detail: arme });
    } else {
      lignes.push(
        { genre: 'dmg', label: `Dégâts totaux${j.critique ? ' · critique' : ''}`, total: t.total },
        { genre: 'cmp', label: 'Arme', total: t.arme, detail: arme },
        { genre: 'cmp', label: j.smite.action.nom + (j.smite.gratuit ? ' · gratuit' : ''), total: t.smite, detail: detailDegats(j.smite.groupes, [], j.critique) },
      );
    }

    const actions: ActionCarte[] = [];
    if (!j.critique) {
      actions.push({
        label: 'Critique',
        fn: () => {
          j = passerEnCritique(j);
          montrer();
        },
      });
    }
    for (const c of smitesProposables(p, fiche.e, j).choix) {
      actions.push({
        label: c.action.nom,
        etoile: c.gratuit,
        cout: c.gratuit ? undefined : { n: c.cout, icone: iconeSorts() },
        inactif: !c.payable,
        fn: () => {
          const s = ajouterSmite(rngCrypto, p, fiche.e, j, c.action.id);
          if (!s) return;
          maj(s.etat);
          j = s.jouee;
          montrer();
        },
      });
    }
    const contre = j.smite?.action.smite?.contre;
    if (contre && !j.smite!.contre) {
      actions.push({
        label: `${majuscule(contre.label)} : +${contre.des.n}d${contre.des.d}`,
        large: true,
        fn: () => {
          j = ajouterBonusContre(rngCrypto, j);
          montrer();
        },
      });
    }
    actions.push(
      ...actionsD20(
        j.jet,
        (jet) => {
          j = { ...j, jet };
          montrer();
        },
        () => attaquer(att, reaction, true),
      ),
    );

    afficher(
      {
        titre: att.nom + (reaction ? ' · réaction' : '') + suffixeMode(j.jet),
        lignes,
        notes: [j.jet.note, ...rappelsAttaque(p, fiche.e, j)].filter((n): n is string => !!n),
        actions,
      },
      premier,
    );
    premier = false;
  };
  montrer();
}

const ressource = (id: string) => p.ressources.find((r) => r.id === id)!;
const bilan = (id: string): string => `${ressource(id).nom} : ${reste(fiche.e, id)} / ${ressource(id).max}.`;

/** Lance un sort depuis l'action dépliée ou la barre rapide. */
export function lancerSort(a: ActionDef, o: { niveau?: number; mode?: Paiement; allie?: boolean; critique?: boolean; contre?: boolean } = {}): void {
  const r = utiliser(p, fiche.e, a.id, o);
  if (!r) return;
  maj(a.invoque ? invoquer(p, r.etat, a.invoque, r.niveau!) : r.etat);
  if (a.invoque) {
    const c = defCompagnon(p, a.invoque);
    return annoncer(a.nom, `${c.nom} apparaît : CA ${caCompagnon(c, r.niveau!)}, ${pvMaxCompagnon(c, r.niveau!)} PV. ` + (r.gratuit ? '' : bilan(p.magie!.ressource)), r.gratuit ? 'Gratuit' : undefined);
  }
  if (a.smite) {
    const niveau = r.niveau!;
    const des = [desSmite(a, niveau), ...(o.contre && a.smite.contre ? [{ ...a.smite.contre.des, label: a.smite.contre.label }] : [])];
    const groupes = lancerDegats(rngCrypto, des);
    afficher({
      titre: a.nom + (niveau > a.sort!.niveau ? ` niv. ${niveau}` : '') + (o.critique ? ' · critique' : ''),
      lignes: [{ genre: 'dmg', total: totalDegats(groupes, [], !!o.critique), drapeau: o.critique ? 'Critique' : r.gratuit ? 'Gratuit' : null, detail: detailDegats(groupes, [], !!o.critique) }],
      notes: a.smite.rappel ? [a.smite.rappel] : [],
      actions: [],
    });
    return;
  }
  const concentration = r.effet && p.effets[r.effet].concentration;
  annoncer(
    a.nom,
    (concentration ? 'Lancé, concentration en cours. ' : 'Lancé. ') + (r.remplace ? `Remplace ta concentration sur ${p.effets[r.remplace].nom}. ` : '') + bilan(p.magie!.ressource),
    r.gratuit ? 'Gratuit' : undefined,
  );
}

/** Utilise une capacité payée par une ressource (Channel Divinity, Stone Giant, Large Form…). */
export function utiliserCapacite(a: ActionDef): void {
  if (a.soinReserve) return ouvrirFeuille(a.nom, FeuilleReserve, { id: a.id });
  if (!a.cout) return;
  if (a.reduction) {
    // Hors du rappel de dégâts : on dépense et on lance, au joueur d'appliquer.
    const etat = depenser(fiche.e, a.cout.ressource, a.cout.n);
    if (!etat) return;
    maj(marquer(etat, a.groupe));
    const des = lancer(rngCrypto, a.reduction.des);
    const bonus = mod(p, a.reduction.carac);
    afficher({
      titre: `${a.nom} · dégâts réduits de`,
      lignes: [{ total: somme(des) + bonus, detail: [de(`${a.reduction.des.n}d${a.reduction.des.d}`, des.join(' + ')), { t: 'part', v: bonus, label: CARACS[a.reduction.carac].abrege }] }],
      notes: [],
      actions: [],
    });
    return;
  }
  const r = utiliser(p, fiche.e, a.id);
  if (!r) return;
  maj(r.etat);
  const note = r.effet ? `Actif : ${p.effets[r.effet].note}. ` : '';
  annoncer(a.nom, note + (ressource(a.cout.ressource).gratuite ? '' : bilan(a.cout.ressource)));
}

export function attaquerAvec(a: ActionDef): void {
  const att = attaqueDeLAction(p, fiche.e, a);
  if (att) attaquer(att, a.groupe === 'reaction');
  else annoncer(a.nom, 'Aucune arme équipée pour cette attaque.');
}

/** Un appui sur un médaillon de la barre rapide : dépense la ressource et active l'effet. */
export function actionRapide(id: string): void {
  const a = action(p, id);
  if (effetEnCours(fiche.e, a)) return ouvrirFeuille('Effets actifs', FeuilleEffets);
  if (a.soinReserve) return utiliserCapacite(a);
  if (a.attaque) return attaquerAvec(a);
  if (a.sort) {
    if (!peutPayer(p, fiche.e, a)) return annoncer(a.nom, `Pas assez de ${ressource(p.magie!.ressource).nom.toLowerCase()} (${reste(fiche.e, p.magie!.ressource)} restants).`);
    return lancerSort(a);
  }
  if (a.cout) {
    if (reste(fiche.e, a.cout.ressource) < a.cout.n) return annoncer(a.nom, 'Plus d’utilisation disponible.');
    return utiliserCapacite(a);
  }
}

/** L'action peut-elle être utilisée maintenant (médaillon grisé sinon) ? */
export function disponible(a: ActionDef): boolean {
  if (a.sort) return peutPayer(p, fiche.e, a);
  if (a.cout) return reste(fiche.e, a.cout.ressource) >= a.cout.n;
  return true;
}

export { coutSort, gratuitDisponible };
