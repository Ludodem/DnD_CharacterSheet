/*
 * Format des données. Deux choses distinctes :
 *  - Personnage : le fichier préparé pour un joueur. Ne change pas en cours de partie.
 *  - Etat : ce qui bouge en jeu (PV, ressources, effets, sac). Enregistré sur le téléphone.
 * Le moteur ne contient aucune donnée de personnage.
 */

export type Carac = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

/** Un morceau de formule affiché tel quel : « + 4 STR ». */
export interface Composante {
  v: number;
  label: string;
}

/** Un groupe de dés : 2d8. */
export interface Des {
  n: number;
  d: number;
}

/** Un dé ajouté à un d20 ou à des dégâts par un effet : « + d4 Bless ». */
export interface DeBonus {
  d: number;
  label: string;
}

// ---------- Personnage ----------

export interface Identite {
  nom: string;
  surnom?: string;
  classe: string;
  sousClasse?: string;
  niveau: number;
  espece: string;
  historique?: string;
  alignement?: string;
  taille?: string;
  langues: string[];
  serment?: string;
  histoire?: string;
}

export interface Magie {
  caracteristique: Carac;
  /** Variante « spell points » : ressource dépensée et coût par niveau de sort. */
  ressource: string;
  coutParNiveau: Record<string, number>;
  niveauMax: number;
}

export type Recuperation = 'tout' | number;

export interface RessourceDef {
  id: string;
  nom: string;
  max: number;
  /** Précision affichée à côté du nom. */
  precision?: string;
  /** Ce que rend un repos court (rien si absent). Un repos long rend toujours tout. */
  reposCourt?: Recuperation;
  /** Vrai pour une « utilisation gratuite » : pas de ligne dans Ressources, une étoile sur l'action. */
  gratuite?: boolean;
  /** Présentation dans l'encart Ressources. */
  affichage?: 'pastilles' | 'jauge';
  icone?: string;
  /** Couleur du compteur. */
  couleur?: string;
  /** Rappelée en permanence dans le bandeau au-dessus de la barre du bas. */
  enVue?: boolean;
}

/** Ce qu'un effet actif change. */
export type Modificateur =
  /** Bonus fixe aux jets d'attaque (un nombre, ou le modificateur d'une caractéristique). */
  | { cible: 'attaque'; valeur: number | Carac }
  /** Dé ajouté aux jets d'attaque. */
  | { cible: 'attaque'; de: number }
  /** Dé ajouté aux sauvegardes. */
  | { cible: 'sauvegarde'; de: number }
  /** Dé ajouté aux dégâts des armes. */
  | { cible: 'degats'; de: number }
  | { cible: 'ca'; valeur: number }
  | { cible: 'vitesseFt'; valeur: number }
  /** PV maximum et actuels pendant que l'effet dure. */
  | { cible: 'pvMax'; valeur: number }
  /** Avantage automatique sur certains jets, voir CleJet. */
  | { cible: 'avantage'; sur: CleJet[] };

/** Désigne un jet : « test:str », « sauvegarde:con », « competence:stealth ». */
export type CleJet = string;

export interface EffetDef {
  nom: string;
  note: string;
  couleur: string;
  concentration?: boolean;
  /** L'effet survit à un repos court (Aid). */
  persisteReposCourt?: boolean;
  /** Effets qui ne peuvent pas coexister avec celui-ci (les deux Shield of Faith). */
  exclut?: string[];
  mods?: Modificateur[];
}

export interface ArmeDef {
  de: Des;
  /** Dé à deux mains pour une arme polyvalente. */
  deDeuxMains?: Des;
  typeDegats: string;
  bonusMagique?: number;
  botte?: string;
  finesse?: boolean;
  deuxMains?: boolean;
  /** Arme à distance : utilise la Dextérité. */
  distance?: boolean;
  /** Portée de lancer en mètres, pour une arme de mêlée qui se lance. */
  lancer?: [number, number];
  /** Nom de la carte de lancer (« Jet de trident »). */
  nomLancer?: string;
  /** Faux si le personnage ne maîtrise pas l'arme. */
  maitrisee?: boolean;
}

export interface ArmureDef {
  ca: number;
  categorie: 'legere' | 'intermediaire' | 'lourde';
  desavantageDiscretion?: boolean;
}

export interface BouclierDef {
  bonus: number;
}

export type TypeObjet = 'armure' | 'bouclier' | 'arme' | 'porte' | 'divers';

/** Un objet de départ. La partie mécanique (arme, armure, bouclier) reste dans le fichier du personnage. */
export interface ObjetDef {
  id: string;
  nom: string;
  type: TypeObjet;
  equipe: boolean;
  lie: boolean;
  desc: string;
  /** Pictogramme du médaillon quand l'objet est lié. */
  glyphe?: string;
  arme?: ArmeDef;
  armure?: ArmureDef;
  bouclier?: BouclierDef;
}

