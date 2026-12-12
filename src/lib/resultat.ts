/* Ce qu'affiche la carte de résultat, au-dessus de la barre du bas. */

/** Un morceau de formule : un dé (« d20 14 »), une composante (« + 4 STR ») ou du texte. */
export type Segment =
  | { t: 'de'; label: string; v: number | string; note?: string; ecarte?: number | null }
  | { t: 'part'; v: number; label: string }
  | { t: 'txt'; s: string };

export interface Ligne {
  /** atk : jet d'attaque dans un d20 doré. dmg : dégâts en gros chiffre rouge. cmp : composante en petit. */
  genre?: 'atk' | 'dmg' | 'cmp';
  label?: string;
  total?: number | null;
  drapeau?: string | null;
  ton?: 'bon' | 'mauvais' | null;
  detail?: Segment[];
}

export interface ActionCarte {
  label: string;
  fn: () => void;
  principal?: boolean;
  large?: boolean;
  inactif?: boolean;
  /** Étoile d'utilisation gratuite après le libellé. */
  etoile?: boolean;
  /** Coût affiché après le libellé : nombre et symbole de la ressource. */
  cout?: { n: number; icone: string | null };
}

export interface Resultat {
  titre: string;
  lignes: Ligne[];
  notes: string[];
  actions: ActionCarte[];
}

export function texteSegments(segs: Segment[]): string {
  return segs
    .map((s, i) => {
      if (s.t === 'txt') return s.s;
      if (s.t === 'part') return `${s.v < 0 ? ' − ' : ' + '}${Math.abs(s.v)} ${s.label}`;
      return `${i ? ' + ' : ''}${s.label} ${s.v}${s.note ? ' ' + s.note : ''}`;
    })
    .join('');
}
