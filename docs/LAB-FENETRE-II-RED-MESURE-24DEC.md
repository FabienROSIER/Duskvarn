# LAB fenêtre II : RED natif mesuré, avant toute implémentation

Parent runtime exact .131 staging `63eb7edec0d8e29abb77ce9571fc19f0d6626073`, blob world `5859a0121bd94f5b4ac48671f0a3c95a322c4dbe`. Cloud isolé, CPU1–2, tests hors inventaire actuel; aucun navigateur/CI/runtime modifié.

| Source | Résultat | Durée | SHA256 journal brut |
|---|---|---:|---|
| 9e80d5671c498e2f628eb92776fe536046b4ff0d, blob efba722342e25b68f68b77ca3da82e6770b9ca34 | 0/14, 14 RED | 1113.465443 ms | 69efd8da4759bcc6ccf46b083b2f0671bee06b5234b0a91d30d2ab8e8cba824b |
| f78124bd83dbc594532ec36b6b2a6fde157a8e98, blob 245ce7c7b6ccb84e4ac1eb5ec65fb56801ee241e | 0/16, 16 RED | 1795.448918 ms | c7cf09b88e6be9515d1988da2dec56a896edffcdcebcbf074105248109de8962 |

Commande `taskset -c 1,2 node --experimental-strip-types --test --test-concurrency=1 tests/prospective/window-ii-native.ts`, exit 1. Chaque premier échec : **Opération indisponible.** dans la fonction d'upgrade (action future non reconnue). Aucune erreur syntaxe/fixture avant ce point. Les emplacements payés I et les témoins natifs préalables ont été exécutés, pas les assertions suivant l'upgrade. Les deux ajouts recherchent quatre sites générés de murs natifs payés de part et d'autre du seuil angulaire 0,58, et un vrai feu/toit prioritaire au Goulet avec un témoin relief natif. Ces préconditions passent jusqu'à l'upgrade. Aucun faux résultat en aval, aucun skip, cancel ou todo. L'ancien lecteur reste à mesurer seulement après génération de véritables carnets II.

Design V2 `9495224c9ed483fbd25aa9d4d45f56dae24ed6a3`. Tranche native future distincte du lot art, UI/asset non intégrés ici, garde stricte temporaire jusqu'au vrai montage.
