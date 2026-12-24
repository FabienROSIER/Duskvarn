# Retenues Hache II — LOD Blender LAB
Parent exact aa14cf74798a7d9e078cd6dba164e10dffef2f3a : [original de référence et contrat](../port-hache-retenues/README.md), **intact**. Objectif prospectif mobile, pas d'intégration ni de publication.

![Vrai modèle LOD et atlas dans la projection technique](studio-retenues.png)

Même Hache II visible, même échelle 1, mêmes rig, Spine, transformation et points de retenue. Aucun changement de la zone de contact ni du seuil 5 mm, et le plan de contact d'origine reste le seul lu par le test. On ne fabrique ni remplaçant du personnage, ni animation, ni modèle moteur.

## Deux essais bornés
1. Dissolution Blender 0,5° (avec délimitations UV/matériaux/coutures) : 3 466 triangles, environ 279 Kio. Écarts échantillonnés faibles (<0,039 mm) mais budget non atteint. Pas de qualification complète. SHA GLB essai : 600d5faea357819bb672767bfbef04ecc446842fa3c8d4185b2086a7fb06cfad. Script et mesures conservés.
2. Décimation Collapse 0,32 depuis la source originale, sans déplacer l'ancrage déclaré : 544+570 = **1 114 triangles**, contre 3 486 (-68,0 %). Écarts maximaux échantillonnés dans les deux sens, sommets et centroïdes de triangles, 0,193 mm (haute) et 0,803 mm (basse), pas une borne mathématique de Hausdorff. Distance des sondes de contact à la vraie surface nouvelle augmentée ≤0,000244 mm. En revanche **vrai RED UV**, trois valeurs hors [0,1] : −0,475479, 1,169519, −2,074390. SHA GLB non qualifié 24e3f1cecb35fe13bfaf8c89433b8ad98553b4b06cbd02ca09a0787ad80bebd7.
3. Seule réparation d'UV, autorisée après RED, pas de troisième décimation. Les trois boucles concernées proviennent de vrais triangles source proches (normal dot >0,99), avec projection et interpolation barycentrique, sans clamp ni nouvelle image. Mesure de projection ≤0,000062 mm. Coordonnées et topologie avant/après identiques par SHA. Les autres UV sont laissées telles quelles. Le PNG atlas inclus dans le GLB est bit-identique à celui de l'original (SHA256 1a4b7e4f8aca57c1a5d393e24f6519383339d0a12eeb13b156947d1b59c9ab3c). Réimport vérifié : transformations identitaires, atlas 256×128, UV finies dans [0,1], triangles canoniques égaux, maillages soudés fermés.

GLB final 140 572 octets (137,3 Kio, -51,7 % de poids contre 290 748 octets), SHA256 46ba5fedaed31d70d181257897dd49c78c2cdddbcb8aa55b8531c4d8cfe55fc6. Objectif ≤1 200 triangles atteint ; idéal ≤1 000 et objectif poids ≤120 Kio **non atteints**. Pas de prétention FPS. Studio original et LOD comparés à même pose et même échelle : les liens visibles, rivets, selles et contours sont conservés visuellement, certaines nuances de cuir et d'ombres diffèrent légèrement. Projection orthographique CPU des vrais triangles réimportés/UV/atlas, pas rendu du jeu.

## Reproduction isolée
Exécuter dans un clone LAB, jamais écraser la référence d'origine. Les scripts d'essai et de simplification écrivent dans ce dossier LOD. Le script de réparation ouvre le LOD **avant** réparation.
```sh
node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/carrier-board/export.mjs > .j6-carrier-projection.json
cp docs/proofs/j6-stair-gait-24dec/stow-measurement.json .j6-stow-result.json
blender -b art/port-hache-retenues/RetenuesHache.blend --python art/port-hache-retenues-mobile/optimiser.py
blender -b art/port-hache-retenues-mobile/RetenuesHache.blend --python art/port-hache-retenues-mobile/reparer-uv.py
blender -b art/port-hache-retenues-mobile/RetenuesHache.blend --python art/port-hache-retenues-mobile/verifier.py
node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/retention-mobile-neutral.mjs
node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/retention-mobile-study.mjs
node --experimental-strip-types art/port-hache-retenues-mobile/studio-export.mjs > .retenues-mobile-studio-geometry.json
python art/port-hache-retenues-mobile/studio.py
inkscape art/port-hache-retenues-mobile/studio-retenues.svg --export-type=png --export-filename=art/port-hache-retenues-mobile/studio-retenues.png
```

Pas de résistance mécanique, transition main↔dos, changement de posture, traversée J6 native en jeu ou rendu mobile qualifiés. Les limites du protocole de contacts de l'original restent intégralement applicables.

## 579 poses mesurées, gate inchangée
[Mesures LOD brutes](../../docs/proofs/j6-stair-gait-24dec/retention-mobile-measurement.json) (SHA256 6660d11ca4256558e5e219f9a1e592036a9666ce995dc6267d8500b5b0365409). Neutre avant réparation mesuré, puis candidat final neutre et 485 poses centrées + 94 à 0,20 m rejouées : mêmes SHA de peau/veste et racines que la référence, mêmes 48 traversées des portails, mêmes modèles visibles. Vérificateur des preuves brutes exécuté (voir verification-poses.log).

| Retenue | Paires peau dans zone prévue | Profondeur signée max | Autres paires peau, hache, veste, frames de clip rail | Jeu minimal manche échantillonné |
|---|---:|---:|---:|---:|
| Haute | 2 316 | 0,449 mm | 0 | 2,280 mm |
| Basse | 46 899 | 1,415 mm | 0 | 1,344 mm |

Chaque retenue : 579/579 poses avec sondes d'appui à ≈3 mm du sac ; aucune sonde manquante, profonde ou lâche (seuils identiques), et aucun dépassement échantillonné du seuil de profondeur signée 5 mm. Le contrôle complémentaire de la distance de la surface LOD aux vraies sondes confirme qu'elles ne sont pas restées des points abstraits séparés du maillage. Les contacts prévus restent des croisements peu profonds, pas « zéro intersection peau ». Pas de test d'autres équipements ni de toutes les poses possibles. Pas de navigateur ou runtime.
