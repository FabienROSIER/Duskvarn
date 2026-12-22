# Candidat .110 · Aulnaie / construction et première adoption CI stage2

**Pas de publication.** Base .109 exacte, candidate encore en recette PR110 au moment de ce scellement : `ba24d753c20a7ab84649ff0fce8499e9deca2991`, arbre `7386de2cd0df7ca6b5894ba0c70076d721a9a643`. .108 seule publiquement attestée à cette date. Avant PR .110, vérifier que les octets .109 sont réellement en ligne et que main a l'arbre de base exact. La qualification GitHub complète reste à effectuer.

**Contrôle préalable réalisé le 22/12/2026 à 21 h 55 :** .109 publique, commit `5790b0e10410ea46fd4b43748f8eefaedaeed46d`, arbre de base vérifié `7386de2cd0df7ca6b5894ba0c70076d721a9a643`. Run production #51158749545 : 604/604 moteur, 460/460 parcours, zéro flaky/skip/fail, 61/61 fichiers Pages téléchargés et identiques au manifeste, 2/2 smoke réels Cité/Lisière sur octets publiés. PR .110 peut être mise en recette entière ; aucune autorisation de raccourci.

## Provenance cumulée

| Lot | Commit distant | Arbre exact |
|---|---|---|
| Aulnaie + repère local | `def9aab155dba284726b980a39155fe338fa96e3` | `b571f901e118af23733281e88e13b2d08ad1c3bc` |
| Construction Mur II / porte | `1915785d592e08618a1cf224f14d02eff0bfe25a` | `6c298149a1650635571ea0c1d698febc7b3604f0` |
| Politique CI stage2 | `cc5163f1c69d04799bdba41796c20b6236d4caf2` | `160bfd87d9f33a7973d3e60e14e8fa1830cb05ed` |

Deux lots DA proviennent chacun de la même base .109. Source intégrée à partir des arbres vérifiés byte-identiques aux références distantes ; seul conflit produit `modelStatus()` : concaténer Aulnaie et construction aux états historiques Cité/Lisière, cumuler toutes conditions du bouton retry (ET, pas écraser une garde). Rendus et HTML fusionnés sans conflit ; garde de porte/renfort et Lisière préservées, repère Aulnaie local distinct, retry global dessert les quatre familles. Moteur (world/cite/bête-lisière), terrain, économie/collisions, format de carnet inchangés. Aucun accès Massif/Marais introduit. Aulnaie et construction sources GLB byte-identiques. Aucun retouche art hors source ; quatre espaces finales héritées de deux fichiers textuels du lot DA construction (README et commentaires du script source) volontairement conservées pour fidélité des blobs, aucun écart whitespace runtime.

Vérification de la politique CI : appliquer le patch stage2 sur un index temporaire depuis la base .109 donne exactement l'arbre 160bfd87... ; `.github/workflows/validate.yml`, `scripts/ci/promote.py`, `scripts/ci/test_promote.py` de ce cumul ont les blobs exacts du lot. Aucun assouplissement de test/timeout/listage, aucune nouvelle permission. Première adoption (politique et tests modifiés) = **fallback recette intégrale obligatoire**, jamais réutiliser les anciens artefacts PR110. En cas d'ambiguïté, garder la recette complète. Aucun déploiement depuis cette branche. Voir [politique](QA-CI-PROMOTION.md).

## Preuves ciblées antérieures / recette du cumul

- Aulnaie : [preuves](QA-AULNAIE-BLENDER-LAB.md), 8/8 ciblés (rotation, claie, accostage, réseau) puis repère local RED→GREEN 2/2 ; revue DA GO émulations. Construction : [preuves](../experiments/da-construction-integration/VERDICT.md), 13/13 ciblés (9 nouveaux et 4 historiques), 610/610 moteur du lot, DA GO émulations. Ni téléphone physique ni FPS réel revendiqués.
- Cumul local : **614/614 natifs**, `npm run build` et typecheck (63 fichiers dist), **48/48 Python** (27 pilot +21 promote) vérifiés sur ce code, puis Chromium ciblé ci-dessous.
- Recette Playwright `--list --forbid-only --reporter=json` : **471 tests /165 fichiers**, contre 460/163 de .109, aucun ancien absent ni doublonné (clés fichier + hiérarchie nom + nombre de tests), exactement 2 nouveaux Aulnaie et 9 construction. SHA256 des listes JSON canoniques triées : base `423db01850f86f4792c5f1ab7eb30965319c2bf078e3d12fd045046730c6d8c6` ; candidat `95ef470b37a7832889e56707be54a758b6af9ea591d36094ba2afd33f48b0bb7`. Les 460 anciens scénarios restent présents ; modifications de phase RAF et readiness documentées séparément.
- Cumul WebGL **4/4** (26,4 s, le même build .110, un worker/port isolé, sans retry) : Aulnaie transport suspendu 6,9 s, Cité nouvelle requête malgré transport suspendu 3,3 s, porte ancienne pause sûre et reprise délibérée 8,0 s, Lisière garde de proximité sans pince 4,5 s. Quatre familles et leurs garde/retry du même build, aucune réponse ancienne ne remplace la nouvelle ; carnets, états et gestes historiques préservés sur ces parcours. Aucune modification runtime après ce test. Revue indépendante et recette globale GitHub entière obligatoires avant toute fusion.

## Suite

Ce lot ne constitue pas un jeu entièrement Blender : caillebotis/établi II, halle/toits/jardins, ouvrages annexes du Goulet et objets Cloches, ressources ou modèles historiques sans planches attestées restent à examiner. La direction artistique s'améliore sans démontrer une nouvelle durée de partie. Les nouvelles îles et la campagne libre restent des travaux distincts.
