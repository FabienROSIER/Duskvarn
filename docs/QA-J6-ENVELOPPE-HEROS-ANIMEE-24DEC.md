# J6 futur — enveloppe géométrique animée authentique, avant planche

Source exacte candidat .129 `64acf66a7b5ab596c239716fa05064c0ba99205d`, arbre `b837e0d8909ec223436976c133da8df19a14fa90`. Cloud CPU seul, aucun navigateur, nouveau modèle, patch runtime, CI distante, PR ou main. Ce rapport dimensionne des **candidats à rescanner**, pas une géométrie J6 validée ou une permission de produire l'art.

## Méthode et provenance reproductibles

[Script QA isolé](proofs/j6-hero-envelope-24dec/measure.mjs) appelle directement le vrai `makeBlenderHero` de `src/heros-blender.ts`, `createHeroGait`, la pose native `actionPose`, les vrais ancrages Grip_R/Spine et sélection de modèles. Le vrai GLTFLoader de Three (révision 187) parse les GLB locaux, skin weights, inverse bind matrices, index, vertices, articulations et matériel. **Seul décodage d'images remplacé par Texture CPU sans pixels** : cette mesure géométrique n'est pas un test de texture/transport WebGL. Aucun maillage, mocap, pose de substitution ni silhouette imaginée. Les vérifications structurales de rig/outil/pack d'origine sont appelées; seules les branches visibles (parents compris) sont mesurées. Pour chaque sommet référencé par un triangle, `getVertexPosition` (y compris skinning réel) puis `matrixWorld` après `updateMatrixWorld(true)`. Référentiel local du héros : X latéral, Y relatif à la surface sous le root natif, Z avant; rotation retirée pour x/z. Le parent moteur applique exactement son décalage visible Y+.032 m. La mesure bind précède animation avec la racine à 0.

| GLB réellement utilisé par la source | Octets | SHA256 |
|---|---:|---|
| naufrage.glb | 336792 | `89af1be18f078441acbfab88f2aad7cb42e09ae6d3a73249a36970ec61af5590` |
| hache.glb | 39016 | `81bb0e425bf894b77e3016e85daf4ae6d6324573d649401ce32ea5c5cd34ac33` |
| heros-ameliorations.glb | 193248 | `0443b41d0e9592dfb153cbada1c74e71ad6b07b1b4bfa8d1e6684a755ff1b914` |
| pic-carrier.glb | 46224 | `3076783315d7371383d467b7c9b7fefce9daa8d99f326355dc2337e3e17d32fe` |
| cape-doublee.glb | 26364 | `6df3061befa26dc129203ff2c8c6511ef87500a5dd0b8f9f9a62e5e733aaa37a` |

Source .129 utilise le pack `heros-ameliorations`, **pas** le futur `heros-lisibilite` : une substitution ultérieure exige remesure. Hache base/I/II, sans surpièce / CapeDoublee / Veste, capuche du corps d'origine ; pic base/II n'est visible que dans le vrai geste mine (pas un deuxième outil inventé en locomotion).

Full : 45 parcours de 2 s (36 combinaisons 4 haches×3 capes×idle/marche/course; neuf cas vitesse intermédiaire, virage90°, réduit, fréquence 30/120Hz, pente ±4%, racine élevée), 23 parcours de gestes à120Hz, **9254 échantillons**; entrées contrôlées de position et direction, vitesse et heading reconstruits suivant `makeWalkingPose` et `turnStride`, sans prétendre mouvement libre sur terrain complet. Separément deux vrais parcours J3 payés/marchés, 168 échantillons chacun (terrain runtime et what-if signalé). Deux scans ciblés supplémentaires de 15 parcours, **1935 frames chacun**, mêmes méthodes, bandes strictes. Total 13460 échantillons de poses animées (hors trois binds de démarrage). Pour bandes, on clippe les **triangles skinnés/rigides visibles** aux plans Y : chaque maximum de |X|, |Z| ou rayon est atteint par sommet intérieur ou intersection arête-plan ; pas seulement un test de sommets préfiltrés. Bande conservative [-.25,1.15], bande rail réelle [-.25,.96] et rail avec marge top1.01, boot [-.25,.35]. Semelles et chevilles : repères Sole_L/R et Foot_L/R réels, mesurés séparément. Échantillonnage non exhaustif dans le temps, mouvements, terrain, portage du contrepoids, angles et combinaisons; aucune garantie universelle entre images ni interaction 3D continue.

Depuis le checkout exact avec dépendances du verrou existant, reproduire :

