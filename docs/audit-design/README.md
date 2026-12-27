# Duskvarn · Audit critique du jeu

[Version de lecture illustrée](LECTURE.html) · [Plan par priorité](AUDIT_CORRECTION_PLAN.md)

**Version publique 0.1.144 · [cd4a17d](https://github.com/FabienROSIER/Duskvarn/tree/cd4a17d61e99df5f0142d5013cbc7f3f53e385a3) · Décision proposée avant toute correction**

**Le meilleur moment de Duskvarn est celui où le joueur revient par un chemin qu’il a transformé.** La claie est devenue un ponton, le feu reste allumé sous une voile rapportée à pied, la palissade coupe une rafale. Dans ces moments, choisir un emplacement, transporter une ressource et comprendre le terrain forment une seule décision.

Le jeu perd ce fil quand il demande au joueur d’interpréter son fonctionnement interne. Sur le même écran, il peut afficher le niveau d’un modèle Blender et omettre l’avantage réel de l’outil. Le carnet oublie la piste du nord quand on explore le sud. Plus grave, une expédition déjà sauvegardée peut bloquer le départ d’une autre aventure.

**Recommandation.** Traiter d’abord la reprise et la cohérence des conséquences. Conserver les routes libres. Suspendre les ajouts de régions, de grades et de tâches tant que les joueurs n’ont pas montré pourquoi ils voudraient refaire le voyage.

## Décisions à prendre

| Priorité | Diagnostic | Décision proposée |
|---|---|---|
| P0 · 1 cas | Après avoir supprimé le carnet ordinaire 42 et importé 317 dans la case libérée, l’entrée dans la Dent renvoie à l’ancienne expédition. La même partie 317 entre seule. | Séparer l’identité de l’aventure de son emplacement. Préserver les deux histoires. |
| P1 · compréhension | L’ouverture demande de se réchauffer puis prescrit une hache. Au premier contrepoids, l’option que le joueur ne peut pas payer occupe le plus de place. | Montrer le geste utile maintenant, puis son effet. Garder les autres choix accessibles. |
| P1 · causalité | L’aube félicite après six chutes. Des toits asséchés sont encore à observer sous l’eau. La mention du nord disparaît après les Cloches. | Rendre le récit fidèle à l’ordre des actions. Tester les ordres inversés au même titre que les parcours attendus. |
| P2 · profondeur | La scierie plus rapide n’augmente pas la récolte après une longue absence. Les premières ressources changent peu de position relative. | Mesurer si les équipements et les ouvrages changent le trajet suivant. Ne créer une automatisation supplémentaire que sur preuve d’usage. |
| P3 · finition | Révisions, statuts techniques, mots concurrents et accords maladroits rompent une direction artistique par ailleurs identifiable. | Unifier les verbes et retirer les diagnostics du parcours courant. |

## Quatre scènes qui résument l’expérience

| Début en portrait | Transport d’un contrepoids | Retour à la scierie | Navigation alpine |
|---|---|---|---|
| ![Le froid annoncé cède la place à la hache](preuves/11-depart-mobile.png) | ![L’option indisponible occupe le centre](preuves/09-filet-court.png) | ![Le statut Blender est affiché avant le gain](preuves/abandon-explicite.png) | ![Des repères se recouvrent au sud](preuves/combe-carnet-portrait.png) |

Ces scènes ont été capturées pendant cette enquête. Une image expose une disposition à un instant donné. Elle ne mesure pas à elle seule une gêne durable.

### Un blocage qui survit à la suppression de la sauvegarde ordinaire

[Import de 317 dans la case libre](preuves/menu-importe-317.png) · [Refus avec l’expédition 42 conservée](preuves/menu-dent-317.png) · [Entrée réussie avec le même 317 seul](preuves/temoin-317.png)

Ce cas a été reproduit en passant par les menus dans un navigateur isolé. L’ancienne expédition doit rester récupérable. Supprimer son historique ou écraser ses données rendrait la correction plus dangereuse que le défaut. Il n’y a pas de preuve de corruption ni de blocage de toutes les parties.

### La première nuit mesure surtout la préparation du lieu

Sur 22 graines, poser un feu au refuge après six récoltes à la main permet d’attendre l’aube sans perdre de vie. Rester au départ entraîne six morts sur chaque graine, mais ouvre quand même la navigation. Sur la graine 42, la roche seule donne quatre morts. Sous couvert, le personnage regagne de la chaleur. La menace animale subsiste.

Cette comparaison n’implique pas que la première nuit soit trop facile pour un novice. Le trajet moteur connaît déjà les bons gisements et l’endroit exact où poser le feu. Elle montre surtout que **le choix d’emplacement est plus décisif que l’outil imposé par le texte**. Le jeu gagnerait à laisser le joueur comprendre cette relation. L’accès au canot après une mauvaise nuit évite un blocage et mérite d’être conservé. La phrase qui décrit l’aube, elle, doit changer.

## Diagnostic par métier

**Game design.** La boucle courte « lire l’exposition, récolter, se protéger » fonctionne. La boucle intermédiaire « repérer un passage, comparer deux usages, transformer l’accès » est plus originale. La boucle longue « revenir parce qu’un camp rend un service ailleurs » est incomplète. Les productions s’arrêtent sur leur lot prêt et le sac rend souvent le transport spécialisé facultatif. C’est une liberté à respecter. L’enjeu est de donner un intérêt au prochain départ volontaire, pas de punir le joueur qui reste chez lui.

**Level design.** Le monde offre de vraies bifurcations. Corniche et service desservent la halle, le chenal amortit le froid en échange de distance, la digue redessine un trajet. Les choix sont moins parlants quand le joueur doit deviner une fenêtre de coordonnées en mer ou une distance d’appui sur une rampe. Un relief qui permet de prédire une règle est plus précieux qu’un second panneau qui la répète.

**Narration.** Le monde suggère des habitants absents par ses treuils, ses ouvrages et ses traces. Les gardiens et la ville noyée ouvrent une bonne question. Le joueur peut cependant résoudre la halle sans l’avoir rencontrée, et le jeu peut ensuite affirmer une observation devenue fausse. Préserver cette liberté. Donner aux objets une fonction intelligible et distinguer un souvenir de ce que l’on voit aujourd’hui. La 0.1.144 annonce correctement la fin du chapitre de la Cité. Aucun dénouement général jouable de la Dernière Halte n’a été identifié.

**UX.** Le carnet illustré, les coûts possédé/requis, les commandes clavier et la possibilité d’annuler sont de bons acquis. Sur petit écran, la concurrence entre cap, notification, action locale et menu crée des priorités contradictoires. Le même souci apparaît entre deux systèmes de reprise. Réutiliser la hiérarchie du carnet ordinaire sur la route alpine avant tout nouveau style.

**Novice et habitué.** Pour un débutant, le problème le plus probable est de confondre une occasion et une obligation. Pour un habitué, il est de connaître la solution avant que le terrain ait une chance de modifier son projet. Ces deux hypothèses demandent des essais humains distincts. Aucune durée de vie chiffrée, aucun taux d’abandon ni aucun avis de joueur n’est déduit des tests logiciels.

## Où l’accumulation se voit

| Signature observable | Exemple | Arbitrage |
|---|---|---|
| Une nouvelle couche d’interface par sous-système | Le passage au nord change de commandes, de carte et de lieu de reprise. | Réutiliser les gestes et l’identité de l’aventure. Conserver la séparation technique si nécessaire. |
| L’état du programme tient lieu de phrase de jeu | « Modèle I Blender monté », « rév. 2 », identifiants d’ancrages. | Afficher ce que la machine produit et ce que le support accepte. |
| Une condition locale réécrit le sens de tout un trajet | Le premier accostage du sud fait disparaître l’indice du nord. | Mémoriser les pistes indépendamment, sans ajouter de liste de quêtes. |
| Une progression de chiffres sans changement de décision | 23 ou 34 dégâts sur 42 PV exigent deux coups. Le même gain devient utile sur la Patelle. | Montrer la situation où l’amélioration compte. Ne pas gonfler les ennemis. |
| Un geste intéressant devient une répétition | Le montage du filet mobilise géographie et logistique, sa réutilisation impose une fenêtre cyclique. | Observer la seconde prise volontaire avant toute nouvelle récompense. |

Ces signatures ne permettent pas d’attribuer une phrase ou un défaut à un auteur humain ou artificiel. Elles permettent de choisir quoi supprimer, déplacer ou reconstruire.

## Ce qui mérite de devenir l’identité du jeu

- **Générique mais utile** — bois, pierre, outils, jauges, potager et abris. En conserver la lisibilité. L’élevage n’a pas été identifié comme système jouable. L’ajouter ne résoudrait aucun défaut établi.
- **Distinctif** — une voile à sacrifier, le vent arrêté par une vraie paroi, un bloc à transporter ou à sangler, un passage réversible qui cohabite avec une transformation définitive. Les mêmes objets portent le récit et la règle.
- **Originalité fragile** — la technicité des carnets, les seuils invisibles et les numéros de supports ne créent pas de mystère. Conserver la précision dans le moteur, en montrer la conséquence à l’écran.
- **Potentiel** — faire servir un camp à un projet sur une autre rive. L’idée doit battre la solution simple « tout prendre dans le canot » à conditions égales. À défaut, mieux vaut une conclusion brève autour d’un ouvrage réellement utilisé.

## Lire le dossier

1. [Registre des 21 anomalies et risques](AUDIT_FINDINGS.md), avec preuves, responsabilités techniques et critères de réception.
2. [Plan de correction](AUDIT_CORRECTION_PLAN.md), dépendances, risques, critères d’arrêt et protocole de tests humains.
3. [Propositions de conception](CONCEPTION.md), trois améliorations ou refontes et une innovation à falsifier.
4. [Missions et récit](MISSIONS.md), lecture indépendante étape par étape et pistes narratives, dont certaines écartées ensuite.
5. [Systèmes et économie](SYSTEMES.md), simulations de survie, ressources, combat, production et pêche.
6. [Espaces, ergonomie et vocabulaire](ESPACES_UX.md), observations PC et mobile, comparaison des graines et réécritures.
7. [Protocole et preuves](PREUVES.md), 30 captures, mesures et traces. [Arbitrages contradictoires](AUDIT_DECISIONS.md) et [suivi](AUDIT_PROGRESS.md).

**Périmètre réel.** Lecture des grandes boucles et des étapes jouables identifiées sur la version publique, dix scénarios Chromium ciblés réussis, sessions exploratoires supplémentaires, 184 contrôles moteur réussis, 66 parcours de nuit et 68 relevés géographiques. Il ne s’agit pas d’une campagne continue exhaustive, d’un audit de toutes les branches de laboratoire ni d’une étude de rétention avec des joueurs. Le code, les assets et le déploiement restent inchangés. La validation du plan est la prochaine décision.
