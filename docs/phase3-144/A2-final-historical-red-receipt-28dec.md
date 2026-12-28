# A2 — Reçu indépendant historique RED du 28 décembre 2026

Ce reçu préserve le résultat original, non publiable, et ne représente pas la correction ultérieure. Aucune régression n'est ignorée. Révision diagnostique `34d43c9d84de9eb1aa5245e15c9017b10fc1af03`, arbre `75e5b6eb0299fd1b14467f04b77cb74540cee802`, source `186d0f04e3317ae5c8480a495323bdadeebc9fcc`, tests `1a8bb8d8efa21e0c28d6533e0f8e9ab1b9a13d98`. [Run52297571053](https://github.com/FabienROSIER/Duskvarn/actions/runs/52297571053), attempt 1. Build et garde de source exacts success. Les artefacts originaux (5 rapports et build scellé) sont matérialisés et leur SHA256 correspond aux métadonnées officielles. `pilot.py verify .` exit 0 : 101 fichiers dist, 764 tests inventoriés. Archive commune SHA256 `0d73e79f989f379e49bfb732efc6372c6976a8d5f93097623884f0cf6552192a` ; sceau `e8dcddcec6cbbbdcb01cd2d39455b293be06d1aac2813521f54aeecfd6d9b120`.

| Shard | Job | Artefact | Expected | Unexpected | Skip/flaky | SHA256 archive |
|---|---|---|---:|---:|---:|---|
|1|161736407984|18054400047|139|0|0/0|cbf4ea0d919553036d9ad3e6f90fde6b0faf94e0a56736f8df44e2e3e77a0a8e|
|2|161736408022|18054307178|152|1|0/0|2477934752608db64fb18857ef41e6a480bf2458d3e50327ecf2eb53cff863e2|
|3|161736408049|18052813251|157|0|0/0|b75a3ae3ef1a31edaea381c113a3a09c6b798f05937615f4e959d229e1a89cce|
|4|161736407979|18053293564|154|0|0/0|2ae714b179eedf0d11387f1ff5aafa76b2222e60fb14f0558dace325267b5762|
|5|161736407973|18055800483|158|3|0/0|a076ec3e189d1067021344dac4d1c926e0a35214313bb87eb9a54bc339c91537|
|Total|| |760|4|0/0|764 inventoriés|

Build artifact 18051975365 SHA256 `fc5f937760ee3745b10e91ff4b5978a00b66f514cbf24d4442b1b971feeb1919`. Shard2 et shard5 échouent; la garde officielle indépendante `python3 scripts/ci/pilot.py require-jobs --build success --shards failure` rend exit 1, `Gate CI refusé : jobs build/shards non verts : success/failure`. Le verify hébergé était en attente au dernier relevé, et n'est pas présenté comme vert.

## Quatre échecs précis (deux tentatives chacune)

- `tests/porte-battant-meubles.spec.ts:53`, 320×568, casier refusé au battant puis déplacement et pose légitime: `chooseCasier` ligne37 → `tap` ligne20, ratio1 attendu, `0.8636592626571655` reçu aux deux tentatives. Même ratio constaté par le chantier A3 ensuite; défaut déjà présent dans A2.
- `tests/foyer-allumage.spec.ts:7` : foyer-d’abord, sec et roche, tous trois ratio1 attendu, `0.9604334831237793` reçu aux deux tentatives. Les traces Playwright originales sont dans les rapports shard5.
- Les autres 760 cas, y compris les trois gardes historiques strictes de modèles héros précédemment rouges en A1 et maintenant vertes shard4, sont expected; aucun skipped/flaky.

Les preuves originales, y compris traces des deux tentatives et états d'erreur, restent attachées à leurs artefacts d'origine. Agent foyer/catalogue et orchestrateur informés. Correction ciblée et requalification ordonnées en amont d'A3; ne pas relâcher le ratio, retirer des tests, ni agréger les résultats rouges comme des verts. Ce document ne modifie ni le code, ni les tests, ni LAB/main.
