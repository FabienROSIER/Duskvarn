# Cape doublée

Une courte surpièce bleu-vert borde la pèlerine ocre existante : elle rend la
Cape doublée identifiable sans changer la capuche, masquer le sac ni ajouter
un second pan long. L’intention a été dessinée et rasterisée avant Blender
après une comparaison réelle en jeu (Rivage, graine 42, sous la pluie).
La seule mécanique préexistante reste l’isolation au froid à terre.

## Sources et dérivation

`CapeDoublee.blend` est éditable. Le modèle a les mêmes coordonnées de repos
que le Naufragé (avant Blender −Y / glTF +Z, origine entre les semelles).
Dans le jeu, sa transformation de repos est convertie dans l'espace de
`Spine` une seule fois. La surpièce suit ensuite le torse, y compris assis,
sans simulation de tissu. Le pan court et la découpe dorsale laissent libre
la silhouette du sac et de l’outil.

Depuis la racine du dépôt, avec Pillow et Blender 4.3.2 :

```sh
python3 art/cape-doublee/peindre.py
blender -b -t 2 -P art/cape-doublee/exporter.py
```

Le GLB `src/assets/cape-doublee.glb` contient un maillage `CapeDoublee` de
672 triangles, une primitive, un matériau et une image JPEG de 256 × 128 px.
Le dessin de référence n'est ni une texture ni un asset du jeu.
Aucune requête pour un héros sans cape ; si le GLB manque, le vêtement
d’origine reste visible et la protection thermique ne change pas.

Tests ciblés : `tests/cape-doublee.spec.ts` (fabrication, rechargement, copie
refusée et retardée, marche/reprise, prélèvement et canot).
