# Le treuil du premier choix : bois flotté, treillage et voile

Un atlas de pigments sur les trois vrais maillages de `Rivage.blend`, sans reconstruction du portique, aucun organe ajouté, aucun mécanisme déplacé. Le bois du portique devient moins orange que le quai. Le tambour en chanvre clair se distingue des jantes vert-de-gris. La toile mate garde ses bandes et le vieux signe rouge **dans la géométrie d'origine**. Texture de grain, reprises discrètes et cordons originaux ; pas de matériau émissif. La caisse ne s’ouvre pas par une fausse animation.

## Source et reproduction

- `Treuil.blend` : les trois objets éditables (`Winch`, `Sail`, `Cargo`), un matériau et un atlas JPEG sRGB 768×768 embarqué. Dans la source, la voile et la caisse sont espacées pour la revue : l’export revient aux trois origines historiques.
- `textures/treuil-pigments.png` : atlas maître original. `treuil-web.jpg` : la texture distribuée.
- `peindre.py` produit cet atlas à graines fixes (Python, Pillow, numpy), `exporter.py` déplie les vrais maillages et `studio.py` rend la source livrée effectivement rouverte.
- Planche interne lue et approuvée avant la 3D, non distribuée ; SHA-256 `a3a6de08e6d119069596dd525aab16191a43d21131b3bac02ee83786a022a5d1`.

```sh
python art/treuil/peindre.py
blender -b art/rivage/Rivage.blend -t 3 -P art/treuil/exporter.py
mv art/treuil/Treuil.glb src/assets/treuil-rivage.glb
mkdir -p .proof
blender -b art/treuil/Treuil.blend -t 3 -P art/treuil/studio.py -- "$PWD/.proof"
node --experimental-strip-types --test tests/treuil-modele.test.ts tests/quai-rivage-modele.test.ts tests/rivage-blender.test.ts tests/world.test.ts tests/world-voyage.test.ts
npm run build
npm run e2e -- --workers=1 tests/treuil-browser.spec.ts
```

## Jeu inchangé

| Objet | Triangles exacts | Enveloppe locale X / Y / Z (m) |
| --- | ---: | --- |
| Winch | 1 338 | ±1,410 ; −0,150…3,210 ; −0,809052…1,638495 |
| Sail | 1 328 | ±1,170 ; −1,499650…0,040986 ; −0,045434…0,667626 |
| Cargo | 488 | ±0,3965 ; 0,015…0,662 ; ±0,475 |

Les triangles **orientés** et leurs normales sont identiques au maillage Rivage. Une primitive par objet, un seul matériau partagé. GLB **345 824 octets**, SHA-256 `5bf8b77c6726660368142e5865faaef406e0b66f6a534c6eb58db180e8ecb72e`. Demande dédiée près du quai (moins de 38 m), pas à l’écran titre ou à l’ouverture loin du quai. Si le téléchargement échoue, l'ancien modèle continue d'être animé ; la relance depuis Pause n'altère pas le carnet.

Les vrais objets rendus et les groupes qui portent l’animation restent les mêmes. Même lancement de **12 secondes**, même mouvement de voile, mêmes points d’attache de la corde au treuil `(0 ; 1,62 ; 0,65)` et à +0,60 m du pivot de la caisse. Le choix toit enlève la voile, sans caisse ni corde. Par le treuil, la caisse donne une seule fois +5 bois/+3 pierre/+2 fibres, y compris si on recharge pendant la traction. Aucune modification du quai, de l'épave, du canot ou de l'interface de choix.

## Lecture

Le gain visible est dans les masses (bâti froid sur quai miel, toile et touches de cuivre, caisse en transit), pas dans le détail des reprises du tissu. Le tambour est partiellement caché derrière la voile à certains angles. Le joueur peut toujours suivre la caisse au cap et au bouton ; **depuis le cadrage d’arrivée habituel, la caisse reste largement masquée derrière le treuil**. Ce défaut de cadrage préexistant n'est pas résolu par une texture et reste hors lot.

## Mesures de rendu

Captures comparées au zoom initial dans Chromium PC 1280×720 et tactile émulé 320×568 (pas un téléphone physique). La graine contrôlée est chargée avec le joueur déjà près du quai ; le choix et la traction ont lieu dans le vrai jeu. Pour chaque paire, le chargement est libéré au même état via la pause (Δt = 0,000 s, carnet identique) ; seule la feuille du menu Pause est masquée le temps de la capture. Les vues actives sont également conservées. Six trames WebGL identiques sont relevées avant et après.

| Phase observable | Appels avant / après | Triangles avant / après |
| --- | ---: | ---: |
| PC, jour, traction | 24 / 24 | 42 450 / 42 450 |
| Portrait, jour, traction | 22 / 22 | 36 391 / 36 391 |
| PC, crépuscule et pluie, traction | 24 / 24 | 42 450 / 42 450 |
| Portrait, crépuscule et pluie, traction | 22 / 22 | 36 645 / 36 645 |
| PC, jour, choix toit après transfert | 21 / 21 | 40 622 / 40 622 |
| PC, crépuscule et pluie, voile libre avant choix | 22 / 22 | 41 950 / 41 950 |
| Portrait, crépuscule et pluie, voile libre avant choix | 20 / 20 | 36 145 / 36 145 |

En préchoix pluvieux, la voilure reste moins orange sans faire disparaître son soleil rouge et ses bordures. La distinction du bâti se lit plus facilement que les coutures. Ces mesures n’impliquent aucune affirmation de FPS ni de matériel physique.

La retouche V2 éclaire seulement le chanvre central : +7,45 % de luminance linéaire en moyenne sur les pixels retouchés de l’atlas maître. Le soleil, les bandes, le reste de l’atlas et le magasin de matériaux sont conservés. Comparaison rejouée sur tout l’écran portrait, crépuscule et pluie, à **t = 659,000 s** pour les deux versions : même carnet, 20 appels et 36 145 triangles ; le centre de la voile se détache sans retrouver l’orange. Les rendus isolés du tambour et de la caisse sont identiques pixel pour pixel.
