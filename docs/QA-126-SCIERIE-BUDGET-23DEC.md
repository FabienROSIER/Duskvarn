# Recette .126 — scierie, budget mesuré des gestes (23 décembre 2026)

Source de référence : 0e7980c4b80a63f9c01a0f76178de51b6f2a0316, arbre c4f5b1d39f8ea21eac26be2df8f5e76bd8817a99. Ce changement est **test-only**, sans modification de src, assets, workflow, consommation de matériaux ou état du jeu.

## Cause vérifiée
PR119 run 51322755151, shard 3 job 158550563688 : 175 passés, un timeout global 55 s au clic Camp, deux fois. Artifact 17663836450 (38 553 650 octets), SHA256 e6691c9e7233e6d855df402cfc18b010f44bf101a2770dd428e3c2ceef9f22f1 (identique au SHA publié par GitHub). Les deux archives traces :
- 3659aa4dfaf823b997f48e93ae3cf812fed13924.zip SHA256 2fc6fc9d6aa0b253af758fa115d10ea8f5571ec88945727961123821a7f42a06
- f86a707106b93cc0657e66a0afc8404a1174f90a.zip SHA256 b8f0e3f7a834a1e22356d2295649e707fded1a76e01a5073d376b4debfd722ed

Chronologie réelle de test.trace (ms par action) :

| Action | Essai 1 | Essai 2 |
|---|---:|---:|
| Continue | 1223 | 1390 |
| Build | 3508 | 3592 |
| Scierie | 3325 | 3348 |
| Rotate | 3283 | 3295 |
| Refus Place | 3330 | 3293 |
| Cancel | 3324 | 3327 |
| Pause | 3464 | 3458 |
| Retry | 3356 | 3394 |
| Vrai GLB | 2661 | 2698 |
| Resume | 3414 | 3173 |
| Rebuild | 3417 | 3189 |
| Scierie | 3321 | 3342 |
| Rotate | 3365 | 3320 |
| Place | 3416 | 3399 |
| Build-panel hidden | 753 | 749 |
| Craft | 3583 | 3485 |
| Camp (timeout global) | 1850 | 2099 |

Toutes les étapes les précédant, y compris les comparaisons des bâtiments, du sac et de la sauvegarde gelée, sont vertes. Le bouton Camp est visible, activé, stable; le budget global est consommé pendant le clic, alors qu'il reste encore des gestes et des contrôles métier. Ce n'est pas une preuve d'un défaut de clic du produit; la latence SwiftShader explique le timeout à ce stade. Ne pas supprimer les assertions.

## Budget mesuré et validation
- Local source exacte .126, 9 CPU, test original 55 s : PASS 37,8 s, 1 worker zéro retry. Limitation réelle à deux CPU via taskset, code inchangé : RED 56,5 s timeout global 55 s à Resume après retry, bouton visible et activé; trace SHA256 f2b5a560d81198e897cec79bb2de590ed1005657c343ebda322b3946d89c606e. Le poste contraint est plus lent que le runner CI, cohérent avec l'accumulation.
- Budget calibré : phase du refus au réessai/reprise 45 s (CI ~36 s), phase construction et production 35 s (CI ~18 s déjà consommées avant Camp, 3 clics restants à environ 3,6 s et contrôles individuels). Plafond global 80 s comme scénario tactile voisin; aucune augmentation des attentes individuelles (8 s par défaut et 14 s GLB inchangés), aucun geste forcé, aucun contournement de modèle. On conserve une capture obligatoire après les contrôles métier dans le budget global et un contrôle pageerror vide. Première tentative 3 CPU : les contrôles métier verts, phase1 40,911 s, phase2 timeout 35 s au screenshot, trace 068b0ecd48a66b7c49eda5cc376853a165c950618ffb63d4bc112c2deff1e460. La capture n'est pas une action métier, elle reste obligatoire dans le plafond global.
- Correctif final, 3 CPU, 1w0retry, vrai rendu: PASS ~1,3 min; trace SHA256 b978526184927e7ced34a27fce17850846efbe287c197cc9c185729158676b35; phase1 39,804 s; phase2 34,008 s; screenshot 2,600 s, contrôle pageerror vide.
- Validation des trois scénarios historiques, 1w0retry : PASS 25,5 s / 36,2 s / 7,9 s, durée rapport 72 635,3 ms, expected=3 unexpected=0 flaky=0 skipped=0. Reporter JSON adjacent SHA256 f38c51bc8613d94e9f4c38aafee79a1814f14f2844493d409d5d42e0323f0369. Image preuve PC réelle SHA256 54b14f5cb8d683e1dffb4e13bf4834cf85580e2e857b8c111d245273dd6436e2.
- Liste Playwright réelle: 546/180, toutes les identités exactes, seule metadata ligne121→131 du troisième cas (déplacement dû aux étapes). Canon SHA256 45fcd03246fe948ba2e49ce87dbb6baa91780ed220cf98e60d330f511814b7c6; sélection trois cas canon 317cae33a1f00b11cc4d7507f73db654a3f57b77274dba606b4f6e636dcaecc1, report_cases strict égal. Dist inchangé 76 fichiers canon 56fd3ee8742c7a71218364be9597dfded78e31dd50cd997408a864bcce677a15. Blob spec b4ac7727e3ef46750849a2c8d4d5b74f8064e96b.

Cette validation ciblée n'autorise pas de publication : recette 546/546 sans échec, skip ni flaky reste nécessaire. La lenteur du GPU logiciel du runner n'est pas une mesure de performance sur téléphone.
