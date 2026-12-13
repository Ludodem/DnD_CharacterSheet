import { describe, expect, it } from 'vitest';
import { PERSONNAGES } from '../src/personnages';

/* Cohérence de chaque fichier de personnage : toute référence doit pointer sur quelque chose. */
describe.each(Object.values(PERSONNAGES))('fichier de $identite.nom', (p) => {
  const ressources = new Set(p.ressources.map((r) => r.id));
  const idsUniques = (ids: string[]) => new Set(ids).size === ids.length;

  it('identifiants uniques', () => {
    expect(idsUniques(p.actions.map((a) => a.id))).toBe(true);
    expect(idsUniques(p.objets.map((o) => o.id))).toBe(true);
    expect(idsUniques(p.ressources.map((r) => r.id))).toBe(true);
  });

  it('les actions désignent des ressources, effets et attaques qui existent', () => {
    for (const a of p.actions) {
      if (a.cout) expect(ressources, a.id).toContain(a.cout.ressource);
      if (a.gratuit) expect(ressources, a.id).toContain(a.gratuit);
      if (a.effet) expect(p.effets, a.id).toHaveProperty(a.effet);
      if (a.effetSurAllie) expect(p.effets, a.id).toHaveProperty(a.effetSurAllie);
      if (a.attaque) expect([...p.objets.map((o) => o.id), ...p.attaquesSpeciales.map((s) => s.id)], a.id).toContain(a.attaque);
      if (a.sort) {
        expect(p.magie, a.id).toBeDefined();
        expect(p.magie!.coutParNiveau, a.id).toHaveProperty(String(a.sort.niveau));
        if (a.effet) expect(!!p.effets[a.effet].concentration, a.id).toBe(!!a.sort.concentration);
      }
      if (a.smite) expect(a.sort, a.id).toBeDefined();
      if (a.invoque) expect((p.compagnons ?? []).map((c) => c.id), a.id).toContain(a.invoque);
      if (a.soinReserve || a.reduction) expect(a.cout, a.id).toBeDefined();
    }
  });

  it('magie, bottes, effets et barre rapide cohérents', () => {
    if (p.magie) {
      expect(ressources).toContain(p.magie.ressource);
      for (let n = 1; n <= p.magie.niveauMax; n++) expect(p.magie.coutParNiveau).toHaveProperty(String(n));
    }
    for (const o of p.objets) if (o.arme?.botte) expect(p.bottes, o.id).toHaveProperty(o.arme.botte);
    for (const s of p.attaquesSpeciales) expect(p.objets.find((o) => o.id === s.objet)?.arme, s.id).toBeDefined();
    for (const [id, ef] of Object.entries(p.effets)) {
      expect(ef.couleur, id).toMatch(/^#[0-9A-F]{6}$/i);
      for (const x of ef.exclut ?? []) expect(p.effets, id).toHaveProperty(x);
    }
    for (const id of p.depart.barreRapide) expect(p.actions.map((a) => a.id)).toContain(id);
    expect(p.objets.filter((o) => o.lie).length).toBeLessThanOrEqual(3);
  });
});

describe('fiche à ouvrir', () => {
  const aucune = () => null;
  it('suit l’adresse, puis la dernière fiche ouverte, puis l’unique fiche', async () => {
    const { ficheDemandee, FICHES } = await import('../src/personnages');
    const seule = Object.keys(FICHES).length === 1;
    expect(ficheDemandee('#korgun', aucune)).toBe('korgun');
    expect(ficheDemandee('', () => 'korgun')).toBe('korgun');
    expect(ficheDemandee('', () => 'inconnu')).toBe(seule ? 'korgun' : null);
    expect(ficheDemandee('#inconnu', () => 'korgun')).toBeNull();
  });
});
