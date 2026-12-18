# Le Naufragé

Source Blender 4.3.2 éditable, armature et textures incorporées. L’atlas albédo source est aussi fourni séparément ; les autres atlas sont reconstruits par le script. Les volumes, UV, et poids ont été produits dans Blender à partir d’une planche interne face, profil, dos et trois-quarts, elle-même ancrée dans deux captures de Duskvarn. L’image de référence ne sert pas de texture.

Le jeu charge `src/assets/naufrage.glb`, l’export web (2 170 triangles, un matériau, 309 356 octets). L’export complet depuis Blender est destiné aux gros plans. Y glTF vers le haut, +Z vers l’avant ; origine aux bottes. Pas de déplacement intégré au modèle : les appuis et les poses sont pilotés par le jeu. Les ancres `Sole_*` et `Grip_*` sont des enfants du pied et de la main correspondants.

Pour reconstruire avec Blender 4.3.2 et Python avec Pillow/NumPy :

```sh
mkdir -p build-cache preuves
export TMPDIR="$PWD/build-cache" TMP="$PWD/build-cache" TEMP="$PWD/build-cache"
export XDG_CACHE_HOME="$PWD/build-cache" XDG_CONFIG_HOME="$PWD/build-cache"
python peindre_atlas.py
blender -b --factory-startup -t 4 --python-exit-code 20 --python exporter.py
python verifier_gltf.py
```
