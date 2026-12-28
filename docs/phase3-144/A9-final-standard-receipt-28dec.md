# A9 — Reçu final navigateur standard (28 décembre)

**Verdict officiel : 787/787, 0 flaky, 0 skip, 0 fail.** [Run 52330224703](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703), vérification [job 161888463831](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703/job/161888463831).

## Exactitude et périmètre

- Candidat navigateur [ea92d79407598b27a99dd733517513ef3855d38f](https://github.com/FabienROSIER/Duskvarn/commit/ea92d79407598b27a99dd733517513ef3855d38f) : arbre `03dcb0df05204dae5f0f66707a6da07300857b86`, src `7cc9323fee368e676a13642b44811cea882a91ae`, tests `af1fe975c93956566b64ff56c5968063a05d2208`.
- Diagnostic [2bc57526fa5278a7634906706e11953391e3a1ac](https://github.com/FabienROSIER/Duskvarn/commit/2bc57526fa5278a7634906706e11953391e3a1ac), arbre `5ce0af11d3139af3baa075e58dda5dec34ee13e8`, seul parent ea92. Comparaison : une seule addition de workflow (168 lignes), pas de source, test ou asset modifié.
- Candidat final natif [231c4b25729df1952918c622ba87c4bc4ead7e75](https://github.com/FabienROSIER/Duskvarn/commit/231c4b25729df1952918c622ba87c4bc4ead7e75), arbre `ba42f938a6836597178202cc1293b531a861f2eb`, mêmes octets source (`7cc9323f…`) et spécifications navigateur standard/index (vérification directe git diff par orchestrateur, exit 0), unique différence fonctionnelle du périmètre de tests : adaptation du test natif `canonical-renderer-seam.test.ts`. **Ce run n'a pas 231c comme parent** : il qualifie les octets navigateur effectivement identiques, la recette native de 231c est séparée. Ne pas interpréter une comparaison GitHub en trois points entre branches divergentes comme un diff direct des arbres.

## Gate officiel

Build exact et inventaire job `161847082062` : **Total: 787 tests in 246 files** ; archive commune sha256 `27b72b2d0dc475240c4d629149ac3735d3d1fdc6b98aafa4e57516a8dd716a8d`.
Le workflow restaure le même build scellé sur cinq shards. Chaque lane confirme ses octets/partition. La fusion finale officielle refuse tout job non vert et recoupe l'inventaire, les preuves individuelles et les résultats fusionnés via `scripts/ci/pilot.py gate`.

| Shard | Job | Inventaire/passés | Durée navigateur (s) |
|---|---:|---:|---:|
| 1 | 161847439749 | 147/147 | 2004 |
| 2 | 161847439651 | 150/150 | 3946 |
| 3 | 161847439742 | 164/164 | 3863 |
| 4 | 161847439741 | 158/158 | 2123 |
| 5 | 161847439669 | 168/168 | 2332 |
| Total | 161888463831 | **787/787** | — |

Log littéral à 16:58:51 UTC : `Gate vert : 787/787, [147, 150, 164, 158, 168], durées navigateur [2004, 3946, 3863, 2123, 2332]s ; 0 flaky/skip/fail`. Dist vérifié : 101 fichiers, 787 tests inventoriés. Les six jobs build/shards et la vérification officielle sont success. Cette preuve est le navigateur Chromium réel, pas un résultat déduit du code ni une démonstration de plaisir humain.

## Artefacts originaux

| Nom | ID | SHA256 |
|---|---:|---|
| duskvarn-preuves-1 | [18069667623](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703/artifacts/18069667623) | `91d9df3bf6278dc81995fe3266be5e5f4310397f518c248db646b2eeafad1dd9` |
| duskvarn-result-1-3 | [18068759078](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703/artifacts/18068759078) | `88543f284f2252bbf300197d08b6f7271445035616dcb36c98fe0a26fe6ae78b` |
| duskvarn-result-1-5 | [18068725498](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703/artifacts/18068725498) | `55ed59c67b93bc511c8dc0c8d4a562536de79f1be30f1f07582946ed94c417b8` |
| duskvarn-result-1-2 | [18068284133](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703/artifacts/18068284133) | `bb2031ff7b78452d1f74730fc89b22aff3cea1350bc2300edf743d6807d3aa27` |
| duskvarn-result-1-1 | [18068230709](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703/artifacts/18068230709) | `11ac10ee0ec1185eb3e3e249b82df4d02bdd696f5f5b50e5933b7fabebc8a427` |
| duskvarn-result-1-4 | [18068025933](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703/artifacts/18068025933) | `3bbe964129ed5c4be548725cc01bba4a54979915a4a6c7755bc52b5583a9bc51` |
| duskvarn-build-1 | [18064337960](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703/artifacts/18064337960) | `24ea9aa9826f90bb4f1b62fbc6b1cd40de7b2c10af7671903fb65e35fc1e5822` |

Le résultat fusionné et les cinq preuves individuelles sont accessibles dans ces artefacts (rétention CI limitée). Deux anciennes matrices RED conservent leurs traces : [9044/52309120382](https://github.com/FabienROSIER/Duskvarn/actions/runs/52309120382), 774/786, et [cb105/52313844337](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337), 778/786 ; les corrections intermédiaires ont été qualifiées séparément. Le présent reçu ne les efface pas.

Aucune modification produit dans cette branche documentaire, aucune publication ni fusion de main. Le présent gate concerne la recette historique standard des 787 cas ; les autres modes, tests natifs, décisions de publication et H humains restent traités par l'orchestrateur.
