# Audit CI PR124 — équilibrage LPT, calibration sans changer la politique

**Audit en lecture seule**, branche documentaire indépendante de .128
production. PR124 a validé la source
`7beb01362ae2311dd6353bb05602e03bf9d6cde0`, arbre
`62b904bb7740227236a31c9ca55ff19acbae3e45`, merge main
`c3ea1890adba3c5bd9b5f960db8879bed58b22af` avec le même arbre.
La production51582317330 était encore en cours pendant l'analyse.
Pas de modification de la configuration, du plan, de la politique
de promotion/promotion fallback, du dépôt main, de la PR, ni de
déclenchement de CI. Trois runners, un worker navigateur par runner,
pas de suppression/retry/skip de tests.

## Données utilisées

[Run PR124 51573543337](https://github.com/FabienROSIER/Duskvarn/actions/runs/51573543337)
success, gate [159425524776](https://github.com/FabienROSIER/Duskvarn/actions/runs/51573543337/job/159425524776).
Les journaux GitHub des [shard1](https://github.com/FabienROSIER/Duskvarn/actions/runs/51573543337/job/159398561673),
[shard2](https://github.com/FabienROSIER/Duskvarn/actions/runs/51573543337/job/159398561796)
et [shard3](https://github.com/FabienROSIER/Duskvarn/actions/runs/51573543337/job/159398561668)
contiennent les trois commandes exactes de sélection fichier, le
listing, puis 583 lignes ✓ sans retry. Extraction de l'identité
`fichier:ligne:colonne › titre complet` et des durées imprimées;
égalité des ensembles avec l'inventaire local Playwright du même
arbre, **583/583 uniques, zéro manquant/extra, 192 fichiers, 64
fichiers entiers par lot**. Digest SHA256 des identités triées,
normalisées `file|line|column|title` + LF :
`d2d625496426c51cc5fda89b8f8c2ddefcb6c13cb67a44c870e9ab0d349c8f40`.

Les artéfacts API sont rattachés à cette même tête :
- shard1 17766371250, SHA256 f307c11da9b8389d52d7ba0fd36cffbc978157e90d4beefafb08327d5668d618;
- shard2 17764487697, SHA256 534e52f122525e38173d41913625606082ab37363c888db7d23cfde88fed76fe;
- shard3 17764734746, SHA256 4da9cbcaed5e51da175a59433ab987204180e0d92635753a9061d14c9b4dd37a;
- build 17763101293, SHA256 12320d902ce133184d84c0941d81afa9620ab715c0baf834c41cc2caa398cb38.

Métadonnées vérifiées, archives non téléchargées ici. Le calcul utilise
les lignes publiques et non les millisecondes exactes des rapports
JSON. Les logs arrondissent les durées individuelles (notamment
minutes), les timestamps de fin à fin incluent les petits surcoûts
inter-tests et de transport; ce n'est pas la mesure précise du gate.
Les journaux bruts ne sont pas republiés, seuls résultats agrégés
et plans théoriques [calibration.json](proofs/ci-pr124-lpt-24dec/calibration.json).

## Le plan actuel est correctement calculé, mais beaucoup de poids datent

`scripts/ci/history.json` blob
`649f1ade80eb151ad989df9f7c9b6056c3eb0bca`, confirmé sur c3ea.
`scripts/ci/planner.py` blob
`8373e38cde2760313d627f1b5a193aaa3954bbdf`.
Historique : PR117 (172 fichiers), push-main-217 (172), PR119 (178).
L'algorithme calcule un coût fichier = compte actuel × médiane
arrondie vers le haut des ms/cas observés. Fichiers inconnus :
fallback nearest-rank p90 des taux connus, ici 27.434s/cas pour
14 nouveaux fichiers. LPT décroissant, fichier entier, tie-break
nom puis numéro de lane, validation exacte de l'union et listings.
La reproduction hors CI retrouve **les 192 affectations réelles**.

| Shard | Tests | Fichiers | Prédit historique (s) | Somme des durées imprimées (s) | Intervalle timestamps (s) | Gate (s) |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 196 | 64 | 2858.005 | 2998.400 | 2997.807 | 3000 |
| 2 | 190 | 64 | 2856.269 | 1842.108 | 1844.460 | 1846 |
| 3 | 197 | 64 | 2856.457 | 1828.858 | 1831.695 | 1833 |

Le LPT équilibre presque parfaitement ses estimations (écart1.736s).
L'écart réel vient des écarts de prédiction et potentiellement des
différences de runner/charge, pas d'une erreur de répartition
algorithme ou d'un simple comptage. Sur les fichiers connus :
ratio pondéré observé/prédit 1.012/0.641/0.663; part des fichiers
connus excédant leur prédiction 49.2%/3.4%/3.3%.
Fichiers nouveaux : lane1 +111.89s, lane2 −126.78s, lane3 −167.07s
par rapport aux poids p90. Les écarts systématiques constatés ne
permettent pas d'attribuer causalement la charge à un runner précis.
Exemples réels lane1 : UI prix 107s vs54.868s, arpenteur110.1s
vs70.2s, construction cumul112.9s vs82.302s, plancher135.3s
vs109.736s, catalogue127.3s vs109.736s. UI pictos est le fichier
le plus long297.5s mais prédit316.9s; pas seulement lui. Dans les
autres lots, fours-ui162.4s vs263.601s (lane2), tour-maritime146.8s
vs240s (lane3). Les fichiers les plus lourds ne sont pas fractionnés.

## Resimulation en mémoire, 3 runners/1 worker, sans suppression

Une simulation de LPT avec les durées imprimées de PR124 (hypothèse
optimiste en échantillon, les coûts d'une tâche se déplacent d'un
runner à l'autre comme s'ils étaient stables) :

| Modèle | Nombre de tests par lane | Charge estimée/rejouée (s) | Max |
|---|---|---|---:|
| Historique actuel, réel observé gate | 196/190/197 | 3000 / 1846 / 1833 | 3000 |
| LPT même run, somme imprimée par fichier | 193/220/170 | 2223.008 / 2223.358 / 2223.000 | 2223.358 |
| LPT même run, intervalles de fin par fichier | 196/187/200 | 2224.717 / 2224.677 / 2224.568 | 2224.717 |
| Ajouter PR124 à l'historique, garder médiane et p90 | 195/197/191 | 2166.200 / 2197.466 / 2305.700 (replay PR124) | 2305.700 |

Borne inférieure pour ce total de travail imprimé 2223.122s.
Les trois variantes gardent exactement les 583 identités et les
192 fichiers entiers. Résultat théorique ~37m04 au lieu de50m,
ou ~38m26 avec ajout simple d'une mesure (−25.9% ou −23.1%
sur cette simulation des durées historiques); **aucun gain wall
réel mesuré ni garanti**. L'addition médiane avec PR124 prédit à
la planification 2556.786/2556.879/2556.321s, puis le replay
du même run donne les valeurs ci-dessus. Surapprentissage
possible : cet échantillon n'est pas un holdout. Bundles/build,
file d'attente GitHub, merge/gate, déploiement non inclus.

## Recommandation sûre

Ne toucher ni workflow, ni historique, ni production .128 en cours.
Une fois le second run de production exact terminé et vert,
collecter ses trois JSON résultats/poids par fichier avec digest
et vérification d'identité, de préférence les durées ms non
arrondies. Compiler PR124 et production comme deux échantillons
récents complets, séparés. Évaluer holdout croisé : plan sur
PR124 + historique puis replay des poids de production, et vice
versa; observer le max, l'écart, les ratios par lane et variabilité
de runner. Si amélioration robuste, proposer une branche LAB avec
**seule extension du history.json**, algorithme/gates/inventaire,
3 runners/1 worker et promotion stricte inchangés. Recalculer
précisément la partition et valider union/listings et gardes CI;
exécuter de vrais runs comparables avant de revendiquer un gain
mur. Si variance excessive, aucune optimisation basée sur une
seule observation ne doit devenir production.
