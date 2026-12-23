# QA ciblée indépendante du cumul .126 – 23 décembre 2026

**GO ciblé uniquement** sur source distante 0e7980c4b80a63f9c01a0f76178de51b6f2a0316, arbre c4f5b1d39f8ea21eac26be2df8f5e76bd8817a99, branche dot/lab-126-cumul-map-p2-reparent-23dec (ls-remote vérifié). Réemploi du checkout CPU duskvarn-126-cumul-cpu-qa et dist privé. Le précédent HEAD synthétique cf7e903b différait exclusivement d'un document de preuve; checkout détaché authentique effectué avant sélection/run. 734 tests natifs et 49 CI CPU attestés par audit_art (non réexécutés ici), inventaire complet 546/180. Dist 76 fichiers, SHA256 JSON canonique 56fd3ee8742c7a71218364be9597dfded78e31dd50cd997408a864bcce677a15, manifeste recalculé et strictement égal avant/après. Aucun rebuild, copie du dist ni modification tracked.

## Sélection et résultat
Union 24 cas préqualification .125, 4 cas P2 prix/casier, 7 cas Archipel/canot. 35 identités uniques, 16 specs; aucune différence de métadonnées par rapport aux preuves de chacun des lots et à l'inventaire exact 546/180. --list natif compare strictement la sélection avant exécution. Chromium cloud réel /tmp/dusk-chromium-npm/native/chromium, 1 worker, 0 retry, scratch privé et serveur 49643; npm exec playwright test --workers=1 --retries=0 --reporter=list,json avec 16 fichiers et regex de sélection scellée.

Du 12:22:29 UTC au 12:34:41 UTC, 731826 ms : **35/35 PASS, zéro échec/skip/flaky/retry**. report_cases natif vérifie un résultat unique passed retry0 sur chaque identité, aucun projet inattendu, égalité stricte des 35 métadonnées attendues.
- Préqualification .125, 24/24 : 8 UI portrait/paysage (arpenteur, appuis, HUD, plans/recettes/camp), 6 Fend-Sel réel chargement/refus/retry et combat, 4 Établi I/II, 6 interop guard refuge/casier, switch même seed, porte transport et bloc descente.
- P2 prix/casier 4/4 : 13 prix recette illustrés et transaction vraie corde dans les deux orientations, retrait du casier en portrait et paysage.
- Archipel/canot 7/7 : ancien test flaky portrait, bureau avant déverrouillage, paysage clavier, nouveau bouton disabled pendant vraie requête suspendue, refus/réessai et reprise saine automatique/volontaire.
Observation capture réelle P2 portrait pic.png : prix planche/corde/pierre lisibles, stock/quantité et manque de matériaux différenciés; preuve ponctuelle, pas audit esthétique exhaustif. Captures locales intactes.

## Preuves byte-exact
docs/proofs/qa126-cumul-independante-23dec/ contient log brut, reporter JSON de sélection et résultat, dictionnaire canonique scellé. SHA256 :
- chromium.log c25c1ac3d8d4a1bfdb67840466cc50d594f0696cffdf51413ae53fd2bf2edaf9
- selected-canonical.json 9045d64095297093a8ea7810f1f7b7baa825455ef8e4f40d7250a1c253ba2124
- green.json 5d0e68877207bebed16d5e9bd9863bbebe8d4e84cb268eb857461fcb088fbe49
- selection-list.json 3a1a3299fc91b3f6a8f3717fe3570d1dc8241bd61334d5bd16de62c6cec573db

**Limites** : tests ciblés seulement, pas de test exhaustif local, pas de PR/CI/production. Toute qualification finale requiert source exacte, build/inventaire/ciblés et CI exhaustive sans flaky, et autorisation de publication. La preuve ne dispense aucun gate.
