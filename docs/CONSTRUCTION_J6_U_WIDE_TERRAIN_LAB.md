# J6 U large — preuve terrain native 42/233 (LAB)

Parent mouvements exact `cb9f4dee54323e2c997169b9df1562ae4078d4fe` arbre `6b960c8c40857ab47a8fd9b23fcc1d3e04192ee8`, descendant du seul plan large `37759ad8e597cae4953c329b5db021641f7a1ed4` et oracle U1.40 `801722d1fad5217d8b095ce231444b5ef4a87087`. Aucun changement source géométrique, marcheur, terrain, oracles, tolérances. RED fixture `52e6c1eae4536f1c5562253ef4a5a6f8c7850149` arbre `3e0cae4e48c4284b983c9e6ae4f3bd701680e06d` : export evaluateWide absent. GREEN **33/33 J6**, 0 échec/skip. Seul ajout export au script évaluateur déjà exécuté après scan, pas modification du calcul. Test rejoue 4 fixtures réelles meilleure/plus faible, 8 anciens candidats, mêmes counts/clairs, sauvegarde native égale. Pas de CI global ou Chrome.

## Méthode et preuve

`node --experimental-strip-types scripts/qa/j6-u-wide-native-scan.ts` (JSON intégral stdout; sauvegardé compact), `node --experimental-strip-types --test tests/construction-mezzanine*.test.ts`. [scan.json](proofs/j6-u-wide-native-24dec/scan.json) **139267 octets SHA256 0ee5c98db8fb2c33e173053e46303f524632df27e544706b9622327238bddb26**. Grille identique aux deux oracles : seed42/233, entier x/z[-25,25] inclus, rotations8 (multiples45°) **20 808 poses/grain, 41 616 total**, plus 8 candidats historiques (J2, meilleurs droits, meilleurs/pires U1.40). Recherche finie exhaustive, non impossibilité hors grille. Terrain exact `newWorld` et `constructionGround`, sec≥.36, grid≤.10 pads/empreintes/réserves et coins/bords, protection native J2 reproduite depuis états frais sans bâtiments/kits. Aucune mutation world, assert égalité serialize. Refus anticipé exact; pas de garantie inter-échantillons. Aucune simulation de placement par setter du personnage.
 
Pour chaque plan+réserve admis : marcheur analytique large réel sur terrain natif. X(-2.5,0)→(2.5,0), entrée Z latérale(-3,-1.7)→(0,-1.7)→(0,2.2), approche basse(-3,-1.82)→(-1.37,-1.82), basse10→palier H1.50→transversal X à Z−6.62→haute11→dalle H3.15 puis descente inverse. 24+24 portails ordonnés, identity sol/étage, garde ΔY≤.177 et pas≤.28, chaque sample tread X centre réel (pas forcing). Clearance du rez/approche disque.29, enveloppe2.732, cible2.782, sol max échantillé + volumes XZ réellement touchés. Rayon et marge visuelle mesurés sur rails du plan natif centré (pas de test animation ou jeu). Approche latérale libre du ciel minHeadroom null/Infinity, non mesure manquante.

## Résultats

| Graine | Poses | Acceptées | Plan refus | Réserve refus | Trajet/clair/visuel refus |
|---|---:|---:|---:|---:|---:|
|42|20808|88 (0.4229%)|20713|7|0|
|233|20808|103 (0.4950%)|20696|9|0|
|Total|41616|191 (0.4590%)|41409|16|0|

Causes exactes 42/233 : terrain sous dalle16750/16722; appui dalle1462/1514; terrain palier1483/1414; appui palier999/1027; approche basse17/16; volée basse/appui1/0; volée haute/appui1/3; réserve sèche/protection7/9. Aucun autre refus observé après plan+réserve (ordre évaluation, ne pas généraliser aux refus précoces). **191/191** acceptées vérifiées 637 probes, 24+24, vrai X centré, marge visuelle plan .08195 volée/ .089724 tournant, clair≥2.782, approche ouverte. Wall scan réellement mesuré 16.177110s (7.947623s/8.196939s). 

| Graine | Pose | Datum G | Clair min | Marge sur 2.732 |
|---|---|---:|---:|---:|
|42 meilleure|(3,0),180°|2.9012306519|2.9133200708|.1813200708m|
|42 pire admise|(2,25),135°|3.1291177140|2.8831144160|.1511144160m|
|233 meilleure|(18,20),315°|2.9101949308|2.9107006900|.1787006900m|
|233 pire admise|(1,24),135°|3.1097310060|2.8829659341|.1509659341m|

Historique : J2 42(-20,9,270°) refus terrain sous dalle, 233(-25,18,180°) refus appui dalle. Meilleur droit 42(3,0,180°) validé large, 233(17,22,0°) refus appui dalle. Meilleur U1.40 42(14,10,225°) refus appui dalle, pire(-10,4,270°) refus appui palier. Meilleur U1.40 233(4,9,45°) refus terrain palier, pire(7,24,225°) refus appui palier. Tout explicitement rejoué.

Comparaison grille exacte par pose JSON: **88/88** et **103/103** poses larges appartiennent aux 258/281 du U1.40; aucun wide-only, 170+178 narrow-only. 539→191, **−64.56% des poses qualifiées** (+41.6% aire solide 25.226→35.732m², rectangle 27.9544→41.1944m²), contrainte spatiale non gratuite. Deux graines positives et même pire marge >15cm vs U1.40 pire14.33cm. Cette min est conditionnée à l'échantillon admis plus petit; ne pas prétendre amélioration globale ni taux joueur. Aucun nouveau seuil ou modification d'anciens oracles. 

## Verdict

**GO numérique de plan/trajet/site pour revue ultérieure des joints et animation réelle, pas GO art.** Trajets centrés et marge analytique du plan sont prouvés, pas garantie visuelle hors centre ni de clipping des semelles (ou autre attitude/équipement). Le vrai coût d'implantation est ~0.46% de grille (deux graines limitées). L'U1.40 demeure oracle plus compact mais marges héros rail non prouvées; aucune migration/choix runtime automatique. Prochaine décision exclusivement après revue enveloppe/IK/joints auteur, protection en monde avancé et qualification future. Aucun GLB/Blender/asset, runtime/sauvegarde/UI/économie/PR/production.

