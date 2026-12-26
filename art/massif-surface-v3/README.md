# Massif : matière de terrain V3 (LAB)

Le fichier Blender éditable contient deux matériaux d'émission et leurs images réellement baked en 512×512, ainsi que le masque RG final packé. R = neige soufflée, G = ardoise facettée. Le motif utilise des coordonnées toroidales continues (pas de sous-motif répété volontairement), neutres en moyenne. La planche est un guide de matière et non un modèle de terrain.

Le terrain natif conserve strictement ses positions, triangles, normales, couleurs de base, seuil thermique et physique; seul un masque Blender modulé par les poids visuels issus du pigment est ajouté. Dent reste sans texture supplémentaire. La texture GPU RG est non-couleur, périodique 12 m, mipmaps et répétition; aucune géométrie finale procédurale supplémentaire.

- Blend SHA256 0dc5d07e9ba00723d1296173b953bef8289ba3dac171acb35ef6eb9e934ec3cd
- PNG SHA256 b6e375dadf5e0fe2ec96585fd927aa79dcf321269fa7fb0fe38ab3202e083815
- RG brut 524288 octets, SHA256 ed761bea6cdcb61056834f58f5a659bc9fc3b8eee9ad6a31a9d91d952f194e15
- bake.py : fabrication Blender ; export.py : extraction déterministe du RG de Blender vers le code.

Qualification navigateur à refaire sur le rendu réel, aucune activation production.
