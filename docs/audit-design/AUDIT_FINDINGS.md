# Registre des anomalies et risques de conception

[Rapport](README.md) · [Détail des preuves](PREUVES.md) · [Lots et réception](AUDIT_CORRECTION_PLAN.md)

Les références B sont des observations navigateur, M des essais moteur, S des lectures de la 0.1.144. Les effets sur un humain sont **des risques à tester**, sauf action explicitement reproduite. P0 bloque un trajet ou compromet l’identification de la bonne partie, P1 crée une contradiction ou une incompréhension importante, P2 affaiblit l’intérêt des choix, P3 relève de la finition. La gravité ne mesure pas la fréquence. Un P0 de niche reste localisé. Les chemins abrégés partent de `src/`. Coût indicatif par anomalie, hors tests humains — XS jusqu’à un jour, S de un à trois, M de quatre à huit, L au-delà. Les travaux se recoupent, ne pas sommer ces valeurs.

## Accès, découverte et interface

### DV01 · P0 · Continuité de progression · Entrée de la Dent Blanche

- **Fait B11 + S.** Graine 42 en case 1, passage et sauvegarde alpine. Après suppression confirmée du carnet ordinaire et import de 317 dans la même case, l’entrée est proposée puis refusée. Le même 317 seul entre. [Comparaison](preuves/menu-dent-317.png) et [témoin](preuves/temoin-317.png).
- **Risque.** À des heures de distance du choix de la case, la destination d’un monde dépend d’un autre monde. La réponse invite à reprendre une ancienne aventure. Aucune perte de données démontrée.
- **Correction.** Identifier chaque aventure séparément de sa case, conserver un lien explicite vers ses suites. En transition, proposer une bifurcation sûre avec aperçu des deux origines. Ne jamais effacer la première expédition pour débloquer la seconde.
- **Travail L.** `main.ts` (subject, import, slots), `carnets-accueil.ts`, `alpine-app.ts` (enterDent), `expedition-dent-admission.ts`, `expedition-dent-store.ts`, `expedition-massif-store.ts`. Dépend de la compatibilité des anciens carnets, des exports et de la gestion de concurrence.
- **Réception.** Rejouer B11 puis revenir dans les deux voyages. Refaire avec deux parties de même graine et avec les trois cases réutilisées. Chaque suite doit rouvrir le bon camp, sans écriture sur les autres.

### DV02 · P1 · Reprise · Écran titre après migration alpine

- **Fait B11 + S.** Un grand « Reprendre » coexiste avec le petit « Reprendre » de « Dent Blanche · dent-1 · rév. 2 ». `refreshRows` désactive la Dent liée si une suite Massif existe. La lisibilité de cette suite n’entre pas dans le calcul de `linked`.
- **Risque.** Le joueur peut interpréter un retour au monde d’origine comme une perte de progression. Une suite illisible risque de masquer un état sain. Ce cas dégradé est à reproduire.
- **Correction.** Une carte par aventure, dernier lieu confirmé, miniature ou nom du camp, accès explicite aux autres états. En cas de doute, choix manuel entre copies et export. Alternative transitoire, renommer les deux actions par destination.
- **Travail M.** `alpine-app.ts`, `main.ts` (showSave), `carnets-accueil.ts`, `index.html`. Dépend de DV01 pour la fusion visuelle, pas pour les libellés.
- **Réception.** Après Dent, Massif puis retour au Goulet, une personne doit prédire la rive de reprise. Interruption et copie illisible ne doivent jamais promouvoir silencieusement un état antérieur.

### DV03 · P1 · Tutoriel · Premiers pas

- **Fait B01–02 + M1.** L’accueil propose de se réchauffer. L’annonce et le cap demandent une hache. La première flèche mène aux fibres sur 42. Un feu abrité peut être installé avec six récoltes à la main.
- **Risque.** Trois objectifs imbriqués donnent à une optimisation facultative le statut de condition de survie. L’habitué apprend vite à ignorer le bandeau entier.
- **Correction.** Présenter l’enjeu thermique et l’occasion locale. Si l’on ouvre la hache ou si on la choisit, garder le coût de cet outil. Alternative minimale, remplacer l’impératif initial par une suggestion et nommer le bois ramassable.
- **Travail S.** `world.ts` (objective, axeObjective, firstNightPreparation), `main.ts` (départ, hud), `index.html`. Dépend du vocabulaire DV04 et des signaux DV05.
- **Réception.** Au moins deux voies découvrables sans guide, foyer direct ou hache d’abord. Rejet si le nouveau texte fait croire que la roche seule garantit l’invulnérabilité.

