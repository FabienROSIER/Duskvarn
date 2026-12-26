# J6 P1d-a — garde inverse, sous-lot LAB

Parent distant exact : `5dbdcb62698a607ce72dd2fcf8684dfa9bf90098` (P1c, opt-in codec uniquement). Rien n'est activé en jeu ; aucun achat J6 natif, aucun B/H, aucun UI/GLB/version/codec modifié.

## Régression reproduite avant correction

Sur **fixture D** du vrai devis natif puis transaction pure (pas une pose J6 en jeu), relue explicitement en LAB : deux tests natifs RED (0/2, `true !== false`). Le foyer payé en (X,Z) local (0,0) de D, au milieu du passage certifié, était accepté par l'ancien achat ; la limite native ignorait D : 96 bâtiments payés + palier/rampe/extension payés (3) + D (1) permettaient encore un foyer payé (101).

## Contrat de ce sous-lot

- Les prévisions d'achat anciennes comptent tous les membres logiques persistés D/L en plus des bâtiments et des trois éventuels éléments J2/J3. Les segments/pieds ne sont pas des achats indépendants. Aucune modification du résumé historique ni de son authentification codec.
- L'achat ordinaire construit **l'état proposé exact**, incluant serial, triangle, toit payé, appui et activation portante, puis exige la même validation P1c (géométrie dérivée, protections natives, projections historiques conservatrices, routes et accès casier, prix/signatures réels). Pas de fausse hauteur. Aucun paiement ni changement du monde si refus. Seul le cas J6 paie le coût de revalidation.
- Les prévisions J2/rampe/J3 et déplacement établi emploient également l'état candidat final, et la voile gratuite préserve la dérogation authentique à 101 par son véritable identifiant et empreinte. Le choix treuil a également une garde prospective ; le chemin historique sans J6 ne fait aucune nouvelle dérivation.
- Le mouvement, la distance, l'espace libre, les paiements historiques et toutes leurs règles restent inchangés.

## Preuves et limites

Tests synthétiques `construction-mezzanine-legacy-guard.test.ts` : refus et byte-identité de l'état avant/après, foyer distant accepté et carnet relisible, compte100 réel et voile101 gratuite relisible, J2+rampe+J3 distants réellement achetés après D (avant D déjà prouvé dans P1c). Tests ciblés GREEN 3/3 et P1c 11/11. Le test de refus utilise le vrai terrain et la même fixture avant/après, sans proxy ni mutation dissimulée.

Ce sous-lot ne prouve pas encore toutes les combinaisons old/J6 (notamment collision J2/J3, déplacement établi, auvent, support et casier sur route commune), ni transitions indépendantes porte et activation plancher, suppression/démontage, action de mission, occupation, évolution terrain ou collision physique du héros. Aucun accès en jeu ni CAS payant. Il faut des RED/GREEN séparés pour ces situations et vérifier les deux ordres.

## Inventaire epoch/ABA à compléter avant CAS

Le code actuel `invalidateLocalSupply(s)` efface le WeakMap de l'approvisionnement local : déjà appelé en ouverture des commandes place, J2/J3 créer/attacher/retirer, commit déplacement, choix voile, cargo, setFloorBearing, act (dont porte), choosePassage, fixer/annuler caisson, manage, transfer/withdraw crate, assemble, pay, gather/craft/eat/attack, useCable/useCarrelet, poissons, step/stepOffshoreClock/recoverDeathVitals et à la confirmation d'approvisionnement. Les tentatives peuvent invalider même si aucun octet ne change. Ce n'est **pas** une preuve de couverture de toutes les mutations (State public, sessions expédition externes, mutations directes, ABA de champs ou snapshot réutilisé). Avant CAS : autorité du State réel + jeton opaque par State/epoch + comparaison du snapshot courant + revalidation native des gardes dans les deux sens, journal exhaustif des mutations et tests ABA, aucune restauration de confirmation après chargement. L'époch J6 pure ne s'étend pas automatiquement à ces commandes ; cette tranche n'en crée pas.

Qualification de cette seule tranche : TypeScript sans erreur, suite native totale **1170/1170** (0 échec/skip, 199.794 s CPU0), 60/60 tests CI unitaires, build réussi. P1c et anciennes preuves restent inchangés. Aucune QA navigateur.
