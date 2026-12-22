# Recette des Fours des Cloches — branche après 0.1.105
22/12/2026, cumul local, version publique inchangée.

## Activité et choix
- 42/233 : vraie première aube et traversée ; ramasser une latte et préparer le fer, chauffer avec 1 bois puis former une paire à l'enclume. Les trois pièces finies restent comptées. Il est possible de laisser l'atelier intact.
- Réparer l'abri local après confirmation (couvert thermique, pas de feu gratuit) ou emporter la paire, utiliser 3 bois/1 fibre réellement récoltés pour construire un mur dont les pieds étaient refusés par la pose native. La géométrie des pieds touche un sol sec stable, les règles de portée et collision restent valables. Démontage rend exactement la paire.
- 42/233 : retour à terre et reprise v9, coexistence arpentage, Cité terminée dans chacune des deux issues et état ancien conservé. Ancien carnet au volume d'un nouvel obstacle : sortie possible sans déplacement imposé.
- v1–8 inchangés sans action de forge. Lecteur précédent refuse v9 sans le détruire. Deux versions incomparables (craie seule / forge seule) : bloquer reprise et écriture sur ce slot, proposer exports individuels et copies explicites vers un slot libre ; pas de fusion automatique.

## Résultats techniques
- Suite moteur complète : 541/541, 0 échec ; TypeScript et build réussis.
- Chromium tactile (320×480 et 844×390) : 6/6 parcours dédiés, dont 2 parcours de fabrication/choix/reprise et vérification du chargement réel du GLB, 2 poses de vrais murs ferrés/reprises/démontages avec coûts et modèle, et 2 cas d'archives divergentes. Les quatre derniers sont passés dans la deuxième exécution ; les deux premiers dans la troisième, après reprise du temps réel pour le chargement asynchrone du GLB lors du rechargement. Aucun code produit changé entre ces deux dernières exécutions. Les premiers échecs de recette (horloge virtuelle, panneau de démontage replié) sont documentés et corrigés dans le scénario.
- Revue indépendante a reproduit la perte de données v8/v9 divergentes avant correctif ; 39 tests sélectionnés confirment les protections après correction. Détail moteur : [FOURS-MOTEUR](FOURS-MOTEUR.md).
- Modèles Blender : [sources et textures](../art/fours-cloches/README.md) ; 2 772 triangles pour le kit entier, GLB 220 096 octets. Vérifications d'affichage dans la scène réellement jouée, y compris les sabots.

## Restant
Seconde visite neutre depuis un vrai carnet d’arpenteur : 6 min 34, 100 PV mais 18 de chaleur, aucun accostage, donc pas de preuve de découverte des Fours. Le test a exposé un cap orienté automatiquement vers le quai opposé au dernier départ et un trajet direct coupé par le relief ; [correctif du choix de cap](QA-CAP-CLOCHES.md) validé techniquement. Reprise comparative du même carnet initial et vérification de la côte visible en cours, puis non-régression du cumul. Pas d'essai sur téléphone physique, pas de durée de vie ni de découverte spontanée démontrée à ce stade. Ne pas assimiler cette branche à une publication.
