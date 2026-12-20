# La voile récupérée au premier refuge

Au choix du toit, la vieille toile devient une avancée amarrée à la roche.
L’ourlet et le soleil brique rappellent la voile du treuil. Les deux appuis
avant reprennent les points au sol historiques, et la toile s’arrête dans la
zone déjà couverte. La dalle de pierre n’a pas bougé.

La planche raster d’intention, relue avant Blender, reste dans l’audit
interne (SHA-256 : `2bbbc88ffba4136c36605f04257a180e1e9eaa73a3fd9045edea4442d5bf9f4c`).
Elle n’a pas servi de texture.

| Pièce | Triangles | Usage |
| --- | ---: | --- |
| Frame | 544 | Poteaux, jambes de force et attaches, opaques |
| Cloth | 240 | Toile recto-verso, seule voilable |

Pivot historique au sol et orientation de choix inchangée. Localement
`+Z` vers l’entrée, plus grande avancée `+2,22 m`, largeur `2,36 m`,
corps de toile entre Y 2,541 m et 2,620 m. Lors de l’audit d’intersection
sur les GLB exacts, 4 575 rayons atteignent le textile, 32 rencontrent
un volume de roche plus bas, zéro le traverse ; l’écart vertical minimal
sur ces 32 échantillons est 0,355 m, hors attaches. Les attaches sont
volontairement ancrées au rocher et les bases au sol.

## Sources et dérivation

`VoileRefuge.blend`, `exporter.py`, `peindre.py` et les deux formats
d’atlas original. L’atlas embarqué dans le GLB est JPEG sRGB 512 × 256
px, commun aux deux matériaux ; GLB 80 084 octets, SHA-256
`5473fbcc623cd3eb5908346b23b186a744aac8e0cb4787c348c71bf9b35d3f83`.

```sh
python3 art/voile-refuge/peindre.py
blender -b -t 2 --python-exit-code 1 -P art/voile-refuge/exporter.py
node --experimental-strip-types --test tests/voile-refuge-modele.test.ts
npm run build
npm run e2e -- --workers=1 tests/voile-refuge.spec.ts tests/voile-refuge-parcours.spec.ts
```

Le chargement est demandé seulement après le vrai choix du toit et
l’approche du refuge. En cas d’échec, les deux pièces historiques se
chargent comme auparavant et Pause permet la relance. La toile est
le seul élément voilé à moins de 1,70 m du centre, hors construction :
cette transition est indépendante de la coupure de caméra du surplomb.
L’autre toit, celui payé et posé, reste une ressource distincte.
Pas de modification de la couverture, du foyer, du terrain, des collisions,
du repère, des coûts, des itinéraires ou des sauvegardes.

Comparaison WebGL en Chromium tactile émulé, six trames stables par vue :
42, approche ordinaire, 27 → 27 appels et −2 500 triangles ; 77, dessous
avec foyer et pluie, 32 → 32 appels et −2 500 triangles. Le GLB texturé
ajoute une requête locale à l’approche et aucun passage d’ombre.
