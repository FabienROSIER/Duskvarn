# A6 — Mur visible, centre au sol masqué : reçu causal et correctif (28 décembre)

## Exactitude et périmètre

Produit de référence isolé [22ab1009c075d8a058127e79cb321e0e0e288c18](https://github.com/FabienROSIER/Duskvarn/commit/22ab1009c075d8a058127e79cb321e0e0e288c18), arbre `38a5e8452f166974eb079bdc518aa4fbff8e66d6`, src `d1306b01e4ac18a8431774d7b4e288f8aa873b25`, tests `4311e98da75bcbfec0e5045cb027c7eb7ed08693`. Le lot ne change ni règle de paiement, ni géométrie, ni modèle, ni ticket/permission de construction. Il ne concerne que la preuve visuelle A6 du mur : l'action doit rester refusée si le vrai modèle n'est pas dessiné ou ne possède aucun point réellement exposé au joueur.

## RED conservé et cause démontrée

- Vieux cumul 9044 : [run 52309120382, shard 2](https://github.com/FabienROSIER/Duskvarn/actions/runs/52309120382), job `161775448538`, [artefact 18060685722](https://github.com/FabienROSIER/Duskvarn/actions/runs/52309120382/artifacts/18060685722), SHA256 `d16160134bd304b2d5fa98eee51069e84d1688d26b3ae3ff98d69a294128ebb8`. `tests/mur-browser.spec.ts:64`, ligne90 : second vrai toucher de pose après premier mur Rivage payé et réception GLB natif, bouton reste désactivé. Original + retry échouent. Stock après premier geste 5 bois/1 fibre (8/2 au départ), aucun deuxième paiement. Le scénario valide l'extension et affiche « Ancrage confirmé · extrémité n° 1 », `data-valid=true`.
- Cumul cb105 : [run 52313844337](https://github.com/FabienROSIER/Duskvarn/actions/runs/52313844337), shard2 job `161791485880`, 146/147, même RED ligne90 original + retry. Ce résultat n'est pas assimilé à une panne de chargement.
- Diagnostic causal [6a6eae29e57754530a1cadf808bd1d96c12350a6](https://github.com/FabienROSIER/Duskvarn/commit/6a6eae29e57754530a1cadf808bd1d96c12350a6), seul parent 22ab, uniquement fichiers de diagnostic/workflow. [Run 52321436051](https://github.com/FabienROSIER/Duskvarn/actions/runs/52321436051), job `161816932122`, [artefact 18059254611](https://github.com/FabienROSIER/Duskvarn/actions/runs/52321436051/artifacts/18059254611), SHA256 `b65fcf35a8e818d0af09bf81ca3fbf4ac6466fe28a2c8702b6ff36e2fd0dbcbe`. Deux vrais RED reproduits : build source exact avec observation passive du hit DOM, puis build diagnostic séparé instrumenté uniquement pour observer la callback et des rayons. Le vert de ce workflow signifie **reproduction causale du RED**, et non un produit vert.

Mesures brutes navigateur 320×568 (valeurs CSS px) :

| Observation | Valeur |
|---|---|
| Pose initiale payée | (-9,17,π/4) |
| Intention réelle d'extension après pose | (-7.1615223689149765,18.838477631085023,π/4), liée |
| État du modèle | `data-mur=blender`, `data-mur-preview=blender` après arrivée effective |
| Contrat de dessin exact | drawn=true, exact=true, seen=1, parts=1 |
| Boîte projetée réelle ancienne | x168.350870…–245.900434…, y241.881339…–331.294505… |
| Panneau de construction | x94–312, y284–560 |
| Centre au sol contrôlé par ancien garde | (207.125652…,299.761078…), topmost = build-panel, donc false |
| Rayon sur partie supérieure exposée | (187.738261…,264.234630…), topmost = canvas scene, intersection mesurée avec *la vraie mesh authentifiée du fantôme* au monde [-7.884956250423172,4.860195717784627,18.23100926489458] |

Le modèle n'était ni manquant ni incorrect. La pose native était valide, la callback réelle avait vu l'unique partie exigée avec les références/matrices exactes. Seul l'échantillon DOM arbitraire au sol était masqué, alors qu'une partie réellement rendue du même mur restait visible. Le test de série PC rapide a une cause distincte (geste avant RAF) et n'est pas corrigé ici.

## Candidate étroite

[Commit produit 7110f1e15aa16596a2ebe43a54c40237bea3e086](https://github.com/FabienROSIER/Duskvarn/commit/7110f1e15aa16596a2ebe43a54c40237bea3e086), arbre `0e6fa4806eb3e2ea725844828c16ba313d701431`, seul parent 22ab. Uniquement `src/render.ts` +32/-1, blob `d0925404c116ff784622b7efe0a8956bd5b5300b`, et `tests/mur-browser.spec.ts` +15/-0, blob `6d2266b66fffb89aae298f67f51087b3b2fcfccb`. L'ancien centre canvas reste prioritaire. En cas d'obstruction, uniquement l'unique `wallGhost` déjà authentifié : projection des limites de sa géométrie réelle, au plus 9 rayons (haut d'abord), topmost canvas *et* intersection du rayon avec la vraie mesh. Une boîte seule ne peut jamais admettre. Aucun autre modèle/mode/budget de construction modifié. Le contrat de dessin exact, propriétaire, ticket, modèle, état et pose demeure entier ; aucun fallback pour modèle absent, hors viewport ou entièrement masqué.

Le test historique conserve tous ses contrôles et gestes. Après réapparition du vrai GLB : preuve de visibilité de la partie, couverture opaque de tout le canvas, attente du bouton désactivé et de la disparition du témoin, vrai clavier E → aucun second débit, retrait de la couverture, témoin frais et second toucher réellement payé puis rotation/écart/jonction conservés. Le test d'occlusion n'est pas une nouvelle mécanique de jeu ; il n'est que DOM de test. L'inventaire historique garde le même nombre de cas dans cette tranche.

## GREEN strict (isolé)

[Run 52322885106](https://github.com/FabienROSIER/Duskvarn/actions/runs/52322885106), job `161821830184`, diagnostic workflow-only [62e2b119a76bd7642c8cc702e7e5ad832d24da32](https://github.com/FabienROSIER/Duskvarn/commit/62e2b119a76bd7642c8cc702e7e5ad832d24da32) seul parent 7110. Build/TSC vert. Natif 11/11 pass, fail0. Navigateur réel standard 11/11 : quatre cas historiques Mur et sept A6 assistance, un worker, retries0, forbid-only, exact gate JSON expected11/skipped0/unexpected0/flaky0, onze résultats uniques simples passés. Le cas portrait renforcé passe en 20,6s. [Artefact 18061557794](https://github.com/FabienROSIER/Duskvarn/actions/runs/52322885106/artifacts/18061557794), SHA256 `ad75eb50865c1172f046cfc5f066fe97b446f98dc7911f7fc9c50badff2c6f70`.

Le premier workflow de qualification [52322315405](https://github.com/FabienROSIER/Duskvarn/actions/runs/52322315405) a échoué avant build/test : checkout superficiel ne permettait pas HEAD^. Corrigé uniquement via fetch-depth2 ; aucune assertion retirée, aucun changement produit. Le build cloud local exact avait réussi mais le Chromium système était indisponible (binaire /usr/lib/chromium/chromium absent) ; la preuve est GH Actions réelle, pas un test local simulé.

Ces reçus valident cette tranche isolée seulement. Aucune publication, fusion MAIN ou LAB, ni playtest humain ; la consolidation cumulée reste soumise à ses propres gates exacts. Les artefacts de CI ont une durée de rétention, les commits et observations ci-dessus conservent leur traçabilité.
