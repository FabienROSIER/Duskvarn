# Transport visuel Pic/Cape I strict — future LAB sur .132
Source GREEN **f56b4bd8d833bdc53363720d0477dc9ccaa48def**, arbre c6deacaac0afd0458d3439af8b2537c7dfebe392, parent RED 5bafcc858b263e75aae038598e06a67344ed4634 arbre5df9620aa308a0faac23d31b3c9f1281393c0651, parent de référence **3e6a06e8271cf74750195cd58a7529643223c0fa** (quatre vrais parcours haches). Version 0.1.132 LAB inchangée, aucun nouveau modèle, PR, main, CI distante ou publication.

## RED puis GREEN causal
[RED initial](QA-PIC-CAPE-STRICT-132-RED-24DEC.md) : 2/2 rouges (timer 12 s ne débloquait pas les deux relances ; modèle réel altéré scale/atlas pourtant visible). Implémentation :
- `hero-base-gear.ts` : définition des contraintes natives exactes, une primitive authentique PicCarrier 584 triangles/1098 verts, CapeDoublee 672/464, six bornes historiques, repère identité, unique propriétaire enfant direct, UV finies, index valides, normales, une matière opaque et un atlas 256×128 (dimensions contrôlées). Pas de skin, instances, morphes ou pièces supplémentaires. Contrat structurel et vrais fichiers de build identifiés, pas une authentification cryptographique des pixels de chaque réponse réseau.
- `heros-blender.ts` : réutilisation du slot strict historique 12 s, retry URL distincte, libération late/invalid/dispose une fois ; animation d'outil/rig/appuis inchangée. Lazy Pic à terre possédé/Cape possédée ; aucun asset I requis par II déjà monté. Vrai base I provisoire si nécessaire/possédé, pas de modèle fictif. Préchargement possible pendant pack II en attente comme auparavant, aucun blocage sur cette dépendance lorsque II prêt.
- `render.ts` ajoute uniquement deux états effectifs (picModelStatus/capeModelStatus), conserve data-pic/data-cape/secours/versions/visible. `main.ts` ajoute texte Pause par propriété et état effectif et raison d'affichage du bouton retry existant ; pas de nouvelle condition pour jouer, couper, miner, acheter ou reprendre. II authentique déjà monté ne devient pas indisponible à cause d'un I. Aucune indication de modèle avant montage en scène. Cape I temporaire affichée en tant que telle, pas présentée comme Veste II. Pas de badge HUD supplémentaire, pas de duplication de contrôle. 
- `world.ts`, cloches-session, recettes, rendement, chaleur, coût, mission, sauvegarde et appuis .130 intactes. Le pic absent conserve geste sans outil et rendement historique ; la cape payée protège toujours thermiquement même si modèle indisponible. Les assets (y compris haches lisibles) sont identiques octet à octet. Deux fixtures Node historiques ne changent que dimensions de l'image substituée pour le décodage CPU, pas leur vraie géométrie ou assertions. 
- Nouveau test natif : vrai timeout standard par horloge native Node de test 11 999 +1 ms (pas l'affirmation de 12 s réelles navigateur), retry indépendant exact ?retry=2, modèles retardés libérés une fois sans montage et nouveaux assets réels montés. Test invalid scale/atlas rejeté, aucun proxy, puis II réel. Deux tests distincts supplémentaires : validation propriétaire/UV/index/pivot et II déjà disponible zéro demande I + textes Pause. Les mocks de transport qui représentent GLTFLoader incluent son champ animations comme vraie réponse. TypeScript initial nécessitait une garde de type sur image/arrays ; pas d'assouplissement des conditions.

## Vérification native et build exact
```
node --experimental-strip-types --test tests/hero-base-gear.test.ts tests/hero-upgrade-native.test.ts tests/cape-reauthor.test.ts
12/12 GREEN (4 nouveaux, 8 historiques)
npm test
1126/1126 · 0 fail/skip/cancel · 118587.550439ms
python scripts/ci/test_pilot.py   31/31
python scripts/ci/test_promote.py 22/22
python scripts/ci/test_planner.py  7/7
npm run build: type + Vite green
playwright test --list --forbid-only --reporter=json
632 identités / 201 fichiers ; 629 anciennes strictement égales, 3 nouvelles distinctes.
```
CPU cloud1–2 ; aucun navigateur à ce stade. [Inventaire](proofs/pic-cape-strict-132-24dec/inventory-sha.json), canonical SHA93fc9ebc10acb599f86b2586e79a918244bbbc93a95c64cabe622e9a00595515. [Dist manifest](proofs/pic-cape-strict-132-24dec/dist-manifest.json) exact 86 chemins, 56 chemins/hashes identiques au parent haches, 48 GLB tous bit-identiques (dont Pic I, Cape I, nouveau pack haches); reste cascade content-address chunks/index. Aucun nouvel art.

## QA navigateur préparée, pas encore exécutée
Trois tests distincts : Pic/Cape I abort, timeout réellement suspendu puis relance avec Pause et sauvegarde synthétique inchangée pendant relance (le délai réel reste standard 12 s), état II vraiment chargé sans demande base. Récolte vraie +3 pierre avec outil absent dans les deux premiers, geste sans outil, indication claire, commandes accessibles, vrais fichiers chargés. Vérifier ordre/identités, absence de doublon, retry ?retry=2, ancien transport tardif après relance, retour au jeu. Rejouer aussi historiques pic-carrier/cape-doublee et haches si fenêtre QA autorisée. Aucune prétention de 632 parcours réalisés.

## Suite visuelle haches : mesure joueur à cadrage égal hors établi
La vraie QA précédente acquisition 4/4 est fonctionnelle mais l'établi occulte les têtes (voir QA-HACHES-LISIBILITE-132-BROWSER-24DEC.md). Comparatif futur distinct, pas inclus ni exécuté ici :
1. Même fixture synthétique acquise, mêmes vrais achats base→I→II, seed/éclairage journée comparable, capture originale après action terminée. N'utiliser que commandes tactiles/clavier publiques, pas de setter caméra/position/horloge/état après lancement.
2. Marcher vers une vraie clairière atteignable au sol depuis l'établi, vérifier position native via la sauvegarde Pause/lecture seule. Retour par vraie marche pour acheter, puis retour à même zone/cible. Impulsions courtes initiales et corrections aller/retour si dépassement, arrêt borne temps réelle et nombre de pulses (pas de téléportation ni centrage forcé). Orientation finale par petit mouvement réel identique, caméra normale et cap identique via commandes publiques, pas zoom d'étude. Relever positions/angles/temps réels et tolérances avant comparaison ; si position/cap/lumière ou visibilité de tête non comparables, arrêter honnêtement. 
3. Trois PNG 1:1, tête de hache dégagée vérifiée, comparaison visuelle à échelle réelle. Si différence reste insuffisante, proposer badge HUD accessible de niveau authentique en lot minimum distinct (aucun halo ou zoom artificiel). La surface projetée CPU préexistante n'est pas une preuve de perception live. Pas de modification art ou mécanique.

Priorité construction indépendante ; aucune requalification J6 nouveau fer ni animation main-dos. Décision root avant intégration et version publique.
