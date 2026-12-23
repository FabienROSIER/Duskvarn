# Qualification indépendante — Débris du Rivage

Base distante e5ef530753bc2b3cdddb35ab67013cdc9517cf48, arbre e07ad41eb5c95bc49c01dfe50572f23fbb8f8359 identique à l'arbre local a3e2e948. Build déjà produit par l'auteur du lot, testé sans modification. Toutes les sauvegardes sont synthétiques. 

- 3/3 tests natifs débris, GLB autonome, contrat runtime, égalité binaire des positions/normales/UV/index/couleurs et atlas. Planche dans le parent 9a84bb33 (avant modèle).
- 2/2 Playwright sur Chromium cloud, 1 worker, zéro retry : retard 5.5s, absence 4.6s, total 12.1s. Les deux tests historiques renforcés contrôlent data-debris-rivage=blender avant/après, vrai choix treuil et absence d'erreur.
- Contrôle visuel additionnel 4/4 sans pageerror : mobile tactile portrait 320×568, paysage 844×390, seed 10 pin vivant wild-14 à proximité, exact libellé Couper le bois ; seed 42 quai, vrai geste embarquer, deux angles. Attente du canvas data-rivage et data-debris-rivage blender. Captures PNG originales, JPEG compactées en archive. Aucun test humain.
- Inspection : entaille crème très contrastée (large bande claire), visible au zoom sur tronc vivant, sans le même anneau sur pins décoratifs voisins ; libellé de récolte lisible. Aspect de grande encoche/bande plutôt que fine scarification : choix artistique à juger si besoin, non bloquant. Coiffes pierre claires et fragments visibles près du quai, surtout paysage ; le cadrage portrait et HUD masquent partiellement le skerry selon angle. Pas de preuve de visibilité de chaque fragment sur tous les cadres ni de confort humain. Aucun changement de collider, monde ou placement. GO qualification ciblée laboratoire, pas GO production sans reparent/cumul et CI intégrale.

## SHA256 PNG originales
```
12615017f87bb945c7f70bdd4b33a7c76e934dcca2453fcea49c384a449f9fbe  pin-320.png
5109e2093ee88af1847278b43c6975dda694b89bd26025fd082b5a8ee003e1f5  pin-844.png
a9d044a5c31c6ee7e3ddd624762598a1ee4a474eb61d460f3f79ac0df67511e7  rivage-browser-le-rivage-r-48278-de-retard-du-modèle-Blender/treuil-retard.png
aedadc0bd910f5bb6834db991e77d966472a389b3bbdbce99ed27b9fa7662cdd  rivage-browser-le-rivage-r-5ce58-e-absence-du-modèle-Blender/treuil-absence.png
8d4f201697ebb334c88ef2e8693b26156b4e1c4518b85365b933e95d34dc5a8a  skerry-320-angle.png
c490e8b8b89dc3de8ccbb64c3841ef54adb7689ce5c99de6816308fb5327bc21  skerry-320.png
0f9a5ec265a676b6cf91ed1ebc9b8aa4288811b186d7e3757c6bc7a51b2dee63  skerry-844-angle.png
9f9141a526e679d39fccf776ef806b54101240cd0cf08fc6a971f5361cc1dda1  skerry-844.png
```
