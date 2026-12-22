# Duskvarn | Liste d’exécution avant publication

Base publique vérifiée : 0.1.106 (`7e1c24de`, 22/12 ; 576 tests moteur, 442 parcours Chromium en production et 58 fichiers publics attestés). La 0.1.105 (`c65e1060`) a précédé ce lot. Les tâches ci-dessous distinguent développement, vérification et mise en ligne. À chaque lot : ajouter le changement prouvé au changelog, mettre à jour cet état, noter la preuve et sa limite. Ne pas cocher un lot isolé avant son intégration et ses tests.

## Reconstruction après incident cloud (laboratoire, non publié)
- [x] Tranche autonome Dent rebuild1 : géométrie native, accès stocké protégé, rendu indépendant et secours (2/2 WebGL séparés, vrais carnets, perte de contexte). [Recette](docs/QA-DENT-RENDER-REBUILD1.md).
- [x] Cumul APP/Atlas et sauvegardes fail-closed avec host réellement prêt : 4/4 scénarios Chromium ciblés (tactile 320×568, clavier 844×390, garde sans flag, context loss/restauration) et 7/7 voisins historiques sur la première greffe.
- [x] Correctif paysage Dent terrestre : RED 4 recouvrements, GREEN aucun (2/2 marches et reprise, portrait/paysage). 3/3 voisins historiques après correctif, 597 moteur/build, 443 parcours historiques inventoriés.
- [ ] Test neutre à l’aveugle et activité Massif restent indispensables ; aucun déploiement Dent seule.
- [x] Massif LAB101 reconstruit : profils, vrai passage aller/retour, descente, reprise, modèles Blender réellement chargés, préflight/stage fail-closed, balises projetées hors interface dans deux formats. [Recette](docs/QA-MASSIF-APP-REPRISE.md). Ne pas assimiler aux anciens commits perdus ; pas de déploiement.
- [x] Camp alpin facultatif : moteur et rendu greffés APP, 5/5 E2E ciblés (couverture/feu/coût, vrai clic, reprise/démontage, pluie, garde absent) et 644 natifs avant dernier indice + 8/8 ciblés après. [Recette](docs/QA-MASSIF-CAMP-APP-REPRISE.md).
- [x] Pilotage Massif après deux neutres : rosace locale/cap/pente, frein réel et prévision pure, contact/arrêt lisible ; 651/651 natifs, 6/6 traces A/B exactes, 5/5 Chromium ciblés (320×480/568, 844×390). Validation humaine finale différée jusqu’à contenu P0. [Recette](docs/QA-MASSIF-PILOTAGE-LAB.md).
- [x] Artefact roche (rosace) : diagnostic intersection, pigment intégré au relief natif, 9 géométries A/B identiques, 2/2 + 2/2 Chrome 320/844, même carnet et PV. [Recette](docs/QA-MASSIF-ROCHES-LAB.md). Lisibilité pour joueur neutre reste à confirmer.
- [x] Assises LAB102 : deadline/retry réel et nettoyage des GLB tardifs, sauvegardes protégées, contraste titre/pause, QA réseau 320/844. [Captures et preuve](docs/QA-MASSIF-ASSISES-APP-LAB.md).
- [x] Frein neige LAB104 : option libre, vrais modèles Blender, frein ordinaire intact, achats/retrait, garde/retry et vrai contact/repli tactile et clavier ; 9 scénarios verts sur trois recettes ciblées. QA humaine et publication restent distinctes. [Recette](docs/QA-MASSIF-FREIN-APP-LAB.md).
- [ ] Ancien chantier LAB103 : UI/garde et vrai kit Blender vérifiés, 701 natifs + 7 E2E ; reste seconde activité distincte et QA neutre, usage créatif facultatif, pas de verrou. [Recette](docs/QA-MASSIF-CHANTIER-APP-LAB.md).
- [ ] Assises LAB102 : moteur et contrat atelier/partage vérifiés, UI/garde séparée et vrai renderer Blender vérifiés, 674 natifs + 4 E2E ; reste véritable activité/repère, QA neutre et décision de publication ; usage créatif optionnel, naturel possible. [Recette](docs/QA-MASSIF-ASSISES-APP-LAB.md).
- [x] Combe LAB105 : vraie ressource locale, états Blender, épuisement, réapparition native et choix de ravitaillement, camp et chantier, garde anciennes copies/délai, 749 natifs et 8/8 E2E ciblés. [Recette](docs/QA-MASSIF-COMBE-APP-LAB.md).
- [x] Correction découverte C/D : feuillet indicatif, abri à l’entrée réelle, prévention froid, rosace montage, contraste et notice locale. 755 natifs, 7/7 puis 3/3 Chromium ciblés. [Recette](docs/QA-MASSIF-DECOUVERTE-LAB.md).
- [x] Lisibilité obstacles E/F : vrai blocage mesuré, cimes Blender localement voilées selon rayons, carte repères séparés, 761 natifs/build et 2/2 Chromium finaux. [Recette](docs/QA-MASSIF-LISIBILITE-LAB.md).
- [ ] Motifs de découverte et de seconde sortie (testeurs neutres nouveaux sur Combe, chantier, assises, griffe), qualité DA/provenance finale et régression complète avant toute publication.

