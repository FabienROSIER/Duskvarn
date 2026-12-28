# A3 — reçu du fixture natif Potager/Scierie II (28 décembre 2026)

Produit test-only [`e9c154f6061e04cf77f387d511167f6fd04f4698`](https://github.com/FabienROSIER/Duskvarn/commit/e9c154f6061e04cf77f387d511167f6fd04f4698), seul parent `b51ce8a3715a8c9dbc13ca17ff47c2132925097d`. Arbre `1948c7b95b65342efbce114e051f2ec40d533b6a`, source inchangée `ea3e66e4cf4c29644e63ee54b130ffc307ea2ea6`, tests `aca1629bfa6a6a983b1c3bfbd813363391c85d9c`. Seul fichier modifié `tests/ui-pictos.spec.ts`, blob `cc1e63d82adf2d4e31c39568853863ac7a4d5f2a`. Pas de source, assets, sauvegarde, croissance d'inventaire des tests produit, main ou LAB modifiés.

## Cause historique et correction
[Run RED 52299135288](https://github.com/FabienROSIER/Duskvarn/actions/runs/52299135288), shard2 job161741775021, deux échecs aux deux tentatives en 320×480 et 844×390 : le bouton `data-sawmill-preview=pose-3` réellement désactivé. L'ancien fixture poussait directement les poses 1..4 dans `buildings` mais laissait `serial=0`, ce qui est conservé par sérialisation/reprise. Le garde natif `sawmillPrice.find` refuse correctement toute pose dont le numéro dépasse serial ; l'ancienne UI n'effectuait pas cette admission. Le vrai correctif ne supprime pas le garde.

Essai natif lecture seule sur exact884be : même seed42, même positions autour du joueur, paiement réel via `place` pour jardin1, jardin2, scierie3, scierie4, puis `manage(...,'improve')` pour pose2 et pose4. Les quatre poses et les deux améliorations acceptées par le moteur. Sac initial26 bois/16 pierres/12 fibres/1 baie ; stock10 planches/8 cordes. Final exactement comme ancien fixture : 8 bois/6 pierres/4 fibres/1 baie et 6 planches/6 cordes, serial4. Sérialisation/reprise exacte. Devis natifs pose3 45s et pose4 22,5s, 3 bois du sac, zéro casier, sortie3 planches. L'identique incohérent serial0 reste refusé.

Test vérifie les mêmes icônes distinctes I/II, ARIA masquée/décorative, focusable=false, 24px, contraste≥3, bouton≥44px, état des commandes et amélioration. Le label nouveau exact22,5s remplace l'ancien arrondi23s. Sur II, preuve réelle du modèle admis : aperçu affiche le prix exact, aucun débit pré-confirmation (sérialisation identique), confirmation explicite −3 bois et lot sciage pose4 seulement, pose3 sans lot. Ne pas présenter comme preuve de plaisir humain.

## Résultats bruts stricts

[Run 52312113953](https://github.com/FabienROSIER/Duskvarn/actions/runs/52312113953), diagnostic seul parent produit `1ea9a251b57d8457d7dfd775fb69fb3d5fdf2c78`, arbre `c8caf4a8350c01476248483287e55495b29d3ee3`. TSC/Vite build passés, garde des arbres source/test et blob. Original fichier complet touché 4/4 réel, ajout diagnostic seul PC 1/1 (hors inventaire produit). Aucun test ignoré, inattendu, instable ou relancé. Clés complètes avec fichier/hiérarchie/titre/projet uniques et résultat unique passed.

| Cas | Job | Résultat |
|---|---|---|
| 320×480 plans, recettes, camp | 161785042087 | Pass |
| 320×480 Potager/Scierie II | 161785042087 | Pass |
| 844×390 plans, recettes, camp | 161785042087 | Pass |
| 844×390 Potager/Scierie II | 161785042087 | Pass |
| PC 1280×720 Potager/Scierie II, souris | 161785042608 | Pass |

| Artefact | SHA-256 déclaré par API GitHub (non recalculé localement) |
|---|---|
| 18057971686 a3-ui-pictos-touch | 88353ea9e2a276b3dd19089b77c84c70ac2ee6ca21e0439909b7d4047e4273b0 |
| 18056976784 a3-ui-pictos-desktop | 6c08ab97a548187bb952d063e70b26fd7d6b23596a1d9f6e4711c4264101cb21 |

Qualification ciblée **5/5 réels**, aucun changement du code produit ; à requalifier dans le produit cumulatif.
