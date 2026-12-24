# Les bois et les grèves

![Pin maritime, campement, treuil et canot](apercu.jpg)

La [planche de référence historique](references.jpg) réunit quatre captures de la version 0.1.9. La planche ci-dessus montre des rendus de présentation Blender. Ces documents établissent les références du lot historique, mais pas une preuve indépendante d’une planche prospective originale scellée avant modélisation : ne pas attribuer rétroactivement cette provenance aux 33 pièces. Les nouvelles planches prospectives des lots d’art ultérieurs se trouvent dans leurs dossiers respectifs. Le jeu éclaire les mêmes couleurs de sommets avec sa propre lumière.

## Reprendre la modélisation

Ouvrir `Rivage.blend` dans Blender 4.3.2. Les groupes de pièces sont répartis sur le plan de travail. Chaque objet porte le nom de son point de fixation dans le moteur. Le matériau Pigments lit les couleurs de coins de faces dans l’attribut `Tint`.

Le script `exporter.py` est la source de génération. Le relancer remplace le fichier Blender et le GLB. Enregistrer toute retouche manuelle dans une copie avant de relancer le script. Pour une modification durable, adapter la géométrie dans le script.

Depuis la racine du dépôt, ces commandes régénèrent le lot et sa planche avec Blender et ImageMagick.

```sh
blender -b --factory-startup -t 4 --python-exit-code 1 -P art/rivage/exporter.py
blender -b art/rivage/Rivage.blend -t 2 --python-exit-code 1 -P art/rivage/apercu.py
cd art/rivage
montage pin.png camp.png treuil.png canot.png -tile 2x2 -background '#f2e7ca' -geometry +4+4 -quality 93 apercu.jpg
```

## Les 33 pièces

| Ensemble | Objets Blender | Comportement |
|---|---|---|
| Pin maritime | trunk, crown, stump | Tronc et cime séparés pour le vent et la visibilité. La souche reste après la coupe. |
| Ressources | logs, rocks, reeds, berry | Bois sec, schiste, fibres et baies, également utilisés pour la réserve de pierre. |
| Sol et Goulet | grass, shingle, basalt, bent | Herbe, galets, basalte et touffes courbées instanciés selon le relief. |
| Refuge et ruines | ledge, cliff, stele, ashlar | Dalle escamotable, parois, stèle et blocs de maçonnerie. |
| Construction | frame, canvas, wall, hearth, flame | Les aperçus utilisent les mêmes volumes. La toile devient translucide et les flammes s’éteignent sous la pluie sans abri. |
| Quai et transport | plank, wreck, winch, sail, cargo, basket | Madriers, épave, treuil, voile, caisse et bac suspendu. Le câble suit les ancrages de la partie. |
| Navigation | reef, lantern, fork, diamond | Récif, entrée du port, fourche du chenal et losange du large. Les feux utilisent la matière lumineuse du jeu. |
| Canot | hull, port, starboard | Coque orientée vers +Z, banc arrière à Z = −0,43 m. Les deux avirons pivotent indépendamment. |

## Intégration et vérification

Le lot `src/assets/rivage.glb` contient 20 540 triangles avant répétition des pièces. Les positions d’atelier sont retirées à l’export. Le moteur applique les transformations de la partie et conserve les matériaux du jeu, notamment le vent et les signaux lumineux. Le relief des îles, le tracé des routes et du câble, les effets de météo et les repères lumineux restent calculés par le jeu.

`src/rivage-blender.ts` valide les pièces avant de remplacer les géométries partagées. Les objets physiques concernés sont rendus à partir des vrais accessors Blender, y compris le bake local synchrone (tronc, cime, ressources, herbes, basalte, touffes couchées, récif, lanternes); le secours réseau 'rivage-restant.glb' reprend à l’identique les éléments historiques du même GLB. Si un vrai modèle manque, les parties non chargées restent vides/masquées plutôt qu’un substitut physique procédural. Au Goulet, le défaut utilise aussi les deux vraies géométries locales; une paire explicite non authentique ou incomplète ne monte aucun des deux décors, sans masquer le vrai relief. Aucun changement de placement, de collision ou de sauvegarde. Le relief, les positions de seed, les feux/écumes/effets et les signaux peuvent rester calculés par le moteur.

Depuis la racine du dépôt avec Node 24 et Chromium disponible pour Playwright, lancer les vérifications suivantes.

```sh
npm test
npm run build
npm run e2e -- --workers=1
```

Les tests de `tests/rivage-blender.test.ts` lisent le GLB livré, contrôlent les pivots, la taille du canot et le budget du Goulet sur 32 graines. Les scénarios de `tests/rivage-browser.spec.ts` retardent ou bloquent le modèle pendant une reprise au treuil.

## Captures en jeu

Les [vues rapprochées](zoom.jpg) montrent le camp, le pin et le treuil en jeu.

La même partie, graine 42, au départ avec la hache équipée. Les captures [en portrait](portrait.jpg) et [en paysage](paysage.jpg) montrent successivement le matin, le soleil bas et la pluie au crépuscule. La partie a été rechargée à 100, 590 et 671 secondes du cycle.

| Chromium en émulation tactile | Appels de rendu observés | Triangles dessinés |
|---|---:|---:|
| 320 × 568 | 22 à 23 | 40 407 |
| 844 × 390 | 26 à 27 | 49 872 |

Ces compteurs WebGL portent sur une image par cadrage et par ambiance. Ils ne mesurent ni la fréquence d’affichage sur téléphone ni les scènes les plus chargées.

## Ouvrir les modèles séparément

Le GLB du moteur superpose les pivots à l’origine. Pour obtenir 27 fichiers autonomes, choisir un dossier vide et lancer la commande suivante à la racine du dépôt.

```sh
blender -b art/rivage/Rivage.blend -t 2 --python-exit-code 1 -P art/rivage/separer.py -- /workspace/exports-rivage
```

Le script lit le fichier ouvert. Il conserve les positions relatives des pièces, notamment la voile du treuil et les deux rames du canot. Il accepte aussi une copie du fichier Blender retouchée à la main avec les mêmes noms d’objets et couleurs actives. Les modules de maçonnerie et de littoral sont neutres. Le moteur leur applique une teinte et une échelle dans chaque île.