```sh
node --experimental-strip-types docs/proofs/j6-hero-envelope-24dec/measure.mjs > full.json
J6_RAIL_ONLY=1 J6_RAIL_TOP=.96 node --experimental-strip-types docs/proofs/j6-hero-envelope-24dec/measure.mjs > rail96.json
J6_RAIL_ONLY=1 J6_RAIL_TOP=1.01 node --experimental-strip-types docs/proofs/j6-hero-envelope-24dec/measure.mjs > rail101.json
```

[Mesures full brutes gzip](proofs/j6-hero-envelope-24dec/full.json.gz), [rail .96](proofs/j6-hero-envelope-24dec/rail96.json.gz), [rail 1.01](proofs/j6-hero-envelope-24dec/rail101.json.gz), [empreintes SHA256 et résumés](proofs/j6-hero-envelope-24dec/verification.json). Le script final ajoute les options des deux scans étroits sans changer la logique du scan full.

## Hauteur et marge verticale

Bind corps : haut 2,3469998, bas≈0 m. Max visible en locomotion 2,3018695 m (idle au démarrage, corps réel, après posture/décalage de root), toutes surpièces/outils inclus ; même max pour body. Valeurs relatives au sol sous acteur. Haut des gestes est une autre enveloppe :

| Geste / régime | Maximum Y (m) | Exemple |
|---|---:|---|
| locomotion (tout) | 2,301869 | 45 trajectoires contrôlées |
| chop | 2,462659 | hache II immobile |
| slash | 2,360935 | hache I immobile |
| mine pic base | 2,560993 | immobile |
| mine pic II | **2,568685** | immobile à t=.666667, action phase .36036 |
| autres gestes échantillonnés | 2,301869 | pickup, pluck, use, build, craft, eat, punch |

Marge du H=2,732 testé comme contrat de corps : +.430131 en locomotion et +.163315 pour le plus haut geste mesuré. Clair 2,875–2,92 : +.573131…+.618131 locomotion, +.306315…+.351315 geste. **Pas de nécessité démontrée d'augmenter la hauteur 2,732 sur ces samples** ; ne pas diminuer le clair, garantir l'intrados réel et vérifier les terrains/gestes/reprises. Le diamètre collision 2×.29 ne décrit pas l'enveloppe visuelle.

## Garde-corps : largeur distincte corps, outil et virage

| Mouvement | Corps low-band max X absolu (.96) | Tous meshes max X absolu (.96) | Tous meshes max X absolu (+.05, 1.01) |
|---|---:|---:|---:|
| idle | .589173 | .589173 | .589173 |
| marche droite | .611208 | .800813 | .810319 |
| course droite (60Hz + contrôle120Hz) | .633212 | .801726 | .818050 |
| virage90° marche | **.932796** | .932796 | .932796 |
| virage90° course | .893293 | .893293 | .893293 |

Détail vrais outils strict .96 (marche/course): base .732487/.738221, Hache I .798464/.794184, Hache II .800813/.801726. Fragment HacheII x−.800813,y.951217,z.161584 à t1.666667, frame100 : **ce dépassement est dans la hauteur du rail**, non un bras passant seulement au-dessus. Corps droit plus étroit ; main/outil au-dessus du rail n'explique pas tout. En bande élargie1.15, max outil droit .850733 (haut y1.141578), distinct des valeurs .96/1.01. Surpièces CapeDoublee/Veste ne sont pas la cause du dépassement bas ; visibilités réelles détaillées dans les mesures par mesh.

Virage contrôlé90° marche : sommet boot réel x+.932796,y+.228955,z+.067188, t=.8s/frame48, cheville et semelle latérales max .801796 ; boot low-radius 1.010276 (frame50), même valeur au rail strict .96. Ce dépassement est **au niveau du pied**, pas d'une silhouette haute. En ligne droite, boot latéral ~.313, chevilles/semelles ~.181 ; rayon semelle droit .575 en raison de la foulée avant/arrière. Bande1.15 gestes séparés : mine mobile pic II max |X|.985612 à y.921316 et rayon1.627348 à y.915012; pas une enveloppe de marche. Les attaques/outils nécessitent un comportement approprié si très près de garde-corps, pas seulement vérifier la hauteur.

