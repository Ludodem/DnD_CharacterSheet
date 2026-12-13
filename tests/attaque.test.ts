import { describe, expect, it } from 'vitest';
import { demarrerEffet, reste, utiliser } from '../src/moteur/actions';
import { ajouterBonusContre, ajouterSmite, attaqueDeLAction, attaquesDisponibles, lancerAttaque, passerEnCritique, rappelsAttaque, smitesProposables, totauxAttaque } from '../src/moteur/attaques';
import { totalD20 } from '../src/moteur/d20';
import { lancerDegats, totalDegats } from '../src/moteur/degats';
import { rngFixe } from '../src/moteur/des';
import { nouveauTour } from '../src/moteur/tour';
import { frais, korgun as p } from './aide';

const carte = (id: string, e = frais()) => attaquesDisponibles(p, e).find((a) => a.id === id)!;

describe('critique de la table', () => {
  it('maximum des dés en plus du jet, bonus comptés une fois : 1d8 + 1d4 + 7 → 8 + 4 + 7 + 1d8 + 1d4', () => {
    const g = lancerDegats(rngFixe([3, 2]), [{ n: 1, d: 8 }, { n: 1, d: 4, label: 'Divine Favor' }]);
    const fixes = [{ v: 7, label: 'bonus' }];
    expect(totalDegats(g, fixes)).toBe(3 + 2 + 7);
    expect(totalDegats(g, fixes, true)).toBe(8 + 4 + 7 + 3 + 2);
  });

  it('plusieurs dés par groupe : 2d8 critique = 16 + le jet', () => {
    const g = lancerDegats(rngFixe([5, 6]), [{ n: 2, d: 8 }]);
    expect(totalDegats(g, [], true)).toBe(27);
  });
});

describe('attaque : jet et dégâts ensemble', () => {
  it('Trident +1 sans effet', () => {
    const { jouee } = lancerAttaque(rngFixe([14, 2, 5]), p, frais(), carte('trident1'));
    expect(totalD20(jouee.jet)).toBe(22); // 14 + 4 + 3 + 1
    expect(jouee.critique).toBe(false);
    expect(totauxAttaque(jouee)).toEqual({ arme: 12, smite: null, total: 12 }); // 5 + 7
  });

  it('Sacred Weapon +3, Bless +1d4 à l’attaque, Divine Favor +1d4 aux dégâts', () => {
    let e = demarrerEffet(p, frais(), 'sacred').etat;
    e = demarrerEffet(p, e, 'bless').etat;
    e = demarrerEffet(p, e, 'favor').etat;
    // d20 10, second d20 1, Bless 3, arme 6, Divine Favor 2
    const { jouee } = lancerAttaque(rngFixe([10, 1, 3, 6, 2]), p, e, carte('trident1', e));
    expect(totalD20(jouee.jet)).toBe(10 + 8 + 3 + 3);
    expect(jouee.jet.fixes.map((f) => f.label)).toEqual(['STR', 'maîtrise', 'magie', 'Sacred Weapon']);
    expect(totauxAttaque(jouee).arme).toBe(6 + 2 + 7);
  });

  it('20 naturel : critique, Divine Favor compris', () => {
    const e = demarrerEffet(p, frais(), 'favor').etat;
    const { jouee } = lancerAttaque(rngFixe([20, 1, 3, 2]), p, e, carte('trident1', e));
    expect(jouee.critique).toBe(true);
    expect(totauxAttaque(jouee).arme).toBe(8 + 4 + 7 + 3 + 2);
  });

  it('bouton Critique : ajoute le maximum sans relancer', () => {
    const { jouee } = lancerAttaque(rngFixe([14, 2, 5]), p, frais(), carte('trident1'));
    const crit = passerEnCritique(jouee);
    expect(crit.groupes).toBe(jouee.groupes);
    expect(totauxAttaque(crit).arme).toBe(8 + 5 + 7);
  });

  it('avantage demandé à l’attaque', () => {
    const { jouee } = lancerAttaque(rngFixe([3, 17, 1]), p, frais(), carte('longsword'), { demande: 'a' });
    expect(totalD20(jouee.jet)).toBe(24);
  });
});

