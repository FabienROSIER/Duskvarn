# J6 — faisabilité d'un port de hache visible au dos (LAB prospectif)

Parent `5bfb4ec72a508c30652c89b0e2c9d1b1a07f2dc9`, [preuve rails](QA-J6-RAILS-CORPS-OUTILS-24DEC.md). Une seule pose candidate, test-only, vrai rig/GLB existants exact133d31, géométrie C exacte84ddbb. [Mesure route](proofs/j6-stair-gait-24dec/stow-study.mjs), [résultat](proofs/j6-stair-gait-24dec/stow-measurement.json) SHA256 af9fc0c324a631b7058554435369ddc6c976bca829f525069d892985d860033c, [mesure neutre](proofs/j6-stair-gait-24dec/stow-neutral-gap.mjs), [résultat neutre](proofs/j6-stair-gait-24dec/stow-neutral-gap.json) SHA256 97f3356c4be23edf2c2d4cdc04f0a35f80cf1868800578b9fa7de90257c4f0f2. Sessions62329 exit0 ~71.89s et12831 exit0, CPU3–4. `node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/stow-study.mjs` et `.../stow-neutral-gap.mjs`. Pas de modification du moteur ou du rig source, de nouveau modèle/strap, d'art Blender J6 ou de production.

## Pose prospective fixée avant mesure

Inspection neutre du vrai Naufrage : volume arrière du sac intégré à la peau z≈−.489m à y1.3–1.5, arrière haut torse/tête z≈−.244m à y1.7–2.0, le bone Spine neutre y≈1.147m. Hache2 originale longueur Y−.439→+.486, tête large en profondeur Z≈±.25, manche avant Z≤.049. Proposition de port vertical légèrement diagonal par-dessus le sac : **centre acteur local (-.05,1.69,-.535)m**, rotation Z **+12°**, scale(1,1,1). Axe d'origine inchangé, tête plus haute que le sac (y≈1.75–2.2), sous maximum du héros mesuré près de 2.27, manche proche du sac. Convertir une fois cette transformation neutre dans le repère de l'authentique bone Spine par inverse matrix, suivre sa vraie pose. Matrice locale exacte column-major :

```
[ .9781476002, .2078942090, .0027001294, 0,
 -.2079116933, .9780653552, .0127021605, 0,
 -.0000001974,-.0129859771,.9999158575, 0,
 -.0499998970,.5499542147,-.5219024057,1 ]
```

Déplacer **le même mesh Hache2 déjà monté** de Grip_R à Spine dans le harness uniquement, jamais masquer, rétrécir, remplacer ou doubler la hache, ni modifier géométrie/UV/matière. Vérifier identité de l'objet/geometry/material, scale1, visibilité Hache2/Pic/Veste historiques (Pic acquis mais normalement non visible en locomotion), rattacher à original à la fin. La pose d'armature/bras reste celle du moteur tenu, désormais main vide : **aucune transition main↔dos naturelle prouvée**, ni contrôle d'attaque ou modification du gameplay. Pas de sangle, crochet ou attache visuelle authored.

## Mesure réellement exécutée

Deux routes C réellement admises : 485 samples centrés (24+24 portails, entrée/sortie, paliers/dalle) et .20 déport sur volée basse 94 samples (93 probes + initial). Chaque route appariée tenu/rangement, mêmes samples/root/heading/temps/gear, vrai skin après pose makeBlenderHero. Hache2/Veste visibles dans **tous les 579 samples** par variante, Pic monté (non visible durant locomotion historiquement). Hash des coordonnées world de peau et Veste + hash de route root/heading exactement identiques par paire :
- centre skin/Veste 081638785328cc2b298aa2ceca273a4b1c29665220ddfe7f2e9214746e357508, root 0f07871a244c0283ce1b2ebe7a55210c89dbbd7f93926dd3ffa7ee06916106bf ;
- .20 skin/Veste 378461927752852d911efc190bedc15bf738aad74b9c937b2503f5daf03a1817, root c8fad5343573337935352089bc9e34c34a8fc42190f030fea79a492436bf1553.