### DV04 · P1 · Construction · Retrouver le premier feu

- **Fait B02, B09 + S.** En 320 × 480, « Foyer » est sélectionné, le sélecteur indique « Parois et ouvertures » et la carte « Feu » est rangée sous « Réserves et confort », hors du premier écran. Le conseil de froid emploie « Construire → Feu ».
- **Risque.** Le plan important paraît absent alors qu’il est déjà actif. Le bouton Réduire devient une étape de compréhension.
- **Correction.** Même nom partout, plan actif et coût visibles, retour directement à sa famille si le catalogue est ouvert. Alternative, donner accès à la pose du plan actif depuis son en-tête.
- **Travail S.** `construction-catalogue.ts`, `construction-aide.ts`, `main.ts`, `style.css`, `index.html`. Dépend des plans disponibles et de l’espace du joystick.
- **Réception.** 320 × 480, 390 × 844 et paysage, avec et sans matériaux. Décrire le manque ou prévisualiser le feu sans parcourir les familles. Aucun plan avancé ne doit devenir introuvable.

### DV05 · P1 · Attention · Camp et contrepoids

- **Fait B01, B02, B04.** Au premier geste, gain, action courante et cible suivante coexistent. Après la prise du bloc, deux explications mentionnent la corde absente. À 320 × 480 le panneau, l’indice et l’annonce couvrent la zone du porteur. Les boutons restent séparés.
- **Risque.** L’option inaccessible occupe la plus grande surface. Le joueur peut attendre de quoi sangler alors qu’il suffit de marcher.
- **Correction.** Priorité danger → verbe à portée → destination choisie. En charge, présenter « Tu portes le bloc » et la direction du filet. Conserver « Poser ». Alternative au masquage du câble, petit indicateur de coût dépliable. Suspendre les confirmations de faible importance en cas de danger.
- **Travail M.** `main.ts`, `passive-notice-placement.ts`, `world.ts` (counterweightCarryTip, footInteraction), `hud.css`. Dépend des états câble, portage et conflit avec l’alerte.
- **Réception.** Premier trajet sans corde, avec corde et avec bac occupé. Le personnage, le point de pose et le cap restent visibles. Ne pas supprimer l’accès tactile au geste payant.

### DV06 · P1 · Crédibilité · Statut des équipements et production

- **Fait B07 + S.** « Niveau acquis I · modèle I Blender monté » est affiché en plein travail. « Intrant manquant », « modèle II historique provisoire » ou une révision décrivent respectivement le traitement interne, la ressource graphique et le stockage.
- **Risque.** Le joueur peut confondre possession, efficacité, emploi et disponibilité graphique. Il n’a pas à savoir quel logiciel a produit la scierie.
- **Correction.** Montrer l’effet et la prochaine action. Réserver les statuts techniques aux diagnostics. Si la pose est réellement suspendue, dire « Chargement du mur · aucun matériau dépensé » uniquement après vérification de l’absence de débit.
- **Travail S.** `station-upgrades.ts`, `floor-bearing-visual.ts`, `axe-ui.ts`, `world.ts` (manage), `main.ts`. Dépend des garde-fous de chargement.
- **Réception.** Sous chargement réussi, lent et refusé, aucun jargon dans le parcours normal. L’état réel, la possibilité de réessayer et la protection des stocks restent exacts.

### DV07 · P1 · Ergonomie · De la mer au Massif