**Conséquence de conception** : la volée 1,4 m (±.7) suffit seulement au corps droit centré des trajectoires mesurées, pas à l'outil porté/marge, ni à un virage. Candidat volée centrée équipée à rescanner ~1,74 m (2×.81805+.10 ; arrondir 1,75–1,80), ou posture/port de l'outil authentique adaptée à la volée, jamais diminution/masquage du mesh. Distinguer volée droite du palier de demi-tour : candidat palier clair ≥2,12 m (2×1.010276+.10) pour rayon mesuré et marge. Ne pas élargir aveuglément tout : même largeur accrue ne prouve pas l'absence de clip lorsque le **centre autorisé** longe le rail avec rayon collision .29. Il faut essai vrai bords/oblique/demi-tour et éventuellement marche/ancres de pied adaptées à la surface, sans réduire la silhouette ni modifier arbitrairement la collision. Tester le nouveau plan avant production de maillage. Aucune largeur n'est ici certifiée universelle.

## Pieds sur ouvrages existants : défaut visuel et comparaison isolée

Racine contrôlée élevée +3,2 sur terrain callback bas comme le renderer : min mesh −.15507, Sole −.11032…−.04652, relativement à la surface root. Ce n'est pas une vraie structure J6. Confirmation **sur vraie J3 actuelle**, source et terrain natifs seed42 : reprise du protocole élevé de tests/passive-notice-placement.spec.ts, pose x−18,5,z7,5,a0, placeJ2Kit/attachJ2Ramp/attachJ3Extension payés, 45 pas −Z,17 pas −X,60 pas +Z à60Hz, puis 45 pas immobiles sur extension; chaque frame y=`playerFootHeight(s)` et callback identique au renderer `worldHeight(seed,x,z)`. Même HacheII/Veste, rendu CPU exact ; 69 frames sol,19 rampe,20 deck parent,60 extension. Min Y mesh et plage semelles relatifs à la surface du root, pas mesure de collision universelle d'un triangle avec un plan incliné :

| Surface | Actuel min mesh | Actuel Sole min…max | What-if min mesh | What-if Sole min…max |
|---|---:|---:|---:|---:|
| sol | +.00558 | +.00588…+.21602 | +.00558 | +.00588…+.23334 |
| rampe | −.14830 | −.11055…+.05616 | −.13078 | −.08927…+.30678 |
| deck .72 | −.15441 | −.11033…−.04704 | +.01275 | +.02000…+.13296 |
| extension .72 | −.15507 | −.11700…−.04699 | +.01270 | +.02000…+.13301 |

What-if **isolé, non produit** : même parcours, mêmes états natifs, remplacer uniquement dans l'adaptateur de mesure le terrain interrogé par le dessus réel du deck/extension (datum planPlatform +.72) ou la pente du vrai rectangle de rampe, sinon terrain. L'ancien gait sur deck plat est visuellement sous le niveau; le callback analytique remonte les appuis du plat dans la comparaison, mais **ne corrige pas la transition rampe**. Notamment `createHeroGait.solve` limite la cible terrain à rootY±.18 et impose les longueurs IK, tandis que le dénivelé d'une foulée sur une rampe peut dépasser ce seuil. Pas de preuve de correction instantanée ni de pied exact J6. Un repère sous le plan de hauteur du root n'implique pas que chaque morceau de son mesh soit dans le bois (pente et bords) ; il faut mesurer le contact avec la surface réellement sous chaque semelle.

## Proposition future test-first séparée (pas de code ici)

- RED reproductible avec le vrai rig/runtime sur J2/J3 payés existants; enregistrer par frame position de chaque pied/cheville et triangles visibles contre dessus/rampe réel, entrée/transition/arrêt/descente/seam, angles et bords. Nouveau test devra vérifier la surface sous **chaque** cible, pas seulement hauteur root ou masquer la pénétration. Conserver anciennes preuves de mouvement natif, coordonnées, coût, save et comportement au sol intacts.
- Introduire port de lecture seule du support actif exact, depuis les plans natifs valides de J2/J3 et futur J6 (identité/part/rail, même coordonnées). Le callback des jambes choisit le dessus réel sous chaque cible, pente exacte et contacts sol/rampe/deck; terrain historique en dehors du support, pas d'override global. Ajuster ancrages/stride/limitation IK pour appuis atteignables sur rampe et virages, sans changer root, gameplay, coût, save, taille du héros ou géométrie. Le simple what-if callback du tableau n'est pas suffisant pour la rampe et n'est pas un correctif livré.
- GREEN exigera absence de traversée du bois et de rail sur parcours testé avec vraies triangles, semelles plantées/lift visible et transition continue, zéro changement sol ancien, tests réduction de mouvement et vrais équipements, ancienne cadence mobile/PC. Puis refaire le scan des volumes J6 avec véritable tracé/largeurs, avant planche prospective. Art et J6 natif restent conditionnels.
