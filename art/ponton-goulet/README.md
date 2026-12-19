# Le ponton du Goulet Noir
Cinq pièces éditables dans Blender 4.3.2 : trois planches de pont, une longrine et un pieu. Chevilles et algues rares sont dans l’atlas original de 576 × 256 pixels. Les fanaux, le câble, les bateaux et la rive ne font pas partie de ce fichier.

Depuis ce dossier, le script facultatif `python3 peindre.py` (Pillow, NumPy) régénère les pigments. Ensuite `blender -b --python exporter.py` produit le fichier source et le GLB. Les pièces sont exposées séparément dans l’espace de travail du .blend ; l’export place les cinq pivots au centre. `mkdir -p proof && blender -b Ponton.blend --python studio.py` rouvre la source et reconstitue un exemple en studio, sans l’enregistrer. L’export validé est intégré dans `src/assets/ponton-goulet.glb`.

Le moteur garde les onze placements centrés (0,57 × 0,087 × 1,64 m, y=0,42), deux longrines et six pieux. Un atlas, un matériau, un maillage assemblé, 708 triangles placés (ancien ponton : 228 triangles dans le décor maritime fusionné). Le nouvel ouvrage coûte donc une passe de dessin supplémentaire par rapport à la version qui englobait le ponton dans le décor maritime. En secours un seul maillage garde tous les volumes de pose d’origine.

La coque amarrée et les trois planches côté mer se chevauchaient déjà. Les nouvelles pièces restent entièrement à l’intérieur des volumes d’origine ; ancrages, navigation, collisions, sauvegardes et accès au Goulet n’ont pas changé.

## Mesure en jeu
Dans Chromium logiciel, mouvement réduit, après débarquement (graine 233, caméra tournée de 45°), le même cadre donne 13 appels / 19 937 triangles sur 0.1.19 ; 14 / 19 937 au secours et 14 / 20 417 avec le ponton Blender. Six images stables par condition sur PC 1280 × 720 le matin, portrait tactile émulé 320 × 568 sous la pluie, paysage tactile émulé 844 × 390 le matin. Ce ne sont ni des FPS, ni un essai sur téléphone physique.
