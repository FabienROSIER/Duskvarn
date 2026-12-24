# RED navigateur causal — attente erronée du geste en secours
Source f56b4bd8d833bdc53363720d0477dc9ccaa48def, proof parent e645c3b50f7f5f5ef38efc69ab37edae727e02a0, exact dist86. Chromium cloud mono worker retry0/maxfail1, 1 rouge en 14,572s, deux non lancés. Pas de modification produit ni relance avant diagnostic.

[Image originale extraite de la trace](proofs/pic-cape-strict-132-browser-red-24dec/apres-vrai-miner.jpeg), [observations exactes](proofs/pic-cape-strict-132-browser-red-24dec/observations.json). Vrai bouton Miner actif, tap de #gather à 8355,611ms ; snapshot après à 9476,904ms : geste pickup, Pic secours et non visible, Cape secours, deux statuts indisponible. Frame screencast originale 9484,064ms, montre +3 pierre et Pierre3, personne sans outil. Le test attendait mine, et après cette attente impossible reçoit none (geste terminé). Les vérifications Pause/stock sauvegardé/relance n'ont pas été atteintes dans ce RED : **pas de prétention de validation des octets sauvegardés avant le retest**. Le HUD et le retour +3 confirment action/rendement visibles.

Cause vérifiée source parent 3e6a06e8 render.ts:2083 et f56 render.ts:2084 identiques :
```ts
pending={kind:kind==='mine'&&!hero?.hasPic?'pickup':kind,...}
```
Le vrai garde historique `tests/pic-carrier.spec.ts:91–104` exige justement pickup, Pic non visible et rendement3 quand GLB refusé. Le comportement observé est donc celui attendu, **le nouveau test est erroné**, pas un défaut runtime constaté. Correction autorisée d'une assertion mine→pickup, conserver tap réel, bouton Miner, +3 stock et absence Pic, Pause, retry et octets sauvegardés, aucun délai augmenté.

SHA256 trace zip originale ec1dbbcbf93013596e93f4086194159b058505709b42a61eba325038645720fb (non publiée dans son intégralité, chemins locaux), raw JSON 6b7106e8b914d1eca3ff1ee6301fda5fcf4396694f183acd69b69f793a74ab4c. Image synthétique originale et observations extraites, pas de données personnelles. Aucun 3/3 revendiqué.
