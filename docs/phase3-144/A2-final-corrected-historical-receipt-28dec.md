# A2 final corrigé — gate historique complet vert, 28 décembre 2026

Produit exact `13455dfee4e5357c04102f77c981e50c0330a3b6`, arbre `8ed9596e72dc1dba8a032332ca846800d119e836`, code `84619ced682bd20d9ca9c4c67dc9bbf4c1d8da63`, tests `1a8bb8d8efa21e0c28d6533e0f8e9ab1b9a13d98`. Révision diagnostic seule `ab0e7dc24cdc91998062a7e6df0cb2d3a3b9a6b4`, arbre `de3775d1fb268ade8637d5cc9d516b8f0910f0ca`, seul parent produit et changement workflow isolé. [Run52308802055](https://github.com/FabienROSIER/Duskvarn/actions/runs/52308802055), attempt1, build161773856251 success, garde exacte source/tests et inventaire (764 tests, 240 fichiers) vérifiés. Les cinq jobs sont success ; verify officiel161802832168 success, CLI sort vert 14:39:56 UTC.

|Shard|Job|Artefact|Pass|Fail|Skip/flaky|SHA256 |
|---|---|---|---:|---:|---:|---|
|1|161774267921|18058846563|139|0|0/0|fc39cf6eb9a7c1904fa3dbfa6a908f4e4e9d41acfde174edc108cf044c4544d8|
|2|161774268055|18056699287|153|0|0/0|a71fe4db926bbcd79231095833f3afa5ba8feeaa6810076463ce576403e7471b|
|3|161774267979|18058397809|157|0|0/0|1cf959b886687d37310ba788ff8380d125f6256f8f3d3ec27868c8b8eb8a0e5f|
|4|161774267929|18057778647|154|0|0/0|8ba5c4e98c0c08493cd2f16fa8e6eb1dfe03762f7d6035b098419fbcd37093f6|
|5|161774267952|18057783183|161|0|0/0|1b5b8225fc1ca22649bab7b7d5834156ffc5d623d5206826e05a67a132d14396|
|Total|||764|0|0/0||

Build artifact 18055328591 SHA256 `49cbe643e71070bcec4bbd11d04f920690bacb15974c62bcc4dfa50a5229dcca`, archive commune `171f2491c592e25f5c099af8ca42f5e4d22d784222105f1774958ffd682fb06e`. Sceau `33425b6f1920b78ac4897cbb90d0a89bc76f51614ba22eb82d2fa126fb482f80`. Artefact fusionné officiel18059037510 SHA256 `a155142c4e6702657816e56cbf2e4b53bf1e33753d7d492ba8a3bf3288465a3c`; JSON officiel fusionné SHA256 `06ffa5ab797448385cb2b99934138aac013ef7ae0e5b0dd8c2dc36d3f668a4be` et HTML index non vide. 

## Vérification indépendante exacte

Les six archives et l'archive fusionnée officielles sont matérialisées, SHA256 vérifiés. Dans checkout cloud de la révision diagnostic exacte, avec vrais GITHUB_SHA, GITHUB_RUN_ID et GITHUB_RUN_ATTEMPT issus de preuves, `python3 scripts/ci/pilot.py require-jobs --build success --shards success` exit0. `python3 scripts/ci/pilot.py verify .` exit0 : 101 fichiers, 764 tests inventoriés. `python3 scripts/ci/pilot.py gate . pilot-results official-merged-evidence/results.json --build success --shards success --archive-sha 171f2491c592e25f5c099af8ca42f5e4d22d784222105f1774958ffd682fb06e --github-output /tmp/a2-corrected-hist-gate-output.txt` exit0, sortie identique à l'hébergé : **Gate vert : 764/764, [139, 153, 157, 154, 161], durées navigateur [1801, 2242, 2672, 2800, 2503]s ; 0 flaky/skip/fail.** Sceau sortie identique. Aucune simulation de provenance, aucun relâchement.

## Régressions causales requalifiées dans l'intégralité de la suite

- Casier 320×568, `porte-battant-meubles.spec.ts:53`, désormais passed attempt0 dans shard2; l'ancien cas 844×390 est également passed attempt0.
- Foyer-d'abord, sec, roche, `foyer-allumage.spec.ts:7` tous passed attempt0 shard5; toit-d'abord également passé.
- Toutes les autres gardes historiques, dont Pause héros, sont vertes. Les quatre échecs d'origine restent documentés dans [reçu RED](https://github.com/FabienROSIER/Duskvarn/blob/db1f958b72a8d9fe2f035f8a202052eb49e800f3/docs/phase3-144/A2-final-historical-red-receipt-28dec.md).

## Preuve native complémentaire du même produit exact

[Reçu natif](A2-final-corrected-native-receipt-28dec.md) : gate officiel52312874189 + reproduction indépendante, 401 fichiers uniques, **2217/2217** pass, 0 fail/skipped/cancelled/todo; builds standard et identifié, gardes33+24+8. Les deux gates complets vertes portent sur les mêmes arbres exacts de code/tests, prêts pour arbitrage d'intégration par l'orchestrateur. Aucun merge LAB/main ni publication effectués par ce sous-agent.
