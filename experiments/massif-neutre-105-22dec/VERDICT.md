# Qualification exploratoire libre LAB105 — Combe, chantier et pilotage (C/D, 22 décembre 2026)

**NO-GO pour déclarer un gain de durée de vie du Massif.** GO technique laboratoire inchangé ; priorité à la découverte libre, aux repères géographiques et à la prévention thermique avant une nouvelle qualification. Aucun déploiement.

## Protocole, identité et limites

Source finale testée : branche privée de travail sans Pages `dot/recovery-massif-combe-app`, commit distant `ff92c6e51b71c9b899d533a5a79663a04641e49f`, arbre `36c8704ccfb7ef1f664d3716baf53af63189b395`, clone local `ce23906`. Les preuves natives et Chromium guidées sont consignées dans [QA-MASSIF-COMBE-APP-LAB](../../docs/QA-MASSIF-COMBE-APP-LAB.md).

Deux nouveaux agents IA indépendants, non joueurs humains, sans connaissance des solutions, avec gestes navigateur réels (taps, glissés, attente, caméra). C seed42 legacy portrait320×568 ; D seed317 bifurque paysage844×390. Pas de lecture du code ou de carnet par les agents avant la fin. D ne reçoit pas les observations de C. Consigne libre unique : découvrir le Massif et faire ce qu'ils souhaitent ; au retour/arrêt naturel, demander leur choix libre (poursuivre ou arrêter) sans mention des lieux, matériaux ou gestes. URL opt-in `?massif-lab=1&chantier-lab=1&combe-lab=1&assises-lab=1&frein-lab=1`. Vrais carnets initiaux quai issus du moteur : `experiments/massif-combe/fixtures/42-quai.json` SHA256 `84a5de33cdac179f03b0573c21e76ef72639deb0429b813ba8706e3e796ca493`, seed317 `b7addc1a53815475c00f640f87eced340097a1cb7b974aa55f44715debc51685`. Outils/cape/traîneau et 1 planche+1 corde effectivement payés en amont. Sac modeste C 2 bois,2 pierre,0 fibre ; D 0 bois,2 pierre,0 fibre ; faim/ressources non injectées pendant essai. Pas de camp, pas de griffe, vrai chantier ruine, quatre ressources intactes et non fléchées.

Deux copies finales : toutes deux LAB105, jetons `massif-old-yard.lab1` et `massif-combe.lab1`, aucune donnée utilisateur réelle. La reprise requiert readiness des vrais actifs nécessaires ; D capture002 affiche explicitement toutes les familles disponibles. C capture001 montre chargement avant reprise002. Les futures capacités **non acquises** (griffe, assises) ne sont pas dans les carnets initiaux, leurs flags et contrôles sont disponibles, et non une acquisition fictive. L'absence de découverte n'est pas attribuable à une activation manquée.

Les temps sont horodatages du harnais, incluant orientation, réflexion de l'agent, appels d'outil et capture, pas du temps de jeu humain ni une estimation de durée de partie. Les captures n'ont pas de trace GPS continue ; écarts de distance au quai sont radiaux, non longueur exacte du glissé. Aucun test téléphone physique.

## C — seed42 portrait

36 captures, 19 taps, 14 drags, 1 wait ; 421,916 s mur (~7m02), 119,6 s de drag/wait demandées ; 0 pageerror.
- 002 reprise au quai, stocks 2/2/0, chaleur75/PV100. 004 et 010 carte : bandes de profondeur/altitude, quai, joueur ; aucun signe de combe/ancien chantier/abris. 010, joueur nettement vers l'est alors que la combe est à l'ouest. 012 quai143m, chaleur71 ; aucune activité visible.
- 013–017 cherche une orientation (pente42% ascendante initiale, rosace verte/ambre), plusieurs contrôles essayés ; 023 pente48% descendante, Mont­er prêt. 024 vrai traîneau 1,1m/s, chaleur31, PV100, quai139m. 025 après 10s d'attente, retour à pied, PV75/chaleur23, quai117m, notification choc confirmée dans historique035 : appui perdu ou obstacle, −25PV. Écart radial22m.
- 026 ouvre Construction, abri exige 4 bois +3 fibre, foyer inaccessible aussi faute de matériaux ; aucun achat. 029 PV32/chaleur8, quai116m, tente de contourner le rocher. 031 après perte de connaissance, abri naturel près du quai, PV85/chaleur81 ; 033 chaleur100, quai6m. Arrêt volontaire. Aucun souhait spontané de repartir.
- Carnet final et secours : seed42 LAB105, chantier `ruine`, `combe:{}` = 4 stocks à l'état initial, aucune assise/camp/griffe. Sac exactement 2/2/0/0, PV85/chaleur100, mort1, traîneau porté, mouillage Massif inchangé. Pas de récolte, réparation, trajet en canot retour ou nouvelle sortie.

