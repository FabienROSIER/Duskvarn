# J6 LAB — fondations C : quatre ensembles natifs complets

**Étude pure, pas de jeu livré, pas de modèle demandé.** Source C `84ddbb32919d241eccbe41f8c3045fbec1632405` / arbre `b7941fe27caa439fffb64e308c5876c6e463676f`; kernel `f2a3d290edf5020e9f587259374efc5c9f60c0a2b4cf97616410e0381ba29cd7`. Uwide fixe `d6ab108d3abd93393edc5456490920a07c4b8e44`, A/B `46177b436ce8917a59c96085b260210b5d3bf831`, preuve A `f7c2aa42cdfaf216a50992e6819dfa5d9af41c25`, preuve B `052afbc6cdd33cbadcfa211c386d02a0f62d272d`. Aucun changement de ce code, de terrain, de tolérance, de rayon ou de protections pendant les scans.

## Grille exacte complète

Même grille [-25,25] à 1 m, 8 rotations, seeds 42 et 233, 20 808 poses par seed. Deux choix distincts du datum (G fixe centre, G seuil réel) ⇒ **83 232 évaluations pose-mode, 652/652 fragments**. Vérification agrégée de chaque reçu source/kernel/identité, 163 fragments par ensemble, 0 manquant, mêmes hashes. Tous les 16 742 cas acceptés par mode ont 24+24 franchissements et clair ≥2.782 m. Temps natif cumulé 2305.875 s (somme des chronos, pas durée murale continue).

| Datum | 42 | 233 | Total / 41616 |
|---|---:|---:|---:|
| Uwide fixe (ancien) |88|103|191 (0.46%)|
| A fixe appuis |552|581|1133 (2.72%)|
| B seuil appuis |1052|1074|2126 (5.11%)|
| C fixe |2086|1949|4035 (9.70%)|
| C seuil |6559|6148|12707 (30.53%)|
| C au moins un datum|6610|6183|12793 (30.74%)|

C fixe conserve 191/191 ancien + 1133/1133 A; recouvre 1029/2126 B (1097 absents, car datum différent). C seuil conserve 191/191 ancien + 2126/2126 B; recouvre 1129/1133 A (4 absents). Intersection C fixe/seuil 3949; 86 seulement fixe, 8758 seulement seuil. Les deux choix doivent rester explicites, pas de modification invisible de G ni d'optimisation automatique. L'union conserve donc toutes les références A/B, **elle n'est pas un mode de pose supplémentaire**.

## Marges observées (pas de reclassification)

| Ensemble | ≥2.782 m | ≥2.792 m | ≥2.802 m |
|---|---:|---:|---:|
| C fixe 42 |2086|2084|2081|
| C fixe 233 |1949|1948|1946|
| C seuil 42 |6559|6543|6511|
| C seuil 233 |6148|6125|6099|
| C fixe total |4035|4032|4027|
| C seuil total |12707|12668|12610|
| Union (au moins un datum satisfait la mesure) |12793|12752|12694|

Minimum exact C fixe: 2.7820226269056305 m, seed233 (-12,0,225°), seulement 0.0226 mm au-delà du critère. Minimum C seuil: 2.782186045226703 m, seed42 (-4,-23,135°); seed233 2.7822938591151543 m à (2,-16,0°). Meilleur C seuil 2.9198622415340396 m seed42 (1,-20,135°). Ces données explicitent des cas très proches du seuil, sans réduire les exigences. Les appuis discrets ne sont pas des prix; C seuil 84–103 éléments, à étudier économiquement. C fixe 87–105 (seed233), détails exacts de chaque ensemble dans les données.

## Preuve et limites

`docs/proofs/j6-foundation-c-native-24dec/all-four-complete-summary.json` contient les résultats par ensemble, causes précises, chronos, intersections, marges, poses extrêmes et sensibilités. Agrégats gzip exacts + résumés et tous les fragments bruts lossless dans les archives de la chaîne LAB. SHA256 brut seuil42 `3672fdf079fe81b6bd805febefd3dbd7a7863222924680ac2af53cc3b84cf86e`, seuil233 `7609b36ce63625b55d5e3a3418523ecafcb1c1bc810d868e5a5136206b0c49b6`.

Ce sont deux terrains et une grille d'étude, pas un taux universel de placement ni une preuve de plaisir de jeu. C certifie uniquement les trajectoires effectivement protégées; le relief hors de ces voies peut bloquer une démarche réelle, jamais traverser artificiellement un solide. La silhouette équipée hors axe, rotation animée, contacts/appuis visibles et prix restent à résoudre. Aucune garantie de clair au bord du garde-corps, aucune animation centrée de force, aucun runtime/save/interface/GLB. Avant design Blender définitif, décider contrat d'occupation visuelle, ergonomie des deux choix de datum et budget réellement praticable sur deux sites naturels; ensuite tests de jeu portrait non guidés. Aucun GO art ou production n'est déduit de cette étude.
