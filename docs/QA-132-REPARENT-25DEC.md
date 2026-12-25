# .132 — reparent exact sur .131 corrigée (LAB, 25 décembre)

**Aucune fusion, aucun nouveau navigateur, aucune publication .132.** Parent main réel `33960a41c6022fc7457a3ef4737a17d18903adc8` arbre `7c150a5f1629d02f245d343d93f278403e51e3bd`, seul parent .130 `72de5a8a824fdcac04db37fafde3a6f0d0abb29a`, vérifié par Git distant. .131 effectivement fusionnée, recette/passage public séparé non présumé ici.

Staging .132 corrigé `121ddd2b7a18ada23e7e6f310b12be846d248d76`, arbre `1bfedcccb2e04e2a939ef363614bacebea2255e8`. Le nouvel arbre union `b46c9afe14c3b70e0052a17b23a35f05dad481a7` se distingue de ce staging **uniquement par les six docs/proofs .131** déjà dans le main :
- `docs/QA-131-AIDE-PORTRAIT-GREEN-25DEC.md`
- `docs/QA-131-AIDE-PORTRAIT-RED-25DEC.md`
- `docs/proofs/qa-131-aide-portrait-25dec/browser-crash.redacted.json`
- `docs/proofs/qa-131-aide-portrait-25dec/browser-crash.redacted.log`
- `docs/proofs/qa-131-aide-portrait-25dec/browser-green.log`
- `docs/proofs/qa-131-aide-portrait-25dec/browser-green.redacted.json`

Tous six blobs exactement égaux au SHA Git du vrai main (diff vide sur ces chemins), et aucun autre changement par rapport au staging corrigé. Blob du test aide portrait `7aab71823b331c480796fba9c0b9e24773bb4d86` exact dans main et candidat, aucun retour à l'ancien count8. Aucun chemin supprimé par rapport à main. Le nouveau candidat GitHub `4decccfa07266afaa533f91fb8d1b86e71147b2d` sur `lab/0.1.132-candidat-33960a4-25dec` a ce seul parent définitif et cet arbre exact ; fetch réel de la ref distante, `git diff --cached --exit-code origin/reparent-132-final` retourne0. Pas de source, test, asset, règle CI ou version supplémentaire changé lors du reparent.

## Qualification CPU fraîche de l'union exacte

Cloud dédié CPUs 5–6 (lancement avant réattribution ultérieure du navigateur), exit0 du lot :
- `npm test` : **1121/1121**, 107219,734822ms, 0 fail/cancel/skip/todo.
- `python -m unittest discover -s scripts/ci` : **60/60**, 3,600s, OK (le petit gate3/3 issu de la fixture ne constitue pas un parcours navigateur réel).
- `npm run build` : TypeScript+Vite exit0, Vite922ms.
- `npx --no-install playwright test --list --forbid-only --reporter=json` : **629/200**, inventaire canon officiel `ea2c61a6cdd346c561f22e6e2fce50fa1dec9076233650829cfd22c9d64ac69e`, exact au [staging .132 aide corrigé](QA-132-AIDE-CARRY-25DEC.md) (IDs, titres, fichiers, colonnes et lignes). Aucun 629/629 exécuté ici.
- **86/86 fichiers et SHA256 dist identiques** au [manifeste .132](proofs/qa-132-stage-24dec/dist-manifest.json), canon officiel `18569fb0972a30e2ed1b0a252b14c20cada90b08fc2dbe8b9edd93e169ec16a0`. Aucun delta même HTML.

Journaux bruts locaux SHA256 natifs `0a3137e8a0c0bb37c85477e59594919705a4afdc62e29ca6150302d96cdbbdbf`, CI `c4179587b227fb629e4f2b87d958bc9dc429fe5cabfaa2afd4123f80f2f8e707`, build `0041449efd8653910e8850ed1ae0238940e5b6ac829b9a4d1bcfea94703bd6a9`, inventaire `b08cceb958f26f4f35f281f6ae64c8dbc52de50bc4cfd32c7740c324c69`. Aucun nouveau Chromium. [Preuves historiques fenêtre II/I](QA-132-STAGING-24DEC.md) et [correction stricte aide .131](QA-131-AIDE-PORTRAIT-GREEN-25DEC.md) demeurent leurs propres recettes, sans assimilation à la nouvelle intégrale.

**Suite :** PR draft sur le candidat exact, qualification intégrale629/629 puis attendre .131 publiquement vérifiée, autorisation, fusion et nouvelle recette de production .132, manifeste HTTP et smoke distinct. Ce document est sur une branche séparée, ne change pas l'arbre candidat.
