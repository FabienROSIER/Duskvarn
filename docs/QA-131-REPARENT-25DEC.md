# Reparent exact de la .131 sur main .130 — 25 décembre 2026

**LAB uniquement.** Aucun déploiement, aucune fusion, aucun navigateur lancé localement. Le main .130 est fusionné, sa recette de production est distincte et n'est pas déclarée publique ici.

## Identités vérifiées via Git

- Parent main distant : `72de5a8a824fdcac04db37fafde3a6f0d0abb29a`, arbre `198ad6c9f05dbc20462a5e855ee6c83f9deb54b3`, parent .129 `770347086cb5279ba61ccead99b871efb752a9dc`.
- Staging .131 : `63eb7edec0d8e29abb77ce9571fc19f0d6626073`, arbre `e1d903bace76bf183263851c94ec51b96907975e`.
- Commit local testé : `70701c825de8d33deef089bf90109411dd08b3ef`, même arbre et seul parent main .130.
- Candidat distant réel : `35682c22d8cd8fd197cf87f9c374f2a3f42ab591` sur `lab/0.1.131-candidat-72de5a8-25dec`. Créé par GitHub avec cet arbre et ce parent uniques puis récupéré et vérifié par Git. `git diff --exit-code origin/reparent-131 HEAD` et `git diff --exit-code origin/staging-131 HEAD` exit 0. Tous les 1 954 chemins suivis sont identiques au staging, aucun blob source, test, art, version ou CI modifié. Le delta .130→.131 est de 63 chemins existant déjà dans le staging.

## Qualification CPU fraîche de l'arbre exact

Cloud dédié, CPUs 1–2 ; exit 0 du lot :
```
npm test
ℹ tests 1066
ℹ pass 1066
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 133530.072581

python -m unittest discover -s scripts/ci
Ran 60 tests in 4.745s
OK

npm run build
typecheck + Vite : exit 0, Vite 1.46s
(avertissement historique de taille chunk)

npx --no-install playwright test --list
Total: 620 tests in 199 files
```

Inventaire comparé au multiset .130 615/198 et staging .131 620/199. Les 615 identités historiques sont toutes conservées, les cinq nouvelles sont exclusivement `construction-window-wall-browser.spec.ts` (320, 844, 1280, carnet/réessai, secours/import) ; inventaire .131 byte-identique à celui du staging, SHA256 normalisé (titres + fichiers triés et LF final) `775b4f2f24106078701dae6c020bb5e498ffbee8681c956104d912136679a386`. Il ne s'agit pas de 620 parcours exécutés.

Vérification indépendante des 83 fichiers générés de `dist` contre le [manifeste de staging](proofs/candidat-131-lab-24dec/dist-manifest.json) : égalité de l'ensemble des chemins et SHA256 de chacun des 83 (aucun artefact manquant, en plus ou différent). Les dix parcours navigateur ciblés et essais lecteur précédent de l'arbre métier restent référencés dans les preuves antérieures : [natif](QA-131-CUMUL-FENETRE-NATIVE-24DEC.md), [navigateur](QA-131-CUMUL-FENETRE-BROWSER-24DEC.md), [lecteur .130](QA-131-LECTEUR-130-EXACT-24DEC.md), [staging](QA-131-STAGING-LAB-24DEC.md).

SHA256 des journaux bruts conservés localement :
- Natif : `309efc17f00db374138487312f449cc7598bb8e66285105301b1e49eb4e549f2`
- CI : `472474b89b470a9c7df624d1428bf564fe9156f40da4c8c13760e07baa23367d`
- Build : `f57623c145ea85413ba4e14564ad576625ecf6910fc667aaa2aec37874ae2c53`
- Inventaire : `f531d5e6eb04632df79276072ac48bf0f8567b7bebae8004bda9875a9b9c2097`

**Suite :** PR draft sur le candidat exact seulement et CI complète des 620 parcours. Fusion/publication conditionnées par vérification complète du candidat ET publication réelle .130, puis qualification et artefact de production .131. Cette preuve est sur une branche séparée, donc ne change pas l'arbre du candidat.
