# LAB — Réserver le HUD pendant la construction (P1)

Base exacte .128 : `7beb01362ae2311dd6353bb05602e03bf9d6cde0`, arbre `62b904bb7740227236a31c9ca55ff19acbae3e45`. Branche de recherche indépendante, aucun déploiement. Ce lot ne traite ni les notifications J3 ni le carnet J5.

## Problème observé
- Capture originale [catalogue-1280-refus](https://github.com/FabienROSIER/Duskvarn/blob/06db18eeae3b3e79e8908a938693ce6c1d294774/docs/proofs/ui-128-audit-cdbc-24dec/catalogue-1280-refus.png) : panneau à droite dès y~65, HUD jusqu'à y~103, ligne des stocks couverte.
- Capture originale [arpenteur-844-refus](https://github.com/FabienROSIER/Duskvarn/blob/06db18eeae3b3e79e8908a938693ce6c1d294774/docs/proofs/ui-128-audit-cdbc-24dec/arpenteur-844-refus.png) : paysage tactile historique à préserver.
- Le plafond actuel en paysage réserve seulement 50px après le bord supérieur, alors que le sac peut être plus haut (stock, état abrité, avertissement).

## Contrat
1. Paysage suffisamment large (>=761px) et haut (>=360px), mesure des rectangles HUD/Pause réellement visibles qui croisent horizontalement le panneau, marge 6px ; ajuster uniquement le plafond de hauteur du panneau. Ni déplacement du HUD, ni changement de polices/cartes, ni changement du z-index.
2. Préserver la zone défilante existante et les commandes fixes. Une hauteur minimale du panneau protège les commandes dans un viewport exceptionnellement contraint ; si HUD anormalement haut, priorité aux contrôles. Portrait et vues minuscules gardent leurs budgets existants. Ne pas traiter les toasts ni la pose native.
3. Réutiliser la mesure existante du panneau et observer les sous-zones du HUD/Pause, pas de polling frame. Recalcul à l'ouverture, fermeture, redimensionnement et état HUD, sans mutation du carnet.
4. Test Playwright réel sur 1280×720 souris et 844×390 tactile : reprise réelle, ouverture catalogue, lecture des stocks, rectangles non chevauchés, sélecteur et boutons réellement hit-testables >=44px (centre et quatre points intérieurs), caméra et joystick non couverts si visibles, changement de famille/plan et vrai refus sans débit, Pause puis reprise et fermeture. Captures originales.
5. Le test doit échouer sur le parent .128 au moins pour le recouvrement PC. RED anticipé, non exécuté dans cette tranche ; aucun succès navigateur revendiqué sans allocation cloud QA.

## Recette à planifier
- Compiler, lister les tests puis exécuter `tests/construction-hud-pocket.spec.ts` sur le commit tests-seulement, conserver le RED exact.
- Réexécuter sur le commit correctif, captures 1280/844. Vérifier également `construction-catalogue-familles.spec.ts` (320,844,1280), `construction-catalogue-lecture.spec.ts`, `construction-portrait-compact.spec.ts`, `arpenteur-ui.spec.ts` et les parcours historiques mission sur cumul exact.
- Aucun changement des tests historiques ; aucun test ou Chromium démarré par cette branche de préparation.

## Préparation du correctif (non exécuté)
`src/main.ts` étend l'observateur existant aux deux blocs HUD et à Pause. Une marge de 6px est calculée uniquement sur les rectangles qui croisent horizontalement le panneau ; le passage sous un voile conserve les dimensions. Le CSS nouveau, limité au paysage >=761×360, conserve le plafond historique de Pause. Il réserve le HUD mesuré sauf si ce dernier laisse moins de 200px ou moins que le cadre fixe + 96px de défilement, auquel cas les commandes priment. Aucun changement de styles des cartes/commandes ou de logique du jeu. Rotation/resize et variation du HUD déclenchent la même mesure ; aucun polling. Le portrait reste intact.

Le test de recette est le commit précédent ; aucun run, build, typecheck ou preuve de réussite dans cette tranche.
## Exécution RED → GREEN et régressions mesurées

Recette réellement exécutée par l'agent principal sur Chromium cloud, 1 worker et zéro retry. Le test `tests/construction-hud-pocket.spec.ts` est **strictement identique dans les deux copies exécutées et dans les deux commits** (blob Git `a7b6614ba2620d7a4f0f487dd637fa4359d11ab9`). Le correctif ne change que `src/main.ts`, `src/style.css` et ce document ; le test lui-même ne change pas.

- RED exact `8d5571384324cf52d1341cbadc1e79656ef463c9`, arbre `691234bedca85afc8d9875d3025653697384d0b9`, parent `7beb01362ae2311dd6353bb05602e03bf9d6cde0`. Un scénario 1280×720 échoue comme attendu en 19,725s à la vérification d'intersection DOM ligne41. Le panneau x955–1265, y64–706 recouvre le bloc des stocks x884–1213, y14–103. Les quatre indicateurs (bois, pierre, fibre, baies) sont occultés; la vie/énergie/température restent visibles. [Capture RED originale](proofs/hud-pocket-a649-24dec/red-open-1280.png), [résumé RED extrait du JSON Playwright](proofs/hud-pocket-a649-24dec/red-summary.json).
- GREEN exact `a649cd738e00e30597b048d59475dd73ee0d6143`, arbre `0b29ad62b009b55d3139df0d18d94ddcb8eca195`, parent RED : **2/2 nouveaux tests**, PC 74,533s et tactile 844×390 45,146s ; total 122,692s. Build Vite effectué avant le run. Même fixture synthétique seed118, bois2/pierre7/fibre0/baies4. Les huit indicateurs mesurés sont dans le viewport et aucun n'est recouvert. Le test utilise de vrais clics/taps et vérifie dimensions ≥44px, ratio viewport1 et hit-tests en cinq points pour Pause, Fermer, Pivoter, Poser ici, caméras, sélecteur, vrai choix Mur et Lié/Libre. Vrai pivot caméra, tentative de pose refusée (« Il faut »), stock et bâtiments inchangés, Pause, reprise avec panneau encore accessible puis fermeture. **Ce scénario ne teste pas une construction payée** ; il teste le refus par le véritable bouton.

| Mesure d'ouverture | RED 1280×720 | GREEN 1280×720 | GREEN 844×390 |
|---|---:|---:|---:|
| Haut panneau | 64 | 109 | 57 |
| Bas du bloc stocks | 103 | 103 | 79 |
| Panneau x gauche | 955 | 955 | 566 |
| Bloc stocks x droite | 1213 | 1213 | 524 |
| Intersection avec stocks | oui | non (6px verticaux) | non (42px horizontaux) |
| Intersection Pause/objectif/caméra/joystick visible | aucune | aucune | aucune |
| Indicateurs stocks occultés | 4 | 0 | 0 |
| Options scrollHeight / clientHeight | 587 / 512 | 587 / 467 | 587 / 203 |
| Centre de scène hit-testable | oui | oui | oui |

[Résumé GREEN extrait du JSON Playwright](proofs/hud-pocket-a649-24dec/green-summary.json) · [PC ouvert](proofs/hud-pocket-a649-24dec/green-open-1280.png) · [PC refus](proofs/hud-pocket-a649-24dec/green-refusal-1280.png) · [844 ouvert](proofs/hud-pocket-a649-24dec/green-open-844.png) · [844 refus](proofs/hud-pocket-a649-24dec/green-refusal-844.png). Inspection des PNG originaux : la ligne complète des quatre stocks, auparavant derrière Fermer/panneau, est désormais lisible en PC ; Pause séparée, scène, avatar et commandes de base visibles; le catalogue défile davantage au lieu de recouvrir le sac. En paysage tactile, le bloc stocks reste à gauche du panneau.

### Régressions sur ce même GREEN

Seconde exécution réelle sur `a649cd7`, 1 worker, zéro retry : **3/3 tests historiques**, 72s environ : Arpenteur tactile 844×390 apprendre à la veine, tracer, reprendre et effacer (15,7s) ; catalogue familles PC 1280×720 navigation et refus sans couvrir la visée (35,9s) ; lecture portrait court 320×480 earned seed42 (18,8s). Les trois blobs de tests exécutés sont contrôlés identiques aux blobs du commit dans le [résumé régressions](proofs/hud-pocket-a649-24dec/regression-summary.json). En 320 : Mur et Porte entièrement dans le scrollport avant défilement, y399,609–458,797 dans y290–462, largeur101 hauteur59,188 ; joystick intact, centre scène accessible, choix/réduction sans débit. Les tests d'apprentissage et de navigation gardent leurs assertions natives/chiffres. [Arpenteur](proofs/hud-pocket-a649-24dec/regression-arpenteur-844.png), [catalogue PC](proofs/hud-pocket-a649-24dec/regression-catalogue-1280.png), [portrait ouvert](proofs/hud-pocket-a649-24dec/regression-lecture-320.png), [portrait sélectionné](proofs/hud-pocket-a649-24dec/regression-selection-320.png).

Total exact GREEN : **5/5 navigateur ciblés** sur deux exécutions, distinct du RED antérieur (1 échec attendu). Résumés JSON filtrés en lecture seule depuis les journaux Playwright originaux : statuts, durées, mesures DOM, SHA256 des fichiers JSON/log/build et du ZIP trace RED original. Aucun chemin absolu ni contenu de trace/sauvegarde utilisateur diffusé ; les PNG sont les originaux inchangés, non recadrés. Tous les scénarios restants, les viewports/zooms extrêmes et le cumul .128 complet ne sont pas déclarés validés ici. Branche LAB documentaire uniquement, ni code supplémentaire, ni PR, ni publication.
