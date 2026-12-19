# Le Canot des grèves

C’est la géométrie Blender de `art/rivage/Rivage.blend`, pas une nouvelle embarcation. L’intérieur miel, le liseré des bords, le vert-de-gris discret, le flanc humide et les pales usées sont peints dans un seul atlas UV original. Le fanion, l’œil, l’amarre et les détails du bateau original restent en place. La planche interne validée est une référence de matière, pas une source de cotes ni d’image projetée sur le maillage.

| Objet | Triangles | Origine et pose en jeu |
|---|---:|---|
| `hull` | 1 193 | GLB à l’origine du bateau ; longueur 3,727 m, largeur 1,614 m ; banc arrière Z −0,43 m |
| `port` | 94 | GLB centré au tolet ; position Three X −0,66 m, Y 0,396 m, Z −0,22 m |
| `starboard` | 94 | GLB centré au tolet ; position Three X +0,66 m, Y 0,396 m, Z −0,22 m |
| **Total** | **1 381** | 3 maillages à une primitive, un matériau double face, un atlas |

Les triangles, leur orientation, chaque position et leurs normales coïncident avec ceux du GLB Rivage. Les UV ajoutent des sommets distincts aux coutures de l’atlas mais n’ajoutent aucun triangle. Les maillages habillent les mêmes objets Three animés : les mains du rameur, les transformations du bateau, le balancement, le jeu de l’eau, les collisions, les contrôles et les données de navigation sont inchangés. Le mouvement réduit conserve sa pose immobile. Le GLB ne se charge qu’au déverrouillage du canot ou lors d’une reprise déjà en mer. Sur échec, le canot Rivage reste visible (ou son ancien secours s’il manque lui aussi) ; Pause permet de relancer le chargement.

## Sources et dérivés

- `Canot.blend` : les trois objets Blender originaux éditables, leur atlas et leurs pigments d’origine conservés comme attribut de travail.
- `textures/canot-pigments.png` : source originale de 640 × 320 ; `canot-web.jpg` est sa version embarquée (aucune texture tierce).
- `../../src/assets/canot.glb` : 149 368 octets ; SHA-256 `72ef76a9af02f24cab5885415a8405075f2a2ab46513813661a5007bbf82650d`.

```sh
python art/canot/peindre.py
blender -b art/rivage/Rivage.blend --python-exit-code 1 --python art/canot/exporter.py
cp art/canot/Canot.glb src/assets/canot.glb
blender -b art/canot/Canot.blend --python-exit-code 1 --python art/canot/studio.py -- /chemin/de/rendu/existant
node --experimental-strip-types --test tests/canot-modele.test.ts tests/skiff.test.ts tests/heros-pose.test.ts tests/world-voyage.test.ts tests/rivage-blender.test.ts
npm run build
DUSK_TEST_PORT=49204 npm run e2e -- --workers=1 tests/canot-browser.spec.ts
```

L’atlas requiert Pillow et NumPy ; l’export a été contrôlé sous Blender 4.3.2. Les vues de studio rouvrent le vrai fichier livré. Elles sont distinctes des captures en situation de jeu.

## Revue en jeu

La comparaison WebGL porte sur six trames stables de chaque côté, sur la graine 42, dans le même onglet et au même cadrage. Le canot Rivage était déjà chargé avant de laisser passer le nouvel atlas. En mer, le canot a été mis à l’eau puis arrêté par la simulation avant la capture ; les essais de navigation, eux, sont des gestes réels dans Chromium.

| Cadrage | Appels avant / après | Triangles scène avant / après |
|---|---:|---:|
| PC 1 280 × 720, quai de jour | 27 / 27 | 46 353 / 46 353 |
| Portrait 320 × 568, mer sous la pluie | 11 / 11 | 14 465 / 14 465 |
| Paysage 844 × 390, mer de jour | 23 / 23 | 37 701 / 37 701 |
| Paysage 844 × 390, mer sous la pluie | 22 / 22 | 36 405 / 36 405 |

Les parcours ont rejoué le Chenal au clavier avec fermeture et réouverture de la partie, le Large au manche tactile en mouvement réduit, l’absence du GLB et sa relance sans modifier la sauvegarde, puis la navigation avec le seul secours intégré et le chargement tardif de Rivage. Au cadrage paysage en mer, la coque mesure environ 60 px. Le liseré et les pales restent séparables ; les petites réparations et le grain sont avant tout sensibles de près. Aucun téléphone physique ni FPS n’a été mesuré.
