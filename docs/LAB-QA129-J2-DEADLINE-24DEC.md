# LAB — QA .129 : échéance du parcours J2 sur PC

24 décembre 2026 — laboratoire isolé, sans intégration, sans PR, sans mise en production.

## Provenance

- Candidat exact : `64acf66a7b5ab596c239716fa05064c0ba99205d` (0.1.129), PR 125, run GitHub Actions `51584388648`, job `159434614087`.
- Artefact original `17772700749`, téléchargé avec le connecteur GitHub autorisé, SHA-256 `7027d71df28595bb243c6d18eb082d68b8edd04af36d4182b25d65fba3ff87e6`, vérifié sur l'archive.
- Traces imbriquées J2 initiale `resources/66cab1e307083f01ba0971a6e2a46107c010d840.zip` SHA-256 `920aceb29fdb99f584b1162e565e53740a75ba8fb6844659ecf8782a65f6c874`, et retry `resources/1a6a54548b9a1cfea1b013477ade2d3f18763eb4.zip` SHA-256 `d6b64262a3bb0429fa3b9c2b26324ca15fbe59a4eb53e5d8ed46d59296af18d5`.
- Correction test seule : `0376b91894c25932f58a4c197ee630bb7c2ae6e8` sur `lab/qa129-j2-desktop-lifecycle-24dec`, blob test `abb6457139e4f91a3d12125b337f1e67731933cc`.

## Échec CI réel (RED)

Les résultats d'origine sont `timedOut` à 120 002 ms, deux fois, dans le parcours PC 1280×720. Lecture croisée de `report.jsonl`, `test.trace` et de la trace navigateur `1-trace.trace` :

| Événement (temps depuis création du contexte) | Exécution initiale | Retry |
|---|---:|---:|
| Atteint le sol, distance au palier vérifiée | 96.987 s | 97.390 s |
| Suppression de rampe rendue, état `4\|1\|0` vérifié | 113.133 s | 113.551 s |
| Demande de démontage du palier | 115.861 s | 116.273 s |
| Début de clic de confirmation du palier | 118.599 s | 119.109 s |
| Fin du clic | non enregistrée, deadline | non enregistrée, deadline |
| 30 clics natifs déjà terminés (somme) | 76.131 s | 76.576 s |
| Médiane des clics terminés | 2.6075 s | 2.6315 s |
| 13 évaluations terminées (somme) | 8.041 s | 7.994 s |
| 4 captures (somme) | 6.742 s | 6.944 s |

La trace du retry résout le vrai bouton `data-confirm="yes"`, titre « Démontage possible », libellé de confirmation avec restitution de 7 bois, 3 pierre, 2 planches et 1 corde. Le clic est interrompu durant l'attente de visibilité, activation et stabilité par la deadline globale du test. La demande précédente est réussie. Aucune assertion métier n'échoue ; la restitution finale n'est cependant **pas prouvée par le RED**. Les formats tactiles d'origine passent 56.673 s (320×480), 94.500 s (844×390).

## Correction minimale

Dans `tests/construction-j2-browser.spec.ts`, budget individuel du parcours complet PC : 180 s, tactile inchangé 120 s. Mêmes délais d'action et d'assertion, mêmes commandes physiques, déplacements, contrôles et captures. Les lectures répétées du carnet sur une même transaction stable sont remplacées par un seul instantané (annulation, achat palier, achat rampe, remboursement final et fermeture de choix tactile). On conserve les 98 occurrences de `expect(` du fichier et les six tests d'origine. Ne pas modifier le produit ni la configuration Playwright / CI / nombre de retries.

Trois lectures précédant la confirmation sont économisées sur PC (environ 1.8 s d'après les traces). Le clic terminal et une lecture de carnet demanderaient encore environ 3.4 s à partir de 118.6–119.1 s : l'économie seule ne garantit pas la fin avant 120 s. La marge de 180 s est donc bornée et réservée à ce long parcours, sans relaxer les vérifications intermédiaires.

## Preuve navigateur cloud (GREEN)

Source extraite de l'archive du candidat exact, SHA-256 `4fe2852ac01ecc0a9d77f4b96009066f0094b7a1fd9b22cceef67a79fc329795`. Blob d'origine `0cf4ba08fe8ea50d156d4ba3f06fd187da3ab9a4` vérifié avant substitution ; nouveau blob identique au commit LAB. Dist copié du build candidat sans modification du runtime, SHA-256 index.html `6b45dec65fffac3cf05b27ca4253cbfded9aaaa5da69759df35016909c2ed406`.

Commande :
```sh
FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium DUSK_TEST_PORT=54914 \
PLAYWRIGHT_JSON_OUTPUT_NAME=j2-green.json npm run e2e -- --workers=1 --retries=0 --reporter=list,json tests/construction-j2-browser.spec.ts
```

| Test original | Durée JSON ms | Statut | Retry |
|---|---:|---|---:|
| J2 actual 060 placement, linked ramp, ascent and reload 1280×720 | 83407 | passed | 0 |
| Idem 320×480 | 40017 | passed | 0 |
| Idem 844×390 | 73908 | passed | 0 |
| J2 restored near missing real GLB preserves original, distinct retry mounts exact saved parts | 8006 | passed | 0 |
| J2 first purchase with failed GLB cannot debit or leave invisible obstacle, retry then exact paid kit | 28039 | passed | 0 |
| J2 famille structure unique : passage clavier vers casier P1 et mur, annulation sans paiement | 23958 | passed | 0 |

Stats du reporter JSON d'origine : `{"startTime":"2026-12-24T13:40:12.620Z","duration":261129.336,"expected":6,"skipped":0,"unexpected":0,"flaky":0}`. Exit code 0, un worker, 6/6 à la première tentative ; aucun test supprimé.

SHA-256 du rapport Playwright JSON d'origine `c799d5e9f331108d8659fcdf022d1345badc9617b154a0b7bc02b97b663fd547` (9 655 octets) ; journal texte `5d1468e5df471aa569401e00eab1e71980e1a82c5ee49e0a96e8ae5bb7ddf163` (1 894 octets). Archives volumineuses non recopiées dans le dépôt. Le navigateur a été libéré après achèvement.

**Limite :** cette preuve ciblée valide le comportement et les transactions de J2 sur le candidat .129 avec correction test-only. Elle n'est ni un nouveau gate global GitHub, ni une garantie de temps d'exécution de ce gate ; la CI complète reste à rejouer sur une éventuelle intégration autorisée.
