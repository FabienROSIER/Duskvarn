# F1 — vrai Chromium, recette LAB exécutée

Source exacte F1 **06c64e6bfc4e0d462680fe4aee6e121686fcd822**, tree **ed6b547152becb891f39a2e9c61a5c99cbbe3a35**, vérification hashes source/runner/GLB. Exécution cloud le 23/12/2026 08:29–08:30 Europe/Paris, Node24.24 / Playwright1.66.1, 1 worker, zéro retry, aucun changement de seuil ni de code.

Commande : `FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp/dusk-chromium-npm/native:/tmp/dusk-chromium-npm/native/lib CHROMIUM_PATH=/tmp/dusk-chromium-npm/native/chromium npm exec -- playwright test --config experiments/expedition-v11-app-f1/playwright.config.ts`.

**2/2 verts premier passage, exit 0, total 27,6 s** :
- 20,3 s : création consentie E2, titre vraie application LAB sans reprise auto, vrai GLB transmission et rack visibles, Camp lié sans démontage, déplacement par clavier, sauvegarde durable, retour titre après acquittement, reprise et deux originaux identiques.
- 4,4 s : vrai chargement GLB bloqué réseau, refus de montage et état durable/anciens octets inchangés, retry sur URL distincte puis reprise et rendu.

Log brut `experiments/expedition-v11-app-f1/proof/chromium-20261223.log` SHA256 **0384eee79eb39645ac872473bf7e2dc05d6a253bc3a0be0357a74526abe039a5** et last-run.json passed. 632/632 natifs précédemment, mode normal inventaire 471/165 inchangé (revue CPU séparée 8ffb20b). Chrome libéré immédiatement après fin.

GO F1 **LAB** seulement. Le lot n'implémente pas encore l'installation dans Camp ni les commandes du moulin, validité des bases scierie/casier Blender hors tests F1, tailles mobile non testées, pas de claim de migration utilisateur ou de compatibilité production. Prochain F2 isolé : consentement copie staging, coût, trois modèles prêts et interactions natives, retour en mer et persistence. Aucune nouvelle recette Chromium lancée après ces 2 tests.
