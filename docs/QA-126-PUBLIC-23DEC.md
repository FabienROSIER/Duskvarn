# .126 — Publication réellement vérifiée le 23 décembre 2026 à 19 h 50 (CET)

**Version jouable :** [0.1.126](https://fabienrosier.github.io/Duskvarn/?v=a0edd6e4).

- Commit public `a0edd6e4d46b4ff7773d3cdbf0039c88216a018d`, arbre `3c6f9ce8303334398688328b82c2fac9ce2d563d`, parent public .113 `62bbfaff66c7ad6939853b342275c73653631b29`.
- [PR121](https://github.com/FabienROSIER/Duskvarn/pull/121), [qualification #221](https://github.com/FabienROSIER/Duskvarn/actions/runs/51390640849) : 546/546 [182, 200, 164], durées [2476, 2121, 1785] s, zéro flaky/skip/fail ; 734 tests natifs, 60 contrôles CI.
- [Production #222](https://github.com/FabienROSIER/Duskvarn/actions/runs/51401748168), commit et arbre exacts. La promotion rapide a refusé correctement la nouvelle politique (tests/workflow modifiés) ; build, trois shards et gate complets.
- [Gate 158851819850](https://github.com/FabienROSIER/Duskvarn/actions/runs/51401748168/job/158851819850), 18:44:36 UTC : 546/546 [182, 200, 164], durées navigateur [1637, 1681, 2341] s, zéro flaky/skip/fail. Ces durées réelles ne prouvent pas à elles seules la causalité du gain.
- [Préparation Pages 158852192961](https://github.com/FabienROSIER/Duskvarn/actions/runs/51401748168/job/158852192961) : 76 fichiers dist + build.txt, soit 77 chemins au manifeste ; artifact 17694899378. Le manifeste ne s’inclut pas lui-même.
- [Déploiement 158852441941](https://github.com/FabienROSIER/Duskvarn/actions/runs/51401748168/job/158852441941), succès à 18:45:28 UTC, `pages_build_version=a0edd6e4d46b4ff7773d3cdbf0039c88216a018d`.

## Octets réellement servis

`build.txt` HTTP exact (commit ci-dessus) et HTML 0.1.126. Le manifeste réellement téléchargé depuis Pages est byte-identique à celui extrait de la CI ; SHA-256 `8b67e23e2c15bd59e84600f87446ff0e749bd5c9979a01c8d3e386243a6c857e`. [SHA256SUMS exact](proofs/release-126-public/SHA256SUMS). Les 77 fichiers manifestés ont été réellement téléchargés et contrôlés : **77/77 conformes**, 8 789 907 octets hors manifeste. Recontrôle local indépendant de l’archive réellement téléchargée : 77/77 conformes, 78 fichiers en incluant le manifeste, trois copies du manifeste identiques (CI, HTTP et copie privée).

## Smokes sur octets Pages, 23/12 19 h 50 CET

Deux essais Chromium sur les octets réellement téléchargés de Pages et vérifiés (service statique privé), un worker, zéro retry. Rapport brut SHA-256 `a14e37978522193eaf73d22916e44f91beca5dae05c435c6ab0d56ae9512624b`. [Extrait de résultat vérifié sans chemins privés](proofs/release-126-public/smoke-summary.json).

| Parcours | Résultat |
|---|---:|
| Carte tactile en mer : bouton réellement indisponible jusqu’au chargement du vrai canot | 7,109 s, PASS |
| Plans, recettes et camp ont des pictogrammes distincts sans perdre leurs libellés, portrait 320×480 | 52,085 s, PASS |

2/2 attendus, 0 unexpected, 0 skip, 0 flaky, wall 60,309 s. Contrôle du manifeste après smoke : 77/77 fichiers inchangés. La capture portrait du menu de construction vérifie les pictos distincts, y compris porte et mur. Émulation Chromium uniquement, pas de mesure sur téléphone physique ni de garantie visuelle/performance universelle.

Le lien public a été communiqué après vérification. La branche de laboratoire Dent/Massif M3-E3 reste indépendante ; E2 42 complet vert, E2 317 complet rouge, E3 317 retour volontaire et alerte thermique verts dans un scénario distinct. Aucune affirmation de longévité humaine ni mise en ligne du Massif. Ce document est ajouté sur une branche de documentation distincte ; pas de nouveau déploiement.
