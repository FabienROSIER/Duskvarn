# Candidat .111 · Repères Goulet/Aiguilles et Ateliers Blender

**Non publié.** Base exacte .110 `664f970b7c940a699634bcb739495bb5168f45bf` / arbre `2801ffbc7d4f93ecbdfd9203c3d7b42ac95502e5`. Publication .110 et arbre main exact à vérifier avant toute PR .111. Aucune fusion, aucun déploiement, aucune modification de politique CI stage2 dans ce lot ; tests modifiés ⇒ fallback intégral obligatoire.

## Provenance

| Lot | Commit distant | Arbre exact |
|---|---|---|
| Repères Goulet/Aiguilles | `a8d0df5335a7856c94bc44fb4310fb028acadb94` | `982f90b038730db4c3d05b0fd44c2861ed5a3312` |
| Ateliers | `bec6012b2c111f42dca8a401924190813ddd496a` | `00b1dac2b2d198043eb959473d36bb822f8a6d9a` |

Deux lots indépendants issus du même arbre .110 ; fusion source depuis clones locaux aux arbres exacts. `src/main.ts` seul conflit : composition de l'indicateur des ateliers (I/II, casier, caillebotis, I provisoire explicite) avec Repères Goulet, sans effacer Cité/Aulnaie/Lisière/Construction. Toutes les conditions du bouton retry sont combinées (ET pour masquer), gardes atelier/porte/Lisière préservées. `render.ts` fusion sans conflit ; deux loaders et propriétaires détachés indépendants, pas de proxy faux maillage final. Les fichiers `world.ts`, `aiguilles.ts`, `aulnaie.ts`, `shoal.ts` et les trois fichiers politique CI (`validate.yml`, `promote.py`, `test_promote.py`) byte-identiques à .110. Pas de nouvel obstacle hors logique native ni format carnet. Art GLB et sources exacts (planche préalable, scripts, atlas et preuves) ; cinq espaces finales héritées de texte art Aiguilles conservées pour fidélité SHA, aucun problème whitespace runtime.

- Aiguilles/Goulet : [preuve du lot](QA-GESTES-GOULET-LAB.md), 620 moteur,9/9 ciblés +1 cadrage latéral, revue DA GO. Levier haut/bas sur vrai relief seeds 42/118/317, tablier véritablement traversé, manivelle active vs bornes passives, cordage uniquement avant choix, badge local et retry distinct. Les prises de vue sont des émulations sans retrait HUD.
- Ateliers : [preuve du lot](QA-ATELIERS-BLENDER-LAB.md), 617 moteur,8/8 ciblés +1 comparatif cadrage fixe I/II, DA GO. Nouvelle pose refusée avant dépense si modèle requis absent ; passage global II au vrai I utilisable peut être payé nativement, I Blender provisoire explicitement annoncé jusqu’au chargement II, pas de débit duplicate ni perte de palier. Casier et meuble plein historique absent près du joueur : garde locale, vrai retry, retour/export. Caillebotis historique absent reste invisible au sol plat sans collider propre, effet thermique natif conservé, statut Pause et retry ; pas de claim rendu de secours ni fausse garde d’obstacle.
- Limites DA : différence I/II discrète en portrait, interface indique clairement le palier. Autres objets non conformes à directive Blender et planches originales manquantes restent à traiter. Pas de téléphone réel, mesure de FPS, preuve dynamique de scintillement ou nouvelle durée de jeu.

## Qualification du cumul

- `npm test` **623/623** natifs ; `npm run build`/typecheck verts (67 fichiers dist) ; garde-fous CI inchangés **48/48 Python** (27 pilot +21 promote).
- **4/4** Chromium SwiftShader ciblés sur le build cumul (1,5 min, un worker/port isolé, sans retry Playwright) : atelier II vrai I temporaire puis modèle (11 s), panne GLB établissement ancien garde et pic après vrai retry (37,9 s), Aiguilles transport suspendu/retry (4,8 s), bord établi garde→vrai collision puis pic/sciage (34 s). Aucun runtime modifié depuis ces tests.
- Inventaire `--list --forbid-only --reporter=json` final : **478 tests /166 fichiers** vs 471/165 de .110. 469 IDs strictement conservés, deux substitutions sémantiques délibérées/explicitement autorisées (pas de suppression sèche), sept nouveaux, zéro doublon. Le portrait caillebotis conserve exactement son ID historique top-level ; le même corps renforcé couvre la nouvelle version paysage. Refactor test-only de l'identifiant portrait après recette du lot atelier, inventaire vérifié ; pas de nouveau scénario ni retrait d'assertion.
- Les sept additions strictes : cinq repères Goulet (3 graines levier, choix Aulnaie, réseau), Atelier II historique vrai I temporaire + retour du vrai modèle, caillebotis 844×390. SHA-256 des listes JSON canoniques triées (fichier, hiérarchie nom, nombre de tests) : base `95ef470b37a7832889e56707be54a758b6af9ea591d36094ba2afd33f48b0bb7` ; candidat `055638cf3526addb1ae852971c7ee1c9c7c294e213350ee70ce92101f1083edd`.

### Lignée des deux scénarios historiques adaptés à la sécurité

| Ancien scénario (base .110) | Scénario .111 dérivé / invariants vérifiés |
|---|---|
| `etabli-browser.spec.ts` — l’établi reste pleinement utilisable si son GLB ne se charge pas | une panne du GLB protège l’établi existant et le pic reste utilisable après réessai. Même fixture/recette, refus en absence totale de mesh (ancien proxy Clay explicitement abandonné), touche F ne lance pas l’atelier, sauvegarde exacte non modifiée, réel réessai puis modèle Blender, station accessible et pic conservés. |
| `solides-usage-browser.spec.ts` — le meuble bloque même en mode secours et ses commandes restent utilisables au bord | une panne ne laisse pas un meuble invisible puis le bord de l’établi garde collision et commandes. Même fixture, sauvegarde immobile pendant défaut, réessai réel et collision après restauration aux mêmes bornes z=(bench−1.01, bench−.69), station et pic accessibles au bord, scierie sciage démarré, position inchangée. |

Le vieux comportement « travailler avec obstacle visible en proxy Clay » n'est **pas** maintenu ; il est volontairement remplacé par la protection anti-obstacle invisible et reprise volontaire avec modèle réel. La couverture des commandes et collision historiques, y compris les seuils numériques, reste présente après retry. Aucune assertion ancienne conservée sous un titre mensonger. Test changes ⇒ recette GitHub exhaustive, aucune promotion rapide stage2 pour ce candidat.
