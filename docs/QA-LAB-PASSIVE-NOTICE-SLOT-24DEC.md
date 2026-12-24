# LAB — Preuve native de la sélection pure des avis passifs

Recette indépendante exécutée par l'orchestrateur dans son environnement Cloud Dot, Node.js v24.24.0. Cette preuve concerne uniquement le module pur et son test. Deux répertoires isolés contenant les fichiers exacts téléchargés depuis les commits ci-dessous ; pas de build complet du produit ni de navigateur.

Commande dans chaque répertoire isolé :

```sh
node --experimental-strip-types --test tests/passive-notice-slot.test.ts
```

| Source exacte | Résultat observé | Durée runner |
|---|---|---:|
| [31709c69 — tests seuls](https://github.com/FabienROSIER/Duskvarn/commit/31709c695ba29aadc648410228742c531d56769c) | RED attendu : import du module inexistant (`ERR_MODULE_NOT_FOUND`), sortie 1 | 151,078375 ms |
| [d9d9c439 — module pur](https://github.com/FabienROSIER/Duskvarn/commit/d9d9c439471f691c4222312cfa61fefe7684c270) | GREEN : 12/12, aucun échec, annulé, skip ou todo, sortie 0 | 159,012699 ms |

Vérifications indépendantes des fichiers locaux : le test RED et le test GREEN sont identiques octet par octet (`cmp` sortie 0). Empreintes Git blob calculées avec `git hash-object` :

- `tests/passive-notice-slot.test.ts` (RED et GREEN) : `64fef3c1ea62f01ad9545cb6074eaecb57145850`
- `src/passive-notice-slot.ts` (GREEN) : `5c96093ec831e74bb3eecc4f1ddc7511222bbcc3`

Empreintes SHA-256 des journaux originaux (journaux non publiés pour ne pas exposer les chemins locaux) :

- `red.log` : `95cc0923681f08c36b8e57b129feed6ce09ee44f01bf8966f13834a386eec695`
- `green.log` : `ce790768bf88be2633708081700f8465508fc13ab066426f4102bb81e9627942`

Les 12 assertions/scénarios natifs couvrent notamment les rectangles synthétiques 320×480, 844×390 et 1280×720, la marge 6px, une fente exacte 44px, la conservation d'ancre sûre, le changement de format, la projection inconnue/invalide, la saturation, l'immutabilité et le déterminisme.

**Limite** : aucune intégration runtime, aucun DOM, aucune projection J3 réelle, aucun rendu ou test d'accessibilité dans cette preuve. Le test ne qualifie pas la lisibilité du jeu en navigateur. Aucun Chromium, aucun test complet de Duskvarn ni déploiement dans cette tranche. Le présent descendant ajoute uniquement ce document de preuve.
