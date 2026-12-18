# Hache de silex

La planche `references.jpg` montre la hache procédurale de la version 0.1.8 de jour et de nuit (graine 42). Le fil pâle, les éclats bleutés et les liens croisés contrastent avec la manche du Naufragé. `apercu.png` est un rendu Blender du modèle isolé.

Depuis la racine du dépôt avec Blender 4.3.2, la commande suivante régénère et remplace `art/hache/Hache.blend`, `art/hache/atlas.png` et `src/assets/hache.glb`. Sauvegarder séparément toute retouche manuelle.

```sh
blender -b --factory-startup --python-exit-code 1 -P art/hache/exporter.py
```

Le GLB contient 2 148 triangles et un matériau avec atlas de 256 × 128 pixels. Son origine correspond au centre de la paume. Le manche suit +Y local de Grip_R après export. La rotation du bras pilote la frappe. La hache procédurale prend le relais pendant le chargement ou si le fichier manque.
