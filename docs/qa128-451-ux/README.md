# Recette ciblée UX — construction LAB 451bbc2

Ce dossier atteste **451bbc264849539f069c99f38dd28cc4514f252f** arbre exact **9c4caad7c2f15e4cef49325c1dd7926bdd8d96b4**, sur clone cloud propre et indépendant, npm ci + npm run build réussis. Source inchangée. Preuves 414e410 séparées dans f64609fa19f29734fc773e708b534c63f69bcdf6 ; ne pas attribuer ces résultats au nouveau candidat.

Chromium 158 cloud @sparticuz, mêmes bibliothèques et un worker, aucune altération de modèle/runtime. Lancement 2026-12-24 08:09:03.980 UTC. Durée 111.408 s, **7/7 navigateurs ciblés**, 0 skips, retries, flaky. **9/9 CPU ciblés** ancrage-retour, construction-catalogue, deplacement-interface, plancher-porteur-display. Commande navigateur : CHROMIUM_PATH=/tmp/chromium FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp DUSK_TEST_PORT=49331 npm exec -- playwright test tests/ancrage-retour.spec.ts tests/construction-portrait-compact.spec.ts tests/plancher-porteur.spec.ts tests/deplacement-etabli.spec.ts --grep 'mode Lié|portrait court|paysage : catalogue|320×480|déplacement établi sans frais et reprise 390×844' --workers=1 --reporter=list,json

- Lié ancré, Lié sans ancrage, Lié refusé : vraie géométrie, badge exact, coût débit conforme ou aucune mutation, action valide primaire et action refusée non primaire.
- Portrait court 320×480 : catalogue replié après choix, changement de plan et retour, aide/cost/raison visibles, quatre commandes ≥44×44, toast au-dessus du panneau avec au moins 2 px, absence de paiement lors du refus.
- Paysage 844×390 : catalogue visible après choix, contrôles historiques conservés.
- Déplacement de l'établi portrait 390×844 : source opaque conservée, aperçu, annulation, rotation, confirmation 0 coût, ID et inventaires exacts, relecture.
- P1a portrait 320×480 : sélection support authentique, preview root/GLB, annulation et placement payant correct, reprise, transfert et retrait appui protégé. Capture : Sol/Sur plancher, choix Casier et coût/état/résultat visibles, bouton de choix restant dans le défilement du petit panneau selon taille. HUD couvre encore une partie du haut de la scène; ne pas affirmer tout le contenu visible simultanément.

Aucun navigateur utilisé sur ordinateur personnel, aucune sauvegarde brute publiée. Recette ciblée, pas une recette exhaustive ni validation du futur .128 entier. Les captures sont de vrais écrans de fixtures synthétiques.

- [wall-compact-refusal.png](wall-compact-refusal.png) — SHA256 `1540add6a219567449dc949b887f6d3b6d300a1f65e57c069c819ffdf2629483`
- [p1-compact-preview.png](p1-compact-preview.png) — SHA256 `3a10f4bdd193b507321e80e00cf2f277a21441303cf9f126472f0fe3448707f6`
- [p1-compact-after.png](p1-compact-after.png) — SHA256 `dc2e1270b1e05544799b3f626aabfdb93640c2905751cc1c1177ce436670b3f7`
- [move-portrait-preview.png](move-portrait-preview.png) — SHA256 `101cd1dbb808cc6ed95cf090c41892efcf4985592a5af97a72c3e15a43bbc450`