## Intégré, tests ciblés
- [ ] Après intégration, vérifier sur téléphone physique le faîte visible du belvédère (deux graines au format tactile Chromium 320×480 dans le lot privé).
- [ ] Dès intégration, vérifier sur téléphone physique la bifurcation et les deux appuis de la halle ; ne pas ajouter de guidage permanent ni de découverte forcée dans le carnet.
- [x] Agir jaune quand le geste est faisable, gris si aucun ; aide conservée. Moteur et quatre parcours Chromium isolés.
- [x] Patelle : distinguer la défaite confirmée de l’état calme. Moteur et deux approches tactiles Chromium 320×480 validés sur le Goulet ; pas d’essai sur téléphone physique.
- [x] Patelle : premier impact, attente de 0,60 s et deuxième coup confirmés sur deux côtés ; une troisième ligne bute sur le relief hors portée, pas d’immunité reproduite. Voir [le parcours de contrôle](docs/QA-PATELLE.md).

## Correctifs et progression
- [x] Pause → retour à l’accueil ; reprise et protection des carnets vérifiées en Chromium isolé, portrait et paysage.
- [x] Son et effets visuels distincts sur coups reçus/portés, vibration sur navigateurs compatibles ; Chromium isolé, sans téléphone physique.
- [x] Contrepoids : anneau lisible au sol et au bac, invisible quand il est porté ; fixe en mouvement réduit. Vérifié sur captures Chromium tactiles 320×480.
- [x] Filet réarmable sans perdre des PV ; deux prises et reprise vérifiées dans le cumul en Chromium tactile compact.
- [x] Fend-Sel après la première aube : retour après défaite, répit, couvert et vrai coup tactile vérifiés. [Limites et cadence mesurée](docs/QA-FEND-SEL.md).
- [x] Bête de lisière : avertissement, contact et repli vérifiés au toucher en Chromium 320×480 dans le cumul. Téléphone physique non vérifié.
- [x] Barque : masque d’eau intérieur, capture et reprise en mer Chromium mobile isolé.
- [ ] Eau : écume stylisée, reflets discrets et fond de coque lisible sur une scène Chromium en mer. Comparatif de rendu logiciel non concluant sur le coût ; téléphone physique à vérifier.
- [x] Demi-tour : jambes et torse coordonnés au moteur et sur six captures d’une inversion rapide du joystick en Chromium tactile portrait. Pas encore vérifié en paysage, sur pente ou sur téléphone physique.
- [x] Repousse des arbres, fibres, baies et pierres ordinaires au temps du jeu ; récolte de fibre après reprise testée sur petit écran tactile. Le basalte reste fini.
- [x] Marques claires des pins récoltables visibles avant la frappe : deux arbres récoltables et deux décoratifs cadrés en Chromium 320×480.
- [x] Poses de portes, ouverture/fermeture des deux côtés et reprise, testées en Chromium tactile portrait et paysage dans le cumul.
- [x] Caillebotis II : pose, déplacement et effet thermique validés au moteur ; placement et reprise vérifiés dans le cumul Chromium 320×480.
- [x] Construction progressive : renfort du mur en place et caillebotis II. Prix et effet avant achat ; mur renforcé repris après achat en Chromium tactile 320×480.
- [x] Établi II et hache, pic et veste II : achat tactile compact puis reprise vérifiés dans le cumul, anciens carnets lisibles. Les recettes initiales restent disponibles.

