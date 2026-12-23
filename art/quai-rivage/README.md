# Le quai du premier Rivage

La planche originale a été revue à partir d'une capture du jeu. Elle sert à choisir le bois miel, le grain fendu, le sel et l'épave plus sombre, pas à recopier ses cotes. La planche n'est pas distribuée avec le jeu.

| Pièce Blender | Nombre en jeu | Triangles par pièce | Gabarit de référence |
|---|---:|---:|---|
| DeckA–D | 23 | 44 | Largeur X 2,89 à 3,07 m, hauteur Y 0,17 m, profondeur Z 0,415 m ; premier centre Z −1,90 m, pas 0,43 m |
| Pile | 16 | 20 | Six pans ; même rayon nominal 0,128 m et même calcul terrain/eau ; largeur maximale réelle contenue dans le fût de secours |
| Head | 16 | 28 | 0,25 × 0,083 × 0,253 m, centre Y à 0,35 m au-dessus du centre de la lame |
| BorderA–B | 16 | 44 | 0,198 × 0,26 × 0,50 m, mêmes courbe, inclinaisons et niveau d'eau |
| Rib | 4 | 44 | Même rayon 0,065 m et mêmes deux attaches obliques |
| **Posé** | **75** | **2 660 triangles** | **Deux maillages agrégés, un atlas UV original** |

La source est en mètres, X largeur, Y haut et Z vers la mer après export glTF. Le placement (y compris les petits décalages et roulis) est commun au secours et au nouveau modèle dans `quayLayout`. Le nouveau maillage n'est ni un terrain praticable ni un obstacle ; il ne déplace ni le treuil, ni la voile, la caisse et sa corde, ni le canot et le mouillage. Rien n'est ajouté devant le canot. Le treuil, les rayons d'interaction et les sauvegardes ne sont pas modifiés.

## Sources et dérivés

- `Quai.blend` : neuf gabarits éditables, projet métrique, image d'origine intégrée. Les modèles sont écartés dans le fichier de travail ; l'export les recentre.
- `textures/quai-pigments.png` : atlas original 768 × 288 ; `quai-web.jpg` est sa version web embarquée. Aucun asset tiers ni décalque de la planche.
- `../../src/assets/quai-rivage.glb` : 87 744 octets, SHA-256 `2035ea8f0edea6183fc60f39114638abd0fd9dcf13295402d0fcbd5a8d80a63d` ; 9 maillages à une primitive chacun et un seul matériau.
- L'agrégation géométrique conserve position, normale et UV, sans passer par `Clay`. Dans le lot strict expérimental du 23 décembre, les bois de secours sont retirés : seuls les modules Blender apparaissent, et les gestes locaux de voile/caisse/embarquement attendent le montage réel. La relance en Pause reste possible. Les mesures de la comparaison historique ci-dessous concernent l'ancien secours, pas ce nouveau lot.

## Reproduire et vérifier

Lancer depuis la racine du dépôt. `peindre.py` utilise Pillow et NumPy ; l'export et la revue ont été faits dans Blender 4.3.2.

```sh
python art/quai-rivage/peindre.py
blender -b --python-exit-code 1 --python art/quai-rivage/exporter.py
cp art/quai-rivage/Quai.glb src/assets/quai-rivage.glb
node --experimental-strip-types --test tests/quai-rivage-modele.test.ts tests/terrain.test.ts tests/lisibilite.test.ts tests/world-voyage.test.ts
npm run build
DUSK_TEST_PORT=49204 npm run e2e -- --workers=1 tests/quai-rivage-browser.spec.ts
```

Le contrôle de revue `studio.py` rouvre le vrai `.blend` et dispose les modules aux positions d'une partie calculée. Passer après `--` un dossier de rendu existant, puis le JSON produit par `quayLayout(newWorld(42).rack, (x,z)=>heightAt(42,x,z))`. Ces images ne remplacent pas la capture du navigateur. Les tests de placements utilisent 32 graines.

## Revue dans Chromium

Graine 42 : les mesures WebGL comparent six trames stables avant (bois de secours sur le reste de Rivage chargé) et après le chargement du quai, avec la même position et le même cadrage. Le PC a réellement monté la voile, attendu la livraison, puis ouvert la caisse une seule fois ; le tactile a embarqué et regagné la cale avec et sans le modèle, et la relance depuis Pause n'a pas modifié la sauvegarde.

| Cadrage contrôlé | Appels avant → après | Triangles scène avant → après |
|---|---:|---:|
| PC jour, cadrage normal | 25 → 25 | 44 795 → 43 867 |
| PC jour, trois-quarts | 27 → 27 | 47 281 → 46 353 |
| Portrait 320 × 568, jour | 20 → 20 | 36 578 → 35 650 |
| Portrait 320 × 568, pluie, trois-quarts | 20 → 20 | 37 073 → 36 145 |

Les planches et les têtes sont reconnaissables en cadrage normal. En portrait, la barre de caméra masque toujours une partie du bout du quai au cadrage d'origine ; elle n'est pas modifiée par ce lot. Le grain et les petites fissures sont moins distincts sous la pluie. Aucun FPS ni téléphone physique n'ont été mesurés.
