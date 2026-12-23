# UI LAB .124 : hache, nuit, sabots métalliques, craie
Parent art exact c1522065748e910fe327e2d7b5e613af6255257f arbre
f31486bcd4076b2a96dfc0be77bc5a663159a106. Contrats tests seuls scellés
4c89ca85aa4b544e82d6c3a88d8ac31779567d6a arbre4420e20fad001985193b0da57f545c43be727af9.
Aucune production, PR, nouvelle recette, simulation, coût, carnet, donnée de terrain,
modèle Blender ni action modifiés. P2 pictos des ingrédients reporté, pas de surcharge.
Les neuf plans (dont Porte) et les treize recettes historiques ont déjà leurs pictogrammes.

- P0 : `syncHudInventory` commun synchronise hache, `hud` commun classe nuit,
  avant retour excursion. Avant : switch jour hache -> Cloches nuit sans hache
  affichait icône hache malgré texte verbal correct. Deux carnets via vraie
  reprise, source hache fabriquée/jour et vraie fixture abri Cloches sans
  hache avancée par pas natifs jusqu'à nuit t1594,19, PV100 et aucun décès.
  Aucun changement de l'horloge de jeu.
- P1 : SVG plan-sabots dessiné dans système de gravure existant, pertinent
  (deux appuis/platines). Vrai stock libre `ferrureStock(session)` affiché
  dans carnet uniquement après `forgeLearned`, 0 inclus, aucun ajout aux
  6 ressources communes, pas de fausse recette à l'établi. Une paire se forme
  toujours aux Fours locaux. Toggle Sabots garde texte et aria-pressed/disabled
  natifs, badge « Ferré » seulement mur dont id figure réellement dans
  `ferrureWallIds`, sans écraser Mur II, numéro, prix, ni confirmation.
  Septième item conditionnel sur une ligne dédiée à l'étroit, sans rogner
  texte. Vérifier au vrai viewport.
- Craie : SVG act-chalk de l'objet/support, `#build` sélectionne pictogramme
  en excursion quand libellé Arpenter, revient à tente en construction,
  et bouton Arpenter / Tracer ici portent pictogramme cohérent. Textes et
  aria préservés. Aucune création de trace ou nouveau geste par icône.

## RED observés
Statique CPU : 6 historiques verts, 3 nouveaux rouges (9 total).
Préflight navigateur a d'abord expiré avant Chrome (preview worktree frais
sans dist) ; build du même arbre, port distinct, aucun test exécuté lors
de cette erreur. Vraie recette RED sur arbre tests-seuls, Chromium cloud 158,
1 worker/0 retry : 6/6 échecs attendus, pas d'autre erreur :
- 320/844 apprentissage réel craie : label Arpenter, href reçu #act-tent au lieu #act-chalk.
- 320/844 paire issue d'une vraie forge/retour : data-stock sabots absent.
- 320/844 passage carnet avec hache de jour à Cloches sans hache de nuit :
  #inventory n'annonce plus hache, #time Nuit réel, mais #pack-axe visible.
6 traces originales et logs/json locaux archivés dans .tmp/red-test-results et
.tmp/browser-red-real.*, à sceller avec proof finale. Échec de référence, pas
une preuve GREEN ; l'assertion nuit après axe n'avait pas encore été atteinte.

## GREEN CPU avant recette navigateur
9/9 UI statiques, 730/730 tests natifs, 49/49 CI, build/typecheck OK.
Scénarios browser mêmes 6 après correction, plus campagnes UI historiques
(pictos plans/recettes/camp, aligner vrai trait si slot disponible). Vérifier
320×480 et 844×390 : silhouettes, texte et rendu SVG, contrôle accessible,
stock 1→0→1 au vrai paiement/démontage, badge exact, pas débordement du
stock/plan, garde, sauvegarde/reprise historique, captures brutes. Ne pas
déclarer GREEN visuel, téléphone, production ou régression navigateur avant
exécution et inspection. SHA source exact et inventaire à sceller.
  voyage.spec.ts:125:1 › portrait étroit : la barre ne déclenche pas le bouton de retour situé à droite
Total: 540 tests in 178 files
