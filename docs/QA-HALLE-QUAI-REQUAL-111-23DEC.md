# Requalification Halle + quai Cloches sur candidat .111 — 23/12/2026

**Laboratoire cumulatif, NO-GO publication :** .111 non publiée, PR113 a six échecs. Ce lot est indépendant et n'est pas une réparation de PR113. Reparent obligatoire sur la future .111 réellement verte, puis revue humaine/agent indépendante et recette totale. Aucune intervention sur release courante.

Base distante exacte 5ae3091d07317f4b1faf2d67dd51d9aecf9406f7 (tree 4d81c64a8698076cee1b61146850b268359d3eed), clone isolé dont le tree a été comparé. Les deux patches historiques sont appliqués exclusivement dans ce clone, hors CHANGELOG/ROADMAP/TODOLIST de leurs anciennes bases pour ne pas écraser la documentation .111. Les 78 nouveaux/modifiés blobs ont tous été comparés bit à bit à la branche quai finale isolée locale (HEAD 62a1a1874a1211cb620b8373759c2c271e8761cf, tree 4efda5f5f9af53286f0ab9c1f4d9be7b318cac80 ; branche distante 216f50b3664bce8314bd01db6f38110f77c4038a). Pas de nouveau code jeu. Source cite.ts, shoal.ts, cloches.ts, cloches-visual.ts et cloches-shore-visual.ts inchangées.

## Preuves planches et Blender (relecture GitHub)

- Halle : commit distant [e758a68e](https://github.com/FabienROSIER/Duskvarn/commit/e758a68e1af118a697fc155fa939ad7e5374fa99) contient **uniquement** art/da-public-2212/halle/planche-halle.svg ; log local cf4e59d avant e92c476 (géométrie) puis studios et vérifications. SHA256 GLB source et runtime strictement égaux : 9dc64cd9cb713fea45596c7b11b0cce9fbd74478d567f870b47c644eed374f4d. Quatre nœuds, 1800 triangles, matériau JPEG partagé, source .blend. Terrain et collision restent natifs, recouvrement par les toits suivi selon état réel du caisson, retry indépendant. [Recette antérieure](QA-HALLE-BLENDER-LAB.md) : 11/11 navigateurs, pas une preuve de ce nouveau cumul.
- Quai Cloches : commit distant [ae8d9dcc](https://github.com/FabienROSIER/Duskvarn/commit/ae8d9dcc12553e5fecd85a6689e82e8247133b55) contient **uniquement** art/da-public-2212/quai-cloches/planche-quai-cloches.svg ; log local 08b0295 antérieur à 4ed4274 (adaptation Blender réelle et UV vérifiés). SHA256 GLB 3c0acea83726bc8f3c5f0be95f7fe7aa03813957676160600985f720d308d17a, 796 triangles, source .blend. Accostage natif non changé, coque amarrée géométriquement dégagée dans essais, absence/chargement explicites sans fausse passerelle. [Recette antérieure](QA-QUAI-CLOCHES-BLENDER-LAB.md) : 3/3 navigateurs, pas preuve de ce nouveau cumul.

## Vérification nouvelle sur base .111 candidate

- git apply --check : source/artefacts/tests/documents de chaque patch compatibles sans conflit. Les anciennes modifications CHANGELOG/ROADMAP/TODOLIST des branches historiques exclues (conflit de contexte sur deux fichiers). Les documents d'audit et cette note restent dans la requalification ; au reparent final intégrer un changelog exact et la feuille de route, liste de tâches et GDD si comportement change.
- npm ci cache cloud : succès.
- npm test : **633/633**, 0 échec, 0 skip, 16,66 s.
- npm run build : sortie 0, Vite 526 ms, 70 fichiers dist. Avertissement de taille de chunk préexistant, pas preuve FPS.
- npx playwright test --list : **485 tests, 168 fichiers**, 478 anciens + 4 Halle + 3 Quai. Aucun parcours navigateur exécuté ici, Chromium réservé à la remise en recette .111.
- git diff --check : 0 erreur sur fichiers suivis ; 78 blobs conformes au lot historique ; un espace terminal dans le doc art de la Halle (historique, non code). Aucune nouvelle fonction ou modification de source autre que les deux greffes historiques exactes.

Au prochain tour : si .111 a changé de source pour corriger ses erreurs, **recalculer** la compatibilité des patches sur cette base exacte, conserver 485+ parcours (et nouveaux parcours .111 éventuels), relancer natifs/build + guards CI puis ciblés Halle/Cité legacy + Quai + trois familles d'échecs .111. Ensuite recette intégrale, review et preuve Pages seule autorise lien de jeu. Aucun téléphone physique testé. Voir aussi [audit Blender](AUDIT-BLENDER-110-111-23DEC.md).
