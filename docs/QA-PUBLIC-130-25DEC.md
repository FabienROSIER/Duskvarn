# Duskvarn .130 — vérification publique du 25 décembre

Publication réelle de **0.1.130**, main `72de5a8a824fdcac04db37fafde3a6f0d0abb29a`, arbre `198ad6c9f05dbc20462a5e855ee6c83f9deb54b3`, seul parent `770347086cb5279ba61ccead99b871efb752a9dc`. Arbre du candidat PR126 exact, qualification précédente 615/615. [Version publique vérifiée](https://fabienrosier.github.io/Duskvarn/?v=72de5a8a). Aucune modification du produit dans ce dépôt de preuve.

## Production authentique

[Run 51747614003 #236](https://github.com/FabienROSIER/Duskvarn/actions/runs/51747614003), tentative 1. Promotion automatique refusée pour branche non approuvée ; recette intégrale exécutée sans contournement. Build 159973005537 : 994/994 natifs, 31+22+7=60 CI, typecheck/Vite. Trois shards 159973396750/159973396899/159973396834. Gate 159995881876 : **615/615, [213,215,187], durées [2452,3195,2405] s, zéro flaky/skip/fail**. Prepare-pages 159996033026 et deploy 159996157585 : success.

Artifact `github-pages-1` ID 17836720778, 5 334 349 octets ZIP, SHA256 `84273227ce95194d44917b802a2f98cc3e2ffb2deb7af50950c78cced486b6e8`. Tar vérifié sans chemin hors extraction. Les 83 entrées du fichier SHA256SUMS dans l'artefact ont été vérifiées. Manifest exact SHA256 `87373467b2093164c5242e29a91fdf83ca6cac56daa8d4b33a8c534422bec32a`, 8 443 octets, build.txt exact SHA de main.

## Contrôle HTTP réel

Lecture HTTPS du site public avec cache-busting par SHA complet : manifeste byte-identique à celui de l'artefact, **83/83 fichiers SHA256 exacts**, 10 804 845 octets hors manifeste ; build.txt exact et HTML version v0.1.130. Les fichiers réellement téléchargés ont servi aux deux essais ci-dessous, jamais reconstruits. Contrôle après essais : même manifeste SHA et build.txt `196924331e66e41e05905a168a87634b8f8aac611f7221fbb0501d0c48d79f89` exact, 41 octets.

## Vérification finale navigateur normal — RED conservé et relance stricte

Cloud Chromium, SwiftShader, 1 worker, zéro retry chaque exécution, source et test exacts du commit public. Premier groupe de 8 : scénario J2 landscape global 120000 ms épuisé sur dernière confirmation de démontage ; 1 inattendu, 7 non exécutés. Trace réelle montre les actions arrivées jusqu'au bouton Confirmer (appel début122252 ms de trace), pas une assertion de gameplay fausse. Journal SHA `d7890734b1ec4b9826fcdfc90a8690e3b12f65a40d96fedefc6d38ed721efc32`, JSON `3e0fefef05a61a59cb8c2f371ee50e7aa7e36d337df14fe9b3987046286158ec`, trace ZIP 40343198 octets SHA `d202d943df44e3e3bbcf452c159f6e688f758659a0fb638cf048cd70c5599055`. Aucun changement de programme, d'assertion, de timeout ou de sélection. Relance contrôlée identique avec `--trace off` seulement pour supprimer le coût d'instrumentation locale (trace RED déjà préservée), toujours 1 worker, zéro retry, maxfail1. **8/8 passés, 226013,871 ms total, zéro flaky/skip/unexpected, aucune erreur globale**. Chaque résultat individuel retry=0 et passed.

| Parcours exact du corpus | ms |
|---|---:|
| J2 palier/rampe, ascent/reload 844×390 | 78 841 |
| J3 vrais huit appuis, reprise haute/retour 320×480 | 10 055 |
| Ponton Aulnaie absent/actif, réel accostage | 7 804 |
| Lanternes du vrai mouillage, terre puis canot | 7 226 |
| Notice reprise J3 portrait, héros et plateau réellement montés | 8 385 |
| Avis refus mur, 1280×720 | 56 341 |
| Avis refus mur, 844×390 | 35 499 |
| Réserve visible partielle, vrai câble prélève stock | 19 533 |

Journal relance SHA `ac2b75c80b96d199ee70230444d8aaca8f7e310702d5eb4a5960097f045fb7f5` ; JSON relance SHA `8fe3229e5489c578da6da474bc1eb82607b30e4dc6bec20d356cbb38b681ede0`. Aucun carnet utilisateur, seulement fixtures synthétiques historiques. Aucun claim que l'essai initial a réussi. Le gate production complet avait déjà réussi sans échec, et la relance locale a vérifié les mêmes gestes. Une version .131 candidate séparée est en qualification et n'est pas publiée ; fenêtres, J6, Massif, nouveaux visuels .133 ne font pas partie de cette publication .130.