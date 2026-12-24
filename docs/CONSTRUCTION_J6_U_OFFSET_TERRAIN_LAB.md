# J6 U offset H3.15 — preuve native deux graines (LAB, sans art)

Parent de source marche U unique `1c256a691bc0db7e2073e0946e5c97554b62a0cd`, arbre `af542aa4b3b01132d48036f0c324ffcbd0893bd9`, descendant du plan `f64cc16526d350bacb69b6e7436c6c4dfe624a94`. Aucune autre branche U associée à cette preuve. Source pure et plan inchangés. RED test fixture `b7347290f25e1716a62056171cd5a261cbcbf65f`, arbre `466565c1f6a4cd76ecc3538febeb356bbcdc4a5d` (export evaluateU absent), GREEN **22/22 tests J6**, 0 échec/skip. Seul export ajouté au script après scan pour permettre rejeu; aucune modification de son calcul ni des seuils. Les tests rejouent les 2 meilleures et 2 plus faibles acceptations, 4 anciens candidats et invariance de sauvegarde. Pas de test CI global ni Chrome. 

## Méthode et preuve brute

`node --experimental-strip-types scripts/qa/j6-u-native-scan.ts` puis json compact; `node --experimental-strip-types --test tests/construction-mezzanine*.test.ts`. [scan.json](proofs/j6-u-native-24dec/scan.json) **272730 bytes SHA256 2868b6ebedcf005547a87d47fb515a19bff835c669c775e9e8ddab91d2d3093a** : données intégrales de toutes les poses admises, causes et temps. Les calculs de comptes/JSON ont été vérifiés en lecture après le scan. Le premier résumé terminal a échoué après écriture intégrale du JSON (reduce avec initial null), sans échec du scan lui-même; résumé relu sans relance, puis fixtures effectivement GREEN.

Utilisation identique au protocole droit: x/z entiers [-25,25] inclus, 8 rotations multiples de 45°, **20 808 poses par graine / 41 616**, plus quatre candidats déjà connus (J2 et meilleurs droits), `newWorld(42/233)` exact; `constructionGround` natif, sec≥.36 m, terrain non modifié; pads, emprises/réserves du vrai U, protection native J2 reproduite depuis états frais (pas de bâtiments/kits, asserté), grille ≤.10m avec coins/bords, refus anticipé exact. Aucun setter ni déplacement de personnage natif; parcours réellement calculés par le marcheur pure U sur terrain natif, pas un test du runtime. 

Chaque candidat plan+réserve valide rejoue trajectoire X, Z avec entrée latérale, approche basse réelle puis basse10→palier→transversal→haute11→dalle→descente inverse. Vérification de 24+24 portails dans ordre, identité sol/dalle, 587 probes par pose admise. Clair mesuré autour des probes du rez et approche: grille disque ≤.10m et échantillons périphériques ≤.10m (pas de garantie inter-échantillons), hauteur max terrain sous disque et volumes XZ touchés. Enveloppe/rayon inchangés 2.732/.29, cible U **2.782**. Approche basse latérale libre du ciel pour chaque pose admise (`Infinity` représenté `null` JSON, non donnée manquante). Sauv intacte avant/après par comparaison `serialize`, aucun art ni save runtime. Exhaustif seulement dans grille finie, pas preuve hors grille, pas de monde avancé.

## Résultats exacts

| Graine | Poses | Acceptées | Plan refus | Réserve refus | Trajet refus | Clair refus |
|---|---:|---:|---:|---:|---:|---:|
|42|20808|258 (1.2399%)|20528|22|0|0|
|233|20808|281 (1.3504%)|20501|26|0|0|
|Total|41616|539 (1.2952%)|41029|48|0|0|

Causes 42 /233: terrain sous dalle15908/15884; appui dalle1524/1608; terrain palier1682/1667; appui palier1345/1265; approche basse59/65; volée haute/appui10/12; réserve sèche/protection22/26. Les autres causes ne sont pas apparues (ordre d'évaluation, pas preuve de validité d'une sous-contrainte pour les refus précoces). Aucun échec trajet/clair après admission plan+réserve. 539/539 vérifiées ≥2.782. Durée réelle wall scan 27.978867s (42 13.996000s; 233 13.951989s). 

| Graine | Pose | Datum G | Clair min | Marge sur 2.732 |
|---|---|---:|---:|---:|
|42 meilleure|(14,10),225°|2.9182147874|2.9184822635|.1864822635 m|
|42 plus faible acceptée|(-10,4),270°|3.2020724720|2.8774086428|.1454086428 m|
|233 meilleure|(4,9),45°|2.9049366306|2.9167720278|.1847720278 m|
|233 plus faible acceptée|(7,24),225°|3.1066859391|2.8753272533|.1433272533 m|

Anciens sites J2 42(-20,9,270°) refus terrain sous dalle; 233(-25,18,180°) refus appui dalle. Meilleur site droit42(3,0,180°) U accepté min2.9133200708m/marge .18132m, 24+24, 587 probes. Meilleur droit233(17,22,0°) U refus appui palier, aucun desserrage du contrat. 

**Comparaison analytique:** droit H3 avait 357/41616 à seuil 2.732, aucune marge≥.05m (max3.13cm). U offset H3.15 a 539/41616 avec critère supérieur .05m, même grille, et marge **minimale acceptée 14.33cm** sur deux graines, meilleure 18.65cm. Les deux dessins ont des emprises et appuis différents; n'est pas mesure runtime de performance/compatibilité globale. U robuste dans ces deux régions finies pour les trajets testés, non preuve intégration. 

## Verdict

**GO géométrie numérique U pour l'étape de revue enveloppe animée/joints auteur, pas GO art ni jeu.** Il faut vérifier le vrai héros articulé avec poses/outils en mouvement, appui/assises et raccords réels d'un éventuel actif rigide, puis décision explicite de l'orchestrateur. Aucun GLB/Blender/asset ni nouveau mesh visible, mode runtime, menu, save, prix, quête, PR ou production. Ne pas mélanger avec une autre branche ou un autre scan U. 