Rails : vrais triangles clippés sur les prismes, retrait .001m de faces et aire positive >1e−10m². Axe contre peau/Veste (sac inclus dans mesh Naufrage) : broadphase boîte puis intersection des segments finis de chaque triangle dans les deux sens, ignorer extrémités <1e−6m, test non coplanaire. Containment complémentaire par vertices de l'axe espacés (un sur quatre), deux raycasts de direction différente, dédoublonnage distance et parité impaire concordante : **candidat** d'intérieur, pas garantie mathématique de volume (skin peut être ouverte). Pas de conclusion entre échantillons, tangent coplanaire non qualifié.

| Partie | Hache2 tenue clips rail | Hache2 portée dos clips rail | Corps clips rail, identique |
|---|---:|---:|---:|
| Centre approche sol (28) |0|0|6|
| Centre volées montée/descente (128+128) |0|0|0|
| Centre paliers/dalles |0|0|0|
| Centre sortie sol (28) |9|0|4|
| +.20 approche sol (30) |4|0|6|
| +.20 volée basse (61) |36|0|0|
| +.20 palier (2) |0|0|0|

Veste aucun clip rail dans ces samples. Rangement : **0/579 frames** de croisement triangle Hache2↔Naufrage et Veste, aucune paire, 0 candidat containment ; inclut premier état sans avance (pose neutre tournée à l'approche). Hache2 tenue : vraie intersection peau présente dans les 579 samples (contact grip notamment, certaines paires à >.10m du Grip_R, ne pas qualifier toute pénétration d'intentionnellement correcte), Veste zéro. Ces contacts historiques n'ont pas été introduits par l'essai. Le résultat positif ne résout pas collisions de corps indépendantes dans l'approche/sortie ni +.40 (corps 52/61 précédent, non rejoué ici), et ne modifie pas la règle native du refus +.50. Pas de promesse de dégagement à tout instant/angle/équipement.

## Écart neutre et futur board auteur

Avec la même pose (sans retune), calcul des distances **de chaque vertex d'axe à la plus proche vraie triangle de peau ou Veste**, section manche définie par Y local≤.05 (280 vertices), tête Y>.05 (364) :
- Manche↔Naufrage : min .0364102m (vertex268 actor local −.01251,1.51395,−.49610, point peau −.01251,1.51427,−.45969), médiane .085335m, max .178643m.
- Tête↔Naufrage : min .0439277m, médiane .286196m.
- Manche↔Veste min .258064m, tête↔Veste min .154259m. Distance vertex→triangle, pas distance minimale exacte entre toutes surfaces, pas une pénétration ni preuve de contact de sangle.

L'écart le plus proche mesuré d'environ 3.6cm **n'est pas une attache physique**, le modèle peut paraître flottant sans accessoires. Avant un nouveau modèle/pose, proposer au joueur **une planche originale** (pas encore dessinée ici) : vue arrière/front/profil à échelle normale, axe dans main et transport derrière le vrai sac, détail coté du manche et deux zones de retenue visibles ancrées à l'équipement, écart mesuré neutre, silhouette avec vêtement existant, animations de prise/rangement/retour en main, comparaison .20 et limites du garde-corps. Les futures sangles/poche doivent être réellement conçues/authorées et validées, pas une primitive invisible ni un effet de dissimulation. Définir transition de pose dédiée bras/mains, état visuel explicitement associé à action (retour en main sans perdre/masquer outil ni bloquer attaques de façon arbitraire, à décider par design), aucune économie ni sauvegarde ajoutée automatiquement. Rejouer réellement Hache1/II/base, Pic, cape, autres poses/terrain, arrêt, retournement, mouvement réduit, collisions de peau/outil en garde-corps et portails. La vraie clairance locale J6 pour corps, entrée et sortie demeure un autre contrat; le port visible favorable .20 ne suffit pas pour +.40 ou tout trajet.

**Faisabilité géométrique positive de cette unique pose d'axe existante ; pas un résultat art ni un GO animation naturelle/jeu.** Aucun asset/animation runtime, PR/main/publication modifié. Attendre qualification géométrie et planche auteur avant modèle supplémentaire.
