# Duskvarn .155 — audit de durée CI (lecture seule)
Référence exacte 5be27b2e926fb26b23906230b6a4bab5d7de181c : les SHA256 de planner.py, history.json, pilot.py, validate.yml et playwright.config.ts téléchargés à ce SHA sont identiques au checkout c9666f3. Run LAB 53021007488 vérifie explicitement ce parent. Aucun lancement de recette, changement de dépôt ou dépense.
 
## Mesures observées
API publique GitHub Actions, étape Recette navigateur et durée totale du job en minutes. Échecs passés utilisés seulement comme contexte et mesures de shards entièrement verts.
 
|Shard|53021007488 recette/job|53016825682 recette|53012834614 recette|
|---|---:|---:|---:|
|1|29.75/30.42|29.52 échec|26.85 échec|
|2|16.98/17.40|30.42|30.02|
|3|30.40/30.98|19.58|17.22|
|4|34.40/35.02|30.93 échec|34.53 échec|
|5|20.92/21.48|27.82|20.83|
|6|23.90/24.87|24.93|23.70|
|7|23.65/24.15|24.90|32.72|
|8|31.35/31.85|24.25 échec|31.50 échec|
|9|31.18/31.68|31.42 échec|23.65 échec|
|10|17.17/17.67|17.25|27.03|

Run final : build 1.08 min ; file/attente entre build fini 18:57:46 UTC et shard4 démarrage 19:02:50 = 5.07 min ; native plus long paid-2 12.43 min, native-verify fini 19:11:23 ; verify 0.28 min ; depuis premier job commencé jusqu'à fin verify 41.75 min. Le chemin critique est le shard4, non l'agrégat natif. Sur ce LAB il n'y a pas de déploiement Pages.

## Analyse et simulation
819 lignes de succès Playwright extraites des journaux 10/10, durées affichées arrondies. Correspondance exacte nombre de cas par fichier avec l'inventaire de 819 cas/254 fichiers et lots du planner. workers CI=1 : somme des durées de cas par fichier est une bonne approximation du coût indivisible. Somme 258.69 minutes, borne théorique moyenne 25.87 min sur 10 runners. Répartition observée des durées additionnées [29.55,16.91,30.33,34.28,20.73,23.79,23.54,31.39,31.09,17.09]. Le plan estimait au contraire ~25.13–25.20 sur tous les lots. Historique actuel dernier run 52701975015 n'a que 246 fichiers contre 254 maintenant ; le planner prend médiane des taux par test des 3 derniers runs et fallback p90 pour les inconnus. Exemple sous-estimation J6 stair circuit ×5.40 ; nombreux autres ×1.6–1.9. Les groupes restent entiers : construction-j3-ui 397.5s, construction-series 377.6s, ui-pictos 344.1s, construction-j2-browser 337.6s.

LPT existant sans changer code, 10 mêmes runners :
- append unique du run vert complet à history.json (schéma inchangé), simulation sur durées finales : [25.53,26.31,25.97,26.18,25.84,25.32,24.22,26.29,25.77,27.27], max27.27 vs34.28 ; gain rétrospectif7.01min (20.5%). C'est la recommandation minimale.
- dernier run seul : max25.90, gain8.38 min mais surajustement, hors-échantillon partiel max29.85.
- médiane du dernier et deux runs partiels verts complets par fichier : max28.37, hors-échantillon partiel (mélange réel et ancien modèle)27.24.
- test rétrospectif indépendant du final : mesures des seuls shards verts des deux runs précédents (152/254 fichiers avec n exact), anciens poids pour les autres : max27.71 sur .155 final vs34.28. Cette simulation indique que l'actualisation de coûts est utile au-delà d'un simple fit de la mesure finale. Elle n'établit pas de garantie du prochain run, notamment à cause du changement produit, des machines et des queues.

Prochain lot normal : mettre à jour seulement history.json avec les mesures du gate déjà vert, de préférence via results.json de preuve exact (ms précis) plutôt que l'arrondi des logs ; conserver historique original, identités, union, sceau, preuve de partition, workers=1, timeouts, 10 shards, native-verify et promotion fallback. Les fichiers entiers restent sélectionnés et les mêmes 819 tests (ou le futur inventaire intégral) restent obligatoires. Recalculer via planner.py, test_planner.py, preuve exact listing par lane et aggregate. Aucun besoin de recette supplémentaire payante ni de nouvelle machine. Si la voie promotion exacte fonctionne, conserver sa réutilisation stricte ; ne pas l'élargir. La durée totale testée demeure similaire, on réduit le chemin critique, pas les dépenses. File GitHub et déploiement non maîtrisables ; objectif raisonnable à mesurer au prochain run : récupérer ~5–8 min de recette sur .155, pas promettre une publication à heure fixe.

Sources: https://github.com/FabienROSIER/Duskvarn/actions/runs/53021007488 ; https://github.com/FabienROSIER/Duskvarn/actions/runs/53016825682 ; https://github.com/FabienROSIER/Duskvarn/actions/runs/53012834614.

## Préparation isolée — 21 h 27

L'archive officielle de la recette verte 53021007488 (artifact 18353874089, SHA256 08984a20266c36f3d8527e7c04fd8bd772adcfee4c8ca9a79ea9bd07a34f4a55) a été téléchargée et son SHA vérifié. Le `results.json` fusionné a été contrôlé avec les mêmes fonctions fail-closed du pilote, union **exacte** avec l'inventaire .155 (819/254), chaque résultat réel unique passé sans retry, valeurs positives en millisecondes. Total mesuré 15 514 496 ms. L'historique original est conservé intégralement, seul le run vert exact est ajouté. Simulation et nouveau listing réel : lots [90,68,75,86,87,79,85,82,83,84], union stricte 819/254, neuf tests du planificateur verts. Les durées exactes prédisent max27.33 min contre34.26, soit 6.93 min ; ce n'est pas encore une mesure du prochain CI. Branche séparée [dot/lab-ci-history-155-31dec](https://github.com/FabienROSIER/Duskvarn/tree/dot/lab-ci-history-155-31dec), commit d01dd982a72660182db28227262e7ec67013f4a7, parent .155 exact, **uniquement** `scripts/ci/history.json`, aucun workflow déclenché. Ne pas fusionner dans la version .155 autorisée sans nouvel accord ; réutiliser lors d'un futur lot normal si pertinent.
