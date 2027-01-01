# Duskvarn — audit critique et corrections, 1–2 janvier 2027

Fenêtre demandée : 01/01 17 h 53 → 02/01 17 h 53 CET. Base publique .155, `40d820d7150f8effca225b2725fb2cb566c669e0`, arbre `0be529b47e7132b24233a61071b69c57f3d89e55`. Le cycle précédent est clos : A0–A9 techniques, A8 étude seule et H1–H8 humains non démontrés. Ne pas répéter les tests spécifiques sans raison.

## Méthode
- Auditer les scénarios PC et smartphone (portrait/paysage) à partir des gestes réels, la logique des missions, construction, continuité et économie. Préférer un défaut reproductible aux changements de goût.
- Chaque constat : geste, preuve rouge, cause, correctif minimal, preuve verte, effets secondaires et limites. Pas de nouvelle règle arbitraire, de ressource gratuite ni de modification des anciens carnets.
- Plan directeur lu sur `audit/game-design-consolidation-0.1.144` (e2616a43) et réception sur `dot/rapport-boucle-31dec` (9c486782). Pas d'autorisation de publication d'une nouvelle version à ce stade.
- Aucun recours au PC de Fabien, aucune dépense ; branches LAB séparées. Examen direct sous plusieurs perspectives si agents natifs indisponibles. L'essai humain reste distinct.

## 17 h 55 — démarrage
- Main et arbre exacts vérifiés. Checkout vierge sur branche LAB, npm ci et typecheck réussis.
- Premier suspect A155-01 : sur PC, le gestionnaire global Éspace dans `src/main.ts` intercepte des boutons focusables du HUD (Fabriquer, Construire, Pause, Agir), sauf une ancienne liste d'exceptions. Conséquence possible : coup d'arme involontaire au lieu d'activer le bouton au clavier. Le raccourci de combat après clic souris doit rester utilisable (tests historiques). À ce stade constat de code, **pas encore reproduit**. Un vrai test de Tab puis Espace sur les boutons, et les témoins historiques combat/câble, doivent être exécutés sur Chromium ; aucun changement produit avant RED.
- Prochaines perspectives : limites de la repousse et interactions ateliers, UX d'une partie fraîche et ce que les missions promettent réellement, sauvegarde/concurrence et transitions du parcours indépendant, construction angles et types de support, vérification de la qualité des modèles Blender en contexte (sans réécrire les assets déjà authentiques).
