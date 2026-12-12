import { describe, expect, it } from 'vitest';
import { exporter, importer, nomFichier } from '../src/moteur/sauvegarde';
import { frais, korgun } from './aide';

describe('sauvegarde', () => {
  it('un export se réimporte à l’identique', () => {
    const e = { ...frais(), pv: 12, po: 77, notes: 'Dette envers Mira', modifieLe: 5 };
    const s = importer(korgun, exporter(korgun, e, 'data:image/jpeg;base64,AAAA', 1000));
    expect(s).toEqual({ etat: e, portrait: 'data:image/jpeg;base64,AAAA', exporteLe: 1000 });
  });

  it('refuse un fichier quelconque', () => {
    expect(importer(korgun, 'bonjour')).toMatch(/pas une sauvegarde/);
    expect(importer(korgun, '{"a":1}')).toMatch(/pas une sauvegarde/);
    expect(importer(korgun, 'null')).toMatch(/pas une sauvegarde/);
  });

  it('refuse la sauvegarde d’un autre personnage', () => {
    const autre = exporter({ ...korgun, id: 'mira', identite: { ...korgun.identite, nom: 'Mira' } }, frais(), null, 0);
    expect(importer(korgun, autre)).toBe('Cette sauvegarde est celle de Mira.');
  });

  it('remet d’aplomb un état abîmé et écarte un portrait douteux', () => {
    const t = JSON.stringify({ format: 'fiche-dnd', personnage: 'korgun', etat: { pv: 9999, po: 'x' }, portrait: 'javascript:alert(1)' });
    const s = importer(korgun, t);
    if (typeof s === 'string') throw new Error(s);
    expect(s.etat.pv).toBeLessThanOrEqual(korgun.pvMax + 100);
    expect(s.etat.po).toBe(frais().po);
    expect(s.portrait).toBeNull();
  });

  it('nomme le fichier par personnage et par jour', () => {
    expect(nomFichier(korgun, Date.UTC(2026, 11, 12))).toBe('korgun-2026-12-12.json');
  });
});
