# Volet des deux revers — révision de lisibilité, LAB
Parent preuve navigateur 4ea87594 (3/3 technique, NO-GO lisibilité).
Planche originale 1440×900 dessinée, raster inspecté et **scellée seule AVANT** le
modèle : b29e4df2bc8e8b40dca0bafc7bb9dc2cf1e9779b arbre
b6f9b9fded33c8d113caecf852c24a6fa3dae0e8 SHA256 ae39c20f0389db6c9f1af201b5a5911e26e11c26de25a18d4de7cd6c9862030e.
Récupération GitHub du parent exact avant révision Blender 4.3.2.
- Nouveau lin pâle, bande horizontale ocre tissée continue, plis bas striés,
  deux prises pâles, même matériau rugueux sans émission, atlas original 512×256.
  UV toile précédemment répétées face par face ; maintenant coordonnées continues
  du panneau sur le lin tissé, échantillon dédié plis comprimés, UV bois conservées.
- Source éditable et atlas emballé, réel export GLB 92 768 octets, SHA256
  586ca5da0d6f3427c71f64d15c9139a4fae89ea79953883494b6101a99220047 ; reexport
  depuis .blend byte-identique, aucun Draco. Ancien objet 93 172 octets,
  SHA ee19f9618e041af0bd1229998e026d4560a067237947b9be07d8a6bb17602e61.
- **Identité exacte POSITION/NORMAL indexées** de chaque triangle des cinq nœuds
  entre les deux GLB ; UV seules et atlas changés (nombre de sommets dédupliqués
  peut évoluer). Bornes et 892 triangles source / maximum 864 montés identiques.
  Aucune largeur supplémentaire, hauteur, collider, terrain, seuil thermique,
  reach, opération, horloge, lumière, transport, camera ni runtime modifié.
  Test RED sur ancien SHA attendu puis nouveau SHA strict + cinq SHA stricts des
  positions/normales indexées de l'original intégrés, GREEN ciblé 8/8.
- Studios Blender CPU sur relief Dent natif échantillonné seed42, deux images
  réellement inspectées : panneau de lin/bande ocre plus discernables, prises
  claires, replié montre traverse vide. Le cadre et la toile restent étroits
  dans cet angle, pas une garantie de lisibilité dans l'application. Aucune
  manipulation de la caméra du harness initial ni ajout de lumière.
- Exiger la même recette navigateur 3 cas, worker1 retry0, portraits/paysage
  jour/nuit, mêmes angles, screenshots bruts, inspection humaine avant verdict.
  Les preuves 4ea87594 sont historiques et ne démontrent PAS la nouvelle texture.
  Budget max 10 146 triangles inchangé, pas de FPS mobile.
  **NO-GO activation, vraie app, longévité et lisibilité jusqu'à preuve suivante.**

Vérifications CPU sur ce delta : 735/735 natifs, 49/49 CI, build normal 75/75
fichiers SHA par chemin identiques au build du harness parent (hors LAB), build
isolé 4 fichiers et GLB révisé 92 768 octets, JS 197,94 kB gzip (harness non
modifié). Aucun Chrome sur cette révision.
