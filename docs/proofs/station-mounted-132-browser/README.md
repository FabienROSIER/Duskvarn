# Chrome .132 LAB — montage et amélioration des ouvrages
Source exacte [a236435b](https://github.com/FabienROSIER/Duskvarn/tree/a236435bda3930e3214588551741ca036f1ae1e4), preuve native préalable [2f3b0466](https://github.com/FabienROSIER/Duskvarn/tree/2f3b0466fcf666e9a5618e94fa761923ea1c3c06), build exact issu de ces sources. Cloud (aucun PC), Chromium 158.0.8127.0, CPU 5–8 exclusivement pendant essai, port 49211, viewport 844x390 tactile, un worker, zéro retry, max failures 1, budgets des tests inchangés. Pas de jeu utilisateur ni production.

## Verdict
**5/5 réussis, 0 fail/skip/retry, EXIT 0 (2.2 min).**
|Test source|Durée|Réellement vérifié|
|---|---:|---|
|station-upgrade-native.spec.ts:8|17.2 s|4 modèles II montés simultanément, scierie active et production jardin / scierie conservées|
|:18|36.1 s|vrai ancien modèle quand pack indisponible, achat bench II refusé, prix et sauvegarde intactes, retry URL=2, ensuite achat exact|
|:33|35.1 s|historique WorkbenchII manquant malgré pack révision disponible ; attente, panne, nouveau clic après retry, débit exact|
|:53|18.6 s|vraies cartes Camp II acquis avec modèles I provisoires / II historiques; retry carte ciblée, aucun débit, statut monté sur 4 propriétaires, valeurs de sauvegarde inchangées|
|:74|17.8 s|pack révision absent garde les actions brace/improve désactivées, retry carte, seul ID scierie choisi est payé (18 planches,19 cordes), jardin non amélioré|

Aucun remboursement ajouté ou testé spécifiquement dans ces 5 cas ; démontage et remboursement natifs restent inchangés et préalablement couverts par la suite 1124/1124. Pas d'affirmation téléphone physique, FPS, migration supplémentaire. Pas de modification code depuis la preuve native.

## Captures réelles
![Quatre bâtiments II et productions](quatre-batis-II-production-mobile.png)
![Niveau acquis II, modèle II historique et I provisoire](cartes-provisoires.jpg)
![Scierie II après vrai retry sans paiement](carte-scierie-monte.jpg)
![Carte de base I avant achat, stock 20/20](achat-neuf-refuse.jpg)
![Scierie II choisie, stock 18/19](achat-neuf-scierie-monte.jpg)

Les JPEG sont les screencast frames brutes des traces (pas de retouche) au timestamp voisin de l'assertion. Le détail des états hors champ défile dans les assertions, pas nécessairement visible à une seule capture. Voir frames.log pour callId, timestamps exacts, ressource et hash. Deux autres captures sont archivées pour le refus d'achat bench et Pause. Traces brutes ZIP gardées localement cloud, non republiées intégralement pour volume ; RAW-TRACE-SHA256.txt en garantit l'identité. Logs et preuves dist complets dans ce dossier.

dist/index.html SHA 60bb53eb2749b82e33d9f88a786c7768dc98d299dc87812d75bde50869ae402a, dist/assets/index-BNRVKOmo.js SHA 03bb4b5e0e0a6299fe8cb053d609e69e1d7af94ffd27f750697738bb534c2fbf ; manifest avant/après strictement égal.
Exécution : taskset -c 5-8 env DUSK_TEST_PORT=49211 CHROMIUM_PATH=/tmp/chromium ./node_modules/.bin/playwright test tests/station-upgrade-native.spec.ts --workers=1 --retries=0 --max-failures=1 --trace=on --output=/tmp/dusk-station-browser-132/results --reporter=list.
