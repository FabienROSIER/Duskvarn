# J6 LAB — C, datum seuil réel, graine 42 (complet)

Étude pure, aucun runtime, modèle, interface, prix ni publication. Source C `84ddbb32919d241eccbe41f8c3045fbec1632405`, kernel `f2a3d290edf5020e9f587259374efc5c9f60c0a2b4cf97616410e0381ba29cd7`, mêmes 20 808 poses natives, 163/163 fragments valides, source/terrain/protections inchangés. Temps natif cumulé 766.830 s (pas un chrono wall continu). Les archives tar contiennent chacun des reçus bruts; agrégat exact compressé, SHA256 brut `3672fdf079fe81b6bd805febefd3dbd7a7863222924680ac2af53cc3b84cf86e`. Résumé: `docs/proofs/j6-foundation-c-native-24dec/toe-42-complete-summary.json`.

- C seuil: **6559/20808**; baseline 88/88, A 549/552 (3 perdus), B 1052/1052 (5507 nouveaux). C fixe: 2086, intersection 2035, 51 fixe seuls, 4524 seuil seuls, union 6610. Les deux choix de datum restent explicites, pas d'optimisation cachée.
- Clair minimal certifié 2.782186045226703 m à (-4,-23,135°), meilleur 2.9198622415340396 m à (1,-20,135°). Sensibilité descriptive sur les acceptations enregistrées: ≥2.782:6559; ≥2.792:6543; ≥2.802:6511. Aucun changement de critère. 84–102 éléments discrets. Chaque certification rejoue 24 franchissements dans chaque sens, plus les trajets protégés.
- Refus par étapes: plan 12136, réserve 1942, passage réel 123, clair 48 (total 14249). Aucun résultat sur la graine 233 en mode seuil à ce stade.

Ce n'est ni une validation de jouabilité, ni une garantie de passage hors trajectoires certifiées; la silhouette équipée hors axe reste à résoudre, et aucune commande d'art n'est autorisée par ce calcul. A/B et le U fixe restent des oracles immuables.