## D — seed317 paysage

30 captures, 12 taps, 14 drags, 2 waits, 417,574 s mur (~6m58), 107,9s drag/wait demandées, 0 pageerror.
- 002 titre : « Terrasses disponibles. Chantier disponible. Griffe disponible. Combe disponible. » 003 vraie reprise au quai, sac0/2/0, PV100/chaleur75. 014 carte relief seule, quai100m, altitude22m. 019 exploration vers les hauteurs, quai190m, chaleur57, aucun lieu ou activité découvert. 020 rosace pente47% montante ; essais de rotation et direction.
- 025 vrai traîneau, 1,2m/s, quai190m, chaleur25, PV100. Après 5s d'attente 026 : « Choc du traîneau · appui perdu ou obstacle : −25 PV. Tu reprends à pied », quai150m, PV75/chaleur20. Écart **radial**40m, pas descente réussie.
- 027 rapprochement de l'abri existant, visible à gauche, 15m ; PV45/chaleur10, difficulté à atteindre l'entrée avant froid. 030 retour au quai après perte de connaissance (4m), PV85, abri visible. Arrêt sans raison de retour.
- Carnet final et secours : seed317 LAB105, chantier `ruine`, `combe:{}` (=4 ressources intactes), sac0/2/0/0 initial inchangé, ni camp, ni griffe, ni assise, traîneau porté, nav moored Massif, mort1. PV85/chaleur77,69 à l'instant du carnet final (la capture030 montre 81, tick ensuite). Aucun acte local, retour en mer ou nouvelle sortie.

## Comparaison indépendante

| Critère | A/B anciens LAB101 (stock pour camp) | C/D LAB105 (stock modeste) |
|---|---|---|
| Repère/activité locale distincte découverte | non applicable, pas de Combe ni chantier intégrés | 0/2 |
| Camp voulu et réellement construit/payé | 2/2 | 0/2 |
| Traîneau réellement tenté | 2/2 | 2/2 |
| Descente significative réussie et maîtrisée | 0/2 | 0/2 |
| Perte de connaissance par froid | 0/2 | 2/2 |
| Volonté de deuxième sortie | 0/2 | 0/2 |

A/B étaient deux autres agents sur un ancien arbre et avaient de quoi construire : comparaison qualitative, pas expérience contrôlée du seul ajout de contenu. Toutefois C/D démontrent un problème précis : le nouveau contenu existe et fonctionne mais n'est pas accessible à leur curiosité sans repères ; avec peu de stock, le froid réduit le temps disponible pour tâtonner. Les deux expérimentent encore le traîneau, mais n'identifient pas suffisamment son itinéraire, les obstacles ou les risques de descente. Le camp/chantier/Combe prouvent une capacité native, pas plaisir/revisite humaine.

## Priorités à vérifier avant retest (aucune implémentation dans cette branche)

1. **Repères doux** : hint au quai et Atlas relisibles, direction réelle de la combe boisée à l'ouest, évocation d'un ouvrage ancien sur le versant réel (ouest/est selon profil) sans solution. Carte : zones approximatives de couvert végétal dérivées des vrais pins (pas d'icône de récompense, coordonnée exacte ni route), relief mieux lisible, nom géographique. Chantier découvert grâce à silhouette/ligne de vue locale, pas révélation de la réparation avant proximité. Laisser carte sans chemin imposé.
2. **Gestion du danger avant la sanction** : abri naturel du quai identifiable dès le véritable débarquement, abris vus/visitables physiquement signalés avec entrée et direction locale ; avertir du refroidissement bien avant le seuil de PV, et si stock insuffisant proposer chercher bois/pierre/fibres dans la zone boisée ou revenir se réchauffer plutôt que donner un trajet. Conserver contraintes natives.
3. **Pilotage** : distinguer « montable » (appuis/pente valide) de « trajet sûr ». Indiquer risque local de perte d'appui/obstacle d'après vraie prévision, aide freinage/arrêt lisible avant le choc. Voie douce facultative, pas réduction des dégâts pour maquiller. Le joueur doit pouvoir choisir librement exploration à pied, construction, récolte, luge ou départ.
4. Retest deux agents nouveaux sans solution ni historique, mêmes fixtures et critères ; mesurer découverte réelle d'un repère, récolte/chantier/camp payé volontairement, usage durable ou descente contrôlée, envie spontanée d'un nouvel objectif après retour. Ne pas imposer de deuxième sortie ni extrapoler à des humains.

## Pièces conservées

C et D : traces JSONL gestes/captures, carnets bruts d'essai et SHA256 des 36+30 captures originales examinées ; fichiers PNG non inclus. Aucun identifiant ou donnée d'une partie réelle de Fabien, aucune modification modèle/source/gameplay.