/** Une attaque qui ne vient pas directement d'une arme équipée (le coup de manche de Pole Strike). */
export interface AttaqueSpecialeDef {
  id: string;
  nom: string;
  precision: string;
  /** L'attaque n'existe que si cet objet est équipé. */
  objet: string;
  de: Des;
  /** Faux : le bonus magique de l'arme ne s'applique pas. */
  bonusMagique?: boolean;
  botte?: string;
  economie: Economie;
}

export type Economie = 'action' | 'bonus' | 'reaction';
export type Groupe = Economie | 'passive';

export interface ActionDef {
  id: string;
  groupe: Groupe;
  nom: string;
  precision?: string;
  texte: string;
  /** Pictogramme du médaillon de la barre rapide. */
  glyphe?: string;
  /** Sort : payé en points de sort selon son niveau. */
  sort?: { niveau: number; surclassable?: boolean; concentration?: boolean };
  /** Ressource dépensée (hors sorts). */
  cout?: { ressource: string; n: number };
  /** Ressource d'utilisation gratuite, consommée avant les points de sort. */
  gratuit?: string;
  /** Effet activé. */
  effet?: string;
  /** Le sort peut viser un allié : effet à activer dans ce cas (null = aucun effet sur soi). */
  effetSurAllie?: string | null;
  /** Dégâts ajoutés à une attaque qui touche (smites). +1 dé par niveau au-dessus du niveau de base. */
  smite?: { des: Des; type: string; contre?: { des: Des; label: string }; rappel?: string };
  /** L'action est une attaque : id d'une attaque spéciale, ou d'un objet arme. */
  attaque?: string;
  /** Réduit des dégâts subis : dés + modificateur de caractéristique (Stone's Endurance). */
  reduction?: { des: Des; carac: Carac };
  /** Soigne en puisant librement dans la ressource de `cout` (Lay on Hands). */
  soinReserve?: boolean;
  /** Autres usages à coût fixe de la même réserve (neutraliser un poison). */
  autresUsages?: { nom: string; n: number }[];
  /** Compagnon que l'action fait apparaître (Find Steed). */
  invoque?: string;
}

export interface RappelDef {
  /** Jets concernés. */
  sur: CleJet[];
  texte: string;
}

export interface BotteDef {
  regle: string;
  /** Rappel court affiché sur le résultat d'une attaque. */
  rappel: string;
}

export interface Personnage {
  id: string;
  identite: Identite;
  caracteristiques: Record<Carac, number>;
  sauvegardesMaitrisees: Carac[];
  competencesMaitrisees: string[];
  pvMax: number;
  deDeVie: number;
  vitesseFt: number;
  attaquesParAction: number;
  /** Styles de combat connus du moteur : « dueling ». */
  styles: string[];
  magie?: Magie;
  ressources: RessourceDef[];
  effets: Record<string, EffetDef>;
  objets: ObjetDef[];
  attaquesSpeciales: AttaqueSpecialeDef[];
  /** Créatures invoquées par un sort, dont les chiffres suivent le niveau du sort. */
  compagnons?: CompagnonDef[];
  bottes: Record<string, BotteDef>;
  actions: ActionDef[];
  rappels: RappelDef[];
  depart: { xp: number; po: number; barreRapide: string[] };
}

// ---------- État ----------

export interface ObjetEtat {
  id: string;
  nom: string;
  type: TypeObjet;
  equipe: boolean;
  lie: boolean;
  desc: string;
}

export interface CompagnonDef {
  id: string;
  nom: string;
  sousTitre: string;
  ca: { base: number; parNiveau: number };
  pv: { base: number; parNiveau: number };
  vitesseFt: number;
  /** Niveau de sort à partir duquel il vole. */
  volDesNiveau?: number;
  /** Modificateurs de caractéristique. */
  mods: Record<Carac, number>;
  traits: { nom: string; texte: string }[];
  /** Attaque au bonus d'attaque de sort du maître ; dégâts = dés + niveau du sort. */
  attaque: { nom: string; precision?: string; des: Des; type: string };
  autresActions: string[];
  bonus: { nom: string; texte: string }[];
}

/** Un compagnon présent : niveau du sort qui l'a invoqué, PV restants. */
export interface CompagnonEtat {
  niveau: number;
  pv: number;
}

export interface Tour {
  action: boolean;
  bonus: boolean;
  reaction: boolean;
  /** Attaques déjà portées avec l'action Attaque de ce tour. */
  attaques: number;
}

export const VERSION_ETAT = 1;

export interface Etat {
  v: number;
  pv: number;
  pvTemp: number;
  desDeVie: number;
  ressources: Record<string, number>;
  inspiration: boolean;
  /** Dé d'inspiration bardique reçu (0 = aucun). */
  bardique: number;
  mortReussites: number;
  mortEchecs: number;
  /** Ids des effets actifs, dans l'ordre d'activation. */
  effets: string[];
  concentration: string | null;
  objets: ObjetEtat[];
  xp: number;
  po: number;
  notes: string;
  barreRapide: string[];
  tour: Tour;
  /** Compagnons présents, par id. */
  compagnons: Record<string, CompagnonEtat>;
  /** Date de la dernière modification (ms). */
  modifieLe: number;
}