- **Fait B08, B11.** À dimensions identiques le manche devient quatre touches, la carte change de style, la pause et la sauvegarde se mêlent aux commandes de terrain. En 320 × 568, trois « Abri du Massif » et les mentions du sud se superposent localement au mouillage et au joueur.
- **Risque.** Une frontière technique ressemble à un autre jeu. Le retour au bateau est précisément la direction la plus difficile à lire.
- **Correction.** Même disposition de pilotage et de carte. Distinguer mouillage, joueur et abris par silhouette et position. Garder les touches directionnelles comme option. À défaut, corriger d’abord l’empilement par légende déportée.
- **Travail M à L.** `alpine-app.ts`, `alpine-journal.ts`, `touch-stick.ts`, `carte-ui.ts`. Dépend du propriétaire de simulation actif et de DV02.
- **Réception.** À la première rotation du téléphone, indiquer son abri, le suivant et le bateau sans fermer le carnet. Vérifier maintien de la direction, relâchement à la pause et absence de double commande.

## Causalité, récit et exploration

### DV08 · P1 · Survie · Succès annoncé après évanouissement

- **Fait M1 + S.** Sur 22 départs immobiles, six morts et le même texte « Tu as tenu jusqu’à l’aube » que pour les 22 camps intacts. Sur 42, au réveil, 85 PV sans geste et 45,4 après repli seul. Il s’agit du champ moteur `condition`, sans garantie que l’annonce soit lue.
- **Risque.** Le seuil horaire est traité comme une performance. Les PV finaux seuls donnent même un classement trompeur.
- **Correction.** Garder l’ouverture à l’aube. Distinguer une première nuit sans chute, une reprise et le cas d’un camp délaissé. Rappeler une conséquence réelle de la dernière chute. Alternative minimale, « Le jour se lève. Le canot peut partir. »
- **Travail S.** `world.ts` (advanceWorldClock, recoverDeathVitals, navigationUnlocked), `main.ts`. Dépend du compteur existant. Ne pas employer le total à vie pour juger les nuits suivantes.
- **Réception.** Même liberté après chaque parcours M1. Aucun message de maîtrise après une chute. Contrôler après reprise à t = 899.

### DV09 · P1 · Monde · Observer des toits déjà disparus

- **Fait M3.** Aux Aiguilles, terrasses d’abord, les quatre éléments de toiture sont masqués. « Observer les toits sous la mer » donne quand même la conclusion sur la cloche. Reproduit sur 42 et 233, avec témoin ponton.
- **Risque.** La narration contredit ce que le joueur vient de transformer et récompense une observation impossible.
- **Correction.** Dériver cible, verbe et texte de l’état du chantier. Après drainage, observer la limite de l’eau ou les jardins présents. Si rien ne l’atteste, différer la conclusion sur la cloche. Alternative, retirer uniquement l’invite devenue sans objet.
- **Travail S.** `world.ts` (footInteraction, act, steleInscription), `cite-scene.ts` (sync), `carnet.ts`. Dépend des états mémorisés et de DV10.
- **Réception.** Avant et après observation, croiser ponton, terrasses, essais annulés et rechargement. Conserver les souvenirs vrais, n’inventer aucune observation. Aucune obligation de lire la stèle.

### DV10 · P1 · Récit · Le caisson résout un mécanisme avant de résoudre un problème

- **Fait B05 + S.** L’aperçu et le choix ont des effets matériels. La confirmation parle du caisson qui « a retrouvé un usage ». On peut y arriver sans stèle, belvédère, pont ni examen préalable. L’existence d’une fin de chapitre est correctement annoncée.
- **Risque H.** Une décision définitive peut être prise avant de savoir à qui sert la passe ou pourquoi ces terrasses comptent. Le seul geste de confirmation tient alors lieu de quête.
- **Correction.** Faire essayer la conséquence depuis l’appui, montrer le point où l’on reviendra et l’usage perdu avant fixation. Après le choix, signaler le véritable trajet de retour ou le sol disponible. Alternative sobre, deux vues alternées de la carte actuelle et projetée.
- **Travail M.** `cite.ts`, `world.ts` (lectureChantierCite, fixerCaisson), `cite-scene.ts`, `main.ts`, `carte-ui.ts`. Dépend de DV09 et de la position réelle du bateau.
- **Réception.** Sans lecture préalable, anticiper correctement le changement de chaque branche, annuler puis concrétiser l’usage choisi. Refuser toute étape ajoutée uniquement pour exiger une visite.

### DV11 · P1 · Exploration · L’indice du nord dépend de la découverte du sud

