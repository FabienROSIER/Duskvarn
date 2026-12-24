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
## Reparent LAB futur J2 + J3 + HUD

Cumul indépendant sur parent unique `12e482610833180fdc2dccb860776ef14bcd1574` (arbre `1d71734fe785a38f455a82361bbc9eaf17ac1452`). Seul delta HUD `7beb01362ae2311dd6353bb05602e03bf9d6cde0`→`a649cd738e00e30597b048d59475dd73ee0d6143` repris : test exact RED/GREEN blob `a7b6614ba2620d7a4f0f487dd637fa4359d11ab9`, mesure du panneau/observer dans `src/main.ts` reprise sans changer ses lignes, CSS ajouté en fin de fichier. Un seul conflit textuel `src/style.css` résolu en conservant intégralement le bloc compact J2/J3 et en ajoutant, sans réécriture, la règle paysage HUD. Le bloc pleine largeur Caillebotis initial, les règles portrait, les contrôles Pause et tout le catalogue J2/J3 restent identiques. Toutes les autres sources, test historiques, modèles Blender, moteur et session/historique de sauvegarde sont identiques au parent. Pas de J4/J5, version publique inchangée.

La [preuve HUD antérieure](https://github.com/FabienROSIER/Duskvarn/blob/8be743b500ed536ace0bb673fdc6670f9f8a1bf5/docs/LAB-CONSTRUCTION-HUD-POCKET-24DEC.md) documente 1 RED attendu et 5/5 ciblés sur a649, **pas** le cumul J3. Preuves J2/J3 antérieures distinctes. Sur ce cumul exact : **936/936 natifs**, 60/60 CI Python, typecheck et build Vite verts. Inventaire Playwright effectif base 599/195 → cumul **601/196** ; comparaison multiensemble des identités `fichier › titre complet` (lignes/colonnes ignorées) : 599 anciennes conservées, 0 perdue, 2 nouvelles dans `construction-hud-pocket.spec.ts`. Aucun test navigateur exécuté sur le cumul dans cette tranche ; qualification ciblée de J3 renderer (5), J2 gardes (3), HUD (2) et historiques utiles à lancer uniquement sur allocation Chrome. Ni PR, ni CI distante, ni publication .128/.129.

## Recette ciblée réelle du cumul J2 + J3 + HUD

Candidat distant **`b0e475ff94584a5b3d9b7a927a3dbe3af11e7467`** arbre `aee0cd403edfd25ee1facf2352edfcea41a32758`, parent `12e482610833180fdc2dccb860776ef14bcd1574`. Checkout exact et build typecheck/Vite avant démarrage. Chromium cloud, 1 worker, zéro retry, stop premier RED. **10/10 PASS, 4,0 min, exit 0**. [Résumé JSON filtré](proofs/j3-hud-b0e-24dec/playwright-summary.json) contenant SHA256 des journaux originaux et des PNG, vrais blobs Git des trois fichiers de tests, statuts/durées, mesures DOM, [passages effectifs du journal](proofs/j3-hud-b0e-24dec/playwright-filtered.log). Ce n'est pas une qualification exhaustive des 601 scénarios inventoriés.

| Scénario réel ciblé | Résultat |
|---|---|
| HUD 1280×720, stocks/commandes/refus/Pause/reprise | PASS 1,3 min |
| HUD 844×390 mêmes gestes tactiles | PASS 46,8s |
| J2 existant, GLB absent, carnet préservé et retry distinct | PASS 7,1s |
| Premier achat J2, panne GLB, aucun débit ni obstacle, retry et pose vraie | PASS 23,2s |
| Navigation clavier J2→casier P1→mur, annulation sans paiement | PASS 18,4s |
| J3 possédé 320×480, huit appuis, deux dalles, acteur élevé et retour natif sol | PASS 8,3s |
| J3 possédé PC 1280×720, mêmes vérifications | PASS 16,8s |
| J3 possédé transport abort, aucune ancienne rambarde fermée, zéro écriture et retry qui monte la vraie paire | PASS 18,9s |
| J2 historique fermé, quatre pilotis et rampe, zéro requête J3 | PASS 6,5s |
| J3 distal en panne, J2 local authentique non bloqué, aucune géométrie de remplacement | PASS 10,0s |

HUD : rectangles ouverts mesurés PC top109 / HUD bas103 (marge6), tactile top57 / readout right524 / panneau left566 (42px horizontaux), aucun chevauchement ni indicateur recouvert, les huit indicateurs dans le viewport. Les cartes supplémentaires allongent le scrollHeight à 677/467 PC et 689/203 tactile, sans prendre les autres commandes ni le centre de scène. Vrai refus de pose sans débit (aucune construction payée revendiquée dans les deux tests HUD). [PC ouvert](proofs/j3-hud-b0e-24dec/hud-pocket-open-1280.png), [PC refus](proofs/j3-hud-b0e-24dec/hud-pocket-refusal-1280.png), [844 ouvert](proofs/j3-hud-b0e-24dec/hud-pocket-open-844.png), [844 refus](proofs/j3-hud-b0e-24dec/hud-pocket-refusal-844.png).

J3 : véritables captures originales [acteur haut en portrait](proofs/j3-hud-b0e-24dec/j3-owned-320.png) et [retour sol](proofs/j3-hud-b0e-24dec/j3-ground-320.png), [acteur haut PC](proofs/j3-hud-b0e-24dec/j3-owned-1280.png) et [retour sol](proofs/j3-hud-b0e-24dec/j3-ground-1280.png), [abort réel et pause sûre](proofs/j3-hud-b0e-24dec/j3-abort-original-conserve.png), [retry et paire authentique](proofs/j3-hud-b0e-24dec/j3-retry-real-pair.png), [ancien J2 fermé](proofs/j3-hud-b0e-24dec/old-j2-closed.png), [J2 local authentique tandis que J3 distant manque](proofs/j3-hud-b0e-24dec/j3-distant-j2-local.png). Le scénario J3 reprend un carnet synthétique acquis par les commandes natives avant chargement, puis conduit l'acteur par vrais gestes jusqu'au sol. Pas de setter de position après entrée. Les poses J3 UI d'achat relèvent de la preuve antérieure du parent, pas de ces cinq tests renderer. Les trois tests J2 de ce run ne produisent pas de capture spécifique : leurs assertions réelles et leurs résultats sont dans le journal filtré. Ni erreur masquée ni retry de scénario. Les preuves sont documentaires, sans changement runtime, sans PR/CI distante ni publication.
