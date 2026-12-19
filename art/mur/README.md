# Mur de bois : lames, poteaux et chanvre

Le panneau initial du véritable `Rivage.blend` a été conservé **triangle orienté par triangle orienté**, normales incluses. L'original préservait déjà la silhouette ; l'atlas apporte une alternance mesurée bois miel / bois grisé, deux poteaux sombres, coupes claires, veinage longitudinal sur les traverses et trois tours de chanvre par ligature. Les chevilles, la diagonale sur +Z et les deux lisses sur −Z appartiennent déjà au modèle. Aucune traverse ne change de face, aucune jonction n'est remplacée par un poteau partagé. Mousse limitée aux pieds ; pas d'émission.

## Source et reproduction

- `Mur.blend` est la source éditable, atlas embarqué, origine du panneau au sol.
- `textures/mur-pigments.png` est la planche de matière originale, produite par `peindre.py` (Python, Pillow, numpy, graines fixes). `mur-web.jpg` est la même planche en JPEG sRGB 768×768.
- `exporter.py` part de la source Rivage et ne change ni les sommets ni leur topologie. `studio.py` rend la source livrée rouverte.
- La planche d’intention interne a été établie sur les vraies vues de jeu et revue avant la matière ; elle n’est pas incluse. SHA-256 de référence : `745444b87196fa526d49c04c49865c466ecee0cf1f40fc263fcf27ffcce11c21`.

```sh
python art/mur/peindre.py
blender -b art/rivage/Rivage.blend -P art/mur/exporter.py
mv art/mur/Mur.glb src/assets/mur.glb
mkdir -p .proof
blender -b art/mur/Mur.blend -t 3 -P art/mur/studio.py -- "$PWD/.proof"
node --experimental-strip-types --test tests/mur-modele.test.ts tests/walk-and-collide.test.ts tests/atelier.test.ts
npm run build
npm run e2e -- --workers=1 tests/mur-browser.spec.ts
```

## Contrat vérifié

| Propriété | Valeur |
| --- | --- |
| Pivot / axe | Origine identité, +X le long du mur, Y vertical ; axe Runtime et angle de placement inchangés. |
| Enveloppe locale X / Y / Z | ±1,385 ; −0,220…2,230 ; −0,195…0,265 m. |
| Liaison | Entraxe 2,600 m ; deux poteaux d'extrémité et recouvrement des deux traverses d'origine. Pose orientable par incréments de 45°. |
| Collision et charge | Le gabarit X/Z du tableau est utilisé pour le déplacement balayé et l’interception ; disque de 0,29 m pour le joueur et de 0,31 m pour le Fend-Sel. Coûts, lumière et sauvegarde inchangés. |
| Maillage et taille | 1 primitive, 1 matériau, 1 atlas, **1 654 triangles** (exactement comme Rivage), GLB **213 556 octets**. |
| GLB SHA-256 | `06d9e28afca32d7d2a1309b64466a69db5924798af35b015deace74f1a3ff08a`. |

Le modèle est demandé à l'aperçu du premier mur ou si un mur est déjà posé au chargement du carnet. Le fantôme conserve sa matière de validation et ne reçoit aucune texture. Rivage et le maillage initial restent les variantes de secours. Pause permet la relance. Les deux tests navigateur passent par les vraies entrées construire/pivoter/poser (clavier et tactile émulé), une requête bloquée, une requête tardive et la reprise ; les tests de simulation isolent la collision à 0°, 45°, 90° et les dégâts d'une charge avec et sans panneau. Une texture fait reconnaître la palissade mais **n’annonce pas une charge interceptée**. Aucun signal combat n'a été ajouté.

## Mesures et limites de lecture

À partir de deux carnets issus d’une vraie partie en graine 118 (menu normal, récolte, pose et veille pour la nuit), import d’un même état dans chaque variante ; les six images de comptage avant/après sont mesurées pendant la pause, à la caméra et au temps identiques, sans que le chargement tardif ne modifie cet état. Les captures comparatives gardent ce temps exactement figé (0,000 s d’écart confirmé par le même carnet) : seule la feuille du menu Pause est masquée à la capture, pas le rendu du jeu. Des vues composées à l'état actif sont aussi conservées. Les coupes des poteaux et le chanvre ont été relevés après une revue de lisibilité nocturne ; lames, traverses, décor et éclairage sont inchangés durant cette retouche.

| Scène (Chromium, zoom joueur initial) | Appels avant / après | Triangles avant / après |
| --- | ---: | ---: |
| PC 1280×720, jour | 28 / 28 | 50 596 / 50 596 |
| Tactile émulé 320×568, jour | 24 / 24 | 47 453 / 47 453 |
| PC 1280×720, nuit et pluie | 30 / 30 | 52 433 / 52 433 |
| Tactile émulé 320×568, nuit et pluie | 26 / 26 | 46 020 / 46 020 |

Le volume silhouette et le renfort sont encore visibles après le changement ; à cette distance la chaîne des lames et la couleur des matières comptent plus que les petits nœuds. Les données ne mesurent ni FPS ni appareil physique.
