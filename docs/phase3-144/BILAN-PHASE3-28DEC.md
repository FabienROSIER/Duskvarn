# Duskvarn — bilan de la phase 3 (candidat avant publication)

28 décembre 2026, point de situation 17h12 CET. Le développement des corrections exécutables est réuni dans le candidat [231c4b25](https://github.com/FabienROSIER/Duskvarn/commit/231c4b25729df1952918c622ba87c4bc4ead7e75). Les validations ciblées sont acquises ; **la vérification intégrale des 787 parcours navigateur est encore en cours.** Ce document décrit le résultat attendu dans la future version, pas un déploiement.

## Ce qui change pour le joueur

| Lot | Ce que le joueur voit ou peut faire |
|---|---|
| A0 — Aventure indépendante | Retrouver une aventure comme une partie à part entière, voyager et revenir par le Massif, la Dent et le Goulet, retrouver le même personnage et ses biens sans écraser une ancienne partie. Les sauvegardes historiques restent protégées. |
| A1 — Reprise et exploration | Reprendre là où l'on a choisi de reprendre, mieux comprendre le catalogue des départs, les commandes et le cheminement alpin. Pause et reprise plus cohérentes, y compris sur téléphone. |
| A2 — Survie naturelle | Le froid est un problème à résoudre, non une suite d'ordres imposés. Feu, abri, hache ou voile se comprennent par leur intérêt réel ; les indications distinguent chaleur, humidité, abri et effet sur la santé. Le joueur garde sa liberté. |
| A3 — Atelier et ressources | La scierie annonce le lot, sa durée, le bois à payer et d'où il provient. Un stock inaccessible n'est pas débité. Le paiement, la collecte et le redémarrage d'une production restent explicites, avec les coûts et règles existants. |
| A4 — Découvertes et carnet | Les observations restent vraies lorsque le monde change. L'exploration peut se faire dans différents ordres sans que les indices se contredisent ni que le carnet désigne arbitrairement une piste. |
| A5 — Transformation du monde | Avant de choisir une construction ou une transformation importante du trajet, visualiser ce qu'elle change et ses conséquences. Les options permanentes demandent un consentement clair ; les voies alternatives et les trajets ordinaires restent libres. |
| A6 — Construction | Des aides visuelles montrent appuis, raccords, alternatives et refus réels ; le mode Libre reste disponible. La scierie peut être placée contre un mur avec sa face de service accessible. Un clic explicite ne paie qu'une pièce réellement visualisée, même juste après avoir quitté une série. Les modèles Blender et les contraintes réelles restent la référence ; aucune pose invisible automatique. |
| A7 — Valeur des activités | Comprendre l'utilité concrète des outils, les durées et quantités des lots, les possibilités de pêche ou de récolte et la repousse réellement disponible ou entravée. Aucun gain artificiel de santé, nouvelle file de production ou changement des coûts. |
| A8 — Finale | **Arbitrage sur papier uniquement.** Comparaison d'hypothèses de retour et de clôture de l'aventure ; pas de nouvelle fin, prototype ni quête obligatoire implémentés. Toute suite exige un accord distinct. |
| A9 — Lisibilité | Vocabulaire plus naturel, messages et prix cohérents, contrôles et icônes plus lisibles, petits écrans et situations de reprise mieux traités. Pas de renommage arbitraire de l'univers. |

## Épreuves techniques disponibles

- [2 290/2 290 tests natifs, 413 fichiers](https://github.com/FabienROSIER/Duskvarn/actions/runs/52331240015), candidat 231c exact : zéro échec, skip ou annulation ; agrégation et builds verts.
- [7/7 parcours navigateur spécialisés](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330476285) : titre 4, historique 2 et véritable parcours 3D Massif → Dent → Goulet 1, sans retry/flaky/skip. Sur ea92, **source exactement identique** à 231c ; seule une vérification native historique a changé.
- [H6 — 1/1 parcours tactile réel](https://github.com/FabienROSIER/Duskvarn/actions/runs/52331281373), exact 231c : vraie scierie accolée à un mur, choix d'appui explicite, accès à sa face de service au joystick, véritable lot de 3 planches/45 s payé une fois ([preuve détaillée](https://github.com/FabienROSIER/Duskvarn/blob/57751f7fc04e7948506c46eea1f11282e7a04932/docs/phase3-144/H6-final-231c-sawmill-service-proof-28dec.md)).
- [787 parcours navigateur standard](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703) : compilation réussie, cinq groupes en cours au point de situation. Aucun total final revendiqué avant réception des résultats bruts.
- [Correction du clic de construction : 11/11](https://github.com/FabienROSIER/Duskvarn/blob/2b188ef54e452a1ca4cba7b49f52290a0df4da87/docs/phase3-144/A6-series-primary-click-proof.md). La vraie perte de focus système n'a pas pu être reproduite en navigateur sans fenêtre ; le test de notification de perte de focus est explicitement synthétique. Les vrais clics, paiements, gestes d'annulation et cas PC/mobile ont été testés.

Ces tests ne prouvent ni le plaisir ni la compréhension spontanée par un joueur humain, ni la fluidité sur un smartphone physique. Les scénarios [H0–H8 de playtest humain](https://github.com/FabienROSIER/Duskvarn/blob/3836f5752969810180945b587514df024764ca6f/docs/phase3-144/PROTOCOLE-PLAYTEST-H0-H8.md) sont prêts ; à réaliser sur des parties de test dédiées.

## Situation et références

À 17h12 CET, seuls **A0–A2** étaient intégrés à LAB (405ce94), les lots A3–A7/A9 étaient candidats en validation ; main .144 cd4a17d protégé. Pas de fusion ou publication annoncée dans ce bilan. Après validation intégrale, intégrer dans l'ordre et présenter la mise en ligne à autorisation selon les règles convenues.

- [Audit original .144, conservé](https://github.com/FabienROSIER/Duskvarn/tree/73a615b)
- [Plan directeur approuvé et arbitrages](https://github.com/FabienROSIER/Duskvarn/tree/e2616a43a61c040a6fc9ae75050fa87ea3633821/docs/audit-design-consolidation)
- [Point de reprise technique et références des lots](https://github.com/FabienROSIER/Duskvarn/blob/docs/phase3-144-workplan/docs/phase3-144/A1-A9-progress-28dec-1655.md)

Prochaine mise à jour : résultat intégral navigateur, intégration LAB et décision de publication. Ce bilan n'est pas un nouvel audit et ne clôt pas les critères humains.