- **Fait M4 + S.** Après les Cloches, l’indice nord disparaît au profit de l’atelier, puis le champ devient vide après apprentissage de la forge. Le bouton d’entrée nord exige une fenêtre spatiale étroite et la bonne provenance du canot.
- **Risque.** Explorer le sud le premier fait oublier au carnet une piste encore ouverte. Ce n’est pas une preuve d’inaccessibilité géographique.
- **Correction.** Dissocier les deux souvenirs. Au retour, garder l’indice si la Dent n’a pas été trouvée. Donner à la fenêtre un alignement naturel perceptible depuis l’eau. Alternative, laisser un dessin de côte partiel consultable.
- **Travail M.** `cloches-atlas.ts`, `carte-ui.ts`, `expedition-dent.ts` (projected), `alpine-app.ts`. Dépend de DV01 pour savoir quelle aventure a vu le nord.
- **Réception.** Sud avec et sans forge, nord d’abord, dérive et retour. Pas de marqueur exact avant découverte, pas de fausse invitation impossible à actionner.

### DV12 · P1 · Monde · L’auvent et la chaleur

- **Fait M5 + S.** L’aide annonce « sans réchauffer ». Sous la pluie, une seconde de jeu à 50 donne 52,8 sous l’auvent comme sous le toit. 46,9 dehors, 64 sous toit avec feu.
- **Risque.** « Pas de feu » et « pas de gain de chaleur » sont confondus. Le joueur ne peut pas extrapoler à partir d’un état fiable.
- **Correction.** Conserver d’abord le réchauffement passif. « Au sec, tu reprends lentement de la chaleur. » Montrer la tendance sur la jauge. Alternative plus coûteuse, séparer effet de séchage et chaleur seulement si une nouvelle décision apparaît.
- **Travail XS à S.** `construction-aide.ts`, `world.ts` (warmth, applyLandThermalVitals), `veille.ts`. Dépend de l’état d’exposition, pas d’une refonte de la météo.
- **Réception.** Les quatre variantes M5 concordent avec la jauge et le texte. Ne jamais annoncer un feu ou un soin inexistant.

### DV13 · P1 · Choix irréversible · Veillemer

- **Fait S + M.** La même claie devient passerelle ou ponton. Le texte prévient de la permanence mais l’action proche exécute le choix immédiatement. La digue voisine reste réorientable. Les essais moteur valident des trajets distincts.
- **Risque.** Deux commandes apparentées ont des coûts d’erreur opposés. Une pression exploratoire peut décider définitivement du littoral.
- **Correction.** Montrer le trajet obtenu et perdu pendant un essai à sec. Confirmer seulement la fixation, avec un verbe nommé. Alternative, geste maintenu et option clavier équivalente, à écarter si moins accessible.
- **Travail M.** `aulnaie.ts`, `world.ts` (aideOuvrageGoulet, pontonChoiceBlocker, act), `main.ts`. Dépend des aperçus de DV10 et du maintien d’un retour valide.
- **Réception.** Effleurement, double tap, changement de cible et Échap sans mutation. Après confirmation, un seul ouvrage permanent, digue encore libre et trajet de retour réellement praticable.

## Profondeur, économie et finitions

### DV14 · P2 · Progression · Deuxième outil et seuils réels

- **Fait M + S, SYSTEMES §3–4.** Sur 29039, 41 gestes de hache deviennent 39, 40 de pic deviennent 37. Le gain de souffle est plus marqué. Contre le Fend-Sel, 23 et 34 dégâts imposent toujours deux touches. La Patelle change de seuil.
- **Risque.** Un rang promet implicitement un impact que les premiers adversaires et de nombreux arbres ne montrent pas.
- **Correction.** Présenter économie de souffle et situations où une frappe disparaît. Comparer les retours avec charge. Alternative, fusionner un rang si les essais ne trouvent pas de projet où le gain change une décision. Ne pas augmenter les PV ennemis pour justifier l’outil.
- **Travail S, fusion L.** `resource-gather.ts`, `axe-ui.ts`, `world.ts` (recipes, attack), `patelle.ts`. Dépend du modèle de sauvegarde si un rang disparaît.
- **Réception.** Sur pins de six et sept, puis les deux adversaires, prédire le bénéfice avant paiement. Comparer trajet complet à endurance naturelle, pas seulement total de coups.

