# Dent / Volet des deux revers — recette après révision DA 23 décembre
**PASS technique 3/3 ; NO-GO lisibilité/activation.**
Commit distant exécuté eb6487c0e6c2f745e01171e1448d086234235fda, arbre
3efe8929145adf3170f3381987a310d7271db220, worktree frais détaché. Planche
b29e4df2 scellée avant Blender. Révision atlas/UV et GLB 586ca5da, identité
triangles positions/normales strictement prouvée en CPU, pas de changement caméra,
rendu, éclairage, native, jeu ni scénarios. Chromium cloud 158.0.8127.0,
1 worker, 0 retry, premier essai, durée 23,472s à 10:59:39.177Z.
0 skip/flaky/fail. Commande identique :
npm run e2e -- --config experiments/dent-volet-lab/playwright.config.ts --workers=1 --retries=0 --reporter=list,json
TMPDIR et transform cache isolés. Quatre captures WebGL originales ci-jointes,
rapprochées des quatre captures initiales dans docs/qa/dent-volet-browser-23dec.

- 42 portrait jour 320×480 : vrai accès poignée ouest, vent est, action de
  copie et déploiement/repli sans débit ni changement horloge, ancienne
  paire source/backup intacte, ancien lecteur future. Différence pixels
  tendu/replié 282 (ancienne 279).
- 317 paysage nuit 844×390 : vraie poignée est, vent ouest. Déplacement natif
  protégé 1,3s, température 66,040 -> 65,156 ; non protégé même durée
  66,040 -> 61,360 ; gain relatif 3,796 points, mêmes valeurs que premier pilote.
  Changement vent réellement natif, repli puis retournement, sauvegarde/relecture
  exacte. Différence pixels tendu/replié 162 (ancienne 170).
- Transport vrai suspendu/timeout, retry 2 refusé, retry 3 vrai GLB chargé,
  ancien retour tardif disposé, absence de faux mesh, aucun débit. Garde
  locale après dispose, restauration vraie GLB, marche au quai, retour
  shoal sans décès malgré volet indisponible au quai. Paire historique intacte.

## Inspection des quatre vraies captures après révision
Aucun agrandissement artificiel. Portrait jour : lin clair et bande ocre mieux
discernables, poignées un peu plus contrastées, mais panneau vu de biais
sur une faible surface. Les deux états sont plus lisibles côte à côte.
Paysage nuit : le panneau reste minuscule et sombre, poignées petites, états
difficilement reconnaissables sans comparaison. Les pixels changés ne mesurent
pas la compréhension ; aucune amélioration discriminante nocturne démontrée.
**NO-GO visuel, app et longévité**, arrêt des simples retouches d'atlas :
l'échelle projetée et le placement près du relief limitent l'affordance.
Ne pas ajouter de lueur arbitraire ni déplacer le modèle seul hors collider.
Une future proposition doit examiner un abri identifiable sur plus grand
obstacle natif (nouvelle conception, emprise, atteignabilité, mécanique,
sûreté et planche avant Blender), ou remplacer cette idée par une activité
locale distincte ; ne pas déployer ce prototype ni prétendre qu'il motive un retour.

Budget 10 146 triangles max inchangé, aucune mesure FPS téléphone réel.
Ce harness isolé n'affiche ni héros/ui réelle ni canot : ce n'est pas la preuve
app ou un test neutre. Aucun changement main/public.
