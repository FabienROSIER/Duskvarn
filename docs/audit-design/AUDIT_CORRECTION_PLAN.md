# Plan opérationnel soumis à validation

**Aucun travail de correction engagé.** Les identifiants renvoient au [registre](AUDIT_FINDINGS.md), les protocoles à [PREUVES](PREUVES.md) et les expériences à [CONCEPTION](CONCEPTION.md). Les estimations sont des fourchettes de préparation, pour une personne connaissant le projet, revue et tests ciblés compris, sans production artistique lourde, recrutement ni validation multi-appareils exhaustive. Ce ne sont pas des engagements de délai.

## Ordre et périmètre de décision

1. **Autorisation proposée maintenant** — décider de la règle de continuité du lot 0, puis corriger ce blocage et les contradictions vérifiées des lots 1A–1C. Auparavant reproduire sur la branche de travail actualisée. Ne pas reporter un changement déjà intégré sur une autre branche.
2. **Après contrats stables** — 1D et 1E, puis retours humains. L’ordre évite de refaire une carte ou un panneau sur des états de sauvegarde encore ambigus. La correction textuelle DV12 et l’essai sur papier des choix ne dépendent pas de la migration.
3. **Après observation** — mettre à l’essai séparément 2A, 2B et 2C. Les trois n’ont pas à être développés. 3A termine le vocabulaire commun après stabilisation des interactions.
4. **Pas de promesse de fin de campagne dans une livraison de corrections.** Le rapport distingue le chapitre de la Cité, déjà jouable, et le pari de la Dernière Halte.

## P0 · Lot 0 — Une aventure ne confisque pas la passe d’une autre

**DV01, volet sûreté de DV02 · responsable pressenti persistance et parcours de reprise · L, prévoir une étude de compatibilité de 2 à 3 jours avant chiffrage définitif.**

- Capturer la séquence B11 dans un test d’intégration sur profils éphémères. Ajouter deux mondes de même graine avec camps différents et le cas d’une simple copie d’export. Tracer les identités avant et après chaque transition, sans consigner les parties privées des joueurs.
- Définir le contrat fonctionnel avant de choisir le stockage. Nouvelle partie = nouvelle aventure. Reprise = même aventure. Pour un export réimporté dont une suite existe, proposer de reprendre cette suite vérifiée ou de garder une copie indépendante. Ne jamais associer par numéro de case, graine ou date seule.
- Identifier séparément la case, l’aventure et la dernière suite lisible. Pour les anciennes paires dont la parenté est douteuse, les conserver comme voyages distincts exportables, avec comparaison explicite. Afficher l’effet de Supprimer sur la case et sur l’expédition. Aucun nettoyage automatique.
- Préserver les protections existantes contre écriture périmée et double propriétaire. En cas d’interruption entre enregistrement et ouverture, reprendre une seule version confirmée ou laisser un choix de récupération. Ne pas neutraliser la garde de `enterDent` sans solution de remplacement.
- **Régression critique** — lignée scindée, expédition orpheline, progression dupliquée ou écrasée, mauvais profil après retour au Goulet. Réexécuter `alpine-standard-active`, `carnets-accueil`, `carnets-import-accueil`, paires Dent et Massif, migration et retour de mezzanine. Cas stockage saturé, second onglet, ancienne sauvegarde et future inconnue.
- **Sortie** — 42 puis 317 puis retour 42, dans chacun des trois emplacements et par import. Chaque camp doit être reconnaissable. Le voyage actif ne dépend pas d’une carte supprimée. Le contrôle 317 seul fonctionne encore. Après écriture refusée, les octets de la dernière copie saine demeurent disponibles. En cas d’échec, bloquer ce lot et conserver le mode de lecture précédent, sans migration destructive.

## P1 · Lots qui rétablissent la confiance

