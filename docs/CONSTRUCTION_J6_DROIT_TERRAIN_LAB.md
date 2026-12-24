# J6 droit H3 — scan terrain natif, NO GO art

Base exacte `d3a52e2f31b940983bba9c25c68c5bcf80a09755` (tranche 2 pure, source et contrat inchangés). Évaluation indépendante sans modifier les mondes natifs `newWorld(42)` et `newWorld(233)`. RED fixture export absent `0150d4648b9e43df52898498875275819ae6241f` (tree `ee8d4c3368fd6ce29adfa8524ea81dd6dea45382`) puis GREEN **12/12** J6, 0 skip/échec; tests historiques intacts. Le script d'étude est importé uniquement par le test, pas par le jeu. Reproduction : `node --experimental-strip-types scripts/qa/j6-native-scan.ts` (JSON complet en STDOUT), `node --experimental-strip-types --test tests/construction-mezzanine*.test.ts`. Preuve [scan.json](proofs/j6-native-24dec/scan.json) du script final : toutes les poses admises, causes et temps mesurés.

## Méthode

Anciens candidats J2 42 (-20,9,270°), 233 (-25,18,180°), évalués d'abord. Recherche exhaustive **dans la grille finie prescrite seulement** : x/z entiers -25…25 inclus, a=0…315° pas45°, 20 808 poses par graine, 41 616 au total, plus 2 anciens candidats. XZ local transformé en monde réel, terrain `constructionGround` exact, prédicat sec natif J2/placement .36m, pas de modification du terrain, des ressources, ni des joueurs. Sauvegarde du monde natif avant/après égale. Pas de règle de prix, mission, proximité joueur, placement jeu ni runtime. Variantes de pose entières seulement, pas de preuve impossibilité globale.

Plan droit exact H3, dalle 3×3, 4 appuis dalle + 8 escalier + assise haute réelle,20×.15/.32, largeur utile1.40, corps .29/2.732, mêmes marges/appuis. Grille de pad/volume/approches ≤.10m, coins/bords, échec anticipé exact; réserves projetées et élargies rayon, protection native J2 reproduite (distances quai4.4/refuge4/stèle3/rack3, noeuds bois/pierre max≥5 1.17, rive home) depuis l'état réel. Aucun bâtiment/kit dans ces deux mondes frais (asserté), pas de qualification d'un monde avancé. Les réserves couvrent la dalle, toute volée/approche basse, traversée X, entrée latérale Z et sortie arrière Z. Chaque candidat qui passe plan/réserves rejoue les trajectoires continues réelles du module, pas une simulation de coordonnées administrées après départ. Clairs vérifiés aux probes de .0783m sur disque de corps (grille ≤.10 et arc périphérique ≤.10, hauteur max échantillonnée du terrain sous le disque + volumes XZ réellement touchés). Évaluation de clair conservatrice localement mais pas une garantie inter-échantillons. Les 357 acceptations ont exactement 21 portails dans chaque sens et 438 échantillons (trajets X, entrée Z, trajet Z, montée/descente); toutes sont gardées en JSON.

## Résultats réels

| Graine | Ancien J2 | Poses | Acceptées | Plan refus | Réserve refus | Trajet refus | Clair refus |
|---|---|---:|---:|---:|---:|---:|---:|
|42|terrain sous dalle|20808|153 (0,735%)|20623|11|10|11|
|233|appui dalle|20808|204 (0,980%)|20539|21|24|20|

Causes précises 42 /233 : terrain sous dalle 15908/15884; appui dalle 1524/1608; approche basse 3177/3030; appui escalier 12/12; terrain marche 2/5; réserve sèche/protection 11/21; entrée Z contact tread:19 10/24; clair sous corps 11/20. Durées finales mesurées wall 6,1804s /6,6667s; total 12,8706s sur cloud. Précédent scan avec même seuil et vérification périphérique avait les mêmes comptes et clairs, wall10.6373s; pas d'estimation de gain.

| Graine | Pose meilleure, angle | Datum G | Clair min | Marge (au-dessus de 2.732) | Pire marge acceptée |
|---|---|---:|---:|---:|---:|
|42|(3,0),180°|2.9012306519|2.7633200708|0.0313200708 m|0.0002246809 m|
|233|(17,22),0°|2.9229456453|2.7629071106|0.0309071106 m|0.0004917062 m|

Ces deux sites réels sont rejoués par test dédié, mêmes clairs et portails, anciennes poses refusées. Les 357 acceptations représentent 0,858% de la grille. **Aucune n'atteint 5cm de marge** au-dessus de la hauteur d'étude 2.732m. On n'introduit pas ici un nouveau seuil d'acceptation rétroactif; c'est un critère de robustesse prospective demandé avant l'art. Les pires marges sont sub-millimétriques, même les meilleures ~3.1cm. L'entrée Z reste tributaire de la marche19, 34 trajets refusés précisément à cette face et 31 clairs refusés après marche. Terrain natif prouvé dans le contrat numérique actuel, pas de modèle animé ou contrôle réel du jeu.

## Verdict / itération

**NO GO art pour cette géométrie droite H3 malgré les deux sites positifs.** Préférer déplacer l'entrée sous dalle hors des marches, étudier géométrie U/offset, éventuellement nouveau dessus H3.15 / 21 marches (10+11) sur palier H1.50 et garder toutes les tolérances, en recherchant ≥.05m marge réelle; hypothèse nouvelle à prouver, pas une correction rétroactive. Aucun H3.15/U ici, pas de changement au droit, pas de modèle/Blender/GLB/mesh procédural, pas d'intégration runtime, sauvegarde, coût, PR ou déploiement. Les protections avancées/missions et l'enveloppe maximale du héros animé restent à démontrer.

