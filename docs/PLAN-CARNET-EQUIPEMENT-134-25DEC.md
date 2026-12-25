# LAB .134 — Carnet : Pic/Cape/Veste acquis ou réellement montés

Base exacte ad1528e4625755090ab43bb021efa95a315c2d3f. Aucun changement de gameplay. Le moteur recipeState (world.ts 2552) déclare Équipé pour toute recette persistante vraie ; axeUiRecipeLabel ne rectifie que les trois paliers de hache. Avec pick2/jacket2 vrais et GLB II absent, les quatre recettes Pic I/II, Cape I/Veste II affichent toutes Équipé, alors que la Pause indique les anciens modèles provisoires. Même contradiction lorsque II monté : les deux anciens objets restent Équipé. 

## Plan et critères
- [ ] test RED exact avec `axeUiRecipeLabel` et extension optionnelle de contexte Pic/Cape dans la présentation, en utilisant `assemble` et `recipeState` vrais ; coût et carnet intacts. Tous les labels avant possession et refus natifs inchangés.
- [ ] test I acquis/monté ; II acquis sans modèle, I provisoire, II monté, modèle non conforme au propriétaire, contexte inactif. II « Équipé » exclusivement quand modèle II réellement monté ; ancienne recette « Acquis » ; « Acquis · I provisoire » pour modèle I servi pendant la panne ou attente II ; « Acquis · indisponible » / « Acquis · chargement » si aucun modèle. L'ancien tiers ne se déclare jamais équipé par erreur.
- [ ] helper pur de présentation dans axe-ui.ts en cohérence avec hache, authority flags + version/status rendu existants; pas de proxy ni code modèle. main.ts : contexte réel lu du canvas, rafraîchissement de la recette et classe CSS par le stamp post-frame déjà existant. Boutons historiques inchangés dans leurs actions, coûts et gardes; pas nouveau bouton.
- [ ] test intégration navigateur préparé (exécution seulement sur GO root) 320/844, vraie fixture payée puis vraie route GLB abort ou held, Carnet Établi et Pause retry, mêmes prix, acquis, modèle et label après retry. Aucun setter DOM; vrai clic / tap.
- [ ] typecheck/build, suite native complète, CI, inventaire E2E add-only, preuve dist/GLB SHA. Sans publication ni fusion.

Review focus: absence d'objet avec dataset stale, le modèle II ne doit pas être affiché pour un propriétaire I; timeout pipeline Ii/I indépendants; en excursion/inactivité pas Équipé fictif; rafraîchissement modèle même si hache inchangée; persistance: ne jamais déduire l'acquisition de l'asset. Pas de modèle nouveau, pas de modification des tiers natifs.
