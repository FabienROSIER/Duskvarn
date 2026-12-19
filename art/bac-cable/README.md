# Le bac à pierres du Goulet Noir

Caisse ouverte, trois lattes par face, fond ajouré, deux paires de tirants et réa : elles reprennent l’emprise du bac Rivage, à l’échelle réelle. L’atlas UV original différencie les lattes miel, l’acier patiné et les quatre pierres de schiste. La planche interne sert à ces choix de forme et de matière, pas à recopier la taille des pierres ou à ajouter un crochet et une prétendue nouvelle attache.

| Pièce | Nb de maillages | Triangles | Contrat |
|---|---:|---:|---|
| Caisse et suspente | 1 | 632 | Contenues dans l’ancien volume du Rivage : X ±0,5365 m, Y −0,265 à +0,6984 m, Z ±0,411 m |
| Pierres indépendantes | 4 | 4 × 32 | Les quatre mêmes enveloppes locales, aucune translation des centres de charge. Seules les pièces correspondant au stock réel sont visibles. |
| Bac plein | 5 | 760 | 1 atlas UV, 1 matériau ; 832 triangles pour le précédent bac Rivage plein |

Le pivot reste `cablePose`, 0,58 m sous le centre du câble, +Z vers la réception, +X transversal, +Y haut. Les extensions du réa restent dans son volume d’origine, les têtes des pierres arrivent sous les lattes les plus hautes comme avant. Il ne faut pas relever la charge au-dessus du bord pour la rendre lisible. Aucun changement de tension, pente, orientation, contrôle, collision, station, timing ou données sauvegardées.

L’arrivée **à terre** au Goulet permet le chargement du GLB, sans récupérer de pierres ni réparer le câble. Au refus ou pendant le retard, on conserve le bac Rivage, ou les anciens volumes du rig si Rivage manque aussi. La relance depuis Pause n’agit ni sur la réception ni sur le sac. Le renderer garde l’unique propriété du lot partagé Rivage et du nouveau GLB ; reconstruire le rig ne détruit ni l'un ni l'autre.

## Sources et dérivés

- `Bac.blend`, cinq pièces éditables et atlas embarqué.
- `textures/bac-pigments.png`, atlas original 576 × 264, et `bac-web.jpg`, sa version intégrée ; aucun asset tiers.
- `../../src/assets/bac-cable.glb`, 83 832 octets, SHA-256 `62213211e78056b94eeebed6371a2e461b0785d6712dcf7a6984c830a1069d7d`.

```sh
python art/bac-cable/peindre.py
blender -b --python-exit-code 1 --python art/bac-cable/exporter.py
cp art/bac-cable/Bac.glb src/assets/bac-cable.glb
blender -b art/bac-cable/Bac.blend --python-exit-code 1 --python art/bac-cable/studio.py -- /chemin/de/rendu/existant
node --experimental-strip-types --test tests/bac-cable-modele.test.ts tests/cable.test.ts tests/world-cable.test.ts tests/stations-modele.test.ts
npm run build
DUSK_TEST_PORT=49204 npm run e2e -- --workers=1 tests/bac-cable-browser.spec.ts
```

L’atlas requiert Pillow et NumPy ; l’export a été contrôlé sous Blender 4.3.2. Les vues de studio rouvrent le vrai fichier livré. Elles sont distinctes des captures en situation de jeu.

## Revue en jeu

La comparaison Chromium graine 42 porte sur six trames stables de chaque côté, sur les mêmes positions et angles, Rivage et stations déjà chargés. On a observé le bac vide au plateau, plein à réception et plein au frein à 95,15 % de la descente sous la pluie.

| Cadrage contrôlé | Appels avant / après | Triangles scène avant / après |
|---|---:|---:|
| PC 1 280 × 720, vide en haut | 12 / 12 | 17 055 / 16 935 |
| PC 1 280 × 720, plein à réception | 22 / 22 | 21 807 / 21 735 |
| Portrait 320 × 568, vide en haut | 12 / 12 | 17 055 / 16 935 |
| Portrait 320 × 568, plein à réception | 22 / 22 | 21 807 / 21 735 |
| Portrait 320 × 568, retenu par le frein sous la pluie | 22 / 22 | 21 807 / 21 735 |

Privilégier la vue en transit si l’on veut observer la charge : à réception, le repère blanc et le châssis masquent une partie de la caisse. À 20–25 px dans le portrait freiné, le bois et la masse ardoise sont distincts, mais pas toujours chaque pierre. Le panneau donne la quantité réelle. Aucun téléphone physique, aucun FPS et aucune suite intégrale n’ont été mesurés dans ce lot.
