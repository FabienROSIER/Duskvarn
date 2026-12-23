# Hache de silex — archive .1.10

Le lot laboratoire .121 re-authoré depuis une **nouvelle planche originale** utilise désormais `art/da-public-2212/hache-reprise/Hache-Reprise.blend` et le même chemin runtime `src/assets/hache.glb`. Le GLB historique de cet ancien dossier est conservé sur l’arbre .120 `6ad51395`, SHA256 1392de2a6134505296891d2038df5a9e91b09cafe06ad33473d7287d977748f5. Les fichiers historiques de ce dossier ne sont pas retouchés. Ne pas relancer cet ancien export sur le candidat .121.

La planche `references.jpg` montre la hache procédurale de la version 0.1.8 de jour et de nuit (graine 42). Le fil pâle, les éclats bleutés et les liens croisés contrastent avec la manche du Naufragé. `apercu.png` est un rendu Blender du modèle isolé.

Depuis la racine du dépôt avec Blender 4.3.2, la commande suivante régénère et remplace `art/hache/Hache.blend`, `art/hache/atlas.png` et `src/assets/hache.glb`. Sauvegarder séparément toute retouche manuelle.

```sh
blender -b --factory-startup --python-exit-code 1 -P art/hache/exporter.py
```

Le GLB contient 2 148 triangles et un matériau avec atlas de 256 × 128 pixels. Son origine correspond au centre de la paume. Le manche suit +Y local de Grip_R après export. La rotation du bras pilote la frappe. Dans le lot laboratoire de secours strict (23 décembre), il n’y a plus de mesh procédural en remplacement : le vrai GLB est préchargé après le Naufragé, la fabrication et les gestes qui utilisent la hache attendent sa disponibilité, et les autres gestes restent natifs. Le chemin de reprise en cas de panne reste à vérifier dans Chromium avant publication.