## Campagne libre
- [ ] Goulet noir : vérifier à l’aveugle la compréhension du caisson, de la digue et de la claie. [Correctif local et recette](docs/QA-GOULET-GESTES.md) sans nouvelle quête ni modification de carnet ; contrôler de vrais gestes en petit portrait et paysage.
- [x] Accéder depuis le Goulet aux Aiguilles par la corniche ou le pont de service. Les deux approches ont été testées en Chromium tactile dans le cumul ; la lisibilité des toits en situation reste à vérifier.
- [x] Accès et retours depuis la ville intégrés via les toits ou par la halle basse, vérifiés en parcours moteur complet sans drapeau obligatoire.
- [ ] Vérifier à l’aveugle la découverte des deux accès sur petit écran ; le chemin valable ne suffit pas à prouver qu’il se lit. Un essai sans indication a pris la piste de la Patelle. Une aide locale distingue désormais le défilé de la crête. Premier essai à l’aveugle depuis le vrai quai (graine 42) : le texte de la réserve haute incite à remonter et le joueur atteint la Patelle, pas la Cité.
- [x] Accès et retour de la rive basse de l’Aulnaie sur deux graines (moteur ; pas de migration).
- [x] Deux positions réelles de la digue : traverser et revenir à pied vers la mare ou l’oseraie, sauvegarde commune v6.
- [x] Aulnaie : première résolution du banc de Veillemer, claie qui devient un passage sec réellement traversable.
- [x] Aulnaie : autre résolution avec ponton utilisable, traversée, accostage, reprise et retour à l’ancien quai (moteur sur deux graines), geste d’accostage et reprise en Chromium tactile.
- [x] Cloches creuses : boucle calcaire au nord-ouest du Goulet, montée et retour vérifiés au moteur et au joystick tactile Chromium 320×480. C’est une première zone, pas une île navigable à ce stade.
- [x] Accès choisi aux Cloches au moteur : « Prendre la passe » à portée, aucun départ automatique ni priorité sur les quais existants (deux pontons, graines 42/233). Contrôle tactile/clavier préparé, à rejouer dans le cumul.
- [ ] Cloches : accès nautique distinct et exploration optionnelle avec un usage propre ; pas de monte-charge sans bénéfice concret. Le prototype moteur reprend en mer et à quai sur deux graines. Le lot candidat réunit trajet, protection v7 et Atlas, issus de branches vérifiées séparément. Protection et Atlas validés en navigateur sur les deux graines. Les vrais trajets tactiles complets par l’ouest (42) et l’est (233) passent, avec reprise en mer et à quai. À l’est, longer la dent avant de braquer suffit ; aucune modification de collision ni de portée. L’indice « Roche · longe le bord » remplace provisoirement le cap en cas de butée prolongée et laisse « Accoster » prioritaire. Établi mural écarté après comparaison avec la pose latérale ordinaire.
- [x] Tranche Cité isolée : accès par les toits ou par la bretelle du pont de service (42/233), caisson positionné puis confirmé, sortie à pied, deux conséquences physiques et reprise dans la v6 commune.
- [x] Cité dans le cumul : deux amarres alternées et ancien quai sur le même carnet, départ authentique jusqu’à la fin puis retour sur deux graines, et tests tactiles ciblés avec reprise.
- [x] Navigation facultative vers les Cloches : 22 tests ciblés en navigateur et deux pilotages complets 42/233 réussis en Chromium tactile. Deux parties guidées au moteur confirment le départ volontaire, la conservation de Veillemer et le retour après la Cité.
- [ ] Cité : vérification à l’aveugle des indices visuels, habillage final et téléphone réel.
- [ ] Vérifier les possibilités et la durée utile d’une seule partie : départ libre, première découverte, route alternative, fin réelle et tour de l’archipel. Deux ordres et deux fins passent au moteur guidé (42 et 233) ; découverte et temps humain restent à vérifier. Ne pas additionner les deux parcours.

## Feu vert publication

