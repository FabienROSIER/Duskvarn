# Les Fours des Cloches — atelier de récupération

Scène originale Blender, quatre éléments distincts (four noirci, enclume à bec et souche, fers tordus/latte épuisables, petite ossature abîmée/redressée). Il reste à raccorder ce module au moteur et à valider l'expérience tactile : les rendus studio ne sont pas des captures du jeu. Aucun changement de terrain, collision, chemin, stock, découverte ou sauvegarde dans ce lot artistique.

## Source et contrat local

- `Fours.blend`, 14 maillages source indépendants à une primitive, matériau unique, atlas UV original `textures/fours-pigments.png` (512×384), JPEG embarqué `textures/fours-web.jpg`.
- `../../src/assets/fours-cloches.glb`: 220 096 octets, SHA256 `cd2722ac9abbcb7a8ae1bf15e2b463794fc256dab1b1937fa6804c24f8798bac`.
- Contrat métrique exact validé par `src/fours-modele.ts`, chaque pivot identité GLB (X,Y,Z), Y vertical. Les positions des sites sont dans le moteur, jamais injectées dans l'asset. Le four est ouvert vers +Z, face à la caméra par défaut; four et enclume pivots au niveau du sol, aux centres confirmés (-6.8,+3.8) et (-9.5,+4.5) relativement au centre des Cloches; latte (-9,-1.2), tas (-8.5,+1.3), abri (-8,+7.5).
- Le toit rétabli couvre réellement X±0.985 et Z±1.25, deux pieds centraux Z±1.25, de la surface calculée du terrain à la faîtière. Le pied bas est ferré, son extrémité est légèrement enfoncée de .04m (h terrain au centre 1.262m, bas .79m, haut 1.35m); les volumes des poteaux/plaque dépassent la ligne d’axe, pas la couverture simulée. La version cassée n'offre pas de toit continu. Le foyer noirci à l'intérieur de l'empreinte a diamètre .79m.
- FootPlate: empreinte .18×.18m, face de contact Y=0, plaque horizontale que le renderer peut orienter selon la normale réelle; FootStem: tige U verticale Y0→1m, X .18 Z .17, à mettre à l'échelle Y selon hauteur réelle du pied au sol, sans modifier le mur. La géométrie n'est pas une règle d'assise. Les deux pièces restent cachées dans la scène de forge ; le renderer des murs peut utiliser leurs meshes.

| Nom | Triangles | En jeu |
|---|---:|---|
| Furnace | 1484 | maçonné, bouche sombre réellement creuse, capuchon d'évent |
| Anvil | 172 | net bec gris, souche et plateau clair |
| Iron1 / Iron2 / Iron3 | 36 chacun | trois fers physiques, chacun masquable indépendamment, offsets internes du tas |
| Slat | 28 | latte .777×.326 m, disparait après collecte |
| WorkCold / WorkHot | 24 chacun | fer brut au four / orange chaud à l'enclume, exactement même géométrie, tuiles distinctes |
| Pair | 168 | paire pour visualisation contrôlée, jamais posée gratuitement par ce module |
| ShelterBroken / ShelterFixed | 84 / 316 | un seul état visible |
| HearthOld | 252 | ancien foyer, éteint visuellement au départ |
| FootPlate / FootStem | 28 / 84 | appuis unitaires adaptés par le renderer |
| **Total** | **2772** | charge utile visible au maximum ~2.4k triangles, hors fallback |

Aucune émission peinte dans l'atlas; seul le fer réellement préparé change de couleur. `makeFoursScene(ground,sites,assetUrl?)` crée un fallback simple immédiat, charge/valide le vrai modèle puis remplace ses silhouettes. Les pièces réelles sont des clones à géométries partagées (source et atlas retenus pour libération). `sync(view)` lit seulement le compte visible, latte prise, fer froid/préparé, abri et feu, et n'affiche jamais une paire portable en tant que stock du sol. Une flamme de .29m et une PointLight modeste (intensité .65, rayon 2.7m, sans ombre) s'affichent uniquement si abri réellement restauré et foyer allumé; le foyer éteint reste visible. Aucun halo, pas d'objectif forcé. `ready` renvoie un booléen, `status()` indique secours/blender ; fallback conservé si URL ou contrat invalide, dispose sûr également pendant chargement. `makeFoursBlender(url)` peut alimenter séparément les sabots des murs.

## Reproduction cloud native

```sh
python art/fours-cloches/peindre.py
blender -b -t 2 --python-exit-code 1 --python art/fours-cloches/exporter.py
cp art/fours-cloches/Fours.glb src/assets/fours-cloches.glb
blender -b art/fours-cloches/Fours.blend -t 2 --python-exit-code 1 --python art/fours-cloches/studio.py -- /tmp/fours-studio
node --experimental-strip-types --test tests/fours-modele.test.ts tests/fours-visual.test.ts
npm test
npm run build
```

Tests de contrat RED sans sélecteur puis GREEN; rejet localisation, mauvais volume, duplication, maillage ou matériau, UV absent, NaN, asset illisible ; états visibles à chaque compte et restauration, absence de paire au sol, feu refusé sans abri, pas de mutation du view, nettoyage du fallback en échec; 5/5 nouveaux tests et 521/521 suite moteur (branche isolée), build vert. Aucun navigateur utilisé dans ce lot séparé. Le build ne référence pas encore la nouvelle scène, ce n'est pas une intégration. Rendus Blender sur le relief exact du site et caméra à 45°/zoom natif 320×480/844×390 : l'enclume et le four se distinguent à échelle du jeu, le toit recouvre l'ancien foyer; la lecture des petites pièces sur le HUD/joystick réel reste à éprouver.
