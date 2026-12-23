# UI P0/P1 .124 LAB — recette cloud du 23 décembre
Parent exécuté 940297c8aef1b011aab0fa0dd7628d4d509059da arbre
480447f084a152365b086dc7b4b0826fb4c1cb27. Parent RED tests-seuls
4c89ca85aa4b544e82d6c3a88d8ac31779567d6a arbre4420e20fad001985193b0da57f545c43be727af9.
Arbres exacts locaux vérifiés avant build/recette, sans modification pendant tests.
Chronologie et CPU : [note de source](../../QA-UI-SABOTS-CRAIE-HUD-23DEC.md).
Chromium cloud 158, 1 worker, 0 retry. **RED réel 6/6 échecs attendus**
(97,391s, 11:25:10.260Z ; préflight preview sans build ne fut pas un essai Chrome).
**GREEN 8/8 PASS premier essai** (269,825s, 11:29:12.044Z, zéro fail/skip/flaky).
Les six mêmes tests RED puis deux tests pictos voisins.
Commandes exactes :
- RED : npm run e2e -- --workers=1 --retries=0 --reporter=list,json tests/ui-excursion-hud.spec.ts tests/fours-ui.spec.ts tests/arpenteur-ui.spec.ts --grep 'HUD réel|mur normalement refusé|apprendre à la veine'
- GREEN : npm run e2e -- --workers=1 --retries=0 --reporter=list,json tests/ui-excursion-hud.spec.ts tests/fours-ui.spec.ts tests/arpenteur-ui.spec.ts tests/ui-pictos.spec.ts --grep 'HUD réel|mur normalement refusé|apprendre à la veine|plans, recettes et camp'
Build requis avant vite preview, ports distincts, TMPDIR/PW transform cache propres.
Logs et JSON bruts joints ; 6 traces RED originales locales, empreintes SHA256 en manifest.
Aucune machine personnelle ni téléphone réel.

## Vérifications et inspection
- 320/844 : vraie hache fabriquée de jour, passage via accueil et carnet
  Cloches sans hache de nuit obtenu par vraies poses et pas natifs ; #inventory
  verbal, #pack-axe et #hud.night concordent, retour au carnet jour avec hache
  normal. Le bouton Frapper désactivé garde son pictogramme générique : il
  n'est pas le stock possédé. Captures jour/nuit montrent réellement les
  positions, pictogrammes, lune et absence de hache dans le sac HUD.
- 42/233 : vraie compétence d'arpenteur apprise à la veine (pas un jeton
  injecté), icône craie à la place de la tente, panneau Tracer ici visible
  sans chevauchement joystick, vraie trace, reprise/effacement et sac intact.
  Captures craie en deux orientations. Alignement retour normal préparé
  mais non joué dans ce run (aucune revendication de vert sur ce scénario).
- 42/233 : vrai ferrage forgé/retour sur pente, statut refuse sans sabots ;
  stock affiché 1 puis 0 après pose payée 3 bois/1 fibre/1 paire, aucun
  faux stock, badge Ferré seulement mur référencé ; démontage restitue
  effectivement la seule paire et stock1; reprise bytes exacts. Vue
  portrait rangée conditionnelle lisible, paysage une rangée, test vrai
  scrollWidth<=clientWidth et item visible. Icône bouton, texte/aria,
  état pressed et bouton Poser ici entièrement dans viewport.
- Voisins plans/recettes/camp : 9 plans dont Porte/Caillebotis II, 13 recettes,
  SVG réels non vides, 44px cible deck, mot Caillebotis sans retour ligne
  et contraste, clavier/tap, Mur II/Établi II, casier, pas de badge Ferré
  sur Mur II ordinaire ni de stock sabots avant apprentissage. Le neuvième
  plan reste atteignable en faisant défiler en portrait ; contrôle d'accès
  et capture à l'état sélectionné, pas promesse qu'il tient toujours dans
  la première vue non défilée. Pas de modification des règles de placement.
- Les PNG joints sont les captures WebGL/UI originales, non recomposées.
  Inspection réelle des nouvelles pages (HUD jour/nuit, craie, ferrure
  stock/badge/preview et plans) : libellés lisibles, pas de chevauchement
  empêchant l'action, nouvelle silhouette sabots discernable, aucun
  effet d'avalanche de pictos. P2 ingrédients non modifié, reporté.

**GO technique et visuel de cette tranche UI ciblée uniquement.** 730/730
natifs, 49/49 CI, build/typecheck. Inventaire 540 cas/178 fichiers, 8
éprouvés ici ; aucune prétention suite navigateur complète. Non public,
aucune PR ou activation/merge automatique.
