# QA CI — interruption .131/.132, recette exacte à cinq lots (25 décembre 2026)

**Audit documentaire LAB indépendant, aucune autorisation de publication.**
Les recettes à trois lots n'ont pas fini ; elles n'autorisent ni promotion,
ni déploiement, ni utilisation des preuves partielles. Le candidat .132
avec cinq lots est en qualification au moment du relevé. Aucun gain de
temps mur de la nouvelle stratégie n'est encore mesuré.

## 1. Faits sur les deux recettes interrompues

### .131 — production #239

[Run 51763887998](https://github.com/FabienROSIER/Duskvarn/actions/runs/51763887998),
tentative 1, push main `33960a41c6022fc7457a3ef4737a17d18903adc8`,
arbre `7c150a5f1629d02f245d343d93f278403e51e3bd`.
Build success [160025378852](https://github.com/FabienROSIER/Duskvarn/actions/runs/51763887998/job/160025378852),
inventaire 620 cas / 199 fichiers, dist 83 fichiers.
Les trois lots scellés prédisent 3195.162 / 3195.525 / 3195.102 s,
respectivement 181 / 223 / 216 cas ; 66 / 66 / 67 fichiers.

| Lot | Job | Statut | Somme des durées de cas | Durée reporter |
|---|---|---|---:|---:|
| 1 | 160025919913 | success 181/181 | 2524.849 s | 2527.918 s |
| 2 | 160025919871 | cancelled | 4464.4 s, logs arrondis, incomplet | pas de JSON |
| 3 | 160025919957 | success 216/216 | 2468.866 s | 2472.491 s |

Le lot 2 a effectué 217 passages positifs et deux tentatives échouées
du même parcours `construction-j3-ui.spec.ts:82:93`, J3 « actual UI
extension paid, true seam ascent/reload and removal 1280×720 » ;
les deux ont duré 3.0 m dans les logs. Le second échec (retry #1) ne
valide pas le parcours. 218 identités tentées, cinq non exécutées :
trois dans `voile-clavier.spec.ts` et deux dans `veille.spec.ts`.
L'archive lot 2 contient seulement le listing et sa preuve ;
pas de `results.json`, pas de `report.zip`. Son upload après annulation
n'est pas une preuve de passage. La limite de 75 min du **job** est distincte
de la limite individuelle du parcours.

[Gate 160056016291](https://github.com/FabienROSIER/Duskvarn/actions/runs/51763887998/job/160056016291)
refuse le statut cancelled ; prepare-pages et deploy skipped.
.131 n'est pas publiée par ce run ; .130 reste la dernière production
publique vérifiée au moment de cet incident.

Empreintes SHA256 ZIP téléchargés, vérifiées avec les métadonnées GitHub :

| Artefact GitHub | SHA256 ZIP |
|---|---|
| build 17839724858 | `c7fd5f6fb91b1597ee359eac7fa78da538654fcb731ae2e34decc64899eb4cdc` |
| lot 1 17842840124 | `f96f8f1c19e35bd1071a3cb643eebe63e66dc092c777e7348b02a3fc04713111` |
| lot 2 17843059157 | `480add1bc24c22b79fe4846dfca6515de0f9f8f62c9259bb7d7f52c988be2a38` |
| lot 3 17842133225 | `49c70f0e24d6f61c576ba4c9617bf9dc05ffd392ca6d2b73386937146090f5af` |

TGZ commun SHA256 `a932f1e399d43e761de534a1bc76da593fb41ac6ffd2a8063565e09a0b0a4281`,
partition canonique `a051b4db19b3abce68853628069ff09545392b4059585bbea4072a15cc1bd3d6`.

### Reproduction cloud ciblée J3 de l'archive .131 exacte

Une exécution ciblée réelle du parcours desktop a été menée par l'agent
principal dans son environnement cloud, à partir du ZIP build
17839724858 (empreintes ci-dessus), avec la source, le sceau et
l'inventaire du build .131, sans changer les seuils. Le dist extrait a
été comparé exactement au manifeste puis supprimé après contrôle pour
préserver l'espace cloud. Aucun détail privé d'environnement n'est
publié ici. Le rapport JSON local vérifié en lecture seule atteste :

- identité `construction-j3-ui.spec.ts:82:93`, titre exact
  « J3 actual UI extension paid, true seam ascent/reload and removal 1280×720 » ;
- expected 1, skipped 0, unexpected 0, flaky 0, résultat passed, retry 0 ;
- durée cas 88 254 ms, durée reporter 92 960.176 ms.
- SHA256 journal `1a74e4de6113d89dacc44a3c8774e441165ca61c6d6a58ff6e440de79b812b6b`,
  SHA256 JSON `5bc2bdc7bade985f57aac5eda9a022b15988631934acf68f90e9b69a5b480767`.
  Ces deux digests ont été recalculés sur les fichiers locaux exacts.
  Les captures et fichiers bruts restent locaux ; pas d'assertion
  nouvelle déduite des captures dans cet audit.

Ce passage ciblé montre que **l'échec peut ne pas se reproduire** dans
cet environnement et cette exécution. Il ne disculpe ni l'ancien run,
ni tous les environnements ; ne prouve pas un bug corrigé et ne remplace
jamais un gate intégral frais. Les seuils de 180 s de J3 et les autres
assertions d'origine demeurent intacts.

### .132 — PR128 #240

[Run 51764468719](https://github.com/FabienROSIER/Duskvarn/actions/runs/51764468719),
head `4decccfa07266afaa533f91fb8d1b86e71147b2d`,
checkout PR `eb11f63b3d462b54aaf19a42c9510434d773040d`,
arbre `b46c9afe14c3b70e0052a17b23a35f05dad481a7`.
Build 1121/1121 natifs, 60 CI, inventaire 629/200, dist 86 fichiers.
Ancienne partition trois lots 205/214/210 cas, estimations historiques
3277.976/3276.645/3278.074 s.

| Lot | Job | Statut | Somme des durées de cas | Durée reporter |
|---|---|---|---:|---:|
| 1 | 160027555517 | cancelled | 4477.3 s, logs arrondis, incomplet | pas de JSON |
| 2 | 160027555497 | success 214/214 | 4122.297 s | 4127.415 s |
| 3 | 160027555450 | success 210/210 | 2097.886 s | 2101.621 s |

Lot 1 : 200 passages positifs, zéro ligne d'échec d'assertion, puis
annulation ; cinq cas non exécutés, un dans `veille.spec.ts` et quatre
dans `voyage.spec.ts`. Aucune extrapolation d'un passage des cinq.
Lot 1 archive 17844335595 (17 178 octets, SHA256 communiqué dans
l'API `3b0801b2801849350d99397c8d12b2e3267134cf63cdf729e3454e0a4800f78d`),
non téléchargée dans cet audit. Les autres trois ZIP ont été téléchargés
et leurs digests vérifiés :

| Artefact | SHA256 ZIP |
|---|---|
| build 17840317894 | `1a07e5e24f72cd8c5f670cf4591d0be3b84243c7c81aed4be561d85cdf2bbb3b` |
| lot 2 17842688931 | `762c6ecea923d36b7745685b243336ff92c9795c181f279ac5ca2b1513188cd4` |
| lot 3 17842207297 | `a4680da7f1ea0bba6508ff1e8cac4fe15a024fdc36a98ceab71e53675449694c` |

Gate 160057582779 failure, Pages/deploy skipped ; PR128 fermée
comme superseded, aucune qualification intégrale.

## 2. Répartition mathématique, pas un gain mesuré

Historique inchangé blob `649f1ade80eb151ad989df9f7c9b6056c3eb0bca` :
coût par fichier = nombre actuel de cas × médiane des taux historiques
arrondie au supérieur, fallback nearest-rank p90 = 27.434 s/cas.
LPT fichier entier décroissant, tie-break nom puis numéro de lot.
Référence précédente : [audit de variabilité PR124 / production](https://github.com/FabienROSIER/Duskvarn/blob/24bdf5a91727f567e5a46226dbeb5e6190742952/docs/QA-CI-124-LPT-HOLDOUT-24DEC.md),
qui conduit à ne pas recalibrer les poids sur un run isolé.

Pour #239 la projection impute 67.501 s aux cinq parcours manquants
selon les poids historiques ; conserve les 360 s d'échecs/retry
observés et n'impute pas de succès. Le total projeté est 9525.616 s,
dont 4531.901 s sur le lot 2. La redistribution du travail brut
observé/imputé peut être trompeuse car les runners varient :

| Plan .131 | Cas par lot | Charges historiques (s) | Replay brut projeté (s) |
|---|---|---|---|
| 3 | 181/223/216 | 3195.162/3195.525/3195.102 | 2524.849/4531.901/2468.866 |
| 4 | 153/151/156/160 | ~2395/2398/2396/2397 | 1960.7/2363.5/1920.4/3281.0 |
| 5 | 129/123/118/123/127 | ~1917/1919/1918/1916/1917 | 1630.1/1861.9/2238.3/1716.7/2078.5 |

Sensibilité : normaliser les poids observés selon la moyenne des sommes
des trois lots d'origine, puis appliquer le facteur multiplicatif
le plus lent (1.427) au plus chargé des lots candidats. Max
théorique quatre ~4440.6 s (>74 min, avant frais de job) contre cinq
~3133.1 s (52m13). Ce n'est pas un modèle causal de runner,
ni une garantie. La marge compte davantage que la réduction simulée.

Pour .132 #240 la même hypothèse impute 101.450 s aux cinq cas non
exécutés, sans transformer cette imputation en preuve. Sommes projetées
du plan ancien : 4578.750 / 4122.297 / 2097.886 s.
Nouveau plan cinq lots calculé sur l'inventaire scellé avant le code et
confirmé ensuite dans le build frais :

| Lot | Cas | Fichiers | Estimation historique (ms) | Replay projeté brut (s) |
|---|---:|---:|---:|---:|
| 1 | 127 | 40 | 1967459 | 2458.718 |
| 2 | 133 | 40 | 1965329 | 2305.419 |
| 3 | 124 | 40 | 1967342 | 1704.200 |
| 4 | 115 | 40 | 1967037 | 1963.361 |
| 5 | 130 | 40 | 1965528 | 2367.235 |
| Union | 629 | 200 | | |

Même contre-scénario normalisé et facteur lent 1.272 ; max cinq
~2970.558 s (49m31). Ces chiffres ne tiennent pas compte des files
d'attente, de l'installation, du build, de la fusion, du déploiement,
de l'effet d'ordre/caching ou des nouvelles variations de vitesse,
et ne promettent aucune amélioration observée de durée mur.
Ils ne résolvent pas à eux seuls l'échec J3.

## 3. Candidat CI-only cinq lots et preuves fraîches

[Commit LAB 7888007396f32f27cbaa6aee35c859fd5a3735a9](https://github.com/FabienROSIER/Duskvarn/commit/7888007396f32f27cbaa6aee35c859fd5a3735a9)
parent exact 4decccfa, arbre `cdbd805b867e4f7da7be6f80377836c42cba67f0`.
Sept fichiers CI exclusivement :

| Fichier | Blob exact |
|---|---|
| .github/workflows/validate.yml | `7b64685dccfe72738315eed7843f6f27dc1f5fe1` |
| scripts/ci/planner.py | `083db859b05c33b81e53a79d089b0ab146f8438a` |
| scripts/ci/pilot.py | `f673f3f1941193b1010a4134b8d7893b0cb7afd6` |
| scripts/ci/promote.py | `5fcf9da32c834b81015b3ba694abb484442adc59` |
| scripts/ci/test_planner.py | `07a4349b8d01e2c77e59dee372f10595e2ac8562` |
| scripts/ci/test_pilot.py | `376d65dee56dcb38a5eb2ea1109586629ef17ac4` |
| scripts/ci/test_promote.py | `a9d64f43c67469958521a18d95ea4f76ea73df31` |

Source `d28db05dd38684ec15e8bc9a896ea8f33001cdd0`,
tests `ae5c5eb0d11148faf6d2b315bf45b8a39e5723c2`,
lock blob `85427cbf8af9b6d51f74a76f2ab57a70ba8b47a1`,
Playwright config `b8576766cedc4a4e4341d8864c20cabf573f5c04` et
tous les autres chemins de la racine hors .github/scripts identiques.
Aucun changement runtime, seuil par cas, inventaire, history, retry,
dépendance, statut requis ou condition Pages.
Cinq runners standards Ubuntu, toujours un worker navigateur par
runner, timeout job toujours 75 min, fail-fast false.
Chaque preuve garde le même schéma exact de provenance : commit/arbre,
lock, run/attempt, manifest, seal, partition, archive et listing.
Ensemble exact de cinq dossiers de rapports de la tentative exigé,
fichiers entiers non dupliqués, refus lot manquant/supplémentaire,
mauvais attempt, preuve mutée et symlink.
Promotion vérifie cinq jobs et cinq archives, jamais ancienne preuve
trois lots. Le changement de politique force le fallback intégral
entre arbres anciens et nouveau (règles d'identité de politique
inchangées). Les reruns partiels ne permettent pas de mélanger
preuves : [GitHub rerun](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)
relance un job et ses dépendants ; repartir du build pour tous les
lots d'une tentative neuve, pas seulement du lot annulé.

TDD CI indépendant du navigateur : RED 64 tests (6 échecs, 2 erreurs)
sur ancien programme avec nouvelles exigences ; GREEN 65/65.
L'ancien vrai sceau #240 à trois lots est rejeté par le nouveau
planificateur ; le nouveau partitionnement vérifie l'union exacte et
le sceau prospectif local, dist 86 inchangé.

### PR129 #241 — état à l'instant du relevé

[Run 51774494466](https://github.com/FabienROSIER/Duskvarn/actions/runs/51774494466),
head 78880073, tentative 1, checkout de PR
`4ebd651a8dc5c1ec88d62f6e59d74b1c657a5814`, même arbre cdbd805b.
[Build 160059408265](https://github.com/FabienROSIER/Duskvarn/actions/runs/51774494466/job/160059408265)
success : CI 33+24+8=65, natifs 1121/1121, 0 fail,
build/inventaire scellés. Cinq lots en cours lors du relevé.
Pas encore de gate navigateur complet ; aucun claim de speedup
mesuré, déploiement ou publication.

Nouvel artefact exact 17844102300, SHA256 ZIP
`870edcd438b2ed448a20a84111a0ef7be1c77cba656e696eb6ccce317ef45364`,
TGZ
`fe1edd8879ea1fb778863047aa5cef77c562a2cd3ebfda73b335bc9f2ad363bb`.
Lecture sans extraction des deux builds #240/#241 : même inventaire
canonique Playwright
`ea2c61a6cdd346c561f22e6e2fce50fa1dec9076233650829cfd22c9d64ac69e`,
exactement 629 identités et 200 fichiers ; même manifeste dist
des 86 chemins et SHA256 de chaque fichier, digest canonique
`18569fb0972a30e2ed1b0a252b14c20cada90b08fc2dbe8b9edd93e169ec16a0`.
Partition #241 scellée et recalculée
`693675edd2f0e2937296013a71677e823e9de2f7894629affbc7259d7f1184cf`,
égale plan prospectif exact (127/133/124/115/130). Aucun octet de
jeu n'est modifié par ce changement CI.

## 4. Conditions de passage et reparent .133+

- Conserver .130 publique vérifiée tant que l'arbre cumulatif .132
  et les cinq résultats ne sont pas intégralement qualifiés ; aucun
  déploiement partiel de .131/.132. La décision de publication relève
  de la racine et de l'autorisation de production, pas de cet audit.
- Attendre gate **629/629, 0 fail/skip/flaky**, avec les cinq preuves
  de même attempt, exact arbre/manifest/inventaire ; effectuer la
  recette de production intégrale (changement de politique CI)
  et vérification publique du manifeste/smokes. Aucune promotion
  depuis les ZIP incomplets #239/#240.
- Tout reparent .133+ doit garder les **sept blobs CI exacts** ci-dessus
  et le history blob 649f1ade (sauf changement futur explicitement
  revu et autorisé) ; les **65 tests de contrat CI** restent obligatoires
  et doivent passer. Vérifier par diff de tree et blob hashes lors
  de chaque reparent, puis nouvelle recette de l'inventaire réel
  complet du candidat, un worker/runner, pas de perte d'identité.
  Ne pas reporter des preuves d'une ancienne version sur une autre.
- Ne revendiquer un gain de temps réel qu'après la mesure du gate
  frais et comparaison explicite de durées équivalentes. Les calculs
  précédents restent des scénarios conditionnels, pas des SLA.

Cette branche ne contient que ce texte, sans logs/ZIP bruts, chemins
privés ni identifiants d'accès, sans changement de code, PR ou main.
