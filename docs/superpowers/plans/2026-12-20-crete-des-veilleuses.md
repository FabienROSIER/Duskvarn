# La crête des veilleuses

> Exécuter avec superpowers:subagent-driven-development pour automate/asset et superpowers:executing-plans pour intégrer. La présente branche est un chantier, pas une version publique.

**But.** Une fois la réserve découverte, le Goulet a un second lieu qui n’est ni le ponton ni la réserve : un ancien écran sur la crête et la Patelle de veille. On peut observer, s’avancer et s’écarter au bon moment, contourner, ou combattre. Lire le vestige apprend à utiliser une palissade contre le vent. Le câble reste facultatif et la cale est toujours libre.

**Architecture.** Site déterministe et automate local à la crête ; rendu et contrôles découplés. La Patelle annonce par sa coque un seul souffle frontal puis s’abaisse, sans charge ni poursuite. La découverte permanente est séparée de la simulation active de la rencontre. Aucun changement de graine, de carte initiale, de relief, de recette de palissade ni de quantité de basalte.

## Contrats de jeu

- Aucune zone nécessaire à la première visite, au plateau, à la réserve ou au ponton à portée du souffle.
- Câble envoyé, récolte à la main ou réserve ignorée : le vestige est atteignable et la sortie n’est pas bloquée.
- Ne pas attaquer hors de l’île ou hors du site, ne pas idéaliser l’angle après l’annonce, ne pas toucher avant l’animation. Pas de troisième île factice.
- Après découverte, le vent venant du nord est partiellement coupé dans une bande à la face sous le vent d’une vraie palissade, dans l’orientation utile. Le toit et la chaleur restent nécessaires pour sécher ; ni soin, ni changement de pluie, ni multiplication des murs, ni redémarrage de lot.
- La rencontre n’exige ni cape ni outil avancé ; hache et lame existantes servent si le joueur décide un combat. Aucun butin de matériaux répété. Le signal est perceptible sans son ; le texte/accessibilité n’annoncent de dégâts qu’au vrai contact.
- Carnets actuels et construction existante gardés. Une partie remise au milieu d’un souffle ne prend pas un coup sans nouvel avertissement ; une découverte validée et un gardien vaincu ne sont pas annulés à la reprise. Ne pas partager les deux ennemis ni effacer le Fend-Sel.

## Lots

1. **Lieu et automate, src/patelle.ts et tests/patelle.test.ts.** Rejouer depuis la réserve 42/233/317, délimiter le plus petit rayon suffisant, vérifier la repose de phase à la sortie, l’évitement et un seul impact. Le site et les temps sont des paramètres explicites. Pas d’accès au stockage ou au rendu.
2. **Asset Blender dédié.** Une référence raster interne revue avant production. Contrôler PatelleRoot, Base, Coque et Levre, +Z avant, mètres, base y=0, matériau partagé, ≤1000 triangles et <85 Ko. Confirmer deux angles et les trois postures. Le modèle de secours fonctionne même si le GLB est refusé.
3. **Intégration et récompense.** Brancher uniquement une Patelle au site de l’autre rive ; adapter interaction, danger, son, rendu et sauvegarde. Séparer lecture du vestige et butin. Relier la découverte à une protection effective côté sous le vent seulement ; retour au calme et comparaison avec toit/feu en simulation.
4. **Jouer avant publication.** Sur 42/233/317 : une rive intacte avant l’expédition, une esquive tactique, une lecture sans tuer, un combat optionnel, un contournement, aucun faux coup derrière une protection, et un départ (Goulet vers Rivage) après lecture. Tester un ancien carnet sans toucher à ses stocks, et reprise après découverte/mort. Captures tôt/pluie, portrait 320 × 480 et paysage 844 × 390. Contrôles de rendu à documenter séparément de tout téléphone physique.

**Revue de sortie :** facultatif ne veut pas dire sans but ; le joueur doit pouvoir nommer le nouveau lieu, reconnaître la préparation du souffle, savoir quoi faire du plan trouvé, et expliquer la différence entre palissade pare-vent et toit.
