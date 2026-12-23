# Câble physique du Goulet Noir

## Planche → modèle → intégration (ordre vérifiable)

Le commit **`957372ad8778c8d19425d842d38c4cc2f33eaf42`** est le jalon *avant* toute modélisation de cette pièce : `planche-originale.png` (imagegen intégré, originale non recadrée, 1672×941, SHA256 `ef506aa35e260491bc830651bbffbd98eddd70212fbe2ece27d6e6b7486bc1d2`) et `PLAN-AVANT-MODELE.md` seulement. Le parent est le lot stations/bac `84e8fad1d6e1812c6f73f16caae28bdc28a30140`. Les objets Blender n'ont été créés qu'après clonage et vérification de ce jalon. Le prompt est archivé dans le contrat. Aucun crédit de service tiers, aucune machine personnelle.

La référence présente trois vues d'un chanvre droit, octofacetté, brun sombre et tressé, sans nœud ni décor. Un seul objet éditable dans **Blender 4.3.2**, `Cable.blend` : `Segment`, 2 anneaux octofacettés, rainures/atlas tressé, 28 triangles, pivot neutre, exactement 1 m suivant +Y glTF (+Z Blender), rayon maximal .023 m. Un atlas original 128×256, matière roughness .92 ; pigments échantillonnés des trois pastilles de la planche, fibres et rainures peintes à part, texture embarquée ; pas de collage de la planche comme texture. Le premier témoin trop clair a conduit à approfondir la rainure et assombrir les pigments. Les variantes 92 puis 60 triangles ont été éliminées pour le mobile ; la variante 28 triangles en deux anneaux conserve le diamètre et la lecture de l’atlas au profil. Les comparatifs `proof/comparatif-60-*.jpg` montrent le vrai modèle 60 triangles rejeté : le détail macro varie peu, le profil est proche. Pour ce câble mince à distance normale, les subdivisions axiales plus coûteuses ne sont pas nécessaires. Le choix reste à valider en vue portrait/paysage Chromium. Les deux vues `proof/profil.jpg` et `proof/detail.jpg` proviennent du **vrai .blend rouvert**, reprises dans Cycles CPU : détail octofacetté sombre et hélices stylisées discrètes ; ne pas confondre avec la planche conceptuelle ou des captures en situation de jeu. Le modèle vise un câble mince à distance normale, pas une macro photoréaliste à haut budget.

| Fichier | SHA256 |
|---|---|
| `Cable.blend` | `073939933c86c9b2184fb7962db8218dfc2c219d76bc09514c76482bb106e465` |
| `../../src/assets/cable-goulet.glb` (13 604 octets, gzip9 10 991) | `c87bf516aa68259b1b96820a1cc59963082608f8458bb4e97167383123614d5c` |
| `proof/profil.jpg` | `288119ee554ba1f66392ad3b189122a8a79bf4efec066f2120b001f5893dbd74` |
| `proof/detail.jpg` | `14cb3d7004a8e74972ce663750b040690a1afe30424b7117b4c51e538b23eed7` |

| `proof/comparatif-60-profil.jpg` (rejeté) | `e3dbbda21ba780bd57c18ae442c0a14f8f5448dc11be4257169e484a0c42d7ff` |
| `proof/comparatif-60-detail.jpg` (rejeté) | `c4ae701d79a176abfc30070e2d1abc02d9efdef9a3b41884611f18fbda3afccf` |

## Reproduction cloud CPU

```sh
python art/cable-goulet/peindre.py
blender -b --python-exit-code 1 --python art/cable-goulet/exporter.py
cp art/cable-goulet/Cable.glb src/assets/cable-goulet.glb
blender -b art/cable-goulet/Cable.blend --python-exit-code 1 --python art/cable-goulet/studio.py -- /chemin/de/proof
```

L'exporteur vérifie le SHA256 de la planche avant de créer la source. Il enregistre la source Blender comprimée avec l'atlas incorporé et exporte un GLB uncompressed standard (Draco non disponible, aucun blocage ; fichier 13,6 Ko). Le studio ne sauvegarde pas les lumières/caméra dans le .blend livré. Le moteur ne construit aucune géométrie de corde : 18 instances de la même pièce GLB suivent les 18 sections de longueur d'arc de l'ancien Sag. Le runtime ne fait que calculer translations, rotations et échelles axiales. Voir `docs/QA-CABLE-GOULET-BLENDER-23DEC.md`.
