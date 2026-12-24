# QA .129 — poche HUD (LAB, 24 décembre)

## Provenance et RED

- Candidat exact `64acf66a7b5ab596c239716fa05064c0ba99205d`, arbre `b837e0d8909ec223436976c133da8df19a14fa90`.
- PR 125, run 51584388648, job 159434614087, archive 17772700749 (152975711 octets, SHA-256 `7027d71df28595bb243c6d18eb082d68b8edd04af36d4182b25d65fba3ff87e6`). Archive vérifiée avant lecture, proof.json lie le même arbre au commit CI `0f1ca00f588d39bd04e9d7cadf899f400eee24c0`.
- Résultats réels : 1280×720 timeout 123292 ms puis 122889 ms (budget 120000 ms) ; 844×390 passée 73055 ms.
- Les deux traces montrent des appels successifs coûteux (assertion de viewport ≈1,1 s, évaluation locator ≈1,8 s). Les commandes et assertions terminées avant la dernière boucle passent : ouverture, sélection, refus, pause, stocks/bâtiments conservés, reprise et panneau visible.

| Phase (secondes depuis départ) | Essai 0 | Retry 1 |
|---|---:|---:|
| Contrôles ouverture | 18,1–36,0 | 18,6–36,4 |
| Contrôles après sélection | 53,1–70,9 | 53,6–71,4 |
| Contrôles après refus | 84,2–101,8 | 84,7–102,2 |
| Contrôles après reprise | dès 112,2 | dès 112,5 |

L'échéance globale interrompt la dernière boucle ; le retry résout `#place` visible avant l'interruption de son évaluation. Aucune assertion de géométrie ou de cible déjà exécutée n'échoue. Le constat est une accumulation de coût d'observation, pas la preuve d'une défaillance du bouton en jeu.

## Correction et GREEN

Commit de test seul `30d8de0d575b829a37ddf14e871ad34cff2ee580` (blob local testé et GitHub identiques : `eedfa51e84fd370a24b61638327ec11fdd2b27d6`). Regroupement de six cibles dans une évaluation du DOM avec IntersectionObserver (prédicat Playwright 1.66.1, ratio >0 et >1−1e−9) et vérification de leur présence unique. Chaque cible conserve les deux dimensions ≥44 px et les cinq points réels elementFromPoint. Les quatre phases, les autres tests, tous les clics/taps, les vérifications de recouvrement, de défilement, de refus et de conservation des stocks/bâtiments restent. Budget 120000 ms inchangé.

Exécution cloud : `npm run build` OK, puis Playwright avec CI=1, un seul worker, zéro retry, Chromium SwiftShader ; dossier de tests ciblé `tests/construction-hud-pocket.spec.ts`. Exit 0.

| Scénario | Statut | Durée | Retry |
|---|---|---:|---:|
| 1280×720 | passed | 44493 ms | 0 |
| 844×390 | passed | 28079 ms | 0 |

Agrégat JSON : `{"duration":76093.011,"expected":2,"skipped":0,"unexpected":0,"flaky":0}`.

Preuve ciblée uniquement ; le gate intégral reste à repasser sur le candidat cumulé. Aucun changement de runtime, de configuration ou de CI, aucune fusion ou publication.
