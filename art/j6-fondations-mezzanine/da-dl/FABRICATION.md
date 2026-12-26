# J6 D/L, trois caps et P28 — fabrication Blender auteur (LAB)

**Art seulement. Aucun changement gameplay, modèle B/H, sauvegarde, collision native, PR, version ni production.** Fabriqué après validation de la [planche prospective exacte 66c5e7](https://github.com/FabienROSIER/Duskvarn/tree/66c5e7ec66f651297d955821c91030cafc5fc592/art/j6-fondations-mezzanine/da-dl) par l'orchestrateur et selon géométrie P0c `fd77ae8f7e0519b905e21b759c0bffdfd67ec823`. Source .blend/GLB scellés séparément dans [adb210e0](https://github.com/FabienROSIER/Duskvarn/commit/adb210e06ffe015120662d2ae5017cbb1f4fe5b1), avant ce commit de preuve. 

## Modèles livrés

`ConstructionJ6_DL.blend` éditable : 13 collections sources, 214 composants physiques individualisés, 13 objets d'export complets joints. Le .blend est rouvert et vérifié. Pigment original J2 `j2-pigments.png` authentique, incorporé avec UV et un matériau partagé, hash PNG source et GLB strictement identique. Teal/bois patiné, rails/caps plus chauds ; relief visuel seulement dans l'enveloppe certifiée. Aucun mesh généré ou découpé dans le jeu, aucune échelle appliquée par runtime (les huit longueurs P28 sont de vraies pièces authorées séparément).

| Mesh exact | Triangles | AABB jeu X / Y rel. G / Z |
|---|---:|---|
| J6_D_Dalle | 996 | [-1.80,1.80] / [2.97,4.11] / [-1.50,1.50] |
| J6_L_Palier | 1068 | [-2.57,1.85] / [1.32,2.46] / [-7.82,-5.02] (empreinte en L exacte, pas de dalle rectangulaire fictive) |
| J6_D_CapAvant | 96 | [-.25,1.55] / [3.15,4.11] / [-1.50,-1.40] |
| J6_L_CapBas | 96 | [-2.27,-.47] / [1.50,2.46] / [-5.52,-5.42] |
| J6_L_CapHaut | 96 | [-.25,1.55] / [1.50,2.46] / [-5.12,-5.02] |
| P28_Base_006 | 24 | X/Z ±.14, Y[0,.06] |
| P28_Coiffe_004 | 24 | X/Z ±.14, Y[0,.04] |
| P28_Segment_005 | 12 | X/Z ±.14, Y[0,.05] |
| P28_Segment_010 | 12 | X/Z ±.14, Y[0,.10] |
| P28_Segment_020 | 36 | X/Z ±.14, Y[0,.20] |
| P28_Segment_040 | 36 | X/Z ±.14, Y[0,.40] |
| P28_Segment_080 | 36 | X/Z ±.14, Y[0,.80] |
| P28_Segment_160 | 36 | X/Z ±.14, Y[0,1.60] |

GLB `src/assets/construction-j6-dl.glb`, **312 380 octets, 2568 triangles stockés, 13 nodes/13 primitives identité**, sans animation, Y up. Noms exacts et correspondance module `P28:base:6` / `P28:head:4` / `P28:segment:n` dans extras du GLB. D/L/caps sont en pivot commun `(0,G,0)` (coordonnées locales XZ natives, Y relative G), pas des pivots au centre de leurs bounding boxes. P28 indépendants pivot face basse (0,0,0), haut Y=longueur, centre XZ exact de chaque stack ; jamais redimensionner.

Dalle haute 16 vraies lattes de pleine épaisseur .18, jointives sans recouvrement ni fente. L deux vraies dalles de 10 lattes chacune de même top Y=1.50, seam X=-.36, notch d'origine, aucune pièce traversant l'ouverture. Les 19 volumes P0c D/L permanent/cap ont chacun leur matériau/parties identifiés dans la source. Les rails sont un assemblage visible de montants et lisses (jeu visuel entre montants réel, max .48m), contenus exactement dans chaque bande .10 et hauteur .96. Cap : mesh ambré complet de 1.8×.10×.96, monté ou absent séparément selon la présence **du vrai cap natif** ; jamais un rail supprimé sur le corps. Les appuis P28 ont toutes les faces haut/bas plates, square .28×.28 intégrale, aucun rebord ou semelle hors volume. Base et coiffe en deux couches contiguës, segments teal et bandes internes, sans appendice. Les supports réels du terrain ne sont pas remplaçés par un asset de longueur nominale : seules les huit pièces rigides sont dans le pack. 

Budget auteur respecté : D+L sans caps 2064 tris, caps 288 en plus si fermés. Exemple plat G avec D piles 3.05 (180 tris par pile) et L piles1.40 (132 tris), total D+L fermé **3600 tris**. Max théorique D/L + huit stacks au catalogue maximal (216 tris chacun) + 3 caps = **4080 tris**. Ces comptes sont géométriques et ne garantissent pas performance, draw calls, gameplay ou usage réel sur téléphone.

## Actualité des preuves Blender 4.3.2

[verification.log](verification.log) : relit la table des 19 volumes natifs extraite directement de fd77ae8 dans `verification-cotes.log`, vérifie que les composants editables de chaque volume restent strictement dedans, AABB exactes, zéro interpénétration positive, pleine épaisseur/volume des slabs et faces réelles des modules. Chaque triangle exporté est contenu dans un volume appartenant réellement à son objet. Triangles positions source/réimport égaux à 1e-6. Les deux premières tentatives du **harnais seul** ont échoué : comptage volumique attendu 18 au lieu de 19, puis rayon vertical depuis l'intérieur de la coiffe touchait sa vraie interface interne à .014 sous le haut. Correction du contrôle : rayon horizontal pour la présence de la coiffe, puis deux rayons indépendants sur les vraies faces portantes du stack et de la dalle ; meshes et source jamais modifiés au cours de ces essais.

La preuve finale **PASS sur source Blender et GLB réimporté**, chacun :

- 2568 triangles, 4095 rayons sous-face, 6615 sur dessus, 561 sur les joints de lattes.
- 2740 rayons garde-corps/caps, 497 rayons seam L à travers X=-.36 et 284 dégagements de ce passage, 392 rayons sockets.
- 784 rayons de faces des 8 modules, **64 assemblages physiques réellement assemblés** à partir de triangles, 3200 rayons haut/bas et 9216 rayons aux joints (exact/+/-0.00001 m sur côtés), longueurs .10–3.25 sans scale.
- **8 projections géométriques D/L des états natifs** (∅, D, L, DL, LB, DLB, DLH, DLBH) montées réellement avec seuls caps présents : 16 vérifications slabs, 48 rayons caps, 64 tests présence des supports, 88 rayons faces portantes réellement en contact. Aucune géométrie de B ou H créée, projetons seulement les D/L/P28/caps que contient ce pack. **Ce ne sont pas des tests du U complet ni du trajet joueur.**
- En tout 28 600 sondes par jeu de maillages (source + réimport = 57 200). Tous les compteurs et PASS figurent au journal.

[verification-uv.log](verification-uv.log) : contrôle supplémentaire 2568 tris, UV dans [0,1], aucune aire UV dégénérée, normales unitaires, triangles POSITION+UV source/réimport égaux à 1e-5, PNG source packé strict SHA256 J2. Mesure des vrais montants auteur : espacement maximum .479999989m < diamètre analytique .58 ; ceci caractérise le mesh, ne qualifie ni mouvement, collisions, avatar, outil, passage réel ni sauvegarde. 

## Rendus réels, uniquement studio du pack réimporté

![D fermé, 4 P28 assemblés](studio-d-ferme.jpg)

![L fermé, deux dalles et quatre P28](studio-l-ferme.jpg)

![8 modules P28 rigides](studio-p28.jpg)

Les trois JPEG sont de vrais rendus Blender 4.3.2 Cycles, sol plat synthétique, aucun B/H ajouté, aucune retouche. Les deux premiers cadrages initiaux coupaient légèrement les bords : reprise caméra seule (scripts/logs studio conservés, `studio.py` révisé sans modification des assets). D : cap ambré avant, garde-corps permanent teal de part et d'autre, quatre véritables piles 3.05 (faces basses dans datum .08). L : deux dalles jointives avec ressaut, deux caps ambrés distincts, quatre véritables piles1.40 (un appui partiellement occulté suivant la vue). Les 8 P28 sont présentés côte à côte à leur vraie hauteur relative, pas de scale. Vues studio hors jeu, aucune revendication de caméra mobile ou d'animation.

## Reproduction

CPU4 cloud strict, un thread Blender. Sur la branche auteur, `blender -b -t 1 -P art/j6-fondations-mezzanine/da-dl/construire.py` lit l'atlas J2 source en lecture seule (hash exigé), génère .blend et GLB dans ce dossier auteur ; GLB livré de façon séparée à `src/assets/construction-j6-dl.glb`. `verifier.py`, `verifier-uv.py`, `studio.py` même invocation ; option studio `-- --seuls-dl` ou `-- --seul-d` uniquement pour cadrage. Les hashes du .blend régénéré peuvent varier par métadonnées Blender ; les validations géométriques et atlas sont reproductibles. Les logs de construction mentionnent Draco absent (sortie GLB non compressée réussie) et avertissement join mesh unique des deux petits modules ; les 13 objets sont bien exportés et réimportés. Les chemins locaux des journaux sont seuls normalisés.

## Empreintes SHA-256 exactes

| Fichier | SHA256 |
|---|---|
| ConstructionJ6_DL.blend | 71497c5843b630d338b2d6f1db85fc6c23944cbc08800478be453a8909ad2f3a |
| construction-j6-dl.glb | e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67 |
| Atlas PNG J2 authentique packé/GLB | 8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208 |
| construire.py | 8a6c8a9afd883bcbc250350c8e057d752e643fa5636bf58dc64619fac961fc9f |
| verifier.py | 5c98084624c36993f6798106fe976e8f9ecd3839a84ef2f44b1f00d36f0a40a7 |
| verifier-uv.py | fb824f90293b1469a6d814d9933dd0dc8e35806c2694c0478e52fe2e1660182c |
| studio.py (cadrage final) | 975a86175430e345c63a8e495e24972122c1f5e7d6caead4c49fcdb7ceb5b863 |
| construire.log | 6c2f3d9446682a1b077f20ad3cb6a327ea718ca2ebb6fecd20f0e7a11061f2c2 |
| verification.log | 3768020a6b92d30cfee371febecebd5fec3ba62db32a33b87576a52d1afc245d |
| verification-uv.log | f2dc2314502ea036fb569ba9bbe384cf4112f7eb29aa92061d34f7f0906ae7cb |
| studio.log | 826a3c9fe3525b1a81f8b8417c24e56ba96c947dc1cb7e88b874f577cdf8b1df |
| studio-cadrage.log | 37d0b45988cab9ebcc08deb334ae2825e6b728feff8fe43b61540e1919570135 |
| studio-d-final.log | 987615aefc2624d8468b8c0c7bcb4239272b3b23e47746f6a492a93ab1812c |
| studio-d-ferme.jpg | a2a236bfcdd699a98209547c62dcf2dfb5c7c3b89cc8884caad4be10f3ba02f7 |
| studio-l-ferme.jpg | b259f584c249c420cedde75edbb4c5c5fb258961684e9de7e3a64d73204b3bd9 |
| studio-p28.jpg | 64f1c0e97f3973e80d312adefc4f1fd24eae56783d9af7aeaa85482aba4ea7c5 |

Aucun B/H authoré et aucun modèle J2/J3 modifié. Les vraies pentes, paiement, caps atomiquement montés/retirés, validation rayon gameplay et visibilité réelle restent au moteur/QA futur. 
