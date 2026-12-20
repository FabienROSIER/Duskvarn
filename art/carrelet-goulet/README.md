# Carrelet des grèves et contrepoids · Goulet noir

Carrelet en bois d'estran, réseau de lin ajouré, contrepoids taillé et sanglé. Une planche raster d'intention a été relue avant les deux modèles, à partir de la capture sous la pluie sur .79 ; elle reste dans les preuves internes. Les deux vues studio travaillent avec les GLB exacts sur un profil de grève étalon : ce ne sont pas des captures du jeu.

## Montage

- Origine : hauteur du sol au levier ; Y haut, +Z vers le filet. Tourner l'ensemble vers le filet ; ne pas déplacer le levier interactif au bout de la poignée en fonction de l'animation.
- La rive du relevé est à Z +2,20. Empreinte visuelle fixe : X −.637 à +.639 ; Z .633 à 3.067 ; Y −.682 (pieds à enfouir) à 1.690. Le petit pont de service n'est ni un ponton d'accostage ni un couloir navigable.
- Bras pivot X en (0, 1,61, 2,04), nœud enfant Filet (0, 0, 2,78). Rotation bras −.23 (haut) → +.35 (en eau) ; appliquer l'opposé sur Filet pour garder les quatre bords de même hauteur. Masses et dynamique ne sont pas simulées par le modèle.
- Au bas : centre bord (0, −.3433, +4.6515) ; maillage de bordure X/Z ±.866, filet utile 1,70 m au nominal ; ventre ajouré ~.24 m sous la bordure. Sur une origine sol .35–.39, le bord passe vers .007–.047 m ; shader d'eau .024 m. Le filet peut disparaître sous le niveau : les filins ressortent.
- Logement fixe côté levier ; PoseBloc (0, .83, 1.18), décalage vertical visuel −.09 à 0 selon la pose. Même GLB du bloc utilisé au sol, sur le bac, porté ou installé ; origine au sol et silhouette distincte des pierres ordinaires. L'adaptateur ne choisit jamais la phase.
- `makeCarreletBlender(carreletUrl, contrepoidsUrl)` retourne `scene, pose(abaissement,mounted), dispose`. Abaissement fini borné à [0,1] ; la scène et le bloc sont initialement relevés/vide. `mounted` décide seul de la visibilité. Le rendu terrain/cap, le progrès d'animation, moins de mouvement et le secours côté jeu ne sont pas gérés par ce module. `makeContrepoidsBlender(url)` rend l'objet visible et indépendant pour son emplacement extérieur.
- Aucun déclencheur, collider, sauvegarde, coût, rendement, portage ou trajet dans ces fichiers. Aucun test de parcours ou mesure réelle mobile à cette étape.

## Sources et vérification

- Blender 4.3.2. Deux sources natives avec atlas empaquetés. Géométrie, textures éditables et libres de dépendance externe ; pas de projection de la planche.
- Repeindre : `python art/carrelet-goulet/peindre.py` (Pillow). Reconstruire : `blender -b -t 2 -P art/carrelet-goulet/exporter.py`. Vérifier les GLB : `python art/carrelet-goulet/verification.py`. Refaire les vues studio : `blender -b -t 4 -P art/carrelet-goulet/studio.py -- /tmp/dusk-carrelet-studio`.
- Une matière opaque et un atlas JPEG 512×256 par GLB (1 texture par fichier). 1 368 triangles et quatre primitives au carrelet, 320 triangles et une primitive au bloc. À ne pas multiplier pour des accessoires sans action ; confirmer les appels réels en situation.
- Test Node de chargement des GLB exacts avec lecture des JPEG par stub (pas de WebGL) : pivots, montée, filet horizontal, blocs avant/après pose, dissociation du cap, refus de mauvais GLB et libération idempotente.
