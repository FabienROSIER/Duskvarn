# Déplacement de l’établi : liaison choisie, pas implicite — LAB .128

Base exacte 46e5952258e8f4a3cf8b4d270a37213017ba5a10 ; observation QA indépendante d’un changement Libre → Lié après visée, confirmée sur le code et par tests natifs avant correction. Pas de Chrome dans ce lot, pas de publication.

## Causalité et correction

- prepareMove initialisait explicitAlignment=true pour afficher Libre mais ne touchait pas snapFurniture (souvent true).
- aimBuild (appelée par pointermove, pointerup souris et le vrai tap tactile) retirait explicitAlignment, redonnant la préférence normale snapFurniture. Première visée = bascule Lié sans bouton. Le pivot lié changeait en plus la préférence normale snapFurniture=false, survivant à l'annulation.
- Deux RED déterministes : tests/deplacement-liaison.test.ts exécute les vrais corps des fonctions et événements main.ts, avec ports minimaux de scène/DOM, vraie prévisualisation et vrai monde natif. Premier RED 'Lié' !== 'Libre' sur première visée ; second 'Libre' !== 'Lié' après pivot, annulation et retour catalogue initialement lié. Pas de reconstruction du moteur ni simulation de sauvegarde.
- Variable éphémère moveLinked, initialisée à false chaque ouverture/annulation. Seul le bouton Lié/Libre change cette préférence de déplacement. Le pivot en mode Lié la met volontairement Libre pour autoriser angle manuel (contrat historique), désormais sans contaminer le mode normal. La visée ne change pas moveLinked ; aucun changement de géométrie, collision, montant, portée, sauvegarde ou confirmation.
- Les vrais événements souris pointerup restent aperçu uniquement pendant déplacement. Tests vérifient hover, tap, toggle, pivot, annul/reopen, visée invalide hors portée et absence de débit/serial/écriture. Les tests navigateur souris existants renforcés et nouveau tactile véritable scene hit préparé, non exécutés.

## Angle aigu : audit seulement (aucune correction géométrique)

Graine 118, extrémité commune (-10,16), deux murs exacts. Résolveur caillebotis : rayon effectif 0,94 + priorité angle 0,32 = 1,26 m jusqu’au centre de pose, non au sommet. À 45°, centre du triangle 1,357 m du sommet : viser pile le sommet donne aucun ancrage et pose refusée ; viser 0,15 m vers l’intérieur sur la bissectrice donne angle45 et pose valide. À 90°, centre 0,705 m, sommet suffit ; à 135°, centre 0,417 m et sommet suffit également. Cela explique une visée approximative observée sans prouver un problème géométrique. Futur repère visuel sommet/centre et cycle volontaire si plusieurs candidats, pas d’augmentation silencieuse de rayon.

## Vérification

13/13 tests ciblés déplacement/preview/liaison après correction ; les deux tests nouveaux verts après ajout hors portée. 863/863 natifs, 60/60 gardes CI, typecheck/build OK. Inventaire navigateur 581 tests/191 fichiers LIST ONLY, un nouveau scénario tactile, pas de Chrome. Preuves antérieures du staging ne qualifient pas ce correctif UI ; il faut rejouer tactile et souris sur l'arbre exact avant publication.
