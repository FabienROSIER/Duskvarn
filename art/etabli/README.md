# Établi du Naufragé

Source éditable : `Etabli.blend`, Blender 4.3.2, texture emballée. Les groupes de sommets identifient les pièces du modèle. La planche de référence interne a été relue avant la modélisation ; les textures originales ne réemploient aucune image externe.

- Bois marqué par le sel, traverse vert-de-gris, étau latéral, maillet en silex.
- Export web : 1 620 triangles, un maillage `Workbench`, un matériau, une texture couleur JPEG UV, 175 080 octets.
- Enveloppe Three.js : 2,194 × 1,439 × 1,007 m. Le pivot, la portée de l’établi, les collisions et la fabrication restent gérés en jeu.

Depuis ce dossier, utiliser `blender -b --python exporter.py`, qui régénère le fichier Blender et le GLB. Pour repeindre l’atlas, exécuter d’abord `python3 peindre.py` (NumPy et Pillow) ; l’export seul utilise l’atlas JPEG déjà fourni. Tester le GLB dans le jeu avant de le recopier dans `src/assets/etabli.glb`.
