# A1 final — contrôle historique strict 762, exécution littérale indépendante

Produit exact d174cc0e6df8193f4e9c45d4077fa7fd07d58cd1, src6ca3977c08810f72d8f170572287ea892854dd0d, tests14450b5e20dac1330e26cbc27decb976271483ff. [Native 2208/2208 et actual69=65+4](https://github.com/FabienROSIER/Duskvarn/blob/dd500da45a23af8bf1460d3c9958788bb206fec8/docs/phase3-144/A1-final-native-actual-receipt-28dec.md).

Historique standard [run52292849993](https://github.com/FabienROSIER/Duskvarn/actions/runs/52292849993), commit diagnostic [3064be39b5ff05c44612142ca10676534be4a216](https://github.com/FabienROSIER/Duskvarn/commit/3064be39b5ff05c44612142ca10676534be4a216), arbre8233504ebed2737463549b71cb00a75a0a6fb94f. Build et **5/5 shards officiels success**, vérification finale hébergée job161755187252 encore retardée en file d'attente à ce relevé. Aucune relance des tests.

## Reçus originaux matérialisés
| Shard | Job | Artifact ZIP | SHA256 artifact | Résultat |
|---|---:|---:|---|---:|
| 1 | 161720917041 | 18051331818 | a1cda49aacc71d42010420d9e3d5ebee248b8c2342df04e3f986029596fa2b44 | 150/150 |
| 2 | 161720917038 | 18053351478 | ae43c17aed892c0c96a7697af7a21c0c3a0e1a8917c7f1b55a6fa889a0199f30 | 139/139 |
| 3 | 161720917020 | 18051924210 | f781940cfdfadc159804d091bf3afcedaf481617bd61301af91f361e47ffc4d7 | 162/162 |
| 4 | 161720917107 | 18051768707 | 894084c926aac4ff1fd397dfbeebc0e4fb5d6a1407ef6a7fc3d2a2061cefe3d0 | 156/156 |
| 5 | 161720917178 | 18052760299 | b161fec8dfbad0ec9c785524a16c5a81709c873e0e9a8c5747e39f4c4ee6175e | 155/155 |

JSON originaux de chaque shard lus : expected exact, skipped/unexpected/flaky0, errors0, même source, même tentative1, même archive et sceau, listing disjoint. Shard4 confirme spécifiquement les trois tests historiques auparavant RED Pic/Cape I abort/held et Pic/Veste II maintenant tous PASS. 

Build commun artifact18048637616 : SHA256 tar 23cb47ce5c97891e20a7845e33c47de96ab3ac14d3da284417643a32a420b567, sceau9e3757c409a0c6128662645910fd0cc34c27912c44c4a4cc0d87ebf05311e8f0, partition493a00b5e59e76dff9d0a8ef5fa042d3cf40b04ec6f5d49a392b1bd6ec53a787.

## Exécution littérale de la recette officielle en cloud isolé
Le coordinateur autorise le contrôle indépendant exact pendant l'attente du runner officiel. Checkout **vrai** : `git fetch --depth=1 origin 3064be39b5ff05c44612142ca10676534be4a216`, `git checkout --detach FETCH_HEAD`. Git renvoie HEAD/arbre/src/tests exacts ci-dessus, package-lock SHA2569d602dca0e6285a1fdca30e0a57199b4ee3ecf6a0f83de8b1cb4bc76766a7cf5. Archive originale tar comparée SHA256 puis restaurée dans le checkout, cinq artifacts originaux placés dans leurs vrais dossiers `pilot-results/duskvarn-result-1-N`, copies de blobs originaux dans `merged-blobs`. Pas de métadonnée fabriquée, pas de test rerun, pas de script de gate modifié.

Les valeurs GITHUB_SHA, GITHUB_RUN_ID et GITHUB_RUN_ATTEMPT correspondent littéralement aux preuves originales vérifiées. Commandes réelles exécutées :
```sh
export GITHUB_SHA=3064be39b5ff05c44612142ca10676534be4a216
export GITHUB_RUN_ID=52292849993 GITHUB_RUN_ATTEMPT=1
python3 scripts/ci/pilot.py require-jobs --build success --shards success
python3 scripts/ci/pilot.py verify .
PLAYWRIGHT_JSON_OUTPUT_FILE=merged-evidence/results.json node node_modules/playwright/cli.js merge-reports --reporter=json merged-blobs
PLAYWRIGHT_HTML_OUTPUT_DIR=merged-evidence/html PLAYWRIGHT_HTML_OPEN=never node node_modules/playwright/cli.js merge-reports --reporter=html merged-blobs
python3 scripts/ci/pilot.py gate . pilot-results merged-evidence/results.json --build success --shards success --archive-sha 23cb47ce5c97891e20a7845e33c47de96ab3ac14d3da284417643a32a420b567 --github-output /tmp/a1-hist-literal-output.txt
```
L'usage direct de node pour lancer la même CLI Playwright locale évite l'installation ou la résolution d'une autre version. Le gate est **littéralement le script et les arguments officiels**, sans substitution. Build source/path/locks vérifiés, vrai HTML et JSON merge effectué. 

**Sortie process 0 :**
```
Dist vérifié : 101 fichiers, 762 tests inventoriés
Gate vert : 762/762, [150, 139, 162, 156, 155], durées navigateur [1990, 3581, 3012, 2465, 2460]s ; 0 flaky/skip/fail
seal_sha=9e3757c409a0c6128662645910fd0cc34c27912c44c4a4cc0d87ebf05311e8f0
HTML report exists
```
SHA256 JSON merge 61afa15f6c93411615553032b180c71af6334ca2420ca8dedfea648eda76ef8d. Contrôle complet du même inventaire/cas par les scripts et blobs réels, sans contournement. Gate hébergé en file d'attente distinctement signalé ; aucune conclusion officielle inventée. Le coordinateur dispose de la preuve stricte indépendante pour sa décision d'intégration. H1 humain reste distinct. Aucune publication, aucun changement LAB ou main par ce diagnostic.

## Clôture officielle du runner (13:27 UTC)
Le gate hébergé [52292849993](https://github.com/FabienROSIER/Duskvarn/actions/runs/52292849993) a ensuite terminé **SUCCESS**, verify job161755187252 : toutes les étapes (build/shards success, restauration build, fusion des cinq blobs JSON/HTML, inventaire/preuves/résultats, upload) success. Log direct 2026-12-28 13:27:02.316 UTC : `Gate vert : 762/762, [150, 139, 162, 156, 155], durées navigateur [1990, 3581, 3012, 2465, 2460]s ; 0 flaky/skip/fail`. Même résultat que l'exécution littérale indépendante ci-dessus. Artifact officiel [18052579257](https://github.com/FabienROSIER/Duskvarn/actions/runs/52292849993/artifacts/18052579257), sha256:ac3c516069b444252b8e329127819349b95bff9647ed438f8be63d49d3549ed9. Qualification historique officielle terminale ; aucune publication/merge exécuté par ce diagnostic.
