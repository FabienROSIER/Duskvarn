# CI PR124 — contre-épreuve holdout LPT, 24 décembre 2026

**Décision LAB : conserver historique et workflow inchangés.** Aucun changement de
politique CI, de fichiers produit, de main, de PR ou de promotion. Aucun
nouveau run déclenché. Analyse hors navigateur de deux exécutions déjà terminées
(3 runners / 1 worker navigateur par runner), mêmes fichiers et cas.

## Provenance et contrôle

- [PR124 run 51573543337](https://github.com/FabienROSIER/Duskvarn/actions/runs/51573543337) :
  tête PR `7beb01362ae2311dd6353bb05602e03bf9d6cde0`, checkout merge PR
  attesté par le sceau `ae00784f9b0cd798b54af0ebf218c062e38c92c4`,
  [gate 159425524776](https://github.com/FabienROSIER/Duskvarn/actions/runs/51573543337/job/159425524776) success.
- [Production run 51582317330](https://github.com/FabienROSIER/Duskvarn/actions/runs/51582317330) :
  checkout `c3ea1890adba3c5bd9b5f960db8879bed58b22af`,
  [gate 159458481338](https://github.com/FabienROSIER/Duskvarn/actions/runs/51582317330/job/159458481338) success.
- Même arbre Git `62b904bb7740227236a31c9ca55ff19acbae3e45`, tentative 1
  chaque fois, hash lock SHA256 `d20a7aa30eaecbb20720b3c1580f0a44b1462d855d16b953311928f9ea1854e0`.
- 8 ZIP (2 builds, 6 lots) téléchargés via connecteur GitHub autorisé,
  SHA256 des octets locaux = métadonnées API = digests téléchargés dans
  les deux jobs gate. Pas de republication des ZIP ou logs bruts.

| ID artefact GitHub | SHA256 ZIP |
|---|---|
| 17763101293 | `12320d902ce133184d84c0941d81afa9620ab715c0baf834c41cc2caa398cb38` |
| 17766371250 | `f307c11da9b8389d52d7ba0fd36cffbc978157e90d4beefafb08327d5668d618` |
| 17764487697 | `534e52f122525e38173d41913625606082ab37363c888db7d23cfde88fed76fe` |
| 17764734746 | `4da9cbcaed5e51da175a59433ab987204180e0d92635753a9061d14c9b4dd37a` |
| 17767240778 | `b08dab9c07b1ac80575cbc563d41abcb56ac2b0003d4d3b50f7cfe0f367a3606` |
| 17770210561 | `3150fdbf50fb937f0fac180aa9460fdb1651dab87e0fce2ffb3ee1cab0da0006` |
| 17769968061 | `bd012c00b96b00895721fd5af5d368350cb82e52d5b7829fdd46704ee75a9695` |
| 17768531923 | `0dbfea4fe03d881a8f91335cf89415a49f841596227f427e15a2b020489c6eca` |
 
PR : build 17763101293, lots 1/2/3 17766371250 / 17764487697 / 17764734746.
Production : build 17767240778, lots 1/2/3 17770210561 / 17769968061 / 17768531923.
Les deux inventaires natifs des builds, les six listings et les six
résultats JSON ont été examinés à l'aide de `pilot.report_cases` et du
planificateur exact : union identique, 583 cas uniques, 192 fichiers (64
par lot), 0 échec/skip/flaky/retry, égalité des identités Playwright
y compris ID, fichier, ligne, colonne et titres. Hash JSON canonique
de l'inventaire `0b7cfd6b2a063a659af6e4ccc64fa050ef5f42f30a86ca766f107baeac13618c`.
Hash texte normalisé (convention du précédent audit)
`d2d625496426c51cc5fda89b8f8c2ddefcb6c13cb67a44c870e9ab0d349c8f40`.
Hashes TGZ, listings, sceaux et partition vérifiés avec les preuves source des
lots ; plan canonique recalculé
`c41dfaf3ddf1453c8fa0291a00cb246d98255a77a60df3ec5b23dd9482982a61`.
Les journaux des deux gates confirment explicitement 583/583 et 0 flaky/skip/fail.

## Mesure réelle et plan existant

`scripts/ci/history.json` blob `649f1ade80eb151ad989df9f7c9b6056c3eb0bca`,
`scripts/ci/planner.py` blob `8373e38cde2760313d627f1b5a193aaa3954bbdf`.
Historique PR117, push-main-217, PR119. Poids de fichier = compte courant
× médiane arrondie vers le haut des ms par cas (fallback p90
nearest-rank = 27.434 s/cas). LPT décroissant par fichier entier ;
tie-break nom puis lot. Recalcul exact des 192 affectations des deux runs,
prévisions [2858.005, 2856.269, 2856.457] s (écart 1.736 s).
Ici les résultats JSON donnent les ms exactes, plus les durées
mur navigateur distinctes, contrairement à l'audit initial à partir des
logs arrondis
([audit initial](https://github.com/FabienROSIER/Duskvarn/blob/2f35629317a4b6cffd78702e65b2befa7010ce17/docs/QA-CI-124-LPT-CALIBRATION-24DEC.md)).

| Run | Lot | Cas | Somme durées cas (s) | Reporter durée navigateur (s) |
|---|---:|---:|---:|---:|
| PR | 1 | 196 | 2995.285 | 3000.083561 |
| PR | 2 | 190 | 1842.464 | 1846.145482 |
| PR | 3 | 197 | 1829.860 | 1833.176657 |
| Prod | 1 | 196 | 2672.605 | 2677.155092 |
| Prod | 2 | 190 | 3353.197 | 3358.789280 |
| Prod | 3 | 197 | 1940.082 | 1943.412692 |

Total travail cas PR 6667.609 s, prod 7965.884 s (+19.47% même arbre).
Bornes inférieures théoriques /3 : PR 2222.536 s, prod 2655.295 s.
Les durées reporter sont des observations de navigateur, pas le
temps mur de bout en bout (file d'attente, build, vérification, publication).
Les simulations comparent des sommes de durées de cas, jamais ces durées
reporter ni une durée réelle de pipeline contrefactuel.

## Holdout croisé exact

Un échantillon contient le compte et la somme ms par fichier, tirés des
résultats exacts. Pour chaque historique candidat, exécuter sans modification
`planner.plan` ; rejouer la partition obtenue avec les coûts cas de l'autre
run, en supposant que ces coûts se déplacent inchangés d'un runner à l'autre.
La validation de l'union 583/583 reste dans le planificateur.
Les sept plans gardent 192 fichiers entiers ; dans les lignes « seul »,
c'est une comparaison analytique sans historique ancien, non une proposition.
H = ancien historique, P = PR, Q = production.

| Plan entraîné sur | Cas lots 1/2/3 | Replay PR (s) | Replay prod (s) | Réduction max PR / prod |
|---|---|---|---|---|
| H | 196/190/197 | 2995.285 / 1842.464 / 1829.860 | 2672.605 / 3353.197 / 1940.082 | 0 / 0% |
| P seul | 192/210/181 | 2222.430 / 2222.638 / 2222.541 | 2411.754 / 3021.034 / 2533.096 | 25.795 / **9.906%** |
| Q seul | 205/201/177 | 2188.908 / 2258.167 / 2220.534 | 2655.982 / 2655.113 / 2654.789 | **24.609** / 20.793% |
| H + P | 192/206/185 | 2176.820 / 2176.639 / 2314.150 | 2545.330 / 2906.597 / 2513.957 | 22.740 / **13.319%** |
| H + Q | 205/204/174 | 2348.231 / 2177.946 / 2141.432 | 2571.395 / 2759.104 / 2635.385 | **21.602** / 17.717% |
| P + Q | 191/205/187 | 2329.607 / 2093.530 / 2244.472 | 2548.936 / 2782.567 / 2634.381 | 22.224 / 17.017% |
| H + P + Q | 181/196/206 | 2264.622 / 2179.322 / 2223.665 | 2608.151 / 2680.808 / 2676.925 | 24.394 / 20.052% |

Gras = holdout ; cellules non grasses des plans calibrés évaluées en
échantillon. Deux passes indépendantes dans le temps et avec les mêmes
affectations : ce n'est pas un holdout indépendant de l'environnement de
chaque fichier. H+P et H+Q déplaceraient 128 et 134 fichiers ; H+P+Q 121.

## Sensibilité à la vitesse des runners

Les mêmes 64 fichiers restent ensemble dans chaque lot réel entre P et Q.
Les ratios Q/P au niveau des sommes par lot = 0.8923, 1.8200, 1.0602 ;
médianes des 64 ratios fichier = 0.9035, 1.7892, 1.0726.
En lot 1 **tous** les fichiers accélèrent (max 0.9912), tandis qu'en lot 2
**tous** ralentissent (min 1.2818, max 2.0029). Rapport à la prédiction
historique PR = 1.0480 / 0.6451 / 0.6406, prod = 0.9351 / 1.1740 / 0.6792.
Ce signal est compatible avec une variation systématique de charge/vitesse,
mais ne prouve ni l'identité ni la cause d'un runner lent.

Contre-scénario volontairement extrême : toute la différence de somme
entre lots d'un run vient d'un facteur multiplicatif lot. Pour chaque fichier
de son lot d'origine, multiplier la durée observée par la moyenne des trois
sommes / somme dudit lot et arrondir à la ms. Rejouer ensuite les
**partitions déjà entraînées sur les durées brutes**, avec les coûts ainsi
normalisés. L'équilibre du plan H est alors exact par construction : ce
n'est pas une preuve que H est optimal, c'est un test de non-robustesse.

| Plan | Normalisé PR (s) | Normalisé prod (s) |
|---|---|---|
| H | 2222.535 / 2222.539 / 2222.533 | 2655.294 / 2655.293 / 2655.296 |
| H + P | 2218.901 / 2299.268 / 2149.438 | 2649.540 / 2763.198 / 2553.145 |
| H + Q | 2303.881 / 2221.217 / 2142.509 | 2723.979 / 2678.063 / 2563.841 |
| H + P + Q | 2203.047 / 2216.089 / 2248.471 | 2618.911 / 2639.774 / 2707.198 |

Sur ce scénario, H+P en holdout prod est +4.06% en max vs H,
et H+Q en holdout PR +3.66%, donc les gains bruts changent de signe.
En appliquant ensuite les trois multiplicateurs origine (somme lot /
moyenne) à toutes les permutations des lots destination, voici min/max
du maximum contre-factuel :

| Plan | PR (s) | Prod (s) |
|---|---|---|
| H | 2995.281–2995.289 | 3353.195–3353.199 |
| H + P | 2896.771–3098.695 | 3224.199–3489.461 |
| H + Q | 2887.433–3104.912 | 3237.706–3439.934 |
| H + P + Q | 2969.019–3030.237 | 3307.250–3418.742 |

Les permutations sont des sensibilités déterministes, pas des probabilités,
pas une estimation instrumentée du débit runner. Les tests peuvent aussi
interagir via le cache, la contention, l'ordre et les états du navigateur ;
un coût fichier n'est donc pas forcément transférable à un autre lot.

## Décision

**Aucune amélioration robuste démontrée**, même si l'hypothèse optimiste
sur les coûts bruts est favorable. Ne pas pousser d'extension de history,
ne pas modifier planner/workflow/paramètres/gates/retry/CI/promotion.
Trois runners, un worker, identité exacte et protection des artefacts
inchangés. Une éventuelle étude ultérieure nécessiterait davantage de
runs comparables, idéalement des affectations variées sous protocole LAB
autorisé afin de mieux séparer poids fichier et effet runner ; aucun run
supplémentaire demandé ici. Aucun gain mur réel revendiqué.

Reproducteur [audit.py](proofs/ci-pr124-lpt-holdout-24dec/audit.py) :
fournir les huit ZIP GitHub nommés `github-actions-artifact-ID.zip`
et le répertoire `scripts/ci` à la révision source indiquée. Exemple :
`python3 docs/proofs/ci-pr124-lpt-holdout-24dec/audit.py dossier-zip scripts/ci`.
Le reproducteur est hors CI, stdlib + fonctions originales du dépôt,
vérifie les SHA256, inventaires, listings et proofs, et n'utilise ni
réseau, ni navigateur. Ne pas lancer avec -O. Aucun ZIP ou log brut
n'est inclus dans la branche documentaire.
