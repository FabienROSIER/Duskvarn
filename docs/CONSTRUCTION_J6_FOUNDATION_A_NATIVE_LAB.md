# J6 fondations A — scan natif datum fixe (LAB)

Parent synthétique `46177b436ce8917a59c96085b260210b5d3bf831` arbre `46e6fc514ca86e5650e446031608aa1c1d46cb67`, oracle Uwide `d6ab108d3abd93393edc5456490920a07c4b8e44` (191/41616). RED fixture `ea8dcc9f2299a06427f324bb429e15f8d51f5526` arbre `d4adfab561ca708c86b889facfc82d28565a283c` export evaluateFoundation absent; GREEN fixture native A 1/1, quatre poses réellement rejouées. Seul export ajouté au script déjà exécuté, aucun changement du calcul ou scan répété. `node --experimental-strip-types scripts/qa/j6-foundation-ab-native-scan.ts` pour A, `node --experimental-strip-types --test tests/construction-foundation-ab-native.test.ts` pour rejeu. 

## Preuve et méthode

[Résumé exact JSON](proofs/j6-foundation-ab-native-24dec/fixed-summary.json) et [JSON complet compressé lossless](proofs/j6-foundation-ab-native-24dec/fixed.json.gz), gzip -n 112822 octets SHA256 `4a57361906e29e1e5269c19232f1b0043e489e09cde45a77a88c290529f778aa`; décompressé 857355 octets SHA256 `14289860c98e32788bc85ef685e993075776f5a2236b0991e8a35687fbb0a3f3` vérifié. Toutes les 1133 poses admises en données complètes, pas d'omission. Grille exacte 42 et233, x/z −25…25, 8 rotations, 20 808/grain et quatre anciens candidats. Géométrie wide, 18 appuis remplacés par stacks rigides, G centre dalle, gardes terrain+.04 et approche ±.027 intactes, vraie constructionGround/terrain sec≥.36/protection native J2 et réserves, pads≤.10, aucun setter ni modification du terrain, serialize avant/après égale. Rejet anticipé exact; détail des raisons terrain par même premier point échantillonné, distinction sec, pénétration, conservative +.04. 637 probes, 24+24 portails orientés, garde .177/.28, X centre réel sur treads, clair≥2.782 sur les vrais trajets rez/approche, mesure visuelle plan comme oracle, pas de test animation/jeu. 

| Graine | Poses | Acceptées | Plan refus | Réserve refus | Trajet/clair/visuel refus |
|---|---:|---:|---:|---:|---:|
|42|20808|552 (2.6528%)|20104|152|0|
|233|20808|581 (2.7922%)|20061|166|0|

Causes exactes 42/233: terrain sous dalle16750/16722; terrain palier2327/2268; approche basse1012/975; réserve sèche/protection152/166; appui palier longueur indisponible11/49; appui palier intervalle vide0/29; appui dalle longueur indisponible0/16; volée haute/appui4/2. Le détail du premier refus terrain est entièrement **garde conservative +.04** (19081/18992, inclut dalle/palier/volée); écart portail 1012/975. Aucun sec/terrain traverse volume à ce premier point dans cette région, ce n'est pas une preuve qu'un autre point de la pose précoce refusée soit sec ou libre. Aucun échec de marche/clair ou marge visuelle après plan+réserve. Wall réellement mesuré **93.493207s**, 44.479193/48.990288. 

| Graine | Pose | G | Clair min | Marge sur2.732 | Modules |
|---|---|---:|---:|---:|---:|
|42 meilleur|(9,5),225°|2.8966492234|2.9187642475|.1867642475|102|
|42 pire|(21,9),45°|3.0522578194|2.8742578561|.1422578561|92|
|233 meilleur|(3,8),45°|2.9072220069|2.9173633112|.1853633112|100|
|233 pire|(0,25),45°|3.0888932504|2.8730233476|.1410233476|92|

**Comparaison réelle** à 191 wide: A 1133/41616 (2.7225%, ×5.93), toutes 191 anciennes poses présentes, +464 et +478 nouvelles, aucune ancienne perdue, même surface et même garde conservative. 90–105 pièces appuis analytiques sur les poses admises (inclut bases/têtes), vs 18 supports monoblocs. Longueur max par ouvrage 3.00…3.15, catalogue cap3.25 inchangé. Le nombre de pièces est un coût logique/visuel potentiel, pas un prix ni une règle de cap de pièces. 

**Verdict A numérique positif**, pas GO art. B datum au vrai portail reste une mesure séparée, C terrain vrai seulement après comparaison. Aucun terrain/shape/garde modifié, pas de GLB, art, runtime, menus, économie, format de sauvegarde, PR/production. 