describe('smite après l’attaque', () => {
  const touche = (e = frais(), id = 'trident1', reaction = false) => lancerAttaque(rngFixe([14, 2, 5]), p, e, carte(id, e), { reaction });

  it('propose Divine Smite (gratuit) et Thunderous Smite (2 points)', () => {
    const { etat, jouee } = touche();
    const { raison, choix } = smitesProposables(p, etat, jouee);
    expect(raison).toBeNull();
    expect(choix.map((c) => [c.action.id, c.gratuit, c.cout, c.payable])).toEqual([
      ['dsmite', true, 2, true],
      ['tsmite', false, 2, true],
      ['ssmite', false, 3, true],
    ]);
  });

  it('gratuit d’abord : le Divine Smite gratuit part avant les spell points', () => {
    const { etat, jouee } = touche();
    const r = ajouterSmite(rngFixe([4, 6]), p, etat, jouee, 'dsmite')!;
    expect(r.jouee.smite).toMatchObject({ gratuit: true, niveau: 1 });
    expect(reste(r.etat, 'smite')).toBe(0);
    expect(reste(r.etat, 'sp')).toBe(14);
    expect(totauxAttaque(r.jouee)).toEqual({ arme: 12, smite: 10, total: 22 });
  });

  it('une fois le gratuit dépensé : 2 spell points', () => {
    let { etat, jouee } = touche();
    etat = { ...etat, ressources: { ...etat.ressources, smite: 0 } };
    const r = ajouterSmite(rngFixe([4, 6]), p, etat, jouee, 'dsmite')!;
    expect(r.jouee.smite!.gratuit).toBe(false);
    expect(reste(r.etat, 'sp')).toBe(12);
  });

  it('un seul smite par attaque', () => {
    const { etat, jouee } = touche();
    const r = ajouterSmite(rngFixe([4, 6]), p, etat, jouee, 'dsmite')!;
    expect(smitesProposables(p, r.etat, r.jouee).choix).toEqual([]);
    expect(ajouterSmite(rngFixe([1, 1]), p, r.etat, r.jouee, 'tsmite')).toBeNull();
  });

  it('+1d8 contre fiélon ou mort-vivant, proposé ensuite, une seule fois', () => {
    const { etat, jouee } = touche();
    const r = ajouterSmite(rngFixe([4, 6]), p, etat, jouee, 'dsmite')!;
    const plus = ajouterBonusContre(rngFixe([7]), r.jouee);
    expect(totauxAttaque(plus).smite).toBe(17);
    expect(ajouterBonusContre(rngFixe([]), plus)).toBe(plus);
  });

  it('le critique s’applique aussi au smite', () => {
    const { etat, jouee } = touche();
    const r = ajouterSmite(rngFixe([4, 6]), p, etat, passerEnCritique(jouee), 'dsmite')!;
    expect(totauxAttaque(r.jouee)).toEqual({ arme: 8 + 5 + 7, smite: 16 + 10, total: 46 });
  });

  it('Thunderous Smite : 2d6 et rappel de la sauvegarde', () => {
    const { etat, jouee } = touche();
    const r = ajouterSmite(rngFixe([3, 5]), p, etat, jouee, 'tsmite')!;
    expect(totauxAttaque(r.jouee).smite).toBe(8);
    expect(reste(r.etat, 'sp')).toBe(12);
    expect(rappelsAttaque(p, r.etat, r.jouee)).toEqual([
      'Si tu touches : Topple, sauvegarde de CON DD 15 ou à terre.',
      'Thunderous Smite : sauvegarde de Force DD 14, sinon repoussée de 3 m et à terre.',
    ]);
  });

  it('Shining Smite : 2d6 radiants pour 3 points, prend la concentration à Shield of Faith', () => {
    const { etat, jouee } = touche(demarrerEffet(p, frais(), 'sof').etat);
    const r = ajouterSmite(rngFixe([4, 6]), p, etat, jouee, 'ssmite')!;
    expect(totauxAttaque(r.jouee).smite).toBe(10);
    expect(reste(r.etat, 'sp')).toBe(11);
    expect(r.etat.concentration).toBe('shining');
    expect(r.etat.effets).not.toContain('sof');
  });

  it('pas assez de spell points : proposé mais impayable', () => {
    let { etat, jouee } = touche();
    etat = { ...etat, ressources: { ...etat.ressources, sp: 1, smite: 0 } };
    expect(smitesProposables(p, etat, jouee).choix.every((c) => !c.payable)).toBe(true);
    expect(ajouterSmite(rngFixe([1, 1]), p, etat, jouee, 'dsmite')).toBeNull();
  });

  it('pas de smite sur une attaque de réaction (Reactive Strike)', () => {
    const att = attaqueDeLAction(p, frais(), p.actions.find((a) => a.id === 'reactive')!)!;
    expect(att.id).toBe('trident1');
    const { etat, jouee } = lancerAttaque(rngFixe([14, 2, 5]), p, frais(), att, { reaction: true });
    expect(etat.tour).toMatchObject({ reaction: true, action: false });
    const { raison, choix } = smitesProposables(p, etat, jouee);
    expect(choix).toEqual([]);
    expect(raison).toBe('Attaque de réaction : pas de smite hors de ton tour.');
    expect(rappelsAttaque(p, etat, jouee)).toContain(raison);
  });

  it('pas de smite sur Pole Strike, qui prend l’action bonus', () => {
    const att = attaqueDeLAction(p, frais(), p.actions.find((a) => a.id === 'pole')!)!;
    expect(att.id).toBe('manche');
    const { etat, jouee } = lancerAttaque(rngFixe([14, 2, 3]), p, frais(), att);
    expect(etat.tour.bonus).toBe(true);
    expect(smitesProposables(p, etat, jouee).raison).toBe('Cette attaque utilise ton action bonus : pas de smite sur ce coup.');
  });

  it('pas de smite si l’action bonus du tour est déjà partie ; de nouveau possible au tour suivant', () => {
    const e = utiliser(p, frais(), 'sense')!.etat; // Divine Sense : action bonus
    const { etat, jouee } = touche(e);
    expect(smitesProposables(p, etat, jouee).raison).toBe('Action bonus déjà utilisée ce tour : pas de smite.');
    const suivant = touche(nouveauTour(etat));
    expect(smitesProposables(p, suivant.etat, suivant.jouee).raison).toBeNull();
  });

  it('le smite prend l’action bonus : pas de second smite sur l’attaque suivante', () => {
    const un = touche();
    const r = ajouterSmite(rngFixe([4, 6]), p, un.etat, un.jouee, 'dsmite')!;
    expect(r.etat.tour.bonus).toBe(true);
    const deux = touche(r.etat);
    expect(smitesProposables(p, deux.etat, deux.jouee).choix).toEqual([]);
  });
});
