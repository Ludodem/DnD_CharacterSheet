import { describe, expect, it } from 'vitest';
import { action, demarrerEffet, desSmite, effetEnCours, fixerRessource, niveauxPossibles, payer, peutPayer, reste, terminerEffet, utiliser } from '../src/moteur/actions';
import { pvMax } from '../src/moteur/calculs';
import type { Etat } from '../src/moteur/types';
import { frais, korgun as p } from './aide';

const avec = (e: Etat, r: Record<string, number>): Etat => ({ ...e, ressources: { ...e.ressources, ...r } });

describe('spell points', () => {
  it('niveau 1 = 2 points, niveau 2 = 3 points', () => {
    expect(reste(utiliser(p, frais(), 'bless')!.etat, 'sp')).toBe(12);
    expect(reste(utiliser(p, frais(), 'bless', { niveau: 2 })!.etat, 'sp')).toBe(11);
    expect(reste(utiliser(p, frais(), 'aid')!.etat, 'sp')).toBe(11);
  });

  it('niveaux proposés : surclassable ou non', () => {
    expect(niveauxPossibles(p, action(p, 'bless'))).toEqual([1, 2]);
    expect(niveauxPossibles(p, action(p, 'favor'))).toEqual([1]);
    expect(niveauxPossibles(p, action(p, 'aid'))).toEqual([2]);
  });

  it('refus sans assez de points', () => {
    const e = avec(frais(), { sp: 2 });
    expect(peutPayer(p, e, action(p, 'aid'))).toBe(false);
    expect(utiliser(p, e, 'aid')).toBeNull();
    expect(utiliser(p, e, 'bless')).not.toBeNull();
  });
});

describe('gratuit d’abord', () => {
  it('Find Steed consomme son utilisation gratuite avant les spell points', () => {
    const un = utiliser(p, frais(), 'steed')!;
    expect(un.gratuit).toBe(true);
    expect(reste(un.etat, 'steed')).toBe(0);
    expect(reste(un.etat, 'sp')).toBe(14);
    const deux = utiliser(p, un.etat, 'steed')!;
    expect(deux.gratuit).toBe(false);
    expect(reste(deux.etat, 'sp')).toBe(11);
  });

  it('le gratuit reste utilisable à court de points', () => {
    const e = avec(frais(), { sp: 0 });
    expect(peutPayer(p, e, action(p, 'dsmite'))).toBe(true);
    expect(peutPayer(p, e, action(p, 'tsmite'))).toBe(false);
  });

  it('l’action dépliée peut forcer les points (surclassement) ou le gratuit', () => {
    const a = action(p, 'dsmite');
    const points = payer(p, frais(), a, 2, 'points')!;
    expect([points.gratuit, points.niveau, reste(points.etat, 'sp'), reste(points.etat, 'smite')]).toEqual([false, 2, 11, 1]);
    const gratuit = payer(p, frais(), a, 2, 'gratuit')!;
    expect([gratuit.gratuit, gratuit.niveau]).toEqual([true, 1]); // le gratuit part au niveau de base
    expect(payer(p, avec(frais(), { smite: 0 }), a, 1, 'gratuit')).toBeNull();
  });

  it('smite surclassé : +1 dé par niveau', () => {
    expect(desSmite(action(p, 'dsmite'), 1)).toEqual({ n: 2, d: 8, label: 'radiant' });
    expect(desSmite(action(p, 'dsmite'), 2)).toEqual({ n: 3, d: 8, label: 'radiant' });
    expect(desSmite(action(p, 'tsmite'), 2)).toEqual({ n: 3, d: 6, label: 'tonnerre' });
  });
});

