# Planche prospective — port visible de la hache au dos (J6, LAB)

Parent exact `1e1276025bda8992e83674c579d29c31a5eac85b`, [faisabilité mesurée](QA-J6-PORT-HACHE-VISIBLE-24DEC.md) de l'unique pose candidate. **Planche de conception avant toute fabrication**, pas un asset ni nouveau système en jeu.

[Planche SVG autonome](proofs/j6-stair-gait-24dec/carrier-board/planche-port-hache.svg) · [Version PNG 1600×1050](proofs/j6-stair-gait-24dec/carrier-board/planche-port-hache.png)

![Planche prospective originale avec projections authentiques de l'équipement](proofs/j6-stair-gait-24dec/carrier-board/planche-port-hache.png)

## Provenance et cotes

Vrais modèles existants Naufrage, Veste et Hache2 du rig exact 133d31 ; GLTFLoader parse authentique, skin et world transforms réels. 4844/1008/320 triangles respectifs, UV et images originales décodées depuis les GLB, orthoprojection même échelle 235px/m, z-buffer CPU et éclairage technique simple. Pas un rendu jeu ou Blender, aucun nouveau mesh. Dos, profil droit et oblique arrière (180°,90°,145°) en vraie pose neutre. Original axe **scale 1**, centre acteur (−.05,1.69,−.535)m et +12° autour Z, rig Spine, même transform exact de la preuve1e127. L'axe n'est ni masqué, ni rétréci, ni repeint. L'appui visuel humain garde son modèle authentique.

La cote en détail agrandi est le **minimum sommet→triangle échantillonné neutre** 3.64102cm (vertex268 de manche et triangle peau/sac de la mesure préalable), pas la distance exacte globale ni l'assurance que tous les points restent à cette distance. Médiane de la section manche 8.53cm, minimum tête4.39cm. La planche dessine deux **lignes prospectives** de liens autour du manche (local Y −.15 et−.30), encore aucune sangle existante. Les extrémités dorées résultent d'un raycast sur les vrais triangles arrière de la peau/sac aux positions de concept ±.07m des centres, pas de nouvelles fixations fabriquées ou de garantie de résistance. Concept du loop visible : relier sac et manche, deux retenues distinctes adaptées à l'écart, proportions, épaisseur et joints à vérifier lors de futur art auteur. Pointillés dorés = prospectif, pixels des personnages = projection du maillage existant.

## Reproduction

[Export JS](proofs/j6-stair-gait-24dec/carrier-board/export.mjs) et [planche Python](proofs/j6-stair-gait-24dec/carrier-board/board.py) source exacte. Depuis racine :
```sh
node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/carrier-board/export.mjs > .j6-carrier-projection.json
python docs/proofs/j6-stair-gait-24dec/carrier-board/board.py
inkscape docs/proofs/j6-stair-gait-24dec/carrier-board/planche-port-hache.svg --export-type=png --export-filename=docs/proofs/j6-stair-gait-24dec/carrier-board/planche-port-hache.png
```
Exécution cloud légère CPU3–4, export et board exit0, PNG inspectée (trois projections lisibles et détail). SVG contient uniquement projections raster authentiques embarquées et annotation vectorielle ; pas de modèle 3D généré par le script. Images checksum Git vérifiées à la source. 

**À décider avant fabrication :** valider planche, ancrages réels au sac, retenues matérielles visibles qui soutiennent Hache2 sans collision, variantes haches/Pic et capes, retour main↔dos avec vraie posture de bras et retour en main pour action ; ne pas cacher outil ni prétendre attaque validée. La faisabilité de 579 poses de l'axe déjà mesurée ne couvre pas les futures lanières ou la transition. Corps/entrée et dégagement rails J6 restent un contrat géométrique séparé. Aucun runtime, asset Blender, planche d'escalier J6, vitesse, état, PR/main ou publication modifié.
