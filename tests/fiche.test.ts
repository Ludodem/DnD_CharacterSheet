import { describe, expect, it } from 'vitest';
import { demarrerEffet } from '../src/moteur/actions';
import { attaquesDisponibles, resumeAttaque } from '../src/moteur/attaques';
import { attaqueSorts, bonusMaitrise, classeArmure, composantesCompetence, composantesSauvegarde, ddSorts, enMetres, maitrise, modDe, perceptionPassive, pvMax, seuilsXp, total, vitesseFt } from '../src/moteur/calculs';
import { equiper } from '../src/moteur/equipement';
import { formule, frais, korgun as p } from './aide';

describe('valeurs de la fiche de Korgun', () => {
  it('modificateurs et maîtrise', () => {
    expect([18, 10, 14, 8, 16].map(modDe)).toEqual([4, 0, 2, -1, 3]);
    expect([1, 4, 5, 8, 9, 17].map(bonusMaitrise)).toEqual([2, 2, 3, 3, 4, 6]);
    expect(maitrise(p)).toBe(3);
  });

  it('sauvegardes et compétences, avec leur formule', () => {
    expect(formule(composantesSauvegarde(p, 'cha'))).toBe('3 CHA + 3 maîtrise');
    expect(total(composantesSauvegarde(p, 'wis'))).toBe(2);
    expect(total(composantesSauvegarde(p, 'con'))).toBe(2);
    expect(total(composantesCompetence(p, 'athletics'))).toBe(7);
    expect(total(composantesCompetence(p, 'stealth'))).toBe(0);
  });

  it('magie, perception passive, vitesse, XP', () => {
    expect(ddSorts(p)).toBe(14);
    expect(attaqueSorts(p)).toBe(6);
    expect(perceptionPassive(p)).toBe(12);
    expect(enMetres(vitesseFt(p, frais()))).toBe(10.5);
    expect(seuilsXp(5)).toEqual({ actuel: 6500, suivant: 14000 });
  });

  it('CA 18 : Chain Mail 16 + bouclier 2, sans la Dextérité', () => {
    const ca = classeArmure(p, frais());
    expect(ca.total).toBe(18);
    expect(formule(ca.lignes)).toBe('16 Chain Mail + 2 Bouclier');
    expect(ca.armureLourde).toBe(true);
  });

  it('la CA suit ce qui est équipé', () => {
    let e = equiper(frais(), 'shield', false);
    expect(classeArmure(p, e).total).toBe(16);
    e = equiper(e, 'chainmail', false);
    expect(classeArmure(p, e).total).toBe(10);
    expect(classeArmure(p, e).desavantageDiscretion).toBeNull();
  });

  it('Shield of Faith : +2 CA sur soi, rien sur un allié', () => {
    expect(classeArmure(p, demarrerEffet(p, frais(), 'sof').etat).total).toBe(20);
    expect(classeArmure(p, demarrerEffet(p, frais(), 'sofa').etat).total).toBe(18);
  });

  it('Large Form : vitesse +3 m', () => {
    expect(enMetres(vitesseFt(p, demarrerEffet(p, frais(), 'large').etat))).toBe(13.5);
  });

  it('Aid : +5 PV maximum', () => {
    expect(pvMax(p, frais())).toBe(54);
    expect(pvMax(p, demarrerEffet(p, frais(), 'aid').etat)).toBe(59);
  });
});

describe('cartes d’attaque d’après les armes équipées', () => {
  const carte = (e = frais()) => Object.fromEntries(attaquesDisponibles(p, e).map((a) => [a.id, a]));

  it('les quatre cartes du prototype, dans l’ordre', () => {
    expect(attaquesDisponibles(p, frais()).map((a) => a.nom)).toEqual(['Trident +1', 'Jet de trident', 'Longsword', 'Manche']);
  });

  it('Trident +1 : +8, 1d8+7', () => {
    const t = carte().trident1;
    expect(formule(t.attaque)).toBe('4 STR + 3 maîtrise + 1 magie');
    expect(t.de).toEqual({ n: 1, d: 8 });
    expect(formule(t.degats)).toBe('4 STR + 2 Dueling + 1 magie');
    expect(t.botte).toBe('Topple');
    expect(t.sousTitre).toBe('Mêlée · perforant');
  });

  it('Jet de trident, Longsword, Manche', () => {
    const c = carte();
    expect(c['trident1:jet'].sousTitre).toBe('Jet 6 / 18 m · perforant');
    expect(total(c['trident1:jet'].attaque)).toBe(8);
    expect(total(c.longsword.attaque)).toBe(7);
    expect(total(c.longsword.degats)).toBe(6);
    expect(c.longsword.botte).toBe('Sap');
    // Coup de manche : +7 / 1d4+6, Dueling inclus, sans le bonus magique, action bonus.
    expect(total(c.manche.attaque)).toBe(7);
    expect(c.manche.de).toEqual({ n: 1, d: 4 });
    expect(total(c.manche.degats)).toBe(6);
    expect(c.manche.economie).toBe('bonus');
    expect(c.manche.botte).toBeNull();
  });

  it('ranger une arme retire ses cartes, coup de manche compris', () => {
    const e = equiper(frais(), 'trident1', false);
    expect(attaquesDisponibles(p, e).map((a) => a.id)).toEqual(['longsword']);
  });

  it('équiper le Trident Magma ajoute ses cartes', () => {
    const ids = attaquesDisponibles(p, equiper(frais(), 'magma', true)).map((a) => a.id);
    expect(ids).toContain('magma');
    expect(ids).toContain('magma:jet');
  });

  it('sans Dueling ni bouclier, une arme polyvalente passe à deux mains', () => {
    const sansStyle = { ...p, styles: [] };
    const e = equiper(frais(), 'shield', false);
    const epee = attaquesDisponibles(sansStyle, e).find((a) => a.id === 'longsword')!;
    expect(epee.de).toEqual({ n: 1, d: 10 });
    expect(formule(epee.degats)).toBe('4 STR');
    // Avec Dueling, garder une main reste le meilleur choix.
    expect(attaquesDisponibles(p, e).find((a) => a.id === 'longsword')!.de).toEqual({ n: 1, d: 8 });
  });

  it('la carte reflète les effets actifs', () => {
    let e = demarrerEffet(p, frais(), 'sacred').etat;
    e = demarrerEffet(p, e, 'bless').etat;
    e = demarrerEffet(p, e, 'favor').etat;
    const r = resumeAttaque(p, e, carte(e).trident1);
    expect(r.bonus).toBe(11);
    expect(r.desAttaque).toEqual([{ d: 4, label: 'Bless' }]);
    expect(r.bonusDegats).toBe(7);
    expect(r.desDegats).toEqual([{ d: 4, label: 'Divine Favor' }]);
  });
});