describe('ressources et effets', () => {
  it('Sacred Weapon et Divine Sense dépensent Channel Divinity', () => {
    const un = utiliser(p, frais(), 'sacred')!;
    expect(reste(un.etat, 'cd')).toBe(1);
    expect(un.etat.effets).toEqual(['sacred']);
    const deux = utiliser(p, un.etat, 'sense')!;
    expect(reste(deux.etat, 'cd')).toBe(0);
    expect(utiliser(p, deux.etat, 'sacred')).toBeNull();
  });

  it('Large Form : une fois par repos long', () => {
    const un = utiliser(p, frais(), 'large')!;
    expect(un.etat.effets).toEqual(['large']);
    expect(utiliser(p, un.etat, 'large')).toBeNull();
  });

  it('réglage manuel d’une ressource, borné', () => {
    expect(reste(fixerRessource(p, frais(), 'sp', 99), 'sp')).toBe(14);
    expect(reste(fixerRessource(p, frais(), 'sp', -3), 'sp')).toBe(0);
    expect(reste(fixerRessource(p, avec(frais(), { smite: 0 }), 'smite', 1), 'smite')).toBe(1);
  });

  it('les jetons du tour suivent l’économie d’action', () => {
    expect(utiliser(p, frais(), 'bless')!.etat.tour).toMatchObject({ action: true, bonus: false });
    expect(utiliser(p, frais(), 'favor')!.etat.tour).toMatchObject({ action: false, bonus: true });
  });
});

describe('concentration', () => {
  it('un seul sort : le second remplace le premier et le signale', () => {
    const bless = utiliser(p, frais(), 'bless')!;
    expect(bless.etat.concentration).toBe('bless');
    expect(bless.remplace).toBeNull();
    const sof = utiliser(p, bless.etat, 'sof')!;
    expect(sof.remplace).toBe('bless');
    expect(sof.etat.concentration).toBe('sof');
    expect(sof.etat.effets).toEqual(['sof']);
  });

  it('un effet sans concentration ne remplace rien', () => {
    const e = utiliser(p, utiliser(p, frais(), 'bless')!.etat, 'favor')!;
    expect(e.remplace).toBeNull();
    expect(e.etat.effets).toEqual(['bless', 'favor']);
    expect(e.etat.concentration).toBe('bless');
  });

  it('mettre fin à l’effet libère la concentration', () => {
    const e = terminerEffet(p, utiliser(p, frais(), 'bless')!.etat, 'bless');
    expect(e.effets).toEqual([]);
    expect(e.concentration).toBeNull();
  });

  it('Shield of Faith sur un allié : concentration, sans bonus de CA, et remplace celui sur soi', () => {
    const moi = utiliser(p, frais(), 'sof')!;
    const allie = utiliser(p, moi.etat, 'sof', { allie: true })!;
    expect(allie.effet).toBe('sofa');
    expect(allie.etat.effets).toEqual(['sofa']);
    expect(allie.etat.concentration).toBe('sofa');
    expect(effetEnCours(allie.etat, action(p, 'sof'))).toBe('sofa');
  });
});

describe('Aid', () => {
  it('+5 PV maximum et actuels', () => {
    const e = utiliser(p, { ...frais(), pv: 40 }, 'aid')!.etat;
    expect([e.pv, pvMax(p, e)]).toEqual([45, 59]);
  });

  it('lancé sans moi : aucun effet sur Korgun', () => {
    const r = utiliser(p, { ...frais(), pv: 40 }, 'aid', { allie: true })!;
    expect(r.effet).toBeNull();
    expect([r.etat.pv, r.etat.effets, reste(r.etat, 'sp')]).toEqual([40, [], 11]);
  });

  it('à la fin, les PV retombent au maximum normal', () => {
    const actif = demarrerEffet(p, frais(), 'aid').etat;
    expect(actif.pv).toBe(59);
    expect(terminerEffet(p, actif, 'aid').pv).toBe(54);
    expect(terminerEffet(p, { ...actif, pv: 30 }, 'aid').pv).toBe(30);
  });

  it('relancer Aid déjà actif ne cumule pas', () => {
    const e = demarrerEffet(p, demarrerEffet(p, frais(), 'aid').etat, 'aid').etat;
    expect([e.pv, e.effets]).toEqual([59, ['aid']]);
  });
});
