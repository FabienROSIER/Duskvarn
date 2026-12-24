# Candidat .129 — provenance et qualification locale LAB (24/12)

**Non publié, pas de PR ni de CI distante lancée.** Parent direct unique `c3ea1890adba3c5bd9b5f960db8879bed58b22af` (main .128 fusionné, arbre `62b904bb7740227236a31c9ca55ff19acbae3e45`, exactement celui de `7beb01362ae2311dd6353bb05602e03bf9d6cde0`). Au moment du reparent, la .127 est dernière publication vérifiée et la production .128 est distincte en cours de qualification publique. Aucun lien .129 ni GO de diffusion. Le stage source `2cbc78463e968a38fae0f5d6d4c866ad31d522e5` est rattaché à ce même parent avec arbre **strictement identique** au dernier candidat J5 testé `82402739b1c56f3191dd713dc2ea38760b60e5cf`, arbre `b2745f4c2c1d47dfa56d975f2b28e29c1b3757b7`. Diff zéro vérifié. Le candidat versionné repart de cet arbre, parent direct également c3ea (aucun parent de fusion additionnel). Changements après stage : deux fichiers de version package/lock seulement, CHANGELOG/ROADMAP/TODOLIST/GDD, cette fiche et son manifeste local/inventaire/résumés. Tous les chemins source, tests, scripts, index HTML source, assets Blender, dépendances, configuration et politiques CI sont autrement identiques au dernier arbre J5 validé. Aucune tranche J6/notice pure/DA/Massif.

## Provenance vérifiable des preuves ciblées (commits antérieurs)

| Lot | Commit runtime seul réellement testé | Preuve distante documentaire | Scope observé |
|---|---|---|---|
| J2 reparent | `63dba3f4f84da80c607fe8536a752508e1f83449` | [bdf06f48](https://github.com/FabienROSIER/Duskvarn/blob/bdf06f48b58b24a0dbb6730cdc3965c6dbde975a/docs/CONSTRUCTION_J2_REPARENT_129_24DEC.md) | 5 ciblés (3 J2 dimensions + historique lecture/déplacement) |
| J3 intégré UI | `12e482610833180fdc2dccb860776ef14bcd1574` | [bc831caa](https://github.com/FabienROSIER/Duskvarn/blob/bc831caaa190c5a887270fb5f549babb94756756/docs/QA-J3-REPARENT-129-UI-GREEN-24DEC.md) | 5 ciblés (achat/rampe/extension/reprise/refus) |
| J2/J3/HUD | `b0e475ff94584a5b3d9b7a927a3dbe3af11e7467` | [d9f9c621](https://github.com/FabienROSIER/Duskvarn/blob/d9f9c621d9c6f2f034821810cadd378ecd62794f/docs/LAB-CONSTRUCTION-HUD-POCKET-24DEC.md) | 10 ciblés (HUD2, J2 gardes3, J3 renderer5) |
| J4 couvert | `dd600d623d1f87c758911884b35893ca7fc10836` | [835d9219](https://github.com/FabienROSIER/Duskvarn/blob/835d9219ec5c1b87bfae8e5c99f1a9dc7400d0a9/docs/QA-J4-REPARENT-129-GREEN-24DEC.md) | 7 ciblés (ancrage/transport et réel chronométrage), lecteur exact b0e |
| J5 local + epoch + pied du carnet | `82402739b1c56f3191dd713dc2ea38760b60e5cf` | [857a063e](https://github.com/FabienROSIER/Duskvarn/blob/857a063e83d4d5b2ff2234a0ec19c4a301e4c33f/docs/CONSTRUCTION_J5_REPARENT_129_24DEC.md) | 8 ciblés, lecteur exact 46e/dd600 8/8 + forgeries, RED/ GREEN ABA natif |

Ces preuves sont des références à leurs commits exacts, pas une somme prétendument exécutée sur le candidat .129 versionné. Elles attestent gestes réels Cloud Chromium, non appareil physique. Ni ancienne preuve ni capture n'est copiée sous une nouvelle identité.

## Contrôles locaux exacts du candidat versionné

- **971/971 natifs**, **60/60 CI Python** (31+22+7), typecheck et build Vite verts. [Résumé natif](proofs/candidat-129-lab-24dec/native-summary.log), [build](proofs/candidat-129-lab-24dec/build-summary.log).
- `playwright test --list` version 0.1.129 : **612 identités, 197 fichiers**; comparaison multiensemble des identités `fichier › titre complet` (lignes/colonnes ignorées) avec l'inventaire exact 7beb/.128 : **583/583 conservées, 0 perdue, 29 supplémentaires**. [Identités nouvelles](proofs/candidat-129-lab-24dec/e2e-added.txt), [hashes inventaires canoniques](proofs/candidat-129-lab-24dec/verification.json). Pas de nouveaux tests supprimant les gestes historiques.
- Manifeste dist local SHA-256 [82 fichiers ordinaires](proofs/candidat-129-lab-24dec/dist-manifest.json). Comparé au dist de source 824 version .128 (même runtime compilé) : mêmes 82 chemins, 81 fichiers bit-identiques, seul `index.html` diffère à cause du marqueur de version injecté par le plugin Vite inchangé. Index HTML source intact. Pas une preuve de manifeste Pages public. Aucune mise en production ni consultation de page publique .129.
- Anciennes preuves de carnets J2/J3/J4 et transactions J5 reprises comme preuves sur ancêtres exacts ; aucune réécriture du moteur/lecteur de sauvegarde dans ce reparent/version.

## Reste à faire

Revue des changements, qualification complète **612** identités sur arbre exact sans relance/échec/skip/flaky, éventuelle PR de préqualification uniquement à décision explicite ; après autorisation de fusion, production intégrale et contrôle du manifeste SHA de la vraie page et smokes publics. Ne pas traiter la présence d'un manifeste local comme un déploiement. Aucun nouveau Chrome lancé lors de ce reparent (version/documentation seulement). Les sections des historiques antérieurs demeurent telles qu'archivées; ce document décrit le statut au moment précis du candidat LAB .129.
