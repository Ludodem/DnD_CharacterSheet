import { describe, expect, it } from 'vitest';
import { demarrerEffet, reste, utiliser } from '../src/moteur/actions';
import { lancerPrepare, totalD20 } from '../src/moteur/d20';
import { rngFixe } from '../src/moteur/des';
import { concentrationMenacee, ddConcentration, lancerDeDeVie, perdreConcentration, preparerConcentration, reduireDegats, sauvegardeMort, soigner, soinReserve, subirDegats } from '../src/moteur/pv';
import type { Etat } from '../src/moteur/types';
import { frais, korgun as p } from './aide';

describe('dégâts subis', () => {
  it('les PV temporaires d’abord', () => {
    const { etat } = subirDegats(p, { ...frais(), pvTemp: 8 }, 5);
    expect([etat.pv, etat.pvTemp]).toEqual([54, 3]);
    const suite = subirDegats(p, etat, 10).etat;
    expect([suite.pv, suite.pvTemp]).toEqual([47, 0]);
  });

  it('jamais sous 0 ; à 0 PV la concentration tombe', () => {
    const e = utiliser(p, { ...frais(), pv: 6 }, 'bless')!.etat;
    const b = subirDegats(p, e, 30);
    expect(b.etat.pv).toBe(0);
    expect(b.tombe).toBe(true);
    expect(b.concentration).toBe('bless');
    expect(b.etat.concentration).toBeNull();
    expect(b.etat.effets).toEqual([]);
    expect(concentrationMenacee(b.etat, b, 30)).toBe(false);
  });
});

describe('sauvegarde de concentration', () => {
  it('DD = max(10, moitié des dégâts)', () => {
    expect([1, 19, 20, 21, 22, 37, 80].map(ddConcentration)).toEqual([10, 10, 10, 10, 11, 18, 30]);
  });

  it('due seulement si un sort est maintenu', () => {
    const sans = subirDegats(p, frais(), 12);
    expect(concentrationMenacee(sans.etat, sans, 12)).toBe(false);
    const e = utiliser(p, frais(), 'bless')!.etat;
    const avec = subirDegats(p, e, 12);
    expect(concentrationMenacee(avec.etat, avec, 12)).toBe(true);
  });

  it('CON +2, et Bless s’y ajoute', () => {
    const e = utiliser(p, frais(), 'bless')!.etat;
    const jet = preparerConcentration(p, e, 30);
    expect(jet.dd).toBe(15);
    expect(jet.des).toEqual([{ d: 4, label: 'Bless' }]);
    expect(totalD20(lancerPrepare(rngFixe([11, 1, 3]), jet))).toBe(16);
    expect(preparerConcentration(p, utiliser(p, frais(), 'sof')!.etat, 30).des).toEqual([]);
  });

  it('en cas d’échec le sort prend fin', () => {
    const e = perdreConcentration(p, utiliser(p, frais(), 'sof')!.etat);
    expect([e.effets, e.concentration]).toEqual([[], null]);
  });
});

describe('Stone’s Endurance', () => {
  it('1d12 + CON : rend les PV, dépense une utilisation, prend la réaction', () => {
    const b = subirDegats(p, frais(), 20);
    const r = reduireDegats(rngFixe([7]), p, b.etat, 'stone', 20)!;
    expect(r.reduction).toBe(9);
    expect(r.degatsRestants).toBe(11);
    expect(r.etat.pv).toBe(43);
    expect(reste(r.etat, 'stone')).toBe(2);
    expect(r.etat.tour.reaction).toBe(true);
  });

  it('le DD de concentration est recalculé sur les dégâts restants', () => {
    const b = subirDegats(p, utiliser(p, frais(), 'bless')!.etat, 30);
    expect(ddConcentration(30)).toBe(15);
    const r = reduireDegats(rngFixe([8]), p, b.etat, 'stone', 30)!;
    expect(ddConcentration(r.degatsRestants)).toBe(10);
  });

  it('ne réduit pas plus que les dégâts subis', () => {
    const b = subirDegats(p, frais(), 4);
    const r = reduireDegats(rngFixe([12]), p, b.etat, 'stone', 4)!;
    expect([r.reduction, r.degatsRestants, r.etat.pv]).toEqual([4, 0, 54]);
  });

  it('un coup qui dépasse les PV restants : seul ce qui passe sous l’excès est rendu', () => {
    // 62 dégâts sur 54 PV : 8 de trop. Réduire de 9 ne rend qu’1 PV ; réduire de 5 laisse à 0.
    const b = subirDegats(p, frais(), 62);
    expect([b.etat.pv, b.exces]).toEqual([0, 8]);
    expect(reduireDegats(rngFixe([7]), p, b.etat, 'stone', 62, b.exces)!.etat.pv).toBe(1);
    expect(reduireDegats(rngFixe([3]), p, b.etat, 'stone', 62, b.exces)!.etat.pv).toBe(0);
    expect(subirDegats(p, { ...frais(), pvTemp: 5 }, 10).exces).toBe(0);
  });

  it('plus d’utilisation : refus', () => {
    const e: Etat = { ...frais(), ressources: { ...frais().ressources, stone: 0 } };
    expect(reduireDegats(rngFixe([5]), p, e, 'stone', 10)).toBeNull();
  });
});

