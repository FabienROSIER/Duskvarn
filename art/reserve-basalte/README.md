# Réserve haute de basalte

Deux groupes asymétriques d’éclats mats bleu-gris dégagent le pied ocre de la station haute. La forme reprend l’intention du Goulet Noir : la ressource et sa manivelle doivent rester discernables au cadrage réel, de jour et sous la pluie. La planche interne a été relue avant la modélisation ; elle n’entre pas dans la texture ni le jeu.

- Source éditable **ReserveBasalte.blend** (métrique, pivot centré, texture d’origine embarquée).
- **textures/basalte-pigments.png** et **basalte-web.jpg** (atlas 288 × 192, peint déterministement par **peindre.py**, aucune matière externe).
- Export **src/assets/reserve-basalte.glb**, 272 triangles, une primitive, un matériau, une texture ; 29 072 octets. Enveloppe X ≈ [−1,67 ; 1,66] m, Y vertical ≈ [−0,21 ; 1,14] m, Z ≈ [−0,46 ; 0,71] m autour du même pivot logique.

Depuis la racine du dépôt, régénérer avec Python 3 + Pillow puis Blender 4.3 :

```sh
python3 art/reserve-basalte/peindre.py
blender -b -t 2 -P art/reserve-basalte/exporter.py
```

Le rendu change uniquement la géométrie et la matière de l’amas : aucune nouvelle pose, collision, lumière ni balise. Le stock, la portée, la station, la sauvegarde et la disparition de l’amas à zéro restent déterminés par le jeu. Au chargement, l’ancien amas du Rivage est toujours disponible en secours, puis les formes d’origine si son propre atlas est aussi indisponible.
