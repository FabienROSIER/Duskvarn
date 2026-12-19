# Casier de repli
Planche préalable `planche.svg` : bois de récupération, toit toilé safran, poignée de corde, silhouette basse qui ne ressemble pas au bac suspendu. Modèle, texture, dimensions et pivot cohérents avec les équipements du Rivage.

- `Casier.blend`, 436 triangles, un maillage et un atlas UV original. Origine au sol, poignée vers +Z après export.
- `textures/casier-pigments.png` (source) et `textures/casier-web.jpg` (intégré).
- `src/assets/casier.glb`, 55 756 octets, SHA-256 `1d390d0f0e26e17bf564ccbf743659cd8112d75ac609c3e36e9669c1bee8bdf4`.
- Enveloppe 1,116 × 0,776 × 0,625 m (largeur, profondeur, hauteur). L’empreinte à patins exclut l’avancée de la poignée.
- Aucun asset tiers. Le GLB en retard ne bloque ni la pose ni le stock.

```sh
python art/casier/peindre.py
blender -b --python-exit-code 1 --python art/casier/exporter.py
cp art/casier/Casier.glb src/assets/casier.glb
blender -b art/casier/Casier.blend --python-exit-code 1 --python art/casier/studio.py
```
