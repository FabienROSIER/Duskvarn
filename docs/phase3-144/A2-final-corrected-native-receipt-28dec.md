# A2 final corrigé — preuve native indépendante, 28 décembre 2026

Produit exact `13455dfee4e5357c04102f77c981e50c0330a3b6`, arbre `8ed9596e72dc1dba8a032332ca846800d119e836`, source `84619ced682bd20d9ca9c4c67dc9bbf4c1d8da63`, tests `1a8bb8d8efa21e0c28d6533e0f8e9ab1b9a13d98`. Aucun test ni logique altérés pour cette requalification. Le précédent reçu historique RED db1f958b reste traçable; ce reçu ne valide pas encore l'historique navigateur.

## Gate native officiel et reproduit indépendamment

[Run52312874189](https://github.com/FabienROSIER/Duskvarn/actions/runs/52312874189), diagnostic `e9e74c095dfa23d74853519a1048da65b6634cd2`, arbre `e46ce53a2d6b2cc69c3a2546229a71766d33d1fd`, seul parent produit exact. Manifest SHA256 `1bc8e0e53ae2b466797a543e22484963caa66d4077eab2d22200204e48d508f9`. Garde originale de 14 shards disjoints, 401 fichiers exactement, sans duplication. Job build-and-guards161787613197: 33+24+8 tests scripts, TSC et build standard + identifié, inventaire 764 tests / 240 fichiers. Toutes les tâches et l'agrégateur161797373327 sont success. Les 14 archives originales ont été matérialisées; SHA256 de chaque ZIP égale celle des métadonnées GitHub. Dans un checkout cloud exact du diagnostic et parent, la commande littérale `python3 diagnostics/a0-native-strict-partition/gate.py aggregate` exit 0, vérifie chaque preuve, log SHA, résumé unique, identité et partition complète. Sortie commune hébergée et indépendante : `{"exactNativeGate":true,"files":401,"totals":{"cancelled":0,"fail":0,"pass":2217,"skipped":0,"tests":2217,"todo":0}}`.

|Groupe|Fichiers|Pass|Artefact|SHA256 ZIP|SHA256 native.log|
|---|---:|---:|---:|---|---|
|native-1|113|608|18057841733|0f24af660cca4230b5b7dd218a243a49152743be3ac624d920baa0e46294eb6f|2cf7e8a4b20dbe42f5dbbf6c0c510345251f437ae304ca4232e6fde66fc893c9|
|native-2|113|639|18056119025|7bb2a9cee02153386f294ccab5656c5d835a3ef50c02a9db43ca53d2c8e4aa37|0eb1312e41ebf91d36d7dfdf9b7fcadaf093e585d938f9c0970e934651e6278d|
|native-3|113|581|18058670218|eb4c06d513c694be5c3ddb60155653e3042e9c04773343c57f1d0bc03373db1f|f48cc6b5849270b8418cb16db53eef2b1d59cf1bc03dfbe4e2b6267f0bb8b792|
|paid-1|10|84|18057877258|405d1034923e249e2f580add60e066ec90b5d76bf6090e8810f3c8fdf6e29d73|762458ac214cc767ffc1ff2420b872de1400a1106c75ef0baae5a0012ffd7e74|
|paid-10|5|8|18057518295|9ab25901494d26d4b271bb803d43a02d1224de6291c120a16d13abab9a5ffb28|741b329124a049d49c2377d4d7d2333b05c4bedb3219528210a5f72e71b66cef|
|paid-11|3|9|18057456602|13687299f6ee6dc8b9f8631df8a97c74dcbc9007d4d3d47fd551dbc9126c364f|76524a6aefb60bd3b91bbd92bf85af4b77718a2e62695c2afbc8c6d4a8caf31f|
|paid-2|10|98|18056659100|d90d3e3fbc4845b665a4a3855aa7108876a7c9aea1d00bfbb17838c90762f079|13f49bbddb1941396b1d38bdcb86f22b61292d81fa175dbc880b988d868cbd97|
|paid-3|9|55|18057934097|3a8a61473ef6d8f945f16af715c534ec993ecc6cd8624d4bd5dfa2e5b3819a7a|101ab1d72121a4099fe61b8371a3647a99d6057e18ce745fb432efe112ffc76c|
|paid-4|10|91|18059215580|fb5bc01583ff937b39f10d62a3fb67de976ce1d186a95fe17567471d070fc288|d0b249bb30efb6295b1145f324e79831da3e4441243f7a12184aa59454492f91|
|paid-5|5|14|18057981694|ef2607364405e843018a5f98d0c9756782d34ad11770b2c69d16474f80d93d4a|65820be65a342c42fc83a5bedb43882dcc837afec47846512659b8502df5441a|
|paid-6|6|19|18057074030|1bebe6cac96bdecaed4306dff8c0cd221030c56350ebf123c41f064040c66e10|868f3a7a671d84b13c0a56e8770014ec95455cf6e520f2c6e6f6fb4ece139b0d|
|paid-7|1|5|18056458291|9fdcc60a300a734aa9ce1641ad4e578b38b2bf0ed3934bf7e36ce9e9141341e6|16520606084c0f4c1a927ecb4f092bfcfe36f7019e040ea31e31b6ab3edbc143|
|paid-8|1|2|18058910115|74b4a5f82b9b190cc6747ce050c794e328547e23709f4f1b3d3a371b5c6ef117|2c61649cda6c9d715497d58a72f9393bae34004ff66ea29c4438f9113acd8480|
|paid-9|2|4|18056079237|30bad7376cd14ff17f9c3a746ccafe4577425775b22e04217419f88647f7b668|4f29680168f6fca96dc15e2b5e892cce78c172e397eee59ab58141a228fba179|

## Tentative locale interrompue (préservée, non comptée)

La tentative monolithique cloud initiale, même source, reporter TAP, 401 fichiers, a déclenché deux SIGKILL de processus de test (identified-massif-cape-preparation et identified-massif-cape-ui) sous forte pression mémoire (~1.2GB disponibles, aucun swap). Les cas observés réussis ne sont pas comptés comme preuve de gate complet. Arrêt explicite de cette seule tentative, exit130, log SHA256 `7b04c3f115be73163c59b379c5c6c624ec523df6ff6245dc46f523bbb74c2dae`. Le gate disjoint d'origine (concurrency1/2) est réexécuté sur le produit exact, résultats ci-dessus; aucun changement de seuil ni de test. Le gate historique complet [52308802055](https://github.com/FabienROSIER/Duskvarn/actions/runs/52308802055) est distinct et encore en cours lors de ce reçu. Aucun LAB/main/publish de ma part.
