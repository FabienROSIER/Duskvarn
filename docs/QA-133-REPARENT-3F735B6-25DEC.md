# .133 — reparent exact sur main .132, preuve CPU fraîche (25 décembre 2026)

**LAB, candidat seulement.** La .132 est fusionnée dans main, mais sa
qualification de production et la vérification HTTP/smokes publiques
sont des prérequis avant toute fusion .133. Cette note ne constitue
ni un gate navigateur global .133, ni une autorisation de publication.

## Provenance vérifiée avant création

Main réel `3f735b66011045cb0567d4f4181819d18842ddda`, parent unique
`33960a41c6022fc7457a3ef4737a17d18903adc8`, arbre
`cdbd805b867e4f7da7be6f80377836c42cba67f0` identique à la tête
qualifiée PR129 `7888007396f32f27cbaa6aee35c859fd5a3735a9`.
Gate PR129 [160076260526](https://github.com/FabienROSIER/Duskvarn/actions/runs/51774494466/job/160076260526)
629/629, aucun fail/skip/flaky. Ref main vérifiée avant calcul et
immédiatement avant création du candidat.

Staging corrigé .133 `5b7618b003a296fc2659d1429b785517d2b66033`,
arbre `a1af212de05c721fd21b4c17d547d84292bb1cde`.
Overlay : conserver staging, rétablir les sept preuves .132
historiques manquantes et les sept blobs de la CI cinq lots ; history
déjà identique. Les 2008 chemins de main sont tous présents, aucune
suppression/renommage et aucun mode existant changé. 223 ajouts et
16 modifications légitimes depuis main, 2231 chemins exacts.
Source, assets, tests du staging .133, son correctif aide et ses
preuves restent identiques hors CI. Versions package, lock et
root lock = 0.1.133 ; après retrait des trois champs version,
manifests/dependencies strictement identiques .132/.133.
Correctif historique `tests/construction-aide.spec.ts` blob
`7aab71823b331c480796fba9c0b9e24773bb4d86` gardé.

Anciennes preuves restaurées (tous mode100644) :

| Chemin | Blob |
|---|---|
| docs/QA-131-AIDE-PORTRAIT-GREEN-25DEC.md | 1a3b0ebd11b84e68d3434125e03480ae8ff0ec2d |
| docs/QA-131-AIDE-PORTRAIT-RED-25DEC.md | 0a36f95b0c0916d15d83e6ff4e2787b32e56b724 |
| docs/QA-132-AIDE-CARRY-25DEC.md | dfbe56d1680b8590ace518afe7df611284cdb025 |
| docs/proofs/qa-131-aide-portrait-25dec/browser-crash.redacted.json | a39fefc6d85acbd4006b25221cd22b11a287cea8 |
| docs/proofs/qa-131-aide-portrait-25dec/browser-crash.redacted.log | edaea1fbe77933201be9eee8024abc80c56b5b7e |
| docs/proofs/qa-131-aide-portrait-25dec/browser-green.log | af3258597fa22ae1f5c1e43fffcc5112a8e27aed |
| docs/proofs/qa-131-aide-portrait-25dec/browser-green.redacted.json | 0e715fdaa298cc1acf230a722bea297d9d2db4dd |

Sept fichiers CI exacts de main conservés :

| Chemin | Blob |
|---|---|
| .github/workflows/validate.yml | 7b64685dccfe72738315eed7843f6f27dc1f5fe1 |
| scripts/ci/planner.py | 083db859b05c33b81e53a79d089b0ab146f8438a |
| scripts/ci/pilot.py | f673f3f1941193b1010a4134b8d7893b0cb7afd6 |
| scripts/ci/promote.py | 5fcf9da32c834b81015b3ba694abb484442adc59 |
| scripts/ci/test_planner.py | 07a4349b8d01e2c77e59dee372f10595e2ac8562 |
| scripts/ci/test_pilot.py | 376d65dee56dcb38a5eb2ea1109586629ef17ac4 |
| scripts/ci/test_promote.py | a9d64f43c67469958521a18d95ea4f76ea73df31 |
| scripts/ci/history.json (inchangé) | 649f1ade80eb151ad989df9f7c9b6056c3eb0bca |

Candidat [4d2c0e04fc9272a0d5b5a563f20693741d0e5ab3](https://github.com/FabienROSIER/Duskvarn/commit/4d2c0e04fc9272a0d5b5a563f20693741d0e5ab3),
branche `lab/0.1.133-candidat-3f735b6-25dec`,
parent unique main ci-dessus ; arbre
`6bbe22bc935bc28a1f804bfeaf574b9ae541cb1d` (précalcul, GitHub tree
API et contrôle local identiques). API ref/commit et arbre récursif
non tronqué : **2231/2231 blobs, chemins et modes identiques** aux
octets locaux vérifiés avant puis après tous les gates. Aucun changement
source post-test. Copie légère isolée, cloud CPU4, dépendances existantes
immuables, pas d'ordinateur personnel, aucun navigateur lancé.
Cette note est sur une branche documentaire séparée pour préserver
l'arbre candidat exact.

## Gates frais

- Natif complet `npm test` : **1132/1132**, 0 fail/cancel/skip/todo,
  153864.951141 ms.
- CI : pilot 33/33, promote 24/24, planner 8/8, **65/65**.
- `npm run build` typecheck + Vite exit0, Vite 1.26 s, avertissements
  historiques de chunk uniquement non bloquants.
- Inventaire Playwright JSON via `--list --forbid-only` :
  **634/201**, canonical SHA256
  `d44f92e4aed18a3ece1a92328e9b4acb917ccd246496c69fa762c7a34337c39a`,
  égal au staging corrigé. Plan cinq lots déterministe
  `4db5074f0adba857a3c8bf81c2cf8d7be5df284180b7771413f32c84b3c78ab4`,
  cas 113/130/127/129/135, fichiers 40/40/40/40/41, estimations
  1994222/1994215/1994122/1993674/1993632 ms. Ces estimations
  ne sont pas des temps mesurés, listing ≠ recette Chrome.
- Dist : **86/86 chemins et SHA256 identiques** au manifeste scellé
  de staging .133, 48 GLB, digest canonique
  `0464efab949623459170d4a6d0e1e339bbb61eef8b39d424084c73cb3c848aa6`.
- Vrai lecteur ancien .131 séparé (source historique contrôlée par
  le test standalone) : régénération fraîche depuis le candidat
  21/21, huit fixtures v6-v9 exactement égales en SHA256 au fichier
  historique `docs/proofs/visual-reserve-cumul-132-25dec/reader-fixture-SHA256SUMS.txt`.
  Lecteur ancien 4/4, huit permutations principal/secours,
  0 fail/cancel/skip/todo ; aucun carnet réel utilisé.

SHA256 des sorties locales (fichiers bruts non publiés) :

| Sortie | SHA256 |
|---|---|
| natifs | e71c0618be34b4084a7ec0b5e2f85694acc91595c6c02c775948b1af52ac066c |
| CI pilot | ae737c80df97c6c85578ea7fd8ad665a8da1b1da55d5d581c5251d93dd25445a |
| CI promote | 2061fd933ff46af0d03f3ec8c5584c791b0156a675d9f9047572abca3b6c0f93 |
| CI planner | 133449d6f429f0588126e0403937f271f33f90517460d5c4b39d69c2eeda0f25 |
| build | 8c8fc0169467baf2635ac90bf81f2dbaeb98d0b216ab8456817ee2f39d52f259 |
| inventaire brut JSON | 4dc20ee7e36f28ec5bd3e2f6de841f69bde9767ce8caff4e8731ef23b4e91d5f |
| inventaire stderr | 5e1005c011c2ea7429a427f8bf4d8fdc1a561a461be6894d38b934ce3a01c554 |
| génération lecteur fixtures | 1ff4907016845e3e5f47e8970f35be1c4703a2baa3d9614eb9174456fc027d27 |
| ancien lecteur | 0337d2066382575db4adcb6b27afed5e2a7ab081af8aaf136f1ffd451503386b |

## NO GO production avant preuve

Aucune nouvelle PR/CI créée par cette tâche, aucun merge main. Le
coordinateur peut ouvrir la PR LAB en parallèle de la production .132,
mais la .133 exige sa propre qualification fraîche 634/634, cinq lots,
0 fail/skip/flaky, identité et manifestes exacts, puis **.132 réellement
publique et vérifiée**, autorisation et recette de production .133
avant publication. Ne jamais réutiliser les preuves de l'ancienne
recette ou d'un autre attempt. Les mêmes sept CI+history, original
correctif aide et preuves historiques doivent encore être propagés
dans .134+, sur le vrai parent futur.
