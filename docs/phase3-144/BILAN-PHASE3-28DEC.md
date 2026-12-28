# Duskvarn — bilan de la phase 3 (validée techniquement sur LAB)

28 décembre 2026, réception technique terminée. Tous les lots exécutables A0–A7 et A9 sont intégrés dans [LAB d9fb73e6](https://github.com/FabienROSIER/Duskvarn/commit/d9fb73e69d4f8ee5b00827273da903ca16d30dc2), strictement identique à l'arbre testé du candidat 231c4b25. **Les 2 290 tests natifs et 787 parcours navigateur standards sont tous réussis.** La version publique .144 reste intacte ; la publication est soumise à l'autorisation de Fabien.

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
- [787 parcours navigateur standard](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703) : **787/787 réussis**, 246 fichiers, partitions 147/150/164/158/168, agrégation officielle 161888463831, zéro échec, instabilité ou test ignoré. Exécutée sur ea92, dont le code source, les assets et les scénarios navigateur sont identiques à 231c ; seul un test natif a été corrigé. Artefact agrégé 18069667623, SHA-256 91d9df3bf6278dc81995fe3266be5e5f4310397f518c248db646b2eeafad1dd9.
- [Correction du clic de construction : 11/11](https://github.com/FabienROSIER/Duskvarn/blob/2b188ef54e452a1ca4cba7b49f52290a0df4da87/docs/phase3-144/A6-series-primary-click-proof.md). La vraie perte de focus système n'a pas pu être reproduite en navigateur sans fenêtre ; le test de notification de perte de focus est explicitement synthétique. Les vrais clics, paiements, gestes d'annulation et cas PC/mobile ont été testés.

Ces tests ne prouvent ni le plaisir ni la compréhension spontanée par un joueur humain, ni la fluidité sur un smartphone physique. Les scénarios [H0–H8 de playtest humain](https://github.com/FabienROSIER/Duskvarn/blob/3836f5752969810180945b587514df024764ca6f/docs/phase3-144/PROTOCOLE-PLAYTEST-H0-H8.md) sont prêts ; à réaliser sur des parties de test dédiées.

- [Reçu natif définitif](https://github.com/FabienROSIER/Duskvarn/blob/7f8aff7e120238f1061e0a4441c7e58f5e03bb5e/docs/phase3-144/A9-NATIVE-RECEIPT-231c-28dec.md)
- [Étude A8 papier](https://github.com/FabienROSIER/Duskvarn/blob/bec5a8f088415cbc3c14675d7259461161ca07bc/docs/phase3-144/A8-etude-finale-28dec.md)

## Situation et références

**LAB intégrée dans l'ordre A0–A7/A9.** Dernier commit d9fb73e69d4f8ee5b00827273da903ca16d30dc2, arbre ba42f938a6836597178202cc1293b531a861f2eb, source 7cc9323fee368e676a13642b44811cea882a91ae, tests 2a38f769a02f3e02539e1465e003ab98ec001af4. Contrôle direct Git : arbre identique au candidat 231c, progression non forcée depuis A2 405ce94, six commits ordonnés A3–A7/A9, main cd4a17d61e99df5f0142d5013cbc7f3f53e385a3 inchangé. Aucune fusion production ni publication effectuée. A8 est documenté sur papier, sans nouvelles mécaniques.

- [Audit original .144, conservé](https://github.com/FabienROSIER/Duskvarn/tree/73a615b)
- [Plan directeur approuvé et arbitrages](https://github.com/FabienROSIER/Duskvarn/tree/e2616a43a61c040a6fc9ae75050fa87ea3633821/docs/audit-design-consolidation)
- [Point de reprise technique et références des lots](https://github.com/FabienROSIER/Duskvarn/blob/docs/phase3-144-workplan/docs/phase3-144/A1-A9-progress-28dec-1655.md)

**Décision restante :** autorisation distincte de publication, puis réception humaine H0–H8 sur des parties de test dédiées. Ce bilan clôt les travaux techniques approuvés, pas l'évaluation humaine du plaisir, de l'intuition ou du matériel physique.
