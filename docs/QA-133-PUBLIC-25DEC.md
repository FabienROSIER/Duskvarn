# 0.1.133 — publication vérifiée, 25 décembre 2026

**Jouer :** https://fabienrosier.github.io/Duskvarn/?v=5520195e

Commit public `5520195e1f6ccfc4581b2a0877f9afd1e5491e6b`, arbre `c904910bb87a8694fc7a57292edff26245c2fcd9`, parent `3f735b66011045cb0567d4f4181819d18842ddda`. PR130 corrigée, premier RED historique du test Renforcer conservé ; test corrigé real touch, aucun changement de runtime ni des seuils. [Qualification fraîche #244](https://github.com/FabienROSIER/Duskvarn/actions/runs/51786658579) 634/634, 0 échec/skip/flaky.

## Production

[Production #245, tentative 1](https://github.com/FabienROSIER/Duskvarn/actions/runs/51792307458), promotion de branche non fiable refusée, recette complète.
- [Gate 160131090569](https://github.com/FabienROSIER/Duskvarn/actions/runs/51792307458/job/160131090569) : **634/634 parcours** [113,130,127,129,135], durées [1594,1679,1890,2019,2171] s, zéro fail/flaky/skip. Test historique renfort corrigé vert dans shard2 5.4s.
- [Build 17851425824](https://github.com/FabienROSIER/Duskvarn/actions/runs/51792307458/artifacts/17851425824), ZIP SHA-256 `5e9a50a58ef8ab454117fd5950910255d8b8878b2184d08d58f67ff22e8260e1`. Production prépare exactement cet artefact de la même tentative, vérifie le seal.
- [Pages 17853142759](https://github.com/FabienROSIER/Duskvarn/actions/runs/51792307458/artifacts/17853142759) github-pages-1, ZIP SHA-256 `56ec6e6dd5f4c7333f119b1e4da022dfa9a0e3038f253b02a3363e02fab509f9`. Archive téléchargée vérifiée en streaming, 87 entrées manifest, index .133, marqueur commit exact.
- [Deploy 160131387390](https://github.com/FabienROSIER/Duskvarn/actions/runs/51792307458/job/160131387390) utilise exactement cet ID artifact et ce commit, succès 14:07:08 UTC.
- HTTP public : **87/87 fichiers** SHA-256 exacts et manifeste identique octet pour octet, 11 687 348 octets (hors manifeste), manifeste SHA-256 `2329411c24d75e46a95b6ca8c66d2359d89c56fc4881923b9262abbb9c11258f`. Marqueur exact. Contrôle du manifeste et marqueur renouvelé après smokes.

## Recettes additionnelles sur octets HTTP publics

Source exacte 2233 chemins, arbre c904910b, build répliqué uniquement depuis HTTP public vérifié (sans rebuild). Un worker, zéro retry, trace off, seuils historiques inchangés.

**8/8 PASS** en 168.367s, 0 fail/skip/flaky, aucun error reporter. Report JSON SHA-256 `163dcada4c86917d86ebec5cb496a90af118ced95fd9f248fd065d34660d4a78`.

- Bac quatre pierres, frein/rechargement/livraison une fois : 21.7s.
- Pic/Veste II réels sans les deux GLB I, Pause exact : 9.9s.
- Carnet natif base, tranchant et modèles II persistants : 32.1s.
- Panne pack, carnet/gestes intacts, seuls achats visuels attendent, retry unique : 19.3s.
- Réserve Blender au vrai point après accoster sous la pluie : 40.4s.
- GLB refusé autre graine, réserve de secours récoltable : 6.3s.
- Quatre bâtis II simultanés, reprise et productions : 10.2s.
- Pack indisponible, vrai bâti ancien, achat neuf bloqué puis rétabli sans dépense ni perte : 24.9s.

Le jeu public intègre les modèles Blender complets du héros et de ses équipements améliorés ainsi que des ateliers II, gardes de montage et de reprise, et améliorations réserve/câble. Aucune affirmation d'un test perceptuel de toutes silhouettes en conditions physiques, ni d'activation de J6 ou Massif. .134 reste un candidat avec sa qualification intégrale indépendante.

Cette preuve est volontairement sur branche documentaire séparée pendant la qualification .134 : elle ne modifie pas son arbre en cours de test.
