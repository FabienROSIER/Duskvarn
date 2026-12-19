# La base du foyer construit

Neuf pierres d’ardoise à cassures crayeuses, trois bûches de charbon mat à bouts blonds, et un lit sombre. Aucun glow, rouge peint, mesh de flamme ou matériau émissif. La planche interne sert au contraste et à la matière, pas à l’échelle de ses grosses pierres. Une seule primitive avec UV, une matière ; **636 triangles contre 668** pour la base Rivage. Les 13 îlots du maillage coïncident avec les pièces prévues.

Pivot sol (0,0,0). L’enveloppe reste dans celle du foyer Rivage : X −0,78586 à +0,80864 m, Y −0,09906 à +0,37752 m, Z ±0,79526 m. Les pierres gardent leurs centres à 0,58 m du foyer, les bûches restent basses et à l’intérieur. Le feu n’émane jamais de la texture.

La flamme, sa veilleuse, ses étincelles, sa réaction au vent, la chaleur et le rayon des abris continuent de venir du jeu. L’aperçu utilise la même base que l’objet final, mais garde son matériau fantôme et sa couleur de validation. Sans le GLB individuel, la base Rivage et, à défaut, le secours initial restent visibles ; le nouvel atlas peut être relancé depuis Pause. Les foyers posés et repris ne sont pas reconstruits.

## Sources et dérivés

- `Foyer.blend`, une base éditable et son atlas intégré.
- `textures/foyer-pigments.png`, atlas original 576 × 288 ; `foyer-web.jpg`, version embarquée. Aucun asset tiers.
- `../../src/assets/foyer.glb`, 76 632 octets, SHA-256 `6f3cdb52c9a6152f78d47d97d248cdbe5cb0c2e87bc6a148b7f6d8be4548669e`.

```sh
python art/foyer/peindre.py
blender -b --python-exit-code 1 --python art/foyer/exporter.py
cp art/foyer/Foyer.glb src/assets/foyer.glb
blender -b art/foyer/Foyer.blend --python-exit-code 1 --python art/foyer/studio.py -- /chemin/de/rendu/existant
node --experimental-strip-types --test tests/foyer-modele.test.ts tests/refuge-modele.test.ts tests/veille.test.ts tests/atelier.test.ts
npm run build
DUSK_TEST_PORT=49204 npm run e2e -- --workers=1 tests/foyer-browser.spec.ts
```

L’atlas requiert Pillow et NumPy ; l’export a été contrôlé sous Blender 4.3.2. Les vues de studio rouvrent le vrai fichier livré. La lumière de studio n’est pas distribuée.

## Revue en jeu

Six trames WebGL stables de chaque côté, même position et cadrage pour un état thermique donné. Le modèle Rivage, le terrain et le personnage sont déjà chargés avant de laisser passer le nouvel atlas.

| Cadrage contrôlé | Appels avant / après | Triangles scène avant / après |
|---|---:|---:|
| PC 1 280 × 720, allumé de jour | 26 / 26 | 29 999 / 29 967 |
| Portrait 320 × 568, éteint sous la pluie | 23 / 23 | 31 269 / 31 237 |
| Paysage 844 × 390, nuit pluvieuse, foyer sous le toit | 31 / 31 | 44 434 / 44 402 |
| Portrait 320 × 568, nuit pluvieuse, foyer sous roche | 26 / 26 | 35 049 / 35 017 |
| PC 1 280 × 720, allumé de nuit à ciel sec | 26 / 26 | 29 999 / 29 967 |

La pose réelle à ciel ouvert, sa perte de chaleur sous la pluie puis le rallumage après pose d’un toit sur la même case ont été rejoués, dont refus de l’atlas, relance et rechargement. Une vraie reprise nocturne sous le refuge confirme que le foyer est chaud sans rendre le joueur abrité. Le paysage tactile vérifie aussi l’aperçu de pose. La flamme domine toujours le signal lorsque le foyer est allumé ; le bois charbon et les cassures des pierres se voient surtout à l’arrêt. Aucun téléphone physique, FPS ou test global exécuté dans ce lot.
