import { describe, expect, it } from 'vitest';
import { demarrerEffet } from '../src/moteur/actions';
import { ajouterDe, ecarte, ignorerModeForce, lancerD20, lancerPrepare, naturel, preparerCompetence, preparerSauvegarde, preparerTest, resoudreMode, totalD20 } from '../src/moteur/d20';
import { rngCrypto, rngFixe } from '../src/moteur/des';
import { equiper } from '../src/moteur/equipement';
import { frais, korgun as p } from './aide';

describe('avantage et désavantage', () => {
  it('jet normal : on garde le premier dé', () => {
    const j = lancerD20(rngFixe([7, 15]), { fixes: [{ v: 4, label: 'STR' }] });
    expect(naturel(j)).toBe(7);
    expect(ecarte(j)).toBeNull();
    expect(totalD20(j)).toBe(11);
  });

  it('avantage garde le plus haut, désavantage le plus bas', () => {
    const a = lancerD20(rngFixe([7, 15]), { demande: 'a' });
    expect([naturel(a), ecarte(a)]).toEqual([15, 7]);
    const d = lancerD20(rngFixe([7, 15]), { demande: 'd' });
    expect([naturel(d), ecarte(d)]).toEqual([7, 15]);
  });

  it('les deux s’annulent', () => {
    expect(resoudreMode('a', { desavantage: 'armure lourde' })).toEqual({
      mode: 'n',
      force: false,
      note: 'Avantage et désavantage s’annulent (armure lourde).',
    });
    expect(resoudreMode('d', { avantage: 'Large Form' }).mode).toBe('n');
  });

  it('un mode automatique est signalé et peut être ignoré sans relancer', () => {
    const j = lancerD20(rngFixe([12, 3]), { regles: { desavantage: 'armure lourde' } });
    expect(j.mode).toBe('d');
    expect(j.force).toBe(true);
    expect(j.note).toBe('Désavantage appliqué : armure lourde.');
    expect(naturel(j)).toBe(3);
    const libre = ignorerModeForce(j);
    expect(libre.mode).toBe('n');
    expect(naturel(libre)).toBe(12); // le premier dé
  });

  it('un mode demandé par le joueur n’est pas « forcé »', () => {
    const j = lancerD20(rngFixe([12, 3]), { demande: 'd', regles: { desavantage: 'armure lourde' } });
    expect(j.force).toBe(false);
    expect(ignorerModeForce(j)).toBe(j);
  });

  it('dé bardique ajouté au total', () => {
    const j = ajouterDe(lancerD20(rngFixe([10, 1])), rngFixe([5]), { d: 8, label: 'barde' });
    expect(totalD20(j)).toBe(15);
  });
});

describe('règles automatiques des jets de Korgun', () => {
  it('Stealth : désavantage en armure lourde, pas sans', () => {
    expect(preparerCompetence(p, frais(), 'stealth').regles.desavantage).toBe('armure lourde');
    expect(preparerCompetence(p, equiper(frais(), 'chainmail', false), 'stealth').regles.desavantage).toBeNull();
    expect(preparerCompetence(p, frais(), 'perception').regles.desavantage).toBeNull();
  });

  it('Stealth avec avantage demandé : les deux s’annulent', () => {
    const j = lancerPrepare(rngFixe([4, 18]), preparerCompetence(p, frais(), 'stealth'), 'a');
    expect(j.mode).toBe('n');
    expect(naturel(j)).toBe(4);
  });

  it('Large Form : avantage aux tests de Force et d’Athletics seulement', () => {
    const e = demarrerEffet(p, frais(), 'large').etat;
    expect(preparerTest(p, e, 'str', 'Strength · test').regles.avantage).toBe('Large Form');
    expect(preparerCompetence(p, e, 'athletics').regles.avantage).toBe('Large Form');
    expect(preparerSauvegarde(p, e, 'str', 'Strength · sauvegarde').regles.avantage).toBeNull();
    expect(preparerTest(p, e, 'dex', 'Dexterity · test').regles.avantage).toBeNull();
    expect(preparerTest(p, frais(), 'str', 'Strength · test').regles.avantage).toBeNull();
  });

  it('Bless : +1d4 aux sauvegardes, pas aux tests', () => {
    const e = demarrerEffet(p, frais(), 'bless').etat;
    expect(preparerSauvegarde(p, e, 'wis', 'Wisdom · sauvegarde').des).toEqual([{ d: 4, label: 'Bless' }]);
    expect(preparerTest(p, e, 'wis', 'Wisdom · test').des).toEqual([]);
    expect(preparerCompetence(p, e, 'perception').des).toEqual([]);
  });

  it('rappel Powerful Build sur les jets de saisie', () => {
    const texte = 'Powerful Build : avantage si c’est pour mettre fin à une saisie.';
    expect(preparerCompetence(p, frais(), 'athletics').notes).toEqual([texte]);
    expect(preparerCompetence(p, frais(), 'acrobatics').notes).toEqual([texte]);
    expect(preparerTest(p, frais(), 'str', 't').notes).toEqual([texte]);
    expect(preparerCompetence(p, frais(), 'perception').notes).toEqual([]);
  });
});

describe('dé réel', () => {
  it('reste dans les bornes', () => {
    for (const d of [4, 6, 8, 10, 12, 20, 100])
      for (let i = 0; i < 200; i++) {
        const v = rngCrypto(d);
        expect(v).toBeGreaterThanOrEqual(1);
        expect(v).toBeLessThanOrEqual(d);
      }
  });
});
