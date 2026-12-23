# Témoin WebGL pierre de chauffe — LAB106 isolé

Base exacte 4747358d3df5ebd75578267f744bc948444b85d9, arbre a89a1bbcc2c0d16f61cfc21fe53319774e231e78. Aucun fichier src ou produit modifié. Domaine strict : page témoin locale, pas une intégration UI, pas une découverte de joueurs, pas un test de longévité, pas publication. La géométrie déjà scellée du galet reste exactement 14×9×6 cm ; aucun halo, agrandissement arbitraire ni signal magique.

## Fixture et modèle

generate.mjs reproduit les deux checkpoints par vraie procédure native : pic, cape et traîneau payés, vraie navigation, Combe active, activation galet au quai, camp payé, marche réelle depuis quai jusqu'au côté ouest de l'affleurement. 42 temps 1120.0033, sec jour ; 317 temps 1612.8700, nuit pluie après temps natif au vrai foyer (stress test, jamais un passage obligé). Initial : stock pierre4, gisement5, galet source non extrait. SHA256 : 42 cb7f9f494d247fd9753383914cc0da1f35801a9536d3890d91d72553abfec801 ; 317 3bb46783c9280559afcc75188e3ffed5fdcba6bc2d4b69aaa4bd3db9ec68.

Vrai WebGL Three, relief natif et mêmes gabarits/positions ; Combe, pin, gisement, lentille, camp, foyer, refuge, balise, avatar Naufragé, cape, pic, traîneau porté sont des GLB réels. Les anciens chargeurs de secours camp/hero ne sont jamais affichés par ce témoin : scène d'acteurs/Combe/camp montée seulement si toutes sources Blender requises sont valides. Le traîneau est monté à la position/rotation native portée. La puce pierre est actionnée uniquement si GLB validé et vein/gisement montés + vrai pic + portée et stock natifs. Le vrai mesh du galet est transféré une fois à Grip_R, masqué pendant animation native mine et révélé au terme de celle-ci. Aucun clone du galet. Si fichier manque/décodage invalide, aucune pseudo-lentille ni extraction ; retry recrée chargeur. Le chargeur produit original reste inchangé.

Un seul propriétaire temps : RAF accumulateur, stepMassifSession 1/60, aucun second compteur de chaleur ; angle, zoom (.84 et .42 limites natives) et caméra orthographique utilisent projection/lumière/horloge réelles du LAB105. Pas d'implémentation atmosphère/pluie/sillage/océan de l'app complète : phase pluie influence éclairage et taux natifs en 317, mais pas de gouttelettes ajoutées dans ce témoin. Déplacement clavier possible ; boutons marche sont **trajets techniques déclarés**, pas guidage du produit ni découverte libre. Aucun changement de route, collision, portée, chaleur cap18.

## Contrôle de la main et du modèle

rig-probe.mjs : extraction réelle et marche sol natif 42/317, 1074 frames (attentes, marche au foyer, rotation réelle du corps, sortie du foyer, repos), vrai mesh skinné du Naufragé avec vrai modèle cape active et traîneau porté. BBox galet réel dans repère Grip_R marge5mm : centré original = 309 frames non claires sur 1074, jusqu'à 7 triangles hors Hand_R intersectés. Correction témoin locale +.06 m sur X de Grip_R (aucun changement mesh, rig, gait) = 1074/1074 claires, minimum19 triangles dominants Hand_R en intersection conservative, zéro triangle corps hors main / cape / traîneau. +.08 aussi clair mais contact conservative moindre. Preuve enveloppe conservative; pas d'affirmation intersection main/galet exacte ou toutes poses possibles. Galet non tenu au pic pendant geste mine. Pas de pose rider testée ni de montage produit.

