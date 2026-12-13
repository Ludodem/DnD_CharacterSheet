# Fiche de personnage D&D — passation vers une vraie implémentation

Document de reprise pour Claude Code. Il résume un prototype construit en une soirée avec Ludovic, et ce qu'il faut en garder.
Tout ce qui est marqué **[décision]** a été demandé ou validé par Ludovic. Ce qui est marqué **[hypothèse]** est une supposition du prototype à confirmer avec lui. Ce qui est marqué **[proposition]** est une recommandation, pas une décision.

## 1. Le besoin

Ludovic joue Korgun Stoneward, paladin goliath de niveau 5 (D&D 2024). Il veut une fiche de personnage :

- utilisable **sur téléphone, à la table**, en cours de partie ;
- **belle** (c'est une exigence de premier rang, pas une finition), claire, où tout est accessible en un ou deux appuis ;
- **interactive** : jets au toucher, ressources qui se dépensent, effets actifs pris en compte dans les jets ;
- à terme, **pour tout le groupe** : une fiche par joueur, chacune avec ses données et son illustration.

Il est le testeur et le décideur produit. Il juge sur l'écran, pas sur le code.

## 2. Contenu du paquet

| Dossier | Contenu |
|---|---|
| `prototype/` | Le prototype complet : `index.html` (un seul fichier, HTML + CSS + JS) et les images déjà préparées (recadrées, détourées, allégées). Il s'ouvre directement dans un navigateur. |
| `images-source/` | Les images d'origine en pleine résolution : le portrait, les 12 éléments du kit graphique, et deux photos de la fiche papier de Ludovic (la référence initiale). |
| `src/personnages/korgun.json` | Les données de Korgun, au format du moteur (`src/moteur/types.ts`). Remplace l'ancien `donnees/korgun.json`. |

Le prototype est la **spécification vivante** : en cas de doute sur un comportement, c'est lui qui fait foi, sauf mention contraire ci-dessous.

Note : le prototype tournait comme page hébergée par Claude. Il appelle `window.claude.use("db")` et `window.claude.use("assets")` pour la synchronisation et l'envoi du portrait. Hors de cet hébergement, ces appels n'existent pas et il retombe sur `localStorage`. Cette partie est à remplacer, pas à porter.

## 3. Cible recommandée [proposition]

- **Données séparées du moteur.** Un personnage = un fichier de données (identité, caractéristiques, capacités, sorts, objets, images, règles de table). Le moteur ne contient aucune donnée de personnage. `donnees/korgun.json` est un point de départ.
- **Règles dans des modules purs et testés** : jets, avantage/désavantage, critiques, dégâts, smites, concentration, repos, classe d'armure. Ce sont les seuls endroits où une erreur coûte cher en partie.
- **Interface en composants**, styles rangés par composant. Voir la dette du prototype en section 9.
- **Site statique** déployé sur GitHub Pages, installable sur l'écran d'accueil et utilisable hors ligne (PWA).
- **Synchronisation : choix ouvert.** GitHub Pages ne stocke rien. Soit chaque fiche vit sur le téléphone du joueur (simple, pas de vue d'ensemble), soit on ajoute un service de stockage (synchro entre appareils, vue MJ). À trancher avec Ludovic avant de coder cette partie.

## 4. Ce que fait le prototype

Ordre des sections à l'écran **[décision]** : en-tête, dés libres + PV/CA, tuiles de stats, Caractéristiques, Ressources, Combat, Équipement, Personnage.

**En-tête.** Portrait dans une arche gothique (toucher : plein écran, changer l'image), nom, surnom, classe/espèce/historique, barre d'XP modifiable.

**PV et CA** dans un seul encart **[décision]**. PV actuels / max, PV temporaires, jauge. Boutons −1, +1, −5, +5 collés au total **[décision]**. Toucher le total ouvre la saisie d'un montant (dégâts, soins, PV temporaires). L'écu affiche la CA, sans libellé **[décision]** ; le toucher donne le détail du calcul. À 0 PV apparaissent les sauvegardes contre la mort (1 naturel = deux échecs, 20 naturel = 1 PV).

**Dés libres.** Bouton pleine largeur au-dessus des PV **[décision]** : d4 à d100 et historique des 30 derniers jets.

**Tuiles** : initiative (jet), vitesse, bonus de maîtrise, DD des sorts, Perception passive (détail au toucher).

**Caractéristiques.** Six médaillons à double cadre : bonus en grand, score dans le cartouche du bas **[décision]**. Toucher un médaillon ouvre dessous son panneau : test, sauvegarde et compétences de cette caractéristique, chacun lançable. Les compétences sont **groupées par caractéristique**, jamais en liste à plat **[décision]**. Pas de rangée de sauvegardes séparée **[décision]**. Une ligne rappelle les compétences maîtrisées en accès direct.

**Ressources**, une ligne par ressource dans un seul encart **[décision]** : spell points (14, avec pastilles), Lay on Hands (réserve de 25, jauge, bouton Soigner), Channel Divinity, Stone Giant, dés de vie (bouton Lancer : 1d10 + CON), inspiration héroïque (étoile allumée/éteinte), inspiration bardique (dé reçu : d6 à d12). Puis Repos court et Repos long, avec confirmation.

**Combat.**
- Quatre cartes d'attaque sur deux colonnes. Une seule plaque par arme, qui lance **attaque et dégâts ensemble** **[décision]**. Pas de bouton « dégâts seuls » **[décision]**. La botte d'arme est une petite étiquette dont la règle s'affiche au toucher **[décision]**.
- Actions classées par économie d'action : Action, Action bonus, Réaction, Passif. Chaque ligne se déplie : texte, coût, bouton d'utilisation, choix du niveau pour les sorts surclassables, épinglage dans la barre rapide.
- Les **utilisations gratuites** (Divine Smite, Find Steed, Large Form) ne sont pas des ressources à part : une petite étoile sur la ligne de l'action, allumée tant que c'est disponible **[décision]**.

**Équipement.** Trois emplacements d'objets liés (attuned) en médaillons, puis « Équipé », puis « Sac à dos » avec ajout d'objet. Toucher un objet ouvre sa fiche : description et nom modifiables, équiper/ranger, lier/délier (3 maximum), supprimer avec confirmation. La CA se calcule d'après l'armure et le bouclier équipés.

**Personnage.** Serment écrit sur un phylactère, histoire, langues, taille, notes de session.

**Barre du bas, une seule ligne** **[décision]** : `Dés.` à gauche, `Ava.` à droite (bascules ; les deux éteintes = jet normal ; remise à zéro après chaque d20), et entre les deux les **actions rapides** : des médaillons qui dépensent la ressource et activent l'effet en un appui. Actif = médaillon illuminé ; un second appui propose d'y mettre fin. Jusqu'à 6 actions épinglables, la rangée défile au-delà de l'écran.

**Effets actifs.** Sacred Weapon, Bless, Divine Favor, Shield of Faith, Protection from Evil and Good, Divine Sense, Large Form, Aid. Ils modifient les valeurs affichées et les jets. Ils doivent être **visibles partout** **[décision]** : bandeau collé en haut de l'écran et halo coloré pulsant autour de l'écran, une couleur par effet.

**Carte de résultat** (au-dessus de la barre). Elle détaille chaque formule composante par composante (`d20 14 + 4 STR + 3 maîtrise + 1 magie`) **[décision]**. Sur une attaque, trois lectures distinctes au premier coup d'œil **[décision]** : le jet d'attaque dans un d20 doré, les dégâts en gros chiffre rouge, et, s'il y a un smite, le total en rouge avec l'arme et le smite en petit dessous. Les boutons de la carte tiennent toujours sur une ligne **[décision]**.

## 5. Règles de la table et automatismes

À couvrir par des tests.

- **Critique de la table [décision]** : dés de dégâts au maximum **plus** un jet normal des mêmes dés, puis les bonus. Exemple : 1d8 + 1d4 + 7 devient 8 + 4 + 7 + 1d8 + 1d4. S'applique aussi à Divine Favor et aux smites. Le bouton « Critique » sur un résultat ajoute le maximum aux dés déjà lancés, sans relancer.
- **Spell points** (variante) : 14 points, sort de niveau 1 = 2 points, niveau 2 = 3 points.
- **Smite après l'attaque [décision]** : on lance l'attaque, puis on décide. Le résultat propose Divine Smite et Thunderous Smite. Un seul smite par attaque. Le bonus de +1d8 contre fiélon ou mort-vivant se propose ensuite.
- **Pas de smite hors de son tour** (règles 2024 : Divine Smite est un sort lancé en action bonus) : aucun smite proposé sur une attaque de réaction comme Reactive Strike, ni sur Pole Strike, qui consomme déjà l'action bonus. Le résultat l'indique.
- **Gratuit d'abord [décision]** : toute action ayant une utilisation gratuite la consomme avant les spell points. Le smite rapide est de niveau 1 ; le surclassement passe par l'action dépliée.
- **Désavantage automatique en Stealth** quand une armure lourde est équipée, annulable depuis le résultat **[décision]**. Si l'avantage est aussi demandé, les deux s'annulent. Annuler ne relance pas : on garde le premier dé.
- **Large Form** : avantage automatique aux tests de Force et d'Athletics, vitesse +3 m.
- **Rappels** affichés sur les résultats concernés : Powerful Build (saisie), Topple (sauvegarde de CON DD 15), Sap, Thunderous Smite (sauvegarde de Force DD 14), Extra Attack.
- **Dégâts subis** : PV temporaires d'abord. Le résultat propose Stone's Endurance (1d12 + CON, rend les PV) et, si un sort est maintenu, la sauvegarde de concentration (DD = max(10, moitié des dégâts), recalculé après Stone's Endurance). Les appuis sur −1/−5 sont cumulés pendant une seconde avant ce rappel. À 0 PV, la concentration tombe.
- **Concentration** : un seul sort ; en lancer un second remplace le premier et le signale.
- **Bless** : +1d4 aux attaques et aux sauvegardes (y compris la sauvegarde de concentration).
- **Inspirations** : avec l'inspiration héroïque, un bouton « relancer » apparaît sur chaque d20 et la dépense. Avec un dé bardique, un bouton l'ajoute au total. Le dé bardique s'efface aux repos, pas l'inspiration héroïque.
- **Repos court** : +1 Channel Divinity, fin des effets sauf Aid. **Repos long** : tout est restauré (PV, dés de vie, spell points, Lay on Hands, Channel Divinity, Stone Giant, utilisations gratuites).
- **Aid** : +5 PV maximum et actuels pendant qu'il est actif.

Non fait, à proposer **[proposition]** : suivi du tour (action, action bonus, réaction utilisées), lien entre armes équipées et cartes d'attaque, montée de niveau.

## 6. Données de Korgun : points à confirmer

Tout est dans `donnees/korgun.json`. Les suppositions du prototype :

- **[hypothèse]** Armure = Chain Mail, déduite de la CA (18 avec bouclier, donc 16).
- **[hypothèse]** Vitesse : la fiche papier dit « 35 m » ; interprété comme 35 ft, soit 10,5 m. Validé oralement par Ludovic.
- **[hypothèse]** Perception passive : la fiche papier dit 11, le calcul donne 12. Le prototype affiche 12, validé par Ludovic.
- **[hypothèse]** Sorts de niveau 2 : seuls les sorts toujours préparés sont saisis (Aid, Zone of Truth, Find Steed). Les autres sorts préparés de Ludovic manquent.
- **[hypothèse]** Le coup de manche (Pole Strike) est à +7 / 1d4+6, Dueling inclus. Polearm Master sur un trident est une tolérance de sa table.
- **[hypothèse]** Effets de la Pèlerine d'ambre supérieure, du Trident Magma et du pendentif : inconnus (« mineurs »). Descriptions à remplir par Ludovic.
- Les noms de jeu (capacités, sorts, compétences) sont en **anglais**, l'interface en **français** **[décision]**.

## 7. Direction artistique [décision]

**Un grimoire enluminé**, dans la matière du portrait : parchemin vieilli, encre sépia, bronze et or patinés, rubriques rouges, reliure de cuir pour la barre du bas et les résultats.

Ce que Ludovic a rejeté, et pourquoi : les formes simples dessinées en code (rectangles, filets, dégradés) lui paraissent « moches » ; il veut de vrais éléments peints. D'où le kit. **Règle à tenir : pas de forme CSS nue là où un élément peint existe ou peut être généré.** Quand il manque un élément, lui demander de le générer plutôt que de le simuler.

Polices (paquets `@fontsource`, version 5.3.0) : **Grenze Gotisch** 600 pour le nom et les lettrines (une vraie fraktur a été écartée : son K se lisait R), **IM Fell English SC** pour les titres et libellés, **Alegreya** pour le texte et les chiffres.

Couleurs repères : encre `#2A1C0F`, rubrique `#7E1D12`, or `#A8822A` / `#EBD083`, parchemin moyen `#DFBD89`, dégâts `#FF7F62`. Couleurs d'effet du halo : Sacred Weapon `#E3A400`, Bless `#2F7BE0`, Divine Favor `#E8641A`, Shield of Faith `#5B93D6`, Protection `#8A4FD0`, Divine Sense `#17A99A`, Large Form `#8A6032`, Aid `#4E9E2E`.

### Le kit et son emploi

Les fichiers de `images-source/` ont un fond transparent (sauf parchemin et cuir).

| Source | Emploi | Traitement appliqué dans le prototype |
|---|---|---|
| `parchemin.png` | Fond de page et des panneaux | Centre recadré (bords sombres retirés), désaturé à 72 %, éclairci de 30 % vers un ivoire, puis doublé en miroir vertical pour un raccord sans couture. |
| `cadre.png` | Cadre de tous les encarts, en 9 tranches | Les losanges au milieu des côtés se déformaient à l'étirement : image reconstruite avec les 4 coins (250 px) et des segments de filet sans losange. Le filet n'est pas au bord de l'image, d'où un débord de 8 px vertical et 5 px horizontal. |
| `ecu.png` | Classe d'armure | Champ central repeint en acier bleu-gris sombre (fissures conservées) pour trancher sur le parchemin **[décision]**. Chiffre en ivoire. |
| `arche.png` | Cadre du portrait | Le portrait est glissé dessous : décalé de 11 % à gauche, 8,3 % en haut, 78 % × 88,4 % de la taille, sommet arrondi en ellipse. |
| `frise.png` | Séparateur sous l'en-tête et en fin de page | Recadré. |
| `phylactere.png` | Serment | Le texte suit la courbe du ruban sur deux lignes (SVG, texte sur chemin). |
| `cuir.png` | Barre du bas, bandeau d'effets, carte de résultat | Le filet doré du haut de l'image coiffe la carte de résultat. |
| `lettrine.png` | Première lettre des titres de section | Lettre gothique ivoire posée dessus. Essayé puis **refusé** comme cadre des caractéristiques (« too much », doublon avec les titres). |
| `icones-ressources.png` | Losange = Channel Divinity, croix = Lay on Hands, carré = spell point, rune = Stone Giant | Planche découpée en 4. État dépensé = silhouette sombre à 26 % d'opacité, identique pour toutes **[décision]**. |
| `plaque.png` | Tous les boutons, en 9 tranches ; cerclage des jauges | |
| `double-cadre-caracteristique.png` | Caractéristiques | Libellé à 25,5 % de la hauteur, bonus à 47 %, score à 84,3 %. Illisible en dessous d'environ 95 px de large : d'où deux rangées de trois. |
| `medaillon.png` | Emplacements d'objets liés | |

Restent dessinés en code et pourraient recevoir un élément peint : médaillons de la barre rapide et leurs pictogrammes, boutons rouges d'action principale, pastilles rondes (dés de vie), étoiles, d20 du jet d'attaque.

## 8. Goûts de Ludovic relevés pendant la séance

- Chaque bloc doit mériter sa place : il a fait réduire tout encart « gros pour pas grand-chose » et supprimer les phrases d'explication. Pas de texte d'aide permanent.
- Le détail vient au toucher (formule d'un jet, règle d'une botte, calcul de la CA), jamais affiché par défaut.
- Il veut reconnaître d'un coup d'œil : formes, tailles et couleurs différentes pour des choses différentes.
- Moins d'appuis : une action fréquente = un appui.
- Il remonte ses retours par rafales courtes ; chaque retour est une demande précise à appliquer telle quelle.

## 9. Dette du prototype et pièges

- **Un seul fichier d'environ 1 000 lignes**, données de Korgun écrites en dur.
- **Styles empilés** : chaque itération a ajouté un bloc `<style>` qui surcharge les précédents, au lieu de réécrire. Ne pas porter le CSS tel quel : repartir du rendu, pas des règles.
- **Deux bugs de collision de noms de classes** en une soirée (`.pn` : le panneau du bas réduit à 11 px ; `.sub` : des lignes passées en italique). Des noms courts dans un espace global. À éviter par des styles portés par composant.
- **Aucun test automatisé.** Les vérifications étaient manuelles, avec un navigateur sans tête, taille d'écran 390 × 844.
- Les jets utilisent `crypto.getRandomValues`.
- État enregistré : PV, ressources, effets, objets, notes, XP, or. Un état d'une ancienne version doit toujours se charger (valeurs par défaut pour les champs absents).

## 10. Questions tranchées par Ludovic

1. Synchronisation : **locale d'abord**, avec export/import d'un fichier de sauvegarde. Le code doit permettre de brancher un service de stockage plus tard.
2. Création d'une fiche : **fichier de données préparé** pour chaque joueur. Pas d'écran de création.
3. Suivi du tour : **oui, léger**. Trois jetons (action, action bonus, réaction) cochés par les actions, corrigeables à la main, et un bouton « nouveau tour ».
4. Cartes d'attaque : **elles dépendent des armes équipées**.
5. Thème sombre : **plus tard**.
6. Montée de niveau : **non, via le fichier** du personnage.
7. Hébergement : **GitHub Pages**, repo passé en public.

## 11. Façon de travailler souhaitée

Ludovic préfère parler à Claude Code en ligne de commande et le laisser tout faire : travail en local sur `main`, sans branches ni pull requests, sans notes à tenir de son côté. Il dit « commit & push » quand il veut sauvegarder. Il tient à sa consommation : pas d'agents de relecture lancés en arrière-plan sans lui avoir demandé.

En session distante, où l'on ne peut pas pousser sur `main` : chaque changement terminé et vérifié passe par une demande de fusion que Claude ouvre et fusionne lui-même, sans redemander (consigne de Ludovic du 13 décembre 2026). Le site se republie à chaque fusion.

## 12. État de la vraie implémentation

Le prototype est repris en entier dans `src/` (Svelte 5, TypeScript, Vite). Il reste la référence visuelle ; le code qui fait foi est désormais celui-ci.

| Où | Quoi |
|---|---|
| `src/moteur/` | Les règles, sans interface ni donnée de personnage. Tout y est testé (`tests/`, `npm test`). |
| `src/personnages/` | Un fichier JSON et un portrait par joueur, déclarés dans `index.ts`. |
| `src/lib/` | L'état de la fiche ouverte, les jets, le combat : le lien entre moteur et écran. |
| `src/sections/`, `src/feuilles/`, `src/composants/` | L'écran : sections de la page, panneaux qui montent du bas, pièces communes. |
| `src/kit/` | Les images peintes, prêtes à l'emploi. |
| `.github/workflows/site.yml` | Publication sur GitHub Pages à chaque envoi sur `main`. |

Fait : toutes les sections du prototype ; suivi léger du tour ; cartes d'attaque selon les armes équipées ; export et import d'un fichier de sauvegarde (pied de page) ; installation sur téléphone et usage hors ligne ; une adresse par personnage (`…/#korgun`), avec une page de choix dès qu'il y a plusieurs fiches ; la monture de Find Steed (Valdyr), dont la fiche est toujours visible sous le combat, ses PV étant suivis une fois le sort lancé (`compagnons` dans le fichier du personnage, `src/moteur/compagnon.ts`).

Écarts voulus par rapport au prototype : Stone's Endurance ne rend plus les dégâts en excès d'un coup qui met à 0 ; Divine Smite n'est pas proposé si l'action bonus du tour est déjà prise ; « Relancer » une attaque ne compte pas comme une attaque de plus.

Reste à faire :
- Passer le dépôt en public et activer Pages (source « GitHub Actions ») : seul Ludovic peut le faire, dans les réglages du dépôt.
- Les fiches des autres joueurs : il faut leurs données.
- Données de Korgun en attente : autres sorts de niveau 2 préparés ; effets de la Pèlerine d'ambre, du Trident Magma, du pendentif.
- Éléments encore dessinés en code, jugés acceptables pour l'instant par Ludovic : jetons du tour, médaillons et pictogrammes de la barre rapide, boutons rouges, pastilles, étoiles, d20 du jet d'attaque.
- Plus tard : thème sombre ; synchronisation entre appareils (l'état passe par `src/lib/fiche.svelte.ts`, seul endroit à brancher sur un service de stockage).

### Ajouter un joueur

1. Copier `src/personnages/korgun.json` sous un nouveau nom et l'adapter ; l'`id` est celui de l'adresse.
2. Déposer son portrait dans `src/personnages/<id>/portrait.jpg`.
3. Le déclarer dans `src/personnages/index.ts`.
4. `npm test` vérifie la cohérence du fichier (références entre actions, ressources, effets, objets).