- [x] Protéger les carnets exigeant une capacité inconnue : conserver leurs données sans effacer le principal ou le secours, et pouvoir jouer avec le carnet voisin. Six cas Chromium sur le cumul.
Suivre les [parcours de validation du lot complet](docs/VALIDATION-AVANT-PUBLICATION.md).

- [x] Protéger les carnets des Cloches contre la réécriture ancienne ; reprendre et exporter la bonne copie, même lorsqu’elle n’est qu’en secours. Contrôles de reprise et d’export avec la 0.1.105 publiée.
- [x] Au Goulet, reprendre le contrepoids et choisir la passe au clavier ou au toucher sans afficher le bac inerte ni masquer le sac ou la caméra. Quatre échecs reproduits puis rejoués au vert en branche, sur portrait court, paysage et bureau.
- [x] Parcours du build 0.1.105 final : petits écrans et clavier, nouveaux et anciens carnets, 26 contrôles sur fichiers publics.
- [ ] Mesurer les performances et le ressenti sur téléphone physique ; les contrôles Chromium ne mesurent pas ce support.
- [x] Lot 0.1.105 publié après validation et autorisation du 21/12 à 21 h 49. Recette production [run 50957089298](https://github.com/FabienROSIER/Duskvarn/actions/runs/50957089298), [Pages](https://fabienrosier.github.io/Duskvarn/?v=c65e1060). Synchroniser ces docs à chaque nouveau lot.

## Boucle suivante, après publication

- [ ] Améliorer la découverte du défilé sans flèche ni objectif forcé : essai moteur réel depuis le carrelet vierge 42/233, première étape locale et folio optionnel, interface vérifiée sur deux formats (5/5 ciblés dont froid, 498/498 moteur). Explorateur neutre : a lu l’indice, choisi pêche et retour pour un foyer ; pas de preuve de découverte Cité. Recette voisine 28/28 réussie. Retour : vraie butée reproduite et indication transitoire validée (8+2 parcours navigateur isolés, préserve les octets). [Contrôle](docs/QA-BUTEE-COTE.md) ; proue repeinte dans Blender : 8/8 parcours isolés (dont trois comparaisons mêmes poses jour/nuit/paysage), contraste amélioré, évaluation humaine encore à faire. [Preuves](docs/QA-DEFILE-LIBRE.md).
- [x] Écarter deux variantes de départ sans vraie nouvelle activité (camp au Goulet, échouage près de l’épave). Le départ normal permet déjà de choisir ces stratégies dans les deux premières sorties et de reprendre après la nuit, sans décès ; concevoir un milieu aux actions différentes avant d’ajouter un point de départ. [Bancs reproductibles et verdict](docs/QA-REJOUER-AUTREMENT.md).

- [ ] Arpenteur : apprendre au vrai lieu des Cloches et reprendre le trait, aligner un projet préalablement marqué, le payer après récolte. Moteur 42/233, 6 parcours UI et protection v8 vérifiés ; 36/36 cumul, export/import et non-régression passés. Essai libre sans guide : découverte calcaire et deux traits réussis, usage futur de construction à mieux expliquer, île quittée faute d’autre activité. [Preuves](docs/QA-ARPENTEUR.md).
- [ ] Dans un carnet terminé, tester une évolution du personnage qui ouvre une nouvelle action facultative ; vérifier sa persistance sans perte du camp ni des ouvrages. Sous-banc 3D, deux chemins libres et craie persistante validés hors jeu ; châssis à vérins validé en simulation seulement. [Verdicts et conditions](docs/EXPERIENCES-APRES-FIN.md).
- [ ] Dans un autre carnet, tester un départ qui change les premières décisions et un parcours ultérieur, sans réécrire la partie précédente.
- [ ] Comparer les deux bénéfices en jeu ; ne pas les confondre avec la durée brute, les statistiques cumulées ou le nombre de décors.

- [x] Intégré en 0.1.106 : Fours des Cloches, vrais gestes, coûts, modèles Blender, pose sur appuis réels et démontage ; 541 moteur et 6 Chromium ciblés réussis. Protection et copie explicite des deux carnets divergents dans les deux ordres. [Preuves](docs/QA-FOURS.md).
- [ ] Seconde visite neutre depuis le carnet v8 réellement joué : aucun accostage après 6 min 34, chaleur 18. Sortie comparative réussie : vrai accostage en 2 min 55 et choix spontané de fabriquer puis restaurer l’abri (5 min 23). Côte Goulet invisible depuis la reprise corrigée : RED 2/2 puis 12 Chromium verts dans le lot isolé, sans altérer la pose. Inventaire excursion corrigé RED 2/2, GREEN 2/2 (0→1→0 et parcours forge complets) ; vérifier régression cumulée.
- [x] Recette des voisins et validation GitHub de la 0.1.106 : 68/68 sur cumul initial, 31/31 cumul anneau/quai, 576/576 moteur RC. 17 parcours ciblés RC couverts (16/17, puis rejeu 4/4 après espacement des gestes émulés et contrôle renforcé). CI GitHub et publication réalisées au run #199.

- [x] 0.1.106 : recette complète CI et publication vérifiées le 22/12 (production #199, 576/576 moteur, 442/442 Chromium, 58/58 fichiers publics).

## 0.1.107 · Cité (candidat privé, non publié)

- [x] Cumul des trois clarifications locales (appui encore lié, position du muret, clôture de la Cité) greffé sur l’arbre exact de la 0.1.106 publiée. 580/580 moteur, build, 16/16 Chromium sans retry, 36/36 checkpoints et carnets identiques au témoin ; aucun changement d’action, géométrie ou sauvegarde. B233 a spontanément réussi les deux appuis, puis planté dans les terrasses en laboratoire. [Preuves et limites](docs/QA-MURET-INDICE-LAB.md).
- [ ] Relecture indépendante et recette GitHub complète du candidat 0.1.107 (443 parcours, 442 existants préservés + folio), publication et contrôle Pages seulement après validation.
- [ ] Confirmer à l'aveugle le nouveau libellé de clôture et l'appui lié. Le folio paysage défile déjà par balayage natif ; ne pas réécrire son UI sans autre problème prouvé.
- [ ] Concevoir et tester la véritable ligne rouge multi-îles, son terme et les choix de continuation/rejouabilité, sans remplacer la liberté du joueur par des tâches obligatoires. La clôture de l'ouvrage Cité n'est pas cette fin globale.

## Retours Fabien du 22/12 · après essai de la 0.1.105

Voir [checklist détaillée](docs/RETOURS-FABIEN-22-12.md). Conserver le plaisir de l’énigme, clarifier les gestes et l’effet concret.
- [x] Durée des notices et relecture : 9–18 s et huit derniers messages dans Pause. Récolte réelle, RED portrait puis 2/2 Chromium verts, tests ciblés.
- [x] Deux appuis/digue/claie : moteur, sauvegardes et 4 parcours tactiles cumulés vérifiés, sans recouvrement des notices et commandes.
- [x] Tour complet en canot : vraies boucles moteur 42/233 Rivage et Goulet, sauvegardes et retour vérifiés ; deux parcours navigation et reprise verts sur cumul anneau/quai, Goulet tactile intégral et Rivage moitié moteur/moitié clavier.
- [x] Supprimer clignotements au sol et rendre les vrais pontons/amers lisibles : 9 tests géométrie, 7/7 Chromium témoin et candidat isolé, vraie traversée de la claie ; 7/7 sur cumul.
- [x] Chevauchement voile/Embarquer à quai en paysage souris : 5/5 Chromium isolé puis 5/5 au cumul anneau/quai, vrai clic voile, reprise et embarquement, tactile intact.
- [x] Placement local de la notice hors avatar à la halle : 3/3 ciblés en 320×480/568 et 844×390, durée 9–18 s intacte, reprise du placement normal hors chantier.
- [x] Compréhension sans solution fournie : premier agent neutre comprend digue/muret mais manque anneau ; deuxième retrouve anneau mais pas muret (notice masque scène). Troisième sur RC corrigée trouve et essaie les deux, prédit leurs effets avant action, sans fixer. Digue traversée sans guide. Épreuve qualitative par agents, pas téléphone physique. L’utilité future des îlots et la matérialisation des conséquences restent des pistes distinctes.
- [ ] Après les correctifs, donner aux deux petits îlots une activité ou un usage distinct et utile. Le testeur a spontanément cherché à récolter près du poteau décoratif de l’oseraie ; aucun nœud récoltable n’y existe aujourd’hui. Ne pas ajouter de bonus sans geste réel ni compromettre anciens carnets.

## Recette 0.1.106 · 22/12 · après les runs 194/195
- [x] Diagnostiquer les deux échecs de sélection de texte (notice vivante et historique), le délai de reprise et les gestes tactiles émulés. [Messages](docs/QA-NOTICES-RECETTE-106.md), [gestes](docs/QA-GESTES-CHROMIUM-106.md).
- [x] Correctifs de recette indépendants : 5/5 et 10/10 parcours ciblés, 576/576 moteur sur chaque clone, 57/57 fichiers de build identiques. Revue indépendante : 442 parcours inchangés, pas de modification produit ni de workflow.
- [x] Cumul des correctifs de recette, 442/442 parcours PR104. Reprise de la recette de production au run 197 ci-dessous.

## Contrôle de production 0.1.106 · run 197
- [x] Validation PR #104 : 576/576 moteur et 442/442 navigateur. Fusion 74c15a20 ; Pages non déployée, 441/442 au contrôle de production (Aiguilles : Pause non activée après geste émulé).
- [x] Le cas Aiguilles utilise un glissement CDP accéléré par l'horloge de jeu. Maintenir le geste natif avant relâchement sans avancer l'horloge simulée ; 6/6 répétitions ciblées réussies sans retry. [Preuve](docs/QA-AIGUILLES-197.md).
- [x] Audit/correction des motifs strictement analogues, 22/22 ciblés et 442/442 PR105, puis 442/442 production #199. [Audit](docs/QA-AUDIT-GESTES-197.md). Aucun changement de jeu, workflow ou sauvegarde ; 0.1.106 vérifiée sur Pages.

## Suite de campagne · décisions du 22/12

- [x] Documenter les bancs et arbitrages du cycle : [synthèse longévité](docs/LONGEVITE-22-12.md).
- [ ] Prouver deux services concrets de la [Dernière Halte](docs/LIGNE-ROUGE-DERNIERE-HALTE.md) qui battent le meilleur camp fixe et canot : différents travaux, préparation libre, vrais appuis/coûts, résultats persistants non identiques. Ne pas forcer une succession de quêtes.
- [ ] Reprendre Dent/Marais uniquement avec activité locale utile et avantage éprouvé ; séparer les améliorations facultatives de construction du fil rouge.
- [ ] Valider vraie fin, reprise après elle, évolution du personnage et autre carnet indépendant ; aucun chiffre d’heures sans mesure de parties réelles.

## Reprise après incident cloud (laboratoire)
- [x] Reconstruire moteur Dent et garde v10 distincte, vrais trajets 42/233, anciens carnets historiques ; voir [contrat](docs/RECOVERY-DENT-MASSIF-22-12.md).
- [ ] Sauvegarde distante branche dev, revue, renderer/UI réel et recette navigateur ; aucun ancien v10 perdu migré. Reprendre Brumecorne puis Massif/variante/camp par tranches validées.
- [x] Reconstruire garde APP v10, pilotage local, Atlas/cap/quai et gestionnaire divergent ; [recette](docs/QA-DENT-APP-RECONSTRUIT.md).
- [ ] Greffer vrai renderer et vérifier les parcours dédiés + historiques, appareil mobile et reprise contexte avant toute activation publique.

### Reconstruction Massif — branche privée, non publiée
- [x] Terrain natif et deux familles, vrai accès depuis Dent et retour, achat et glisse/impact/arrêt, reprise LAB101, huit parcours réels jour/pluie et huit carnets reproductibles.
- [x] Tranche APP/rendu Massif laboratoire : vraie traversée 42, achat, garde LAB101, deux glisses contrôlées avec arrêt réel, clavier/tactile et reprise, context loss/Atlas ; stage GLB réellement chargé, binder frein+toucher RED→GREEN. [Recette et limites](docs/QA-MASSIF-APP-REPRISE.md).
- [ ] Valider modèles DA Blender balises/refuges avec gate et vraie visibilité, puis test neutre, seconde traversée et camp natif en tranche distincte. Aucune promotion main avant validation.
