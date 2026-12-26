# J6 — B/H + P18 : fabrication Blender source, preuves géométriques

**Prospective originale avant fabrication** : [1d46171466f600aac88e8a6e2ef9e4442cfda959](https://github.com/FabienROSIER/Duskvarn/tree/1d46171466f600aac88e8a6e2ef9e4442cfda959/art/j6-fondations-mezzanine/da-bh) ; revue visuelle et accord avant création. Code géométrique de référence P0c [fd77ae8](https://github.com/FabienROSIER/Duskvarn/tree/fd77ae8f7e0519b905e21b759c0bffdfd67ec823), art précédent D/L et P28 [271df59](https://github.com/FabienROSIER/Duskvarn/tree/271df59e1a36157198c6ed3b906b71822d1a0d17) **strictement inchangé**. Source Blender et GLB scellés en [733b2e006ccb164bc772d53c72725160e9d95627](https://github.com/FabienROSIER/Duskvarn/tree/733b2e006ccb164bc772d53c72725160e9d95627), parent = planches. Fabrication et validation cloud Blender 4.3.2, CPU4 seul, 1 thread, sans moteur de jeu.

## Photos studio des vrais GLB réimportés

![U complet DLBH, D/L/P28 inchangés](studio-u-complet.jpg)

![B basse vers palier L ; cap haut fermé](studio-b-pose.jpg)

![H haute et D/L ; cap bas fermé ; isolé du sol](studio-h-pose.jpg)

![P18 : huit modules, sans scale](studio-p18.jpg)

Ces images sont rendues Blender Cycles 1000×640, 12 samples, caméra et éclairage studio, terrain horizontal fictif G. Elles ne sont ni illustrations IA ni vues d'un placement en jeu. Photo H recadrée uniquement ; modèles inchangés.

## Contenu livré

- [ConstructionJ6_BH.blend](ConstructionJ6_BH.blend) : 10 nœuds d'export, 417 composants séparés, ouvrables et éditables (19 pièces/marche). Volumes, UV, atlas J2 réel packé ; collections sources cachées, collection export.
- [construction-j6-bh.glb](../../../src/assets/construction-j6-bh.glb) : 481244 octets, 10 nœuds/meshes, un primitive par nœud, transformées identité, un matériau, PNG J2 bit-identique embarqué, NORMAL/POSITION/TEXCOORD_0. Aucun anim/squelette/mesh invisible requis, pas de géométrie procédurale runtime.
- B : J6_B_VoleeBasse 2280 triangles, AABB X[-2.37,-.37], Y[.05,2.46], Z[-5.42,-2.22]. H : J6_H_VoleeHaute 2508 triangles, X[-.35,1.65], Y[1.55,4.11], Z[-5.02,-1.50]. Pivot G commun D/L/P28. 10+11 vraies marches pleine largeur 2.00, giron .32, épaisseur .10, montée .15, neuf lattes à chants continus par marche, clair 1.80. 42 vrais gardes étagés .10×.96 (montants et trois lisses, sans volume positif superposé ni appendice). Les joues sont les chants pleins des marches, pas de limon ni de contre-marche hors volume. Rail brun miel/teal cohérent D/L.
- P18_Base_006 (24), P18_Coiffe_004 (24), P18_Segment_005 (12), P18_Segment_010 (12), P18_Segment_020 (36), P18_Segment_040 (36), P18_Segment_080 (36), P18_Segment_160 (36) : 216 tris au total, bruns/fer pour différencier des P28 teal existants ; X/Z ±.09, pivot face basse Y=0, Ymax strictement la longueur, aucun scale et faces portantes pleines.
- Total 5004 triangles nouveaux, B/H chacun <3000, P18 <360. Montage plat réel 9372 triangles U complet (P18/P28 montés), maximum arithmétique avec 18 piles maximales 10740 (pas mesure de FPS, pas budget par frame). D/L/P28/caps d'origine 13 nœuds conservés.

## Vérification géométrique source + réimport

[cotes-tous.mjs](cotes-tous.mjs) extrait les **8 états légaux natifs** du code P0c, terrain plat choisi G=3 puis normalisé. [verifier.py](verifier.py) vérifie GLB et source, 63 volumes B/H réels, tous les composants et triangles à l'intérieur d'un volume appartenant au propriétaire, zéro recouvrement volumique positif, union AABB exacte et volume plein marches/P18. Parité source/réimport triangulation à 1e-6. [verifier-uv.py](verifier-uv.py) vérifie 5004 triangles avec UV de surface non dégénérées et normales unitaires, POSITION+UV à 1e-5 entre source/réimport et atlas SHA. Intervalle réel entre stiles .17 < diamètre historique .58 (ceci n'est pas une preuve mouvement).

Chaque jeu de maillages (source et réimport) subit 38 264 rayons :
| Contrôle | Chaque jeu |
|---|---:|
| Sous-faces marche | 5775 |
| Dessus marchable | 10353 |
| Joints de lattes | 1848 |
| Clair horizontal central | 924 |
| Dessus des gardes | 2730 |
| Jour vertical natif entre marches | 475 |
| Garde, contact des montants aux joints | 456 |
| 10 sockets P18 | 490 |
| 8 modules, faces portantes haut/bas | 784 |
| 64 piles distinctes, haut/bas | 3200 |
| 64 piles, joints réels | 9216 |
| 2 assises, faces opposées | 1092 |
| 2 assises, continuité dessus | 290 |
| L.high/H1, absence de faux bearing | 111 |
| 8 états, 24 surfaces contrôlées | 192 |
| 8 états, 3 caps depuis deux côtés | 48 |
| 8 états, 18 supports présents/absents | 144 |
| 8 états, faces portantes | 136 |

Les 2 véritables assises latérales font X 2.00 × Y .10 : B10/L.low Z−5.42 Y[1.40,1.50], H11/D Z−1.50 Y[3.05,3.15]. Rayons opposés et dessus jointifs réellement vérifiés. L.high/H1 Z−5.02 : portail .15 de montée, dessous H1 1.55 vs dessus L 1.50 : .05 de jour conservé ; 111 rayons ne rencontrent aucun faux appui. Pas de contremarche ou de limon artificiel ajouté.

D/L/P28 source et reimport **vrais maillages scellés**, aucun proxy ou rebuilt. 64+64 empilements P18 réellement formés par les triangles rigides base/segments/coiffe, top/bottom et joints, longueur .10–3.25. 8+8 états réels montés via membres seuls (∅, D, L, DL, LB, DLB, DLH, DLBH), caps exacts, tous les supports et surfaces présentes/absentes. L'attache H sans B demeure isolée : aucune accessibilité joueur revendiquée. Les vols ne revendiquent pas de stabilité structurelle ; le LAB ne contient pas de limon ou contremarche supplémentaire.

**Non qualifié** : mouvement/animation historique dans vrai moteur, terrain naturel, jeu, mission, sauvegarde, placement, performance FPS, solidité mécanique. Aucun code runtime/State ni PR/main/version.

## Reproduction (un cœur cloud CPU4)

Depuis le dossier de preuve, Node prenant en charge TypeScript natif. Utiliser le src P0c exact et le D/L art exact.
```
taskset -c 4 node cotes-tous.mjs /checkout-fd77/src cotes.json > cotes-tous.log
taskset -c 4 blender -b -t 1 -P construire.py -- ../../construction-j2-060/j2-pigments.png
taskset -c 4 blender -b -t 1 -P verifier.py -- ../da-dl/ConstructionJ6_DL.blend ../../../src/assets/construction-j6-dl.glb
taskset -c 4 blender -b -t 1 -P verifier-uv.py
taskset -c 4 blender -b -t 1 -P studio.py -- ../../../src/assets/construction-j6-dl.glb
```
Construire écrit localement un nouveau BLEND et GLB **dans le dossier art** ; export vivant est le GLB scellé dans src/assets. Ne pas écraser en reconstituant une preuve, travailler sur copie. Studio/validation utilisent GLB local ou fallback src/assets. cotes.json est généré par le script, pas un asset. Logs normalisés uniquement par substitution du préfixe scratch ; résultats et SHA inchangés.

## Empreintes SHA256
```
5135629ecf999dbb2159b6ec01fe667c8372fae42dfef46486fa64fd038fd475  ConstructionJ6_BH.blend
0d8f389af488ba0c31578959f3f50effd73b3197b41dc7c9968969d305b3629a  construction-j6-bh.glb
bfcc7f203d2449532455d67fc039ce02ace360179889b9253d5910e5b937f106  construire.py
91b4230ea944e63497dd96698cd881df342364a13c41e5e1157a1cf5bd377976  construire.log
503ca322ac4e57ae1cfdf6883a6c10d7097c41355c2caa91d4e9e0449c412ea7  cotes-tous.mjs
a277116650afb59f63ee6a86fd9be3bbcef463f26dc69e34ca97facf7886c952  cotes-tous.log
fdd2c11a5430d27aaee6dddc854aa3ceefa2c86a3f55ebbc70d73b7f063570e6  verifier.py
85d89744958c0d2415d6049e0b09f1f4e31872624595d6f4f44080e878aafbfe  verification.log
842959a5257d8efb30dde834617230e97acc11dcd3255e14015c5b8b55ceb3a8  verifier-uv.py
bc3c12074ed00eaba17118f3b1a6d51c5a9b2c67bb1442f161e2952d75e9baa4  verification-uv.log
6cc8a727285dad49fba127289755749e5c58ba7b8bdc030715ddfb7012e2285a  studio.py
1a7f306812a743d8e1e7b1801a4757288f18b4b7f32329441461af52f1b24e2c  studio.log
de952bfe5c3e3c7f2271cbbeec8be6225bfc2a0561ccb272113c6c046ef37e69  studio-h-final.log
ad46ac64cf2a9ea639edd010f1592f0e00702dc2572880841c3efb463f82a8c5  studio-u-complet.jpg
f943b84e2f3e28fa5ad8f7b2ad24e213fd0b81a145dd0341a58d0746d4c71e89  studio-b-pose.jpg
ed2d976fe1d2e55025415cb722d63b0911806d67d5bf04f182619308dafcbdb8  studio-h-pose.jpg
dc477f4f75a2a27060a8be4c3fd20ba06b5d7c3d3fc3fb57db59455e38d85bed  studio-p18.jpg
71497c5843b630d338b2d6f1db85fc6c23944cbc08800478be453a8909ad2f3a  ../da-dl/ConstructionJ6_DL.blend [inchangé]
e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67  ../../../src/assets/construction-j6-dl.glb [inchangé]
8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208  ../../construction-j2-060/j2-pigments.png [inchangé]
```