### DV15 · P2 · Production · La vitesse se perd pendant l’absence

- **Fait M + S, SYSTEMES §5.** Un lot prêt attend le joueur. Scierie de base 45 s, améliorée 22,5 s, améliorée sous auvent 20,25 s. Après 90 s d’absence, les trois donnent trois planches pour un lot lancé.
- **Risque.** L’optimisation pousse à rester devant la machine. Un explorateur peut ne jamais percevoir le bénéfice d’un ouvrage coûteux.
- **Correction.** Afficher la prochaine quantité disponible au retour. Comparer à un deuxième lot expressément prépayé. Alternative, conserver le lot unique et recentrer l’auvent sur le confort au travail.
- **Travail M à L.** `world.ts` (batchDuration, production, manage), `carnet.ts`, `main.ts`, lecture des anciennes sauvegardes. Dépend de DV16.
- **Réception.** À 15, 30, 45 et 90 s, mêmes entrées et rendement final prévisible. Annulation, démontage, arrêt du jeu et reprise n’ajoutent ni ne retirent de bois sans décision.

### DV16 · P1 · Logistique · Relance et casier

- **Fait B07 + S.** La relance et le dépôt groupé marchent dans le scénario préparé. `scierieCratePayment` autorise le complément local pour démarrer. Dans `manage`, la relance contrôle le sac, sans réutiliser ce devis. Le casier ne contient que des matières brutes.
- **Risque.** Deux boutons semblables raisonnent sur deux stocks différents. Un casier plein n’explique pas pourquoi la machine refuse. Le défaut d’explication est à évaluer avec sac vide.
- **Correction.** Même calcul pour les deux commandes, sources et quantités affichées. Ne pas prolonger un consentement antérieur à utiliser le casier. Alternative immédiate, nommer « Relancer depuis le sac ».
- **Travail M.** `world.ts` (scierieCratePayment, manage), `main.ts`, `solides-usage.ts`. Dépend de la portée, du passage et de la concurrence d’écriture.
- **Réception.** Sac vide, trois bois au casier puis porte fermée. Montrer le vrai prix et l’obstacle. En cas d’échec de la relance, conserver la possibilité de prendre le lot seul, sans double débit.

### DV17 · P2 · Pêche et câble · Intérêt après le premier montage

- **Fait B04 + S.** Le contrepoids utilise un bac partagé ou les bras. La réserve haute est finie. Un seul poisson se garde, à consommer près d’un feu. Le filet repose ensuite sur une fenêtre périodique d’attente au levier.
- **Risque H.** La réparation fait jouer plusieurs systèmes. La répétition du filet risque de se réduire à attendre le bon instant pour un repas remplaçable.
- **Correction.** Montrer d’abord le prochain gain réel et le foyer accessible. Observer l’usage d’une seconde prise. Alternative, simplifier la répétition si le joueur ne revient que par obligation. Aucun nouveau consommable à ce stade.
- **Travail S.** `contrepoids.ts`, `cable.ts`, `world.ts` (useCarrelet, eatCarreletFish). Dépend de DV05 et des effets de repas.
- **Réception.** À pleine vie mais souffle bas, puis sans foyer, prédire l’effet. Observer si une seconde sortie conduit à revenir pêcher volontairement.

### DV18 · P2 · Construction · Coût mental de la verticalité

- **Fait B09 + S + M.** Le sol d’angle épouse les murs et réduit le froid humide. Seul un carré répondant aux appuis peut porter un casier. Un palier et une rampe obéissent à d’autres conditions. Le catalogue cite des centimètres, des distances et plusieurs numéros de supports.
- **Risque.** Le joueur lit un devis de structure pour savoir où mettre un coffre. La précision géométrique est utile à la création, son exposition permanente l’est moins.
- **Correction.** Au survol du casier, marquer les appuis utiles et montrer la plus proche orientation valide sans l’imposer. Pour une mezzanine, rendre visibles le haut, le pied de rampe et l’issue. Alternative, fiche technique repliée.
- **Travail M.** `jonctions.ts`, `construction-catalogue.ts`, `construction-j6-live-app.ts`, `floor-bearing-visual.ts`, `world.ts`. Dépend de la même validation pour achat et aperçu.
- **Réception.** Triangle adjacent à un carré, meuble tourné, rampe débouchant sur un obstacle. Expliquer le refus par le bon support avant paiement. Pas de téléportation ni de débit sur échec.

