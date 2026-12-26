# Assises du Massif — direction artistique et contrat d'intégration

**Laboratoire, pas de rendu intégré ni publication.** Planche originale cotée [planche.svg](planche.svg) et générateur [planche.py](planche.py), scellés AVANT la première modélisation : local `42889615602222080cbdbbeb639a5873a68472be`, GitHub `cf22a6569fdda9a2a5aeefa689e88f9ea0e109a6` (arbre identique `9cd6cc5e99979d50425ce3bd4149b23e77fb731d`). Base moteur `571d28f71169bfba2746b28c3b6b72e086481539` / arbre `647b1d8568a377d9946e389ab413de1837fc536b`, distant `8442e175b59d5dd8c1fca0f14a4c45f5cf06c91d`. Bois brun chaud, planks individualisées, chants plus sombres, diagonales lisibles, sur neige froide ; dés de schiste alternés pour mode pierre.

## Unités Blender

Source `Assises.blend` éditable (5 objets aux origines canoniques, donc superposés dans la vue source, isoler l'objet voulu), atlas original 512×256 inclus et packé, matériau unique rugueux. GLB `src/assets/assises-massif.glb` 186064 octets SHA256 `ba03935330ce19ca35f7b2e35dbb960cae8a34b3d86128a6e5338cddde2d2a7a`.

Dimensions glTF, Y vertical, Z avant, origines à zéro, aucun transform de nœud :

| Objet | Volume (m) | Pivots / contrat | Tris |
|---|---|---|---:|
| `TopUnit` | X ±1.10 ; Y -0.10..0 ; Z ±0.85 | centre de la face haute, `a` et `top` natifs |224|
| `PostUnit` | X/Z ±.11 ; Y 0..1 | poser au vrai pied `(x,y,z)`, multiplier Y par `length` seulement|28|
| `StonePostUnit` | X/Z ±.22 ; Y 0..1 | même placement, 4 assises de pierre, hauteur max moteur 1.05m|112|
| `BraceUnit` | X/Z ±.045 ; Y 0..1 | orienter Y vers `to-from`, scale Y=`length`, origine `from`|28|
| `RampUnit` | X±.45 ; Y-.055..0 ; Z0..1.20 | origine `inner`, +Z vers `outer`, cisaillement décrit ci-dessous|196|

**Raccord :** yaw `atan2(outer.x-inner.x, outer.z-inner.z)` ; surface locale `Y += (endY-top)*Z/1.2`. Appliquer cisaillement à la matrice affine, non une simple rotation X qui raccourcirait les 1.20m horizontaux. Les quatre pieds de rampe viennent exclusivement de `ramp.feet`. Aucun garde-corps, seuil, collider fictif, ni choix de longueur artistique. Les deux appuis et les diagonales communes restent un exemplaire via déduplication XYZ/endpoints native ; les pieds de rampe aussi. Le GLB complet n'est pas une scène à instancier telle quelle : séparer les cinq géométries, puis batch/orientation natifs pour économie d'appels. Les dimensions sont volumes d'art, pas une certification structurelle.

## Reproduction et contrôle

- `python peindre.py` (Pillow + NumPy) régénère pigments originaux.
- `blender -b --python exporter.py` produit source et GLB canonique.
- `python verifier.py` contrôle cinq noms, pivots, attributs UV, bornes exactes, 1 texture/matériau, 588 triangles kit.
- `blender -b Assises.blend --python reexport.py -- /tmp/assises-reexport.glb` ; même SHA256 que fichier intégré, confirmé après compression native du .blend.
- `node --experimental-strip-types studio-ground.ts` échantillonne la vraie hauteur native du terrain du carnet moteur `terrasse.json` à 7.5 cm, sans changer l'état ; `blender -b Assises.blend --python studio.py -- pair` (ou `single`, `native`) ouvre ce vrai fichier source, place les géométries seed317 et rend le montage. Terrain studio triangulé uniquement à partir de ces hauteurs, aucun faux relief de jeu. JPEG fournis pour aperçu de taille modeste. Le studio n'est ni le rendu du navigateur, ni un essai smartphone. À 320×480, caméra proche de l'angle natif (pitch 45°, yaw par défaut dans ce repère, champ vertical ≈22.15m), l'ouvrage chaud se distingue du terrain ; contreventements et raccord restent surtout lisibles en avançant ou tournant la caméra, à vérifier réellement en jeu.
- Une assise avec raccord : 8 pieds (4 + 4), 6 diagonales, 812 triangles posés. Deux adjacentes : 10 pieds (6 partagés réels + 4 raccord), 12 diagonales uniques, 1260 triangles. Kit 588 triangles, texture unique ; budget indicatif par objet (28/112 etc.), pas un chiffre FPS ou appels réels. Pas de fallback final procédural ; en cas d'échec GLB l'UI/rendu d'intégration doit refuser d'afficher une fausse construction, préserver sauvegarde et mécanique (choix d'intégration à traiter séparément).

Captures de preuve [1 module](studio-single.jpg), [2 adjacents](studio-pair.jpg), [320×480](studio-native.jpg). Aucun navigateur ni PC personnel utilisé, aucun changement moteur/UI/save/production. Les modèles ne sont pas encore des éléments jouables publiés.
