# A2 — reçu de qualification du correctif catalogue portrait 320×568 (28 décembre 2026)

## Identité et périmètre

- Produit uniquement : [`13455dfee4e5357c04102f77c981e50c0330a3b6`](https://github.com/FabienROSIER/Duskvarn/commit/13455dfee4e5357c04102f77c981e50c0330a3b6), branche `dot/a2-casier-568-pocket-final-28dec`.
- Parent exact A2 : `97d626cec30d6fca537a0438c688d13f8fa75df7`.
- Arbre produit : `8ed9596e72dc1dba8a032332ca846800d119e836` ; arbre source : `84619ced682bd20d9ca9c4c67dc9bbf4c1d8da63` ; arbre tests inchangé : `1a8bb8d8efa21e0c28d6533e0f8e9ab1b9a13d98`.
- Seule modification produit : `src/hud.css`, blob `611af4e69865f704ece5feda66b5b8c8a9b7bcae`. CSS ciblé sur le catalogue feu ouvert, portrait largeur ≤380 px et hauteur 521–600 px ; marges/bourrages verticaux redondants réduits de 9 px. Aucune modification du code de simulation, de la géométrie, des matériaux, du paiement, des règles, des sauvegardes, des assets, de l'inventaire de tests ou des seuils. Aucun changement de LAB ni de main par ce travail.

## Cause constatée (avant/après)

Le cumul A2 exact antérieur [52297571053](https://github.com/FabienROSIER/Duskvarn/actions/runs/52297571053) avait quatre échecs historiques réels, sans échec de gameplay atteint : `porte-battant-meubles.spec.ts` portrait 320×568 (ratio visible 0,8636592626571655 aux deux tentatives) et trois cas `foyer-allumage.spec.ts` portrait 320×568 (ratio 0,9604334831237793). Même défaut reproduit dans A3 [52299135288](https://github.com/FabienROSIER/Duskvarn/actions/runs/52299135288). La preuve RED ciblée [52305591944](https://github.com/FabienROSIER/Duskvarn/actions/runs/52305591944) (diagnostic `729f039967f279f03ebefeb4def1791afe60f071`, job `161763003435`) reproduit l'ancien ratio, sans retry ni affaiblissement, sur A2 parent exact et le vrai scénario porte/casier.

Mesures DOM réelles (pixels CSS) :

| Mesure | A2 avant | A2 corrigé |
|---|---:|---:|
| Panneau, hauteur | 276 | 276 |
| Barre de titre | 44 | 44 |
| Barre du plan actif | 44 | 44 |
| Sélecteur de famille | 44 | 44 |
| Scrollport, haut–bas | 427–486,546875 | 422–490,546875 |
| Scrollport, hauteur | 59,546875 | 68,546875 |
| Carte Casier, largeur/hauteur | 101/62 | 101/62 |
| Carte, haut–bas | 433–495 | 427–489 |
| Ratio de visibilité du casier | 0,8636592626571655 | 1 |
| Bouton de pose, hauteur | 44 | 44 |

La carte de 62 px ne pouvait pas entrer intégralement dans un scrollport de 59,55 px, même par défilement volontaire. Le produit corrige seulement les espacements, laissant 6,55 px de marge réelle. Le panneau ne s'étend pas sur le monde et le titre, le feu, son prix, le sélecteur, la pose et le pivot restent lisibles, accessibles et de taille native. Les cartes ne sont ni raccourcies ni déplacées artificiellement. Le test instrumenté répète les deux sélections Casier pendant le vrai refus puis la vraie construction payée ; visibilité entière, 5 points physiques appartenant au bouton, ≥44 px de largeur/hauteur, scrollport ≥carte+4 px, prix du feu connu et commandes 44 px. Le scénario conserve le refus sans dépense sous le battant, le mouvement natif court et la pose à deux mètres de la porte, la quantité exacte et la reprise.

## Résultat final exact

- [52306381494](https://github.com/FabienROSIER/Duskvarn/actions/runs/52306381494) — diagnostic `2dab6bdc9c299a25b1adf048d07315e3626b8c5e`, arbre diagnostic `882d43be937eb9a7cb9976890082970b5eacf64a`, **34/34** cas navigateur stricts, plus **1/1** scénario instrumenté porte/casier (job `161765673753`).
- [52307712264](https://github.com/FabienROSIER/Duskvarn/actions/runs/52307712264) — diagnostic `545aa370e9dd61777de693016a8b3bcee01cd0a8`, arbre diagnostic `3be89789442c417ccb5af19c0fa676afe262f5f0`, **4/4** cas historiques allumage, stricts.
- Les deux diagnostics ont pour seul parent le produit exact ci-dessus. Build TypeScript/Vite réussi, vérification du parent, du blob CSS, des arbres source/tests. Les jobs navigateur stricts vérifient les identifiants uniques par fichier/hiérarchie de suites/titre/projet, résultat unique passé, aucun test ignoré, inattendu, instable ni relancé.

| Groupe | Réussis | Ignorés | Inattendus | Instables | Job |
|---|---:|---:|---:|---:|---|
| Catalogue | 8 | 0 | 0 | 0 | 161765674103 |
| Notice | 2 | 0 | 0 | 0 | 161765673867 |
| Fenêtre | 5 | 0 | 0 | 0 | 161765673993 |
| Foyer/HUD pocket | 7 | 0 | 0 | 0 | 161765673975 |
| Alignement/casier/équipement | 4 | 0 | 0 | 0 | 161765673971 |
| J2 | 6 | 0 | 0 | 0 | 161765673969 |
| Battant et ancien carnet | 2 | 0 | 0 | 0 | 161765673937 |
| Foyer allumage | 4 | 0 | 0 | 0 | 161770200960 |
| **Total strict** | **38** | **0** | **0** | **0** | |
| Géométrie instrumentée, séparée | 1 | 0 | 0 | 0 | 161765673753 |

## Références des preuves brutes

Digests SHA-256 d'archives ZIP **tels que déclarés par l'API GitHub Actions** à l'heure de cette vérification, pas des sommes locales recalculées. Les archives étaient non expirées ; les résultats bruts et logs sont attachés aux runs.

| Run | Artifact ID | Nom | SHA-256 déclaré | Octets |
|---|---:|---|---|---:|
| 52306381494 | 18056345083 | a2-foyer-pocket-notice | `sha256:064127f0d095797f8010d664e26196f9d565c80aa40e5f521259ca1400e747d9` | 1605176 |
| 52306381494 | 18055418902 | a2-foyer-pocket-j2 | `sha256:876d242a7cc44ba4ebbb42a413ef6d6bbc21b5ef00045944c1ce964e76e9dcdd` | 3307777 |
| 52306381494 | 18055402159 | a2-foyer-pocket-catalogue | `sha256:4e92a11c641bc4e1b899640811a39a0aeaaf5396ec9ffc8245a2a7bc2c67b8b7` | 3249358 |
| 52306381494 | 18055398031 | a2-foyer-pocket-door-568 | `sha256:6ba3cbabbcbd8feba9afe0675e6bd2e0d8cc4aa663399cb624c52990d686eb3d` | 1006226 |
| 52306381494 | 18055072789 | a2-foyer-pocket-window | `sha256:e3e9405ac5166e08061bb8690a910723e75edeb55c8a6af1dee08fb2dd92f777` | 5228403 |
| 52306381494 | 18054839527 | a2-foyer-pocket-foyer-pocket | `sha256:a01924a40e81097aa76f9aa8af0ca697c752b429ca6fd72b19d2d5a42f97057f` | 3075359 |
| 52306381494 | 18054164018 | door-casier-568-exact-measured | `sha256:a39e2bf0ed4696d162008685c6188b704a7f3d54b986b669e581e7b862e9d401` | 416639 |
| 52306381494 | 18053159896 | a2-foyer-pocket-align-crate-gear | `sha256:6e019da5f49355da7abf9f95d21c12339841c645a87cec12ce1955ba5ff47931` | 2400506 |
| 52307712264 | 18055491743 | a2-foyer-pocket-foyer-allumage | `sha256:159b1c7e9ac1c75d0b4de10391040de19816a8c121e7098177dfb5fefc2cf28a` | 1021018 |
| 52305591944 | 18052469289 | door-casier-568-a2-geometry | `sha256:9955e6ad61c43dd8b7be1e30af6f48bc6fefa2ff2336e3b0f321a28e64cc05ef` | 5095492 |

Ce reçu vaut qualification ciblée sur le produit exact indiqué. Il ne remplace pas la recette cumulative complète du produit rebasé par l'orchestrateur. La validation humaine de la jouabilité reste distincte. Aucune publication en production.
