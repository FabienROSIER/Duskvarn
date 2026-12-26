# J6 LAB — casier au sol, accès direct corrigé (25 décembre)

Source `2ae80c5f0b420210ce23581d4c0ccac9eec41e1b` arbre `54087861a490a32c1480ad260a7fdcee81fd92c6` recalculé sur copie testée. Parent RED `bf2494a7278398e0eff65b47b703218fcd2ff842`, preuve [RED](CONSTRUCTION_J6_GROUND_CRATE_RED_25DEC.md), test exact inchangé blob `26fa0b9c68d9969a98593d0065480aeee7165ef2`. Seul fichier moteur modifié : `src/world.ts` blob `292692a0ae83a9ec628bc9c525e1974400b2120e`, +7/-2.

## Correction minimale

Garde partagée `directCrateAccess(s,b)` dans **transferCrate et withdrawCrate seulement**, conserve exactement `crateAccess` lorsque casier supporté. Lorsque casier au sol : appel uniquement si un vrai record J6 existe, joueur et casier sont sur Rivage. Le chemin sans J6 (et autres rives) conserve ses anciennes conditions. Garde déjà validée : dérive les plans J6 authentifiés, balaie le trajet natif actuel, refuse avant toute mutation. Aucun prix/cap/crate ledger/codec/epoch J5 modifié; pas d'élargissement à constructionPayment, scierieCratePayment, J5 quoteLocalSupply ni manage/remove (autres questions d'accès/transport à traiter séparément). 

## Qualification

- RED 2/5, trois erreurs attendues `true !== false`: retrait simple, multiple, dépôt traversaient la vraie dalle. 5/5 nouveaux GREEN, sans changer aucune assertion. **22/22** ciblés, y compris casier supporté, CAS natif, J5 et historique.
- Terrain seed42, casier payé au sol sans support, L fixe fixture synthétique mais codec et actions natifs réels. Quatre rayons bloqués sur landing:high-slab segments 9/18/10/13 depuis (-23,9.1), détour (-23.4,4.9) 4/4 libre. Tous trois gestes refusés en position bloquée, **carnet ET JSON State exacts**, aucun débit. Détour permet dépôt pierre−1, retrait simple bois+1 puis retrait multiple pierre+1/fibre+1; stock initial 55/57/59/0, final 56/57/60/0, casier vide; répétition sans effet. Sans J6 la même séquence garde comportement historique, ancien lecteur ordinaire roundtrip exact. Trace réelle jointe.
- Full native **1188/1188** = 1183 historiques + 5, aucun fail/skip/cancel, 219972.875 ms CPU0. CI 60/60, strict TS et Vite build exit0, 83 fichiers; 53 chemins hash exacts dont assets, 29 chunks JS renommés + index.html (garde runtime native compilée, J6 reste désactivé). Ancien lecteur .131 exact 4 blobs, v6–9, 16 permutations raw/backup, 0 écriture, preuve bit-identique à P1c.

| sortie | SHA256 |
|---|---|
| RED | 06e2a1e22b93664e8955af573d27bfa105e3adae71ec37a7ca37f5555e57d214 |
| ciblés | 59c13ef0316323dea6ff8e17739dca7f0ff56634e8dbec7efae9bef42a7c935e |
| full | c88fa07672c3ce415bff5d9c886a4e8331e682303c7fc72b0076d2f1b30510b4 |
| CI | 81994610a16a79a088ca26ec4cdd8c9bab6ab97749d58f2644436a3fd1c6d25e |
| typecheck | 459b5d10b23a18fa007fb51b8dd1281a38ed33a47d9642af476a41cbf529a820 |
| build | cb388cbc5a9ebb321828184004ae1643b7060b4cd58eac492a68a2c6f1b66a34 |
| ancien lecteur | 930437e1d9ff79294ba3ee3361b4d8d469d47a030cea7b49f10e6e56a355819f |

Aucun Chrome, aucune activation, aucun achat J6 ni production/main/version. Démontage casier vide au sol à travers dalle reproduit séparément; le transport local construction/J5/scierie doit distinguer accès joueur→atelier et atelier↔casier avant de modifier leur sémantique.
