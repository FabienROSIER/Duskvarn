# Pic de carrier

Source Blender native : `PicCarrier.blend`. La silhouette a été dessinée avant
modélisation sur une planche raster interne : manche droit, fer étroit
transversal et asymétrique, tranche froide. L'atlas de bois et de métal est
original, sans ressource externe.

Depuis la racine du dépôt, avec Pillow et Blender 4.3.2 :

```sh
python3 art/pic-carrier/peindre.py
blender -b -t 2 -P art/pic-carrier/exporter.py
```

Le GLB `src/assets/pic-carrier.glb` contient un maillage `PicCarrier` de
584 triangles, un matériau et une texture JPEG de 256 × 128 px, pour
46 224 octets (SHA-256 : `3076783315d7371383d467b7c9b7fefce9daa8d99f326355dc2337e3e17d32fe`).
L'origine correspond au point de préhension sur `Grip_R`, manche en +Y.
Le pic n'est présenté que pendant le minage au pic équipé ; il n'est pas
porté au repos. Le mouvement réduit atténue le lever. Si le GLB est
indisponible, le geste précédent à la main prend le relais sans interrompre
la récolte ni en modifier le rendement.

Contrôles : `tests/heros-marche.test.ts` (sélection du geste, durée, mouvement
réduit) et `tests/pic-carrier.spec.ts` (gestes tactiles, réserve, chargement
refusé, nuit et pluie à cadrage usuel). Aucun changement à la hache du bois
ou au ramassage sans pic.
