# Kit surélevé J2 060 — art du futur lot

Ce lot est **uniquement** artistique. Base laboratoire exacte `0a864ca76b60dbb4e9f35786e21ffdfeb44908cd`, [contrat numérique](../../docs/CONSTRUCTION_J2_PREUVE_GEOMETRIQUE_LAB.md). Les essais de référence sur les deux mild terrains naturels 42/233 admettent quatre pieds 060 ; la recherche 050/070 sur des sites naturels qualifiés n'a pas trouvé de solution. **Aucun 050/070 n'est fabriqué**. Le mouvement natif actuel, le glissement, le gait, les sauvegardes et le gameplay restent à intégrer ; ce n'est pas une version .127/.128 ni un passage sous niveau.

## Provenance

Planche [originale d'intention et cotes](planche-prospective.svg) seule, commit distant **9f15cc100d1db12a8154104a3378881d63ba3244**, corrigée de cadrage **1618e6d335b68869b64f8f5b087ffcfdf3c7ee4a avant toute manufacture**. Script initial scellé **db5c040d8d92a74d3c321db15d25e5f328f5528b**. Après premier studio, suppression des recouvrements coplanaires entre lisses/montants et transformation des limons de rampe en vrais bords jointifs : pas de changement des niveaux ni empreintes. Vérification complète répétée sur le pack final. Aucun élément visible procédural au runtime.

`ConstructionJ2_060.blend`: vraie source Blender 4.3.2, pièces séparées dans les collections Sources editables, trois export meshes. `j2-pigments.png` atlas original peinture bois/chanvre/schiste, 512×192, empaqueté; matériau unique partagé, UV. Source SHA256 `ac63afc3f0d56194ca55ed93de3f2a26de6ca0794535660699bcda39c1f8a12f`, PNG `8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208`, GLB runtime proposé `src/assets/construction-j2-060.glb` SHA256 `71e7c2aa4e3f9adf5f0b58c73dd220306f3434d6bac5fe0aa72e8e50566786d6`.

## Contrat de géométrie

| Nœud | Triangles/export | AABB en jeu X/Y/Z |
| --- | ---: | --- |
| Pilotis060 | 76 | (−.11, −.60, −.11) à (.11, 0, .11) |
| Palier150 | 672 | (−.75, −.18, −.75) à (.75, .96, .75) |
| Rampe150_072 | 480 | (−.55, −.10, 0) à (.55, 1.68, 1.50) |

Trois primitives, 1228 triangles total sur les trois nœuds (1456 triangles assemblés avec 4 instances de Pilotis060). Transformations identité, +Y haut, +Z vers intérieur. Partage atlas/matériau et géométrie de pieds possible, aucun redimensionnement selon terrain.

**Pivots et placements** :
- Pilotis060 pivot cap supérieur (0,0,0), pointe physique (0,-.60,0), pad chamfreiné X/Z±.11. Quatre centres kit X/Z±.56, hauteur pivot G+.54.
- Palier150 pivot centre du dessus Y0, monde G+.72, 4 vraies surfaces portantes à X/Z±.56 Y-.18. Huit planches jointives, pas d'interstice physique, dessous en lambourdes chevauchantes. Garde-corps côté/arrière intérieur X±.66, arrière Z+.66, ouverture frontale X±.55 au bord Z-.75. Haut .96.
- Rampe150_072 pivot bas (0,0,0), kit z−2.25/G ; prise haute (0,.72,1.50) = bord palier z−.75/G+.72. Pente réelle continue Y=.48Z, épaisseur .10, 10 planches centrales et deux limons jointifs complétant la largeur .55. Rail intérieur X±.51, haut .96 au-dessus de la pente, aucune pièce devant les deux ouvertures.

`verifier.py` réimporte les véritables GLB, contrôle AABB et pivots/UV/atlas PNG exact, contiguïté et plan des faces de marche de source, rails et limites de voies, vrais rayons de cap et pad, les quatre surfaces portantes, puis **6862 rayons** sur surface réelle aux joints et limons. Test de raccord haut : rayon sur les deux maillages placés à leurs sockets, maintien du niveau exact .72 au bord et profil .48Z avant le bord, sans marche ni jour. Vérification archivée dans `verification.log`. Aucun test de collision native, de marche du héros, de sauvegarde, de terrain ou de performance mobile revendiqué.

[Studio assemblé](studio-ensemble.jpg), [profil](studio-profil.jpg), [raccord](studio-raccord.jpg) : GLB réimportés, quatre vrais pieds positionnés sur datum synthétique G=0, et modèle Naufrage statique à côté (repère d'échelle, pas trajet d'un joueur). Les pads sont volontairement partiellement enfouis sur ce datum (.06). Aucun navigateur/gameplay.

Reproduction : `blender -b -t 2 -P construire.py`, `blender -b -t 2 --python-exit-code 9 -P verifier.py`, `blender -b -t 2 --python-exit-code 9 -P studio.py`. Sortie GLB dans ce dossier, copie identique scellée dans src/assets. Studio ne sauvegarde pas ses caméras ni décor dans la source.
