import { describe, expect, it } from 'vitest';
import { demarrerEffet, reste } from '../src/moteur/actions';
import { etatInitial, normaliser } from '../src/moteur/etat';
import { ajouterObjet, equiper, lier, modifierObjet, supprimerObjet } from '../src/moteur/equipement';
import { reposCourt, reposLong } from '../src/moteur/repos';
import { attaquesRestantes, basculer, noterAttaque, nouveauTour } from '../src/moteur/tour';
import type { Etat } from '../src/moteur/types';
import { frais, korgun as p } from './aide';

function entame(): Etat {
  let e: Etat = { ...frais(), pv: 20, pvTemp: 4, desDeVie: 1, inspiration: true, bardique: 8 };
  e = { ...e, ressources: { sp: 3, loh: 5, cd: 0, stone: 1, smite: 0, steed: 0, large: 0 } };
  for (const id of ['sacred', 'bless', 'large', 'aid']) e = demarrerEffet(p, e, id).etat;
  return noterAttaque(e, 'action');
}

describe('repos court', () => {
  const e = reposCourt(p, entame());

  it('+1 Channel Divinity, rien d’autre', () => {
    expect(e.ressources).toEqual({ sp: 3, loh: 5, cd: 1, stone: 1, smite: 0, steed: 0, large: 0 });
    expect(reste(reposCourt(p, frais()), 'cd')).toBe(2); // jamais au-dessus du maximum
  });

  it('fin des effets sauf Aid, concentration comprise', () => {
    expect(e.effets).toEqual(['aid']);
    expect(e.concentration).toBeNull();
    expect(e.pv).toBe(25);
  });

  it('le dé bardique s’efface, pas l’inspiration héroïque', () => {
    expect([e.bardique, e.inspiration]).toEqual([0, true]);
  });

  it('PV, dés de vie et PV temporaires inchangés', () => {
    expect([e.pvTemp, e.desDeVie]).toEqual([4, 1]);
  });
});

describe('repos long', () => {
  const e = reposLong(p, { ...entame(), pv: 0, mortEchecs: 2 });

  it('tout est restauré', () => {
    expect(e.ressources).toEqual({ sp: 14, loh: 25, cd: 2, stone: 3, smite: 1, steed: 1, large: 1 });
    expect([e.pv, e.pvTemp, e.desDeVie, e.mortEchecs]).toEqual([62, 0, 5, 0]);
  });

  it('tous les effets prennent fin, Aid compris', () => {
    expect([e.effets, e.concentration]).toEqual([[], null]);
  });

  it('l’inspiration héroïque reste, le dé bardique s’efface', () => {
    expect([e.inspiration, e.bardique]).toEqual([true, 0]);
  });
});

describe('suivi du tour', () => {
  it('deux attaques par action (Extra Attack)', () => {
    let e = frais();
    expect(attaquesRestantes(p, e)).toBe(2);
    e = noterAttaque(e, 'action');
    expect([e.tour.action, attaquesRestantes(p, e)]).toEqual([true, 1]);
    e = noterAttaque(e, 'action');
    expect(attaquesRestantes(p, e)).toBe(0);
  });

  it('nouveau tour : tout est libéré', () => {
    const e = nouveauTour(noterAttaque(noterAttaque(frais(), 'bonus'), 'reaction'));
    expect(e.tour).toEqual({ action: false, bonus: false, reaction: false, attaques: 0 });
  });

  it('les jetons se corrigent à la main', () => {
    let e = basculer(noterAttaque(frais(), 'action'), 'action');
    expect(e.tour).toMatchObject({ action: false, attaques: 0 });
    e = basculer(e, 'bonus');
    expect(e.tour.bonus).toBe(true);
  });
});

describe('équipement', () => {
  it('une seule armure et un seul bouclier portés', () => {
    let e = ajouterObjet(frais(), 'plate')!;
    e = { ...e, objets: e.objets.map((o) => (o.id === 'plate' ? { ...o, type: 'armure' as const } : o)) };
    e = equiper(e, 'plate', true);
    expect(e.objets.find((o) => o.id === 'chainmail')!.equipe).toBe(false);
    expect(e.objets.find((o) => o.id === 'trident1')!.equipe).toBe(true);
  });

  it('trois objets liés au plus', () => {
    let e = frais();
    e = lier(e, 'pelerine', true)!;
    e = lier(e, 'pendentif', true)!;
    expect(lier(e, 'longsword', true)).toBeNull();
    expect(lier(lier(e, 'pendentif', false)!, 'longsword', true)).not.toBeNull();
  });

  it('ajouter, renommer, supprimer', () => {
    let e = ajouterObjet(frais(), 'corde')!;
    e = modifierObjet(e, 'corde', { nom: '  Corde  ', desc: '15 m' });
    expect(e.objets.at(-1)).toMatchObject({ nom: 'Corde', desc: '15 m', type: 'divers', equipe: false });
    expect(modifierObjet(e, 'corde', { nom: ' ' }).objets.at(-1)!.nom).toBe('Objet');
    expect(supprimerObjet(e, 'corde').objets).toHaveLength(8);
    expect(ajouterObjet(e, 'corde')).toBeNull();
  });
});

describe('chargement d’un état enregistré', () => {
  it('rien, ou n’importe quoi : état neuf', () => {
    for (const brut of [null, undefined, 'x', 42, []]) expect(normaliser(p, brut)).toEqual(etatInitial(p));
  });

  it('un état complet se recharge à l’identique', () => {
    const e = { ...entame(), notes: 'Session 12', xp: 7000, modifieLe: 123 };
    expect(normaliser(p, JSON.parse(JSON.stringify(e)))).toEqual(e);
  });

  it('un état d’une ancienne version : les champs absents prennent leur valeur par défaut', () => {
    const e = normaliser(p, { pv: 31, ressources: { sp: 6 }, notes: 'vieux' });
    expect([e.pv, e.notes, reste(e, 'sp'), reste(e, 'loh')]).toEqual([31, 'vieux', 6, 25]);
    expect(e.tour).toEqual({ action: false, bonus: false, reaction: false, attaques: 0 });
    expect(e.objets).toEqual(etatInitial(p).objets);
    expect(e.barreRapide).toEqual(['sacred', 'favor', 'bless', 'loh']);
  });

  it('valeurs hors bornes ou inconnues écartées', () => {
    const e = normaliser(p, {
      pv: 999,
      desDeVie: -2,
      bardique: 7,
      ressources: { sp: 40, inconnue: 3 },
      effets: ['bless', 'bless', 'nexistepas'],
      concentration: 'sacred',
      barreRapide: ['loh', 'nexistepas', 'loh'],
      objets: [{ id: 'a', nom: 'A', lie: true }, { id: 'b', lie: true }, { id: 'c', lie: true }, { id: 'd', lie: true }, { id: 'a' }, null],
    });
    expect([e.pv, e.desDeVie, e.bardique]).toEqual([62, 0, 0]);
    expect(e.ressources.sp).toBe(14);
    expect(e.ressources).not.toHaveProperty('inconnue');
    expect(e.effets).toEqual(['bless']);
    expect(e.concentration).toBeNull();
    expect(e.barreRapide).toEqual(['loh']);
    expect(e.objets.map((o) => [o.id, o.lie])).toEqual([['a', true], ['b', true], ['c', true], ['d', false]]);
  });

  it('les PV au-dessus de 62 ne tiennent que si Aid est actif', () => {
    expect(normaliser(p, { pv: 67, effets: ['aid'] }).pv).toBe(67);
    expect(normaliser(p, { pv: 67 }).pv).toBe(62);
  });
});
