import { action, coutSort, demarrerEffet, desSmite, gratuitDisponible, payer, peutPayer } from './actions';
import { bonusEffets, CARACS, defObjet, desEffets, maitrise, mod, total } from './calculs';
import { lancerD20, naturel, type JetD20, type Mode } from './d20';
import { lancerDegats, totalDegats, type GroupeDegats } from './degats';
import type { Rng } from './des';
import { marquer, noterAttaque } from './tour';
import type { ActionDef, ArmeDef, Carac, Composante, DeBonus, Des, Economie, Etat, ObjetEtat, Personnage } from './types';

const BONUS_DUELING = 2;

/** Une carte d'attaque, calculée d'après ce qui est équipé. */
export interface Attaque {
  id: string;
  nom: string;
  sousTitre: string;
  economie: Economie;
  /** Formule du jet d'attaque, hors effets actifs. */
  attaque: Composante[];
  de: Des;
  /** Bonus fixes aux dégâts, hors effets actifs. */
  degats: Composante[];
  botte: string | null;
}

function caracArme(p: Personnage, a: ArmeDef): Carac {
  if (a.distance) return 'dex';
  if (a.finesse) return mod(p, 'dex') > mod(p, 'str') ? 'dex' : 'str';
  return 'str';
}

function construire(
  p: Personnage,
  a: ArmeDef,
  o: { id: string; nom: string; sousTitre: string; economie: Economie; de: Des; magie: boolean; uneMain: boolean; botte: string | null },
): Attaque {
  const c = caracArme(p, a);
  const magie = o.magie && a.bonusMagique ? [{ v: a.bonusMagique, label: 'magie' }] : [];
  const attaque: Composante[] = [{ v: mod(p, c), label: CARACS[c].abrege }];
  if (a.maitrisee !== false) attaque.push({ v: maitrise(p), label: 'maîtrise' });
  const degats: Composante[] = [{ v: mod(p, c), label: CARACS[c].abrege }];
  // Dueling : arme de mêlée tenue à une main.
  if (p.styles.includes('dueling') && !a.distance && o.uneMain) degats.push({ v: BONUS_DUELING, label: 'Dueling' });
  return { id: o.id, nom: o.nom, sousTitre: o.sousTitre, economie: o.economie, attaque: [...attaque, ...magie], de: o.de, degats: [...degats, ...magie], botte: o.botte };
}

const fr = (n: number): string => String(n).replace('.', ',');

function cartesArme(p: Personnage, o: ObjetEtat, a: ArmeDef, bouclier: boolean): Attaque[] {
  // Une arme polyvalente se tient à deux mains quand c'est le meilleur choix : pas de bouclier, pas de Dueling.
  const aDeuxMains = !!a.deuxMains || (!!a.deDeuxMains && !bouclier && !p.styles.includes('dueling'));
  const de = aDeuxMains && a.deDeuxMains ? a.deDeuxMains : a.de;
  const botte = a.botte ?? null;
  const cartes = [
    construire(p, a, {
      id: o.id,
      nom: o.nom,
      sousTitre: `${a.distance ? 'Distance' : 'Mêlée'} · ${a.typeDegats}`,
      economie: 'action',
      de,
      magie: true,
      uneMain: !aDeuxMains,
      botte,
    }),
  ];
  if (a.lancer && !a.distance) {
    cartes.push(
      construire(p, a, {
        id: `${o.id}:jet`,
        nom: a.nomLancer ?? `Jet · ${o.nom}`,
        sousTitre: `Jet ${fr(a.lancer[0])} / ${fr(a.lancer[1])} m · ${a.typeDegats}`,
        economie: 'action',
        de: a.de,
        magie: true,
        uneMain: true,
        botte,
      }),
    );
  }
  return cartes;
}

/** Les cartes d'attaque suivent les armes équipées : équiper ou ranger une arme ajoute ou retire ses cartes. */
export function attaquesDisponibles(p: Personnage, e: Etat): Attaque[] {
  const equipes = e.objets.filter((o) => o.equipe);
  const bouclier = equipes.some((o) => o.type === 'bouclier');
  const out: Attaque[] = [];
  for (const o of equipes) {
    const a = defObjet(p, o.id)?.arme;
    if (o.type === 'arme' && a) out.push(...cartesArme(p, o, a, bouclier));
  }
  for (const s of p.attaquesSpeciales) {
    const o = equipes.find((x) => x.id === s.objet);
    const a = defObjet(p, s.objet)?.arme;
    if (!o || !a) continue;
    out.push(
      construire(p, a, {
        id: s.id,
        nom: s.nom,
        sousTitre: s.precision,
        economie: s.economie,
        de: s.de,
        magie: s.bonusMagique !== false,
        uneMain: !a.deuxMains,
        botte: s.botte ?? null,
      }),
    );
  }
  return out;
}

/** L'attaque d'une action (Pole Strike, Reactive Strike) : celle désignée, sinon la première de mêlée. */
export function attaqueDeLAction(p: Personnage, e: Etat, a: ActionDef): Attaque | null {
  if (!a.attaque) return null;
  const dispo = attaquesDisponibles(p, e);
  return dispo.find((x) => x.id === a.attaque) ?? (a.groupe === 'reaction' ? (dispo.find((x) => !x.id.endsWith(':jet')) ?? null) : null);
}

/** Ce qu'affiche la carte : bonus d'attaque et dégâts, effets actifs compris. */
export function resumeAttaque(p: Personnage, e: Etat, att: Attaque): { base: number; bonus: number; desAttaque: DeBonus[]; bonusDegats: number; desDegats: DeBonus[] } {
  return {
    base: total(att.attaque),
    bonus: total(att.attaque) + total(bonusEffets(p, e, 'attaque')),
    desAttaque: desEffets(p, e, 'attaque'),
    bonusDegats: total(att.degats),
    desDegats: desEffets(p, e, 'degats'),
  };
}