| Lot, métier et charge | Tâches à livrer dans cet ordre | Dépendances et régressions | Réception obligatoire |
|---|---|---|---|
| **1A · Retour lisible** DV02, DV07. UX et sauvegardes. 4–8 j pour reprise et carte, pilotage commun à estimer séparément | Nommer les reprises par lieu et aventure. Regrouper les copies saines. Prévoir aperçu du dernier acte. Déporter les noms alpins qui se chevauchent. Conserver un geste de barre familier et une alternative directionnelle. | Contrat 0. Risques de sélection erronée, verrou de carte pendant chargement, perte du contrôle après pause. | B08 et B11, nom de destination juste avant tout clic, dernière copie accessible. Aucun libellé superposé au bateau. Reprendre après rotation, pause et refus de chargement sans dérive. |
| **1B · Première décision** DV03–05, DV08, DV12. Design de jeu et interface. 4–8 j | Unifier Feu. Ouvrir la bonne famille. Montrer la conséquence thermique, garder la flèche et le gain local. Prioriser le portage gratuit. Distinguer aube et performance. Aligner l’aide auvent sur M5. | Peut commencer sur le périmètre ordinaire en parallèle de 0. Risques de masquer une alternative, perdre la direction lors d’une rotation ou rendre la hache invisible. | B01–04 et B09, M1 et M5. Deux ouvertures possibles sans consigne. Chute puis aube sans félicitation trompeuse. Menu utilisable en 320 × 480 avec clavier et sans son. |
| **1C · Traces fiables** DV09, DV11. Narration et exploration. 3–6 j | Établir la table observation × état des travaux. Corriger le belvédère et la relecture. Séparer pistes nord et sud. Revoir la zone d’approche avant tout ajout d’amer. | DV01 pour la connaissance exacte d’un voyage. Risques de révélation anticipée et de souvenir effacé. | M3 et M4 dans les deux ordres, sans puis avec stèle, et après chargement. Aucune découverte imposée, aucun récit d’objet absent. Nord retrouvable après la forge. |
| **1D · Choix de rive** DV10, DV13. Niveau, narration, interaction. 5–10 j hors nouveaux modèles | Réutiliser la distinction essai/fixation de la halle. Montrer le trajet obtenu et perdu à Veillemer. Après décision, vue courte sur l’ouvrage et lieu réel du canot. | Après 1C. Une nouvelle confirmation à chaque passage serait une régression. Restreindre aux décisions définitives. Vérifier annulation et dernier accès terrestre. | Tester les deux issues sur 42 et 233, digue dans chaque orientation. Double entrée et interruption sans paiement ni fixation non souhaitée. Rentrer à pied ou à la rame selon l’ouvrage. |
| **1E · Stock et travail** DV06, DV16. Économie et interface. 3–6 j | Sortir le diagnostic du parcours. Nommer la source et le résultat. Aligner devis et débit sur les commandes de démarrage et de relance. Distinguer collecte seule et collecte avec nouvelle dépense. | Conserver les protections de 0 et les besoins réels de chargement. Risques de doublon, accès à travers mur et prélèvement non consenti. | B07, ancienne partie, casier hors portée, porte fermée, stock limite, interruption et récupération. L’animation confirme exactement ce qui est ajouté au sac ou retiré. |

**Arrêt avant P2.** Si un joueur ne sait toujours pas quelle aventure il reprend, si une piste disparaît ou si l’on ne sait pas anticiper une dépense, corriger la cause et rejouer le cas. Un test de présence de bouton ne suffit pas.

## P2 · Expériences de profondeur, chacune annulable

