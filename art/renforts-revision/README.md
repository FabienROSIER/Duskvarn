# Révision des améliorations et jonctions — 24 décembre

Lot artistique autonome sur `e3e2a828b1e385a79222bc54a285e72d5dd412c6`. Aucun changement du code de jeu, aucun déploiement. Les différences sont des maillages Blender complets ; leur adoption par le renderer est une étape séparée.

## Audit de départ

Le précédent `art/renforts.py` produit huit maillages ajoutés par-dessus les anciens : Hache1 676 tris, Hache2 1148, Pic 540, Veste 492, Mur 984, Jardin 1296, Scierie 2484, Etabli 1444. Chaque primitive contient POSITION/NORMAL/COLOR_0 ; aucune UV, image ni matière exportée. Le script ne sauvegarde pas de fichier .blend. C'est une vraie addition de géométrie, pas un simple changement de couleur, mais elle ne dispose pas dans ce changement de planche originale préalable, de source .blend éditable ni de texture UV. `decoupe` dans `src/renforts.ts` déforme les sommets du caillebotis au runtime, ce qui contredit l'exigence de maillages finaux dessinés dans Blender. Aucun crédit historique rétroactif.

## Planche d'origine scellée AVANT fabrication

- [Planche initiale](planche-prospective.svg), **c97b665820ede154bf01d1b23e8da9f6869d95b1**. Trois formes de caillebotis : 45/90/135, extrudées réellement et taillées, pivots/orientation natifs. Sources `construire-caillebotis.py`, sauvegarde `CaillebotisTriangles.blend`, atlas `caillebotis-pigments.png` empaqueté. Premier commit asset distant **f6fef6f0738593b3c89710df17e37da2999337dd**.
- [Planche héroïque affinée](planche-hero-prospective.svg), **96f966a1c9dea94d205538655c6b9e7b7392c866**, remplace les premières idées de métal par pierre/chanvre/toile huilée, compatibles recettes. Sources `construire-heros.py`, sauvegarde `HerosAmeliorations.blend`, atlas original `heros-pigments.png` empaqueté. Lot asset distant **158fd41f3066a5f2470c35e8522de8f67e678a73**.
- [Planche des quatre ateliers](planche-ateliers-prospective.svg), **86c8fdb8be553bf5bacd8a93e7f68b1d19fbd807** ; sources `construire-ateliers.py`, `AteliersAmeliorations.blend`, atlas hybride reprenant les quatre atlas d'origine, leurs UV remappées, et de nouveaux pigments de bois et de corde, `ateliers-pigments.png`, `ateliers-web.jpg`. Les sources de base ont été conservées, les ajouts sont des pièces éditables séparées dans Blender et exportées comme un seul mesh complet par bâti.

## Contrats de rendu

| GLB | Nœuds | Triangles |
| --- | --- | --- |
| src/assets/caillebotis-triangles.glb | Caillebotis45, Caillebotis90, Caillebotis135 | 216, 180, 156 |
| src/assets/heros-ameliorations.glb | Hache1, Hache2, Pic, Veste | 268, 320, 232, 1008 |
| src/assets/ateliers-ameliorations.glb | Mur, Etabli, Scierie, Jardin | 2674, 2892, 2384, 1420 |

Chaque nœud : un mesh / une primitive, UV, normales, transformation identité, matériau et image partagés dans son lot. Caillebotis : pointe -Z, base +Z, origine terrain, Y [-.15,.1124]. 45° X±.621320, Z±.75 ; 90° X±.75, Z±.375 ; 135° X±.75, Z±.155330. Tous les sommets satisfont le contour exact de jonctions.ts. Aucune recoupe au runtime nécessaire. Ne pas modifier le sol square d'origine.
Héros : Hache1 pour atelier.lame ; Hache2 pour axe2 ; Pic pour pick2 ; Veste pour jacket2. Ce sont des modèles complets remplaçant chacun son asset de base, jamais deux fers ou deux capes affichés simultanément. Conserver les ancres Grip_R et matrice neutre Spine, l'orientation de poignée, la disponibilité, les états, la demande/reprise et les guards : la vérification des poses dynamiques est encore à effectuer dans le jeu. Le pic reste visible uniquement dans la situation native de minage.
Mur, Etabli, Scierie, Jardin remplacent seulement le bâti permanent. Disque Cutter (translation Y=1.55), Lumber et les trois modèles de culture conservent leurs meshes, animation/progression et positions natives. Les quatre footprints X/Z et le bas Y sont identiques aux sources. Mur/Scierie gardent aussi la hauteur maximale historique ; Etabli 1.595 m et Jardin 1.365 m reçoivent volontairement une partie haute visible sans modification du collider ou des points d'interaction. Les recettes restent inchangées.

## Contrôle artistique et limites

[Outils](comparatif-outils.jpg), [cape](comparatif-surcape.jpg), [caillebotis](comparatif-caillebotis.jpg), [mur](comparatif-mur.jpg), [établi](comparatif-etabli.jpg), [scierie](comparatif-scierie.jpg), [potager](comparatif-jardin.jpg) sont des images rendues à partir des vrais GLB, au même éclairage, sans navigateur. Les images outils vont de gauche à droite : hache base/I/II, pic base/II ; la cape est réellement posée sur le GLB Naufrage en pose neutre. Les quatre bâtis sont comparés base à gauche / II à droite. Les caillebotis montrent carré, 45, 90, 135. Les différences géométriques visibles ont été inspectées ; les montants de scierie ont été prolongés jusqu'au plateau après le premier studio pour les ancrer visuellement. Pas de preuve appareil physique, de FPS, de clipping à toute pose ou de montage runtime en jeu.

Les assets historiques non modifiés restent vrais .blend ; la preuve indépendante de planche ancienne est attestée pour la hache base .121 et la cape .123 (leurs README), pour MurII et WorkbenchII .109. Le PicCarrier base, le Mur I, le Potager et la Scierie ont des sources et une mention de planche interne mais cette planche préalable indépendante est absente dans l'arbre consulté : ne pas leur attribuer une preuve indépendante rétroactive. Les planches ci-dessus précèdent bien les nouvelles variantes, pas les anciens modèles.

Vérifications de dimensions, UV, images empaquetées, empreintes SHA256 et sources séparées : `verification-caillebotis.log`, `verification-heros.log`, `verification-ateliers.log`.
