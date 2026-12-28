# A6 — régression de placement de l'avis de refus natif, reçu exact

## Identité
Produit source-only [`277cdb9221206fce6e0f3158130f58cbf5a91490`](https://github.com/FabienROSIER/Duskvarn/commit/277cdb9221206fce6e0f3158130f58cbf5a91490) arbre `4f23ae6cf0f3d67924a6b0773a9eaed6030f5935`, seul parent `22ab1009c075d8a058127e79cb321e0e0e288c18`. Source `78086ab527c18833c1abb69dbe57647bfca4de6f`, tests inchangés `4311e98da75bcbfec0e5045cb027c7eb7ed08693`. Un fichier `src/main.ts`, blob `8d23bc26611d50fd163d9adfb89f054068824b60`, une ligne : 

```diff
- else if(!a6.choice.inspection.result.ok)feedback(a6.choice.inspection.result.why,false);
+ else if(!a6.choice.inspection.result.ok)feedback(a6.choice.inspection.result.why,false,true);
```

Aucun changement d'algorithme géométrique, de modèle, de validation d'appui, de paiement, de durée de l'avis, de priorité ou d'authentification du devis. Stale, modèle indisponible et vraie attente d'aperçu restent non-passifs. Aucun changement de test ni LAB/main.

## Cause et preuve RED
La recette historique [52309120382](https://github.com/FabienROSIER/Duskvarn/actions/runs/52309120382), shard3 job161775448468, artefact18059996704, rapporte deux échecs aux deux tentatives dans `passive-notice-placement.spec.ts` 1280×720 et 844×390 : `scene.dataset.passiveNoticeBounds` vide malgré l'avis natif visible « Il faut 3 bois · 1 fibre ». L'ancien parcours ordinaire appelait outcome(...,true) qui marquait l'avis passif ; la branche A6 de refus anticipé par inspection active appelait feedback(...,false), troisième argument omis, donc le cycle n'invoquait jamais la projection du héros et du vrai aperçu. La correction rétablit cette classification uniquement pour un refus de placement effectivement constaté, sans prétendre à une confirmation.

[RED exact22ab 52318584591](https://github.com/FabienROSIER/Duskvarn/actions/runs/52318584591), diagnostic `bce2912d10d06fe95a0345c0bb9ea4a364ef054a`, job161807165926 : 2/2 échecs d'origine reproduits, mêmes avis et vrais gestes, sans retry ; data:[] aux deux formats, focus place, controlHits=0, texte entier. Aucune relaxation des assertions.

## Preuve GREEN
[52318905427](https://github.com/FabienROSIER/Duskvarn/actions/runs/52318905427), diagnostic `9c09b2a5c40ff5c3d3965e80a83b2b325eeeee91` arbre `515cff861bb3066f95092bfe3c7f5fd4518c611b`, garde exact parent/source/tests ; build TypeScript/Vite réussis. 15/15 natifs existants (passive notice slot et winch), zéro fail/skip/cancel/todo, job161808270534. 5/5 navigateur réels : notice placement complète 3/3, J3 reprise 320×480 + refus ordinaire 1280×720 et 844×390, job161808269890 ; construction-rocher 2/2 sur 320×568 et 844×390, job161808270502. Strict full nested unique inventory, zéro skip/inattendu/flaky, résultat unique passed et retries=0.

Mesures exactes après la vraie action de refus :

| Format | Héros, y haut–bas | Véritable aperçu de mur, y haut–bas | Avis, y haut–bas | mode |
|---|---|---|---|---|
| 1280×720 | 257,520–414,371 | 404,678–491,399 | 503,399–535,399 | slot |
| 844×390 | 139,490–224,451 | 219,201–266,175 | 301,609–326 | slot |

Héros et aperçu présents dans les bornes de projection réelles ; aucune fausse projection ni substitution. Avis entier, modelHits=[] et controlHits=0, texte natif inchangé, focus place conservé. Les oracles géométriques/temporaires d'origine, le stock et les vrais modèles sont restés intacts. J3 historique reprise et avis calme restent validés.

| Artefact GitHub | SHA-256 API déclaré (non recalculé localement) |
|---|---|
| 18058898280 RED exact22ab | 208eedc9f3016cbbcc80b6b5b1e1e062b87b625200d515cef5ee8b1fb6b9263c |
| 18059733548 GREEN notice | ebfc69ebf56566a0cecaccf62adb72ec9e1335608b3f6e39de92a0e9e729df40 |
| 18059638449 GREEN old-refusal | c1e78dcb01a459cd433eb66a844e9642123472177cda26e1c9eb3af3f63f0c11 |
| 18059407530 GREEN native | 0dd866266fee0bc3e81773aff5a83afa529dfa918acb24c7bb319d5976a83c66 |

Qualification ciblée, à vérifier dans le produit cumulatif par l'orchestrateur ; aucune publication.