### DV19 · P2 · Rejouabilité · Les premiers itinéraires se répètent

- **Fait M2 + S.** Sur 68 graines, mêmes quadrants des trois ressources et du refuge. Les horaires de la pluie et de la nuit suivent le même cycle de 900 s. Cela ne démontre pas des mondes identiques. À l’inverse, la repousse peut différer pour deux gisements de même capacité selon le numéro interne modulo trois. Sur 42, en appelant `regrowDelay` sur les pierres à six unités de `newWorld(42).nodes`, wild-5 donne 2 700 s et wild-9 donne zéro, stock fini. Le jeu l’indique à portée dans `world.ts`. La différence de terrain qui le justifierait reste à lire.
- **Risque H.** Une fois la solution connue, la graine change la promenade davantage que la stratégie de départ.
- **Correction.** Préserver les ressources garanties. Donner un indice de terrain aux poches renouvelables, par exemple une veine qui se prolonge dans la falaise, en respectant les données déjà enregistrées. Faire comparer deux implantations logistiques avec le relief actuel avant d’envisager une variation de ressources secondaires. Alternative, laisser le départ stable et mieux exposer les opportunités éloignées.
- **Travail S pour essai, L pour génération.** `terrain.ts` (STARTERS), `shoal.ts`, `navigation.ts`, `world.ts` (generate, regrowth et persistance). Ajouter `resource-gather.ts` (regrowDelay). Dépend du suivi des graines historiques et du test DV20 à stocks constants.
- **Réception.** Deux retours sur graines contrastées conduisent à des implantations différentes pour une raison exprimable. Refuser si seul le temps de marche augmente ou si un ancien camp est déplacé.

### DV20 · P2 · Long terme · Les rives rendent peu de services l’une à l’autre

- **Fait S + M.** Le câble permet une livraison locale et le carnet indique les relais. Le sac accepte des quantités très supérieures au casier de douze unités. Le jeu n’exige pas l’entretien des camps à distance. Le chapitre ne résout pas la question de la Dernière Halte.
- **Risque H.** Retourner dans un camp déjà autosuffisant peut n’apporter qu’un nouveau cycle de collecte. Le récit promet plus de conséquences entre les lieux qu’il n’en montre.
- **Correction.** Tester d’abord une livraison qui termine réellement un projet ailleurs, comparée au meilleur transport manuel. Alternative, clore le récit sur un retour à un ouvrage déjà transformé si aucun service ne résiste à cette comparaison.
- **Travail S pour maquette papier, L pour simulation persistante.** `carnet.ts`, `cable.ts`, `navigation.ts`, `world.ts`, sessions composites. Dépend de DV01 et DV16. Aucune réduction du sac pour fabriquer le besoin.
- **Réception.** Deux usages différents, deuxième service demandé spontanément, stock traçable et conséquence durable. Sinon abandonner la livraison.

### DV21 · P3 · Présentation · Titre et lexique

- **Fait B02, B11.** Les carnets alpins encore vides se superposent au haut du titre sur petit écran. « Mes sauvegardes » et « Carnets alpins » se disputent l’attention. « 2 pierre » et « 3 fibre » sont des concaténations de noms invariants.
- **Risque.** La première impression évoque deux applications raccordées. Les fautes et fragments techniques affaiblissent la voix du monde.
- **Correction.** Intégrer le lien alpin au gestionnaire sans enfouir les vrais voyages. Formes fléchies dans les phrases, unités ou icônes dans les tableaux. Alternative, raccourci uniquement si un voyage existe et import toujours accessible.
- **Travail S.** `index.html`, `alpine-app.ts`, `world.ts` (costText), `main.ts`, styles d’accueil. Dépend de DV02.
- **Réception.** Première visite, trois carnets, import alpin seul, grands caractères, 320 × 480 et clavier. Titre intact, un appel principal, aucune destination cachée.
