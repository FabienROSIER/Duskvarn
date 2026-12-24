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
