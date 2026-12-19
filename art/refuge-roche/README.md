# Le refuge sous roche
Soubassement et dalle de schiste en Blender d’après une capture réelle du Rivage, couverts de plaques irrégulières de mousse peintes dans un atlas original de 768 × 512 pixels. La dalle seule s’efface quand on approche, comme auparavant ; le personnage voit devant lui une entrée courte et ouverte, pas un tunnel. Le toit constructible, la simulation thermique et la pluie sont inchangés.

Reprendre dans Blender 4.3.2 :
1. Facultatif : `python3 peindre.py` (Pillow et NumPy) régénère l’atlas original.
2. `blender -b --python exporter.py` depuis ce dossier écrit la source .blend et le GLB. Les deux pièces restent éditables dans le fichier, groupes de sommets par roche et par dalle.
3. `mkdir -p proof && blender -b Refuge.blend --python studio.py` rouvre la scène réellement sauvegardée et rend trois vues (avant, trois-quarts, coupe), sans la réenregistrer.

Les deux maillages ont une origine au centre du refuge, à la hauteur du terrain, et pointent vers +Z. Un matériau, un atlas UV, deux maillages : soubassement 974 triangles et dalle 150. Version web 135 616 octets. L’ancien refuge replié sur le lot Blender Rivage totalise 2 256 triangles visible, dont 1 440 de soubassement. La version nouvelle réduit donc de 1 132 triangles quand la dalle est visible, ou de 466 quand elle est masquée ; ni appel ni collision supplémentaire.

La découpe de caméra est toujours à 1,70 m. Les vrais tests de la pluie ont confirmé chez le joueur sans équipement −3,1 de chaleur/s juste hors rayon naturel, +2,8/s dessous, +14/s près d’un foyer naturellement protégé. Le rayon du joueur est 1,58 m ; celui où le foyer reste allumé sous la pluie est 1,85 m. Le feu peut donc réchauffer un joueur hors des 1,58 m sans que celui-ci soit « À couvert ». La géométrie avant reste dans le cercle, la partie arrière est soutenue par la roche. Des particules de pluie peuvent rester visibles devant la caméra même quand le jeu annonce « À couvert » ; aucun changement de météo dans ce lot.

## Mesure en situation
Graine 42 : six images WebGL stables par condition à cadrage normal en Chromium logiciel, mouvement réduit. Ancien refuge chargé depuis Rivage → nouveau modèle :
- PC, jour, 1280 × 720, avant l’entrée : 27 appels / 41 113 triangles → 27 / 39 981 ;
- portrait tactile émulé, pluie, 320 × 568 : 26 / 36 181 → 26 / 35 049 ;
- paysage tactile émulé, pluie, 844 × 390 : 28 / 47 854 → 28 / 46 722 ;
- PC, à couvert, dalle masquée : 26 / 39 821 → 26 / 39 355.

Ce sont des compteurs de rendu par image, pas un relevé de FPS ni un test sur un téléphone physique.