describe('soins', () => {
  it('plafonnés au maximum, Aid compris', () => {
    expect(soigner(p, { ...frais(), pv: 52 }, 10)).toMatchObject({ rendu: 2, etat: { pv: 54 } });
    const aid = demarrerEffet(p, { ...frais(), pv: 52 }, 'aid').etat;
    expect(soigner(p, aid, 10).etat.pv).toBe(59);
  });

  it('Lay on Hands sur soi et sur un allié', () => {
    const moi = soinReserve(p, { ...frais(), pv: 40 }, 'loh', 8, true)!;
    expect([moi.etat.pv, reste(moi.etat, 'loh'), moi.etat.tour.bonus]).toEqual([48, 17, true]);
    const allie = soinReserve(p, { ...frais(), pv: 50 }, 'loh', 8, false)!;
    expect([allie.etat.pv, reste(allie.etat, 'loh')]).toEqual([50, 17]);
    expect(soinReserve(p, frais(), 'loh', 26, true)).toBeNull();
  });

  it('dé de vie : 1d10 + CON', () => {
    const r = lancerDeDeVie(rngFixe([6]), p, { ...frais(), pv: 40 })!;
    expect([r.total, r.rendu, r.etat.pv, r.etat.desDeVie]).toEqual([8, 8, 48, 4]);
    expect(lancerDeDeVie(rngFixe([6]), p, { ...frais(), desDeVie: 0 })).toBeNull();
  });
});

describe('sauvegardes contre la mort', () => {
  const aTerre = (extra: Partial<Etat> = {}): Etat => ({ ...frais(), pv: 0, ...extra });

  it('10 ou plus : réussite ; en dessous : échec', () => {
    expect(sauvegardeMort(rngFixe([10]), aTerre())).toMatchObject({ issue: 'reussite', etat: { mortReussites: 1 } });
    expect(sauvegardeMort(rngFixe([9]), aTerre())).toMatchObject({ issue: 'echec', etat: { mortEchecs: 1 } });
  });

  it('1 naturel = deux échecs', () => {
    expect(sauvegardeMort(rngFixe([1]), aTerre())).toMatchObject({ issue: 'deuxEchecs', etat: { mortEchecs: 2 } });
    expect(sauvegardeMort(rngFixe([1]), aTerre({ mortEchecs: 2 }))).toMatchObject({ issue: 'mort', etat: { mortEchecs: 3 } });
  });

  it('20 naturel = debout avec 1 PV, compteurs effacés', () => {
    const r = sauvegardeMort(rngFixe([20]), aTerre({ mortEchecs: 2, mortReussites: 1 }))!;
    expect(r.issue).toBe('releve');
    expect([r.etat.pv, r.etat.mortEchecs, r.etat.mortReussites]).toEqual([1, 0, 0]);
  });

  it('troisième réussite : stabilisé ; plus de jet ensuite, ni debout', () => {
    const r = sauvegardeMort(rngFixe([15]), aTerre({ mortReussites: 2 }))!;
    expect(r.issue).toBe('stabilise');
    expect(sauvegardeMort(rngFixe([15]), r.etat)).toBeNull();
    expect(sauvegardeMort(rngFixe([15]), frais())).toBeNull();
  });

  it('être soigné efface les compteurs', () => {
    const { etat } = soigner(p, aTerre({ mortEchecs: 2, mortReussites: 1 }), 5);
    expect([etat.pv, etat.mortEchecs, etat.mortReussites]).toEqual([5, 0, 0]);
  });
});
