# Abri construit : quatre poteaux et toile cousue

Réemploi à l’identique du modèle Blender 4.3.2 validé au studio. Le toit fabriqué se distingue de la voile du premier choix : lin safran repris et quatre poteaux en bois flotté, au lieu de la toile rayée à emblème. Le toit de la voile récupérée au refuge conserve exactement sa géométrie et ses matières historiques, ainsi que l’abri naturel sous roche. La planche interne validée n’est ni une texture ni un fichier distribué (SHA-256 `42f829a959a2639d87f1d7e8a3b1157dc259cdc6dd9f0c39b91ad6e166804d27`).

| Partie | Triangles | Enveloppe locale X / Y / Z (m) |
| --- | ---: | --- |
| Frame, armature opaque | 1 420 | −1,827846…1,838952 ; −0,230…2,518263 ; −1,338724…1,340 |
| Cloth, toile simple couche rendue sur ses deux faces | 252 | ±1,850 ; 1,901646…2,490 ; ±1,340 |

Emprise : **3,70 × 2,68 m**, pivot au centre du sol. +Z correspond au bord bas (1,95 m aux appuis), −Z au bord haut (2,49 m) ; quatre pieds aux environs de ±1,70 m X et ±1,23 m Z, bases enterrées à −0,230 m. Seulement deux maillages et deux matières, albedo sRGB 512² et ORM 256² communs. GLB exact adopté, **130 244 octets**, SHA-256 `88277bfc696c35d221f13e6127ac8fa7f6d25ec1a32c7890bace2e4d39ba5799`.

## Pose, visibilité et secours

Le chargement est demandé à l’aperçu ou dès qu’un toit construit existe. Il substitue à la fois l’armature et la toile ; en cas d’échec, les deux originaux fonctionnent, et Pause permet la relance. La silhouette de l’aperçu suit la même armature et la même toile ; sa matière de validation, sa couleur verte/rouge, le pivot et le contrôle de pose restent les mêmes. En vue normale à moins de 1,70 m du centre, seule la toile devient voilée (.31, une seule passe, sans écriture de profondeur). En mode construction elle reste opaque. Ne pas confondre l’effacement cinématique et la couverture de simulation (2,45 m). Foyer, pluie, collision, coûts, déplacements et rotation restent identiques.

Dans les anciens carnets, le choix « toit » a ajouté la voile gratuite au centre exact du refuge et à rotation zéro, avec un identifiant numérique monotone. Si le joueur avait déjà construit à ce centre avant le choix, seul le dernier identifiant correspondant est la voile gratuite ; les toits voisins, même orientés pareil, ne sont pas inclus. Aucun nouveau champ et aucune migration. Tests navigateur : vraie pose/rotation, refus sans dépense, toit gratuit avec ou sans voisin après recharge, foyer protégé, voile voilée à l’intérieur et vraie reprise après échec de l’asset.

## Reproduire les sources

Dans ce dossier, l’atlas est produit par `python3 peindre_atlas.py` (Pillow + NumPy). Les atlas prêts à l’emploi sont fournis, et ces textures sont aussi embarquées dans `Abri.blend`. Le livre de preuve rouvre la source et contrôle les deux maillages et les deux textures embarquées.

```sh
python3 art/abri/peindre_atlas.py
blender -b -t 2 --python-exit-code 1 --python art/abri/exporter.py
mv art/abri/Abri.glb src/assets/abri.glb
node --experimental-strip-types --test tests/toit-modele.test.ts tests/veille.test.ts tests/world.test.ts tests/walk-and-collide.test.ts tests/foyer-modele.test.ts
npm run build
npm run e2e -- --workers=1 tests/toit-browser.spec.ts tests/foyer-browser.spec.ts
```

Le toit de secours Rivage fait 1 044 + 2 240 triangles, contre 1 420 + 252 pour l’asset texturé : **−1 612 triangles par toit visible**. Un appel de rendu par partie même lorsque la toile est voilée. Deux toits fabriqués peuvent partager l’asset ; aucune mesure FPS ni téléphone physique n’est revendiquée.

| Vue Chromium | Appels avant / après | Triangles avant / après |
| --- | ---: | ---: |
| PC, extérieur de jour | 28 / 28 | 41 837 / 40 225 |
| Portrait 320×568 émulé, sous l’abri en pluie | 29 / 29 | 38 749 / 37 137 |
| PC, zoom rapproché de jour | 21 / 21 | 29 713 / 28 101 |
| PC, voile de choix et toit construit voisin | 28 / 28 | 44 624 / 43 012 |
| PC, deux toits construits | 29 / 29 | 42 837 / 39 613 |

Six trames de rendu par état, au même temps et carnet figés (Δt = 0,000 s), avec les captures de jeu actives en plus. Le rocher qui masque une partie de la voile du premier choix depuis certains angles reste exactement en place ; ce défaut préexistant est hors lot.