camera-probe.mjs : projette sommets GLB réels, sans raster/occlusion. Départ 42 portrait 320×480, plan natif .84 angle0 : veine 11,70×4,87 px, galet 2,96×1,94 px. 317 paysage 844×390 : veine 12,11×5,04 px, galet 3,06×2,01 px. Zoom natif .42 : galet 5,91×3,88 px et 6,12×4,01 px angle0 ; angle π/2 plus étroit, environ 2,7×6,1 px. Ces mesures ne garantissent pas que visible en pixels (occlusion, orientation, antialias, lumière). **Limiter la revendication DA** : captures du témoin montrent veine très petite mais perceptible de face en jour et en nuit, galet très discret voire non identifiable au zoom natif par défaut, mieux visible porté de face/à la charge au zoom natif .42. Pas d'amplification artificielle pour compenser. QA intégration caméra/mobilité complète toujours requise avant produit.

## QA Chromium, 1 worker / zéro retry

3/3 réussis (1 minute, 19,1s + 35,0s + 5,3s). Avant exécution efficace : erreur cwd serveur, puis mauvais wrapper système Chromium /usr/bin/chromium qui n'avait pas le binaire sous /usr/lib; aucune page ouverte lors de ces deux tentatives d'infrastructure. Bonne exécution avec binaire cloud déjà installé /tmp/dusk-chromium-npm/native/chromium et lib locale, aucun téléchargement. Aucune autre relance des scénarios effectifs, Chrome libéré après troisième. Captures PNG intactes + SHA256SUMS ; les prises 317 nommées 02 et 03 montrent toutes deux le galet après geste (latence screenshot; test pic visible vrai observé, mais pas preuve d'une image figée du pic de nuit). Capture 42-02 montre vrai pic en mouvement. La capture 42/317-05 montre charge près foyer, 06 montre galet porté et charge en décroissance. Captures 42/317-03 zoom défaut témoignent honnêtement de la très petite taille. Les PNG sont intacts, aucune interprétation de qualité à partir d'un zoom numérique d'image.

Source/ledger en proofs/ledger.jsonl, snapshots observés du témoin. Chaque snapshot vérifie exactement t = initialT + ticks/60, lecteur/encodeur canonique true, une seule occurrence visible source ou galet (zéro pendant mine masqué ou panne). Pas de raw save final exporté navigateur : les fixtures raw initiales sont présentes ; le ledger atteste le roundtrip et quantité, pas le contenu des octets finaux.

| Graine | Avant | Après extraction | Charge au foyer | Après sortie |
|---|---|---|---|---|
|42 jour|stock4 / gisement5 / source visible|stock6 / gisement2 / galet froid unique|18 / 8,096m|16,6155 / 21,538m / PV100|
|317 nuit pluie|stock4 / gisement5 / source visible|stock6 / gisement2 / galet froid unique|18 / 8,096m|14,625 / 25,509m / PV100|

Panne HTTP réelle de fichier inexistant not-a-real-stone.glb : aucun modèle, action désactivée, stock4/gisement5/source préservés ; après retry vrai GLB extraction unique stock6/gisement2. Les tests contrôlent canonique, pas de duplication, pas d'action invisible. Capture panne et retry intactes. CPU transfer.test.ts complète la preuve par vrai décodage binaire invalide et save avant/après refus **octets identiques**, clock natif indépendant continue .25s, même instance mesh transférée, deuxième appel refusé et bytes identiques.

## Reproduction

Depuis racine du LAB exact :
- node --experimental-strip-types experiments/pierre-harness/generate.mjs
- node --experimental-strip-types experiments/pierre-harness/rig-probe.mjs
- node --experimental-strip-types experiments/pierre-harness/camera-probe.mjs
- node --experimental-strip-types --test experiments/pierre-harness/transfer.test.ts
- node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --lib ES2022,DOM,DOM.Iterable --module ESNext --moduleResolution Bundler --allowImportingTsExtensions experiments/pierre-harness/main.ts experiments/pierre-harness/env.d.ts
- node_modules/.bin/vite build --outDir dossier-temporaire --config experiments/pierre-harness/vite.config.ts
- CHROMIUM_PATH=<binaire cloud déjà disponible> node_modules/.bin/playwright test --config experiments/pierre-harness/playwright.config.ts --workers=1 --retries=0

GO technique du témoin séparé, NO-GO revendication de qualité finale ou activation publique tant que le cumul v11/M1-M3 et QA UI mobile/visuelle neutre n'existent pas. Aucun coût, aucun PC personnel, pas de PR ni publication.