| Lot et charge de découverte | Hypothèse et essai le moins coûteux | Risque de régression | Décision |
|---|---|---|---|
| **2A · Gestes et supports** DV14, DV18. 2–4 j | Comparer d’abord sans changer les dégâts ni les coûts. Mettre la différence d’endurance et l’appui du casier dans l’aperçu. Vérifier angle, carré, accès face à la scierie, palier et deux sens de rampe. | Brouiller le premier plan par des chiffres, supprimer la liberté de rotation, promettre une pose refusée. Après 1B et 1E. | Retenir les indications qui améliorent la prédiction du geste suivant, abandonner les autres. Ne fusionner aucun rang avant vérification des anciens joueurs équipés. |
| **2B · Revenir au bon moment** DV15, DV17. 2–4 j sur papier et parcours guidés | Comparer un, deux lots réservés et deux ateliers, puis observer une seconde partie de pêche. Mesurer voyages, gestes, stock final et temps au pupitre. Tester séparément la valeur du poisson. | Les files augmentent le rendement sans décision. Un bonus repas obligatoire monopolise les trajets. Après 1E. | Ne développer une réservation que si elle change une sortie et reste facultative. Une simple indication de fin de lot suffit si le choix ne change pas. |
| **2C · Une raison de refaire la traversée** DV19, DV20. 3–5 j de conception et essai, réalisation non chiffrée | À génération inchangée, comparer d’abord camp compact, canot chargé et service entre deux rives. Ensuite seulement, sur papier, déplacer un gisement secondaire. | Fausse pénurie, rupture d’anciens mondes, promesse narrative sans système viable. Après 0, 1D, 1E et lecture de 2B. | Écarter le service si aucun second usage volontaire n’apparaît ou si le coût n’est jamais amorti. Ne changer le générateur que si les implantations divergent réellement sans allonger les trajets à vide. |

## P3 · Lot 3A — Voix et finitions

**DV21, relecture transversale DV06 et DV07 · texte et accessibilité · 1–3 j.** Stabiliser noms et pluriels après 1A, 1B et 1E. Revoir le titre avec et sans carnet alpin. Tester les infobulles, le focus de retour, les prix à deux chiffres, le défilement, le mode mouvement réduit et le repli sans son. À vérifier aussi sur appareils physiques et en affichage agrandi. Rejeter une simplification qui empêcherait l’import d’un voyage isolé ou la distinction d’une panne.

## Comment décider avec de vrais joueurs

Le but est d’identifier les causes de friction, pas d’annoncer un taux de réussite statistique. Prévoir de courtes vagues de nouveaux joueurs et de personnes qui optimisent déjà des jeux de survie. Répartir souris/clavier et tactile, petit et grand écran. Conserver la version actuelle comme témoin. Une même personne ne peut découvrir le départ qu’une fois. Pour les situations avancées, alterner l’ordre des variantes sur deux graines et séparer les essais d’apprentissage de ceux de préférence.

| Consigne sans solution | À relever avant toute aide | Motif de rejet |
|---|---|---|
| « Prépare-toi à passer la nuit comme tu veux. » | Premier geste, but reformulé, heure du premier repli, actions hors cible, première explication de la chaleur. Après une chute, raison attribuée à la survie. | Il faut révéler le menu Feu, la hache paraît requise ou la roche est comprise comme une protection totale. |
| « Mets ce filet en service avec ce que tu as. » | Essai de marche sans corde, trajet choisi, temps immobile devant le panneau, retour après un repas. | La corde paraît obligatoire, l’action gratuite ou le coût devient invisible. |
| « Tu veux revenir ici avec des matériaux. Prépare les lieux. » | Avant confirmation, faire dessiner la route de retour et identifier ce qui disparaît. Comparer à l’état après reprise. | Le choix est irréversible sans compréhension de l’alternative, ou nécessite une explication externe. |
| « Retrouve ta partie de montagne. Puis reprends ton autre camp. » | Premier bouton visé, rive prédite, hésitations, retour à la bonne graine. | Une seule confusion conduisant à écraser une partie est éliminatoire. |
| « Que veux-tu faire demain ? » | Projet choisi librement après la Cité, deuxième trajet non demandé, raison d’abandon. Revoir à une séance ultérieure sans rappel. | Le seul motif de relance est d’épuiser une liste de tâches ou de vérifier une nouvelle consigne. |

Noter l’état initial, les paroles exactes, la conséquence observée et le premier moment d’aide. Revoir un cas isolé avant généralisation, sauf risque sur une sauvegarde. Comparer les erreurs et la compréhension à la version témoin. Si le joueur va plus vite mais ne sait plus pourquoi, la variante ne passe pas.
