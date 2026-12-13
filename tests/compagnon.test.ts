import { describe, expect, it } from 'vitest';
import { utiliser } from '../src/moteur/actions';
import { attaqueCompagnon, caCompagnon, changerPvCompagnon, defCompagnon, degatsCompagnon, invoquer, pvMaxCompagnon, renvoyer, voleCompagnon } from '../src/moteur/compagnon';
import { totalD20 } from '../src/moteur/d20';
import { rngFixe } from '../src/moteur/des';
import { normaliser } from '../src/moteur/etat';
import { reposLong } from '../src/moteur/repos';
import { frais, korgun } from './aide';

const valdyr = defCompagnon(korgun, 'valdyr');

describe('monture de Find Steed', () => {
  it('ses chiffres suivent le niveau du sort', () => {
    expect([caCompagnon(valdyr, 2), pvMaxCompagnon(valdyr, 2), voleCompagnon(valdyr, 2)]).toEqual([12, 25, false]);
    expect([caCompagnon(valdyr, 4), pvMaxCompagnon(valdyr, 4), voleCompagnon(valdyr, 4)]).toEqual([14, 45, true]);
  });

  it('Find Steed l’invoque au niveau 2, gratuitement d’abord', () => {
    const r = utiliser(korgun, frais(), 'steed')!;
    expect(r.gratuit).toBe(true);
    const e = invoquer(korgun, r.etat, 'valdyr', r.niveau!);
    expect(e.compagnons.valdyr).toEqual({ niveau: 2, pv: 25 });
  });

  it('Slam : attaque de sort du maître, 1d8 + niveau, critique de la table', () => {
    const e = invoquer(korgun, frais(), 'valdyr', 2);
    const a = attaqueCompagnon(rngFixe([15, 3, 6]), korgun, e, 'valdyr')!;
    expect(totalD20(a.jet)).toBe(15 + 6);
    expect(degatsCompagnon(a)).toBe(6 + 2);
    expect(degatsCompagnon({ ...a, critique: true })).toBe(8 + 6 + 2);
    // Pas encore invoqué : la fiche reste consultable, au niveau de base de Find Steed.
    expect(degatsCompagnon(attaqueCompagnon(rngFixe([1, 1, 4]), korgun, frais(), 'valdyr'))).toBe(4 + 2);
  });

  it('dégâts, soins bornés, disparition à 0 PV', () => {
    let e = invoquer(korgun, frais(), 'valdyr', 2);
    e = changerPvCompagnon(korgun, e, 'valdyr', 10).etat;
    expect(e.compagnons.valdyr.pv).toBe(15);
    e = changerPvCompagnon(korgun, e, 'valdyr', -99).etat;
    expect(e.compagnons.valdyr.pv).toBe(25);
    const r = changerPvCompagnon(korgun, e, 'valdyr', 40);
    expect(r.disparu).toBe(true);
    expect(r.etat.compagnons.valdyr).toBeUndefined();
  });

  it('reste présent après un repos long, se renvoie, et survit à un rechargement', () => {
    const e = changerPvCompagnon(korgun, invoquer(korgun, frais(), 'valdyr', 2), 'valdyr', 5).etat;
    expect(reposLong(korgun, e).compagnons.valdyr).toBeDefined();
    expect(renvoyer(e, 'valdyr').compagnons).toEqual({});
    expect(normaliser(korgun, JSON.parse(JSON.stringify(e))).compagnons.valdyr).toEqual({ niveau: 2, pv: 20 });
    expect(normaliser(korgun, { compagnons: { valdyr: { niveau: 2, pv: 999 }, intrus: { niveau: 1, pv: 1 } } }).compagnons).toEqual({ valdyr: { niveau: 2, pv: 25 } });
  });
});
