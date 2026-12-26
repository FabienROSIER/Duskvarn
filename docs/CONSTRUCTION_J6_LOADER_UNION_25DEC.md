# J6 LAB — union exacte art/chargeurs D/L et B/H sur noyau natif (25 décembre)

Source `54ab36301addde562a9d15cde9a2231644e66319`, arbre `486521a8b86f4598674fa476df60307f06af7238` recalculé localement sur la copie exécutée. Parent `9d380f31149589ccfacceca9f2ddce2bfe44453b` (audit transport docs-only, descendant du noyau direct et CAS `e73aca385c8e4dbcdee9727d30c6297d619a8c2b`). Exactement 65 nouveaux chemins, **aucun remplacé** : 52 art/GLB final depuis `cf5a77ee611ff6393039d2c2af7440949df751de` (dont D/L final `271df59e1a36157198c6ed3b906b71822d1a0d17`), 13 chargeurs/tests/preuves exacts depuis `cfc230ef333bfef49759e62960ce3ca320e83c7e`. Tous les Git blob SHA, modes et tailles vérifiés, 6 237 882 octets. L'inventaire public machine-readable est joint. Contrats assembly, foundation-stack, mezzanine, detruire-maillage 4/4 blobs strictement identiques; dépendances lock .128→.131 uniquement changement de version de package entre source art et noyau, aucun lock modifié dans l'union.

## Provenance
- Prospective planche D/L `66c5e7ec…`, source Blender SHA256 `71497c5843b630d338b2d6f1db85fc6c23944cbc08800478be453a8909ad2f3a`; vrai GLB D/L 312380B SHA256 `e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67` blob c26dabd5ad8cb29efbf5ad8eef184cd7807455ed. 13 nœuds, modules P28 rigides, UV et atlas original.
- Prospective B/H `1d461714…`, source Blender SHA256 `5135629ecf999dbb2159b6ec01fe667c8372fae42dfef46486fa64fd038fd475`; vrai GLB B/H 481244B SHA256 `0d8f389af488ba0c31578959f3f50effd73b3197b41dc7c9968969d305b3629a` blob 05de249826c91d666c85bb8fad7b0266d3696d15. 10 nœuds P18 et B/H, 21 marches, studio/preuves auteur exactes. Les deux .blend, planches préalables, scripts et preuve de fabrication conservés. [D/L](../art/j6-fondations-mezzanine/da-dl/FABRICATION.md), [B/H](../art/j6-fondations-mezzanine/da-bh/FABRICATION.md).
- Chargeur D/L blob a269d52adb975a814d2d9cc8683582daeeffd683, B/H e35b47fee35e8f4ab2260a2f2a14b70fdb60e4f4, tests exacts 4e841ec323fe62c8a99be419b231dfda43152963/8482c2acdf0293cc387c2bba0f56a986e1252902. Aucun import main/render/runtime/State. Source art/chargeur et leurs preuves ne sont pas un paiement ni readiness native. La future première liaison authority restera D/L uniquement, B/H pas activé par ce cumul.

## Qualification
- Vrais chargeurs CPU Three GLTFLoader **9/9**, 9050.261 ms (les 5 D/L +4 B/H historiques exacts), taille/hash/meshes/atlas/matrices/identités/rigidité/projection/absence pack testés. Shim imageBitmap CPU authentifie PNG incorporé hash/dimensions; aucun décodage pixel navigateur ou WebGL revendiqué.
- Premier full **1195/1196, 1 échec process** sans assertion ni diagnostic: `tests/plancher-porteur-acces.test.ts` n'exécute pas ses 7 cas (le test file-level remplace 7 cas, donc 1196). Ce fichier historique source inchangé. Le rejouer isolément avec le même TMPDIR donne **7/7**, sans correction, cause process non établie. Échec initial conservé. Replay complet exact source, même inventaire `tests/*.test.ts`, reporter TAP et concurrency=1 sur CPU0 donne **1202/1202** (1193+9), tous 7 cas historiques numéros934–940 réussis, **0 fail/skip/cancel**, 210655.589 ms. Aucune assertion retirée.
- CI31+22+7=60/60, TS strict et Vite build exit0. Inventaire de l'ancien build direct/démontage avant union comparé au build actuel : **83/83 bit-identiques**, index-BJBW2ffL.js inchangé. Ancien lecteur .131 exact 4 blobs, v6–9, 16 permutations, 0 écriture, preuve bit-identique à P1c. TMPDIR workspace, jamais le PC utilisateur.

| sortie | SHA256 |
|---|---|
| chargeurs 9 | d9ccf53d22f956cd6560bdccb36c7a17c0fe351f190a4aa704c1af21bfe4e263 |
| full initial échec process | 4ad2f1934543c22b6f14b8d884e7431cbe67c3d1546f18efcd16f55eb6aeb896 |
| isolé 7/7 | d7dc1677eff115d2af1a4e0765252481cdbfe96433f578270f91b22f79a97ca5 |
| full replay | d913c97483d4a28185b4ca6a29bab49be57cdf87cb8f45875b44aae55ade7bea |
| CI | 0fb66aa6d381181b391f2699ad792f7ae38968e7e0a93e2a62de0af8f53477a4 |
| TS | 459b5d10b23a18fa007fb51b8dd1281a38ed33a47d9642af476a41cbf529a820 |
| Vite | 4760ec62e5610c821d0bcf98af0b1f0e686ae18deef297a7450ee8af2744b84c |
| ancien lecteur | 930437e1d9ff79294ba3ee3361b4d8d469d47a030cea7b49f10e6e56a355819f |
| build avant manifest exact | 951165ae4c5964dff534077fb560fd2e9f3d39671644c2a4d4613f8d1287f7ed |

Aucun Chrome/main/PR/version/production, pas de nouveau paiement ni runtime J6. Raccord D/L réel au CAS lecture seule distinct et test-first suivant.