// ---------- Déroulé d'une attaque ----------

export interface SmiteJoue {
  action: ActionDef;
  gratuit: boolean;
  niveau: number;
  groupes: GroupeDegats[];
  /** Le bonus contre fiélon ou mort-vivant a été ajouté. */
  contre: boolean;
}

/** Une attaque lancée : jet et dégâts ensemble. Le smite se décide après. */
export interface AttaqueJouee {
  attaque: Attaque;
  reaction: boolean;
  jet: JetD20;
  critique: boolean;
  groupes: GroupeDegats[];
  smite: SmiteJoue | null;
}

export function lancerAttaque(
  rng: Rng,
  p: Personnage,
  e: Etat,
  att: Attaque,
  o: { demande?: Mode; reaction?: boolean } = {},
): { etat: Etat; jouee: AttaqueJouee } {
  const jet = lancerD20(rng, {
    demande: o.demande,
    fixes: [...att.attaque, ...bonusEffets(p, e, 'attaque')],
    des: desEffets(p, e, 'attaque'),
  });
  const groupes = lancerDegats(rng, [att.de, ...desEffets(p, e, 'degats').map((d) => ({ n: 1, d: d.d, label: d.label }))]);
  const reaction = !!o.reaction;
  return {
    etat: noterAttaque(e, reaction ? 'reaction' : att.economie),
    jouee: { attaque: att, reaction, jet, critique: naturel(jet) === 20, groupes, smite: null },
  };
}

/** Bouton « Critique » : ajoute le maximum aux dés déjà lancés, sans relancer. */
export const passerEnCritique = (j: AttaqueJouee): AttaqueJouee => ({ ...j, critique: true });

export interface TotauxAttaque {
  arme: number;
  smite: number | null;
  total: number;
}

export function totauxAttaque(j: AttaqueJouee): TotauxAttaque {
  const arme = totalDegats(j.groupes, j.attaque.degats, j.critique);
  const smite = j.smite ? totalDegats(j.smite.groupes, [], j.critique) : null;
  return { arme, smite, total: arme + (smite ?? 0) };
}

export interface ChoixSmite {
  action: ActionDef;
  /** L'utilisation gratuite sera consommée. */
  gratuit: boolean;
  /** Coût en points de sort (au niveau de base) si ce n'est pas gratuit. */
  cout: number;
  payable: boolean;
}

/**
 * Smites proposés sur une attaque qui touche. Divine Smite est un sort lancé en action bonus :
 * pas de smite sur une réaction, ni sur une attaque qui prend elle-même l'action bonus,
 * ni si l'action bonus du tour est déjà partie. Un seul smite par attaque.
 */
export function smitesProposables(p: Personnage, e: Etat, j: AttaqueJouee): { raison: string | null; choix: ChoixSmite[] } {
  if (j.smite) return { raison: null, choix: [] };
  const raison = j.reaction
    ? 'Attaque de réaction : pas de smite hors de ton tour.'
    : j.attaque.economie === 'bonus'
      ? 'Cette attaque utilise ton action bonus : pas de smite sur ce coup.'
      : e.tour.bonus
        ? 'Action bonus déjà utilisée ce tour : pas de smite.'
        : null;
  if (raison) return { raison, choix: [] };
  const choix = p.actions
    .filter((a) => a.smite && a.sort)
    .map((a) => ({ action: a, gratuit: gratuitDisponible(e, a), cout: coutSort(p, a.sort!.niveau), payable: peutPayer(p, e, a) }));
  return { raison: null, choix };
}

/** Ajoute un smite à l'attaque : gratuit d'abord, sinon au niveau de base. Prend l'action bonus. */
export function ajouterSmite(rng: Rng, p: Personnage, e: Etat, j: AttaqueJouee, idAction: string): { etat: Etat; jouee: AttaqueJouee } | null {
  const { choix } = smitesProposables(p, e, j);
  const c = choix.find((x) => x.action.id === idAction);
  if (!c) return null;
  const paye = payer(p, e, c.action);
  if (!paye) return null;
  const niveau = paye.niveau!;
  // Un smite à concentration (Shining Smite) démarre son effet et remplace la concentration en cours.
  const etat = c.action.effet ? demarrerEffet(p, paye.etat, c.action.effet).etat : paye.etat;
  return {
    etat: marquer(etat, 'bonus'),
    jouee: { ...j, smite: { action: action(p, idAction), gratuit: paye.gratuit, niveau, groupes: lancerDegats(rng, [desSmite(c.action, niveau)]), contre: false } },
  };
}

/** Bonus du smite contre un fiélon ou un mort-vivant, proposé une fois le smite posé. */
export function ajouterBonusContre(rng: Rng, j: AttaqueJouee): AttaqueJouee {
  const s = j.smite;
  const contre = s?.action.smite?.contre;
  if (!s || !contre || s.contre) return j;
  return { ...j, smite: { ...s, contre: true, groupes: [...s.groupes, ...lancerDegats(rng, [{ ...contre.des, label: contre.label }])] } };
}

/** Rappels à afficher sur le résultat : botte de l'arme, raison de l'absence de smite, effet du smite. */
export function rappelsAttaque(p: Personnage, e: Etat, j: AttaqueJouee): string[] {
  const out: string[] = [];
  const botte = j.attaque.botte ? p.bottes[j.attaque.botte] : null;
  if (botte) out.push(botte.rappel);
  const { raison } = smitesProposables(p, e, j);
  if (raison && !j.smite) out.push(raison);
  if (j.smite?.action.smite?.rappel) out.push(j.smite.action.smite.rappel);
  return out;
}
