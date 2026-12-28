# Duskvarn | Feuille de route

## .145 — phase 3 du plan directeur

- A0–A7/A9 intégrés sur LAB, qualifications techniques 2 290 natifs + 787 parcours standards et huit parcours ciblés verts ; A8 étude papier uniquement. Publication approuvée le 28/12/2026, recette de production et vérification publique à achever.
- Distinguer réception humaine H0–H8 et activation ultérieure du carnet identifié, encore isolé en LAB, de la version standard.

## Candidat .144 — six lots de rectification

- Six lots qualifiés sur la branche LAB : sauvegardes, construction physique, interface et gestes, Massif/Cité, progression/logistique, chargement et lisibilité.
- [Preuve cumulative avant marqueur .144](https://github.com/FabienROSIER/Duskvarn/actions/runs/52114138382) : 1 823 natifs, 762/762 parcours sans échec, instabilité ou test ignoré. Requalification de l’arbre final et contrôle de production distincts.
- Priorités ultérieures : véritable dénouement qui sert concrètement le monde, et arbitrage du lot facultatif survie/rejouabilité. Aucun de ces chantiers n’est présenté comme livré.

## Candidat consolidé .139 — les chantiers validables réunis (non publié)

- Sur .137 fusionnée 01cbeceb293416016d61bf9b74646b53cca2f7fd, réunir les quatre correctifs .138, casier chargé/déplacement, pose en série, HUD/souffle et haches Blender. Pas de publication intermédiaire .138 revendiquée.
- [Qualification cumulative](docs/QA-139-CONSOLIDATION-26DEC.md) : 1 337 natifs, 65 contrôles et 702 parcours à valider sur navigateur. Gate intégrale, publication .137 réelle, puis recette de production indépendante avant nouvelle publication.
- Les chantiers d'ancrage manuel, assises, J6 et Massif demeurent hors de ce candidat.

Les sections plus anciennes .139 et .138 sont les états de préparation historiques, non publiés.

## Candidat .139 — casier mobile, équipement/souffle et pose en série (non publié)

- Casier indépendant du sol du Rivage : aperçu Blender, déplacement gratuit et stock conservé, validation native des accès et destinations.
- HUD d'équipement : acquisition, niveau et état visuel distingués ; récupération de souffle à pied aux Cloches alignée sur le moteur ordinaire.
- Pose en série opt-in des caillebotis avec établi II : un geste de visée et une confirmation par pièce ; coût et contraintes natifs.
- [Preuves locales](docs/QA-139-CANDIDAT-26DEC.md) : 1 318 natifs, 65 CI, 698 scénarios inventoriés seulement. Le parent .138 est encore provisoire et dépend de la vraie .137 (qualification #256). Attendre .138 publique vérifiée, rattachement exact et recette navigateur intégrale avant toute fusion autorisée. Assises, Massif, collision du battant et autres LAB restent séparés.

## Candidat .138 — protection des ouvrages, accès des Aiguilles et survie aux Cloches (non publié)

- **Fait et vérifié en laboratoire :** garde des grands rochers actifs appliquée aux nouvelles poses solides et aux destinations de déplacement ; protection du vrai levier et du service des Aiguilles ; conseil thermique honnête aux Cloches. Modèles, coûts, horaires, missions existantes hors ces gardes et anciens carnets conservés.
- **Preuves :** [qualification cumulative](docs/QA-138-CANDIDAT-26DEC.md) : 1250 natifs et 65 gardes CI réussis, build exact et inventaire 679/218, pas de recette navigateur exécutée sur ce cumul.
- **À améliorer :** appuis réalistes sur pente, interactions des battants et modèles d'équipement à qualifier séparément ; aucune activation d'un lot en attente.
- **Reste à faire :** le nouveau parent de qualification PR134 `ac0b3dde79e25ed1d6e9900ab3712d1eab098192` conserve les deux ajustements de recette J3 et porte, sans changement produit ; gate #255 en cours à la rédaction de cette étape. Le parent de qualification suivant PR134 `61c4431c2794615c135f7ab09acfad59621f8bc2` (arbre `359e7bee70753640dd247d0ef13fba79b81bf38f`, [gate #256](https://github.com/FabienROSIER/Duskvarn/actions/runs/25651933725631) en attente à la rédaction) conserve J3 et intègre exactement les deux corrections de recette scierie I portrait et porte paysage, sans changement produit. Attendre la .137 corrigée réellement publiée, reparent exact sur le main définitif, marqueur de version 0.1.138 déjà préparé localement puis requalification (recette navigateur complète), revue/fusion autorisée et production vérifiée. Aucune durée de vie chiffrée ni publication revendiquée.

## Candidat .137 — construction et déplacements d'atelier (non publié)

- Aide de construction alignée sur les conséquences natives : porteur carré sans surcoût, auvent et durée du débit couverts, véritable identité I/II du plan Établi.
- Première tranche de déplacement gratuit de scierie payée I/II, uniquement au sol du Rivage, hors auvent et sans lot à récupérer. Modèle source/aperçu exact et confirmation native, aucune capacité ajoutée hors de ce périmètre.
- Parent .136 fusionné d90e6b9, production #252 en cours de vérification à la rédaction. [Clarté](docs/QA-137-CLARTE-CONSTRUCTION-26DEC.md) et [Scierie](docs/QA-137-DEPLACEMENT-SCIERIE-26DEC.md). Tests E2E locaux non rejoués faute de navigateur ; gate complet GitHub, revue et parent public vérifié nécessaires. J6/Massif séparés.

## Candidat .136 — survie, relais, comparatifs et navigation (non publié)

- **Lot cumulatif :** les améliorations de l'étape LAB .135 (Fend-Sel à l'aube et information native des ressources) et les lots qualifiés suivants (relais de productions, portes, comparatifs des quatre ouvrages, navigation libre) sont proposés ensemble. Aucun abandon de l'historique .134 ni activation de J6/Massif.
- **État :** .134 fusionnée, commit 3e45c5b70834ea0d7ba2faf5f76fbfd69c655389, production #249 en attente de vérification publique au moment de la préparation. .135 jamais publiée séparément. [Preuves et limites](docs/QA-136-CANDIDAT-25DEC.md).
- **Suite :** qualifier le vrai candidat .136, vérifier .134 publique, gate navigateur intégral sur l'artefact exact puis contrôle de production. Aucun chiffre d'inventaire ne vaut exécution et aucune amélioration de durée de vie mesurée n'est revendiquée.

## Staging .134 — porteur Blender, formes et haches V2 (LAB, NO GO publication)

**État laboratoire au 25 décembre 2026 :** candidat version-only après la recette ciblée de l’union .133. Attendre la vraie .133 fusionnée et vérifiée publiquement ; rattacher exactement le candidat à ce main, puis revue/gate 642 et décision distincte. Aucune PR, publication ou version publique .134 anticipée.

- **Livré en LAB :** modèle porteur distinct et ancien vrai Blender provisoire local (activation gratuite, reçu J5 authentique), Camp/placement/aide triangulaire exacts, vrais pictogrammes J3 et carré, hache V2 et badge de niveau réellement monté. Aucun coût, mission ou format de sauvegarde modifié.
- **Preuves :** [CPU 1150/60, inventaire642/204, ancien lecteur4/4](docs/preuves/union-finale-133-25dec/README.md) et [Chrome ciblé 9/9 réel](docs/preuves/union-finale-133-chrome-25dec/README.md) ; [Camp mixte triple](docs/preuves/union-triple-133-chrome-25dec/README.md), A/B V2 indépendant. Ce ne sont pas les 642 scénarios du gate complet.
- **Suite :** vérifier l’identité dist/runtime du bump, vrai reparent .133, gate intégral sans écart, revue/autorisation et contrôle du déploiement public. Les lots J6, Massif et autres zones restent distincts, sans promesse de livraison ici.

## Staging .133 — équipements, ouvrages et réserve authentiques (LAB, NO GO publication)

**État vérifié au 25 décembre 2026, 09 h 09 CET :** .129 reste la dernière version publique vérifiée ([main `77034708`](https://fabienrosier.github.io/Duskvarn/?v=77034708), preuve [publique](https://github.com/FabienROSIER/Duskvarn/blob/07b7a9666e0d9a859068d322d57f5ad867bd8b5e/docs/QA-PUBLIC-129-25DEC.md)). .130 est fusionnée (`72de5a8a824fdcac04db37fafde3a6f0d0abb29a`), sa [recette de production 51747614003](https://github.com/FabienROSIER/Duskvarn/actions/runs/51747614003) reste en cours ; .131 [PR127 draft](https://github.com/FabienROSIER/Duskvarn/pull/127) en [qualification 51748479578](https://github.com/FabienROSIER/Duskvarn/actions/runs/51748479578) ; .132 staging `94526c72` non fusionné. .133 est exclusivement un staging LAB à rattacher à la véritable .132 fusionnée ; aucune publication ni PR .133 anticipée. Les états historiques des sections précédentes sont conservés.

- **Fait et vérifié en laboratoire :** Les équipements et ouvrages améliorés utilisent leurs modèles Blender authentiques : haches I/II redessinées, Pic et Cape I/II à disponibilité strictement indépendante, Mur/Établi/Scierie/Jardin II dont l’achat vérifie le vrai propriétaire, la pose et le modèle cible avant débit. Statut explicite du niveau acquis et de celui effectivement monté, refus et réessai ciblés (transport strict, délai 12 s et libération des réponses tardives) sans bloquer les autres gestes. Le modèle dédié de réserve de basalte reste authentique et immédiatement présent lorsqu’une relève réseau échoue : buffers/UV et atlas issus du GLB original, pas de rocher générique substitué. Récolte et stock, vrais besoins des carnets I/II, missions et achats historiques conservés ; aucune économie ou capacité de construction nouvelle.
- **Preuves :** [1132/1132 natifs, 60/60 CI, type/build, inventaire 634/201, ancien lecteur exact](docs/proofs/visual-reserve-cumul-132-25dec/README.md), [25/25 parcours Chromium réels sur cette union](docs/proofs/visual-reserve-cumul-browser-132-25dec/README.md), sans retry, fail, skip ou flaky. [A/B authentique haches 6/6, ancien/union](https://github.com/FabienROSIER/Duskvarn/blob/49bb5da807f2ae4eece1931f229d650b101f7ee4/docs/QA-HACHES-AB-NATIF-UNION-25DEC.md) : contraste I↔II mesuré en hausse sur deux orientations (26→40 et 47→59 pixels RGB au seuil), mais la tête portée demeure petite en vue normale ; base↔II n’est pas uniformément amélioré. Les tests A/B sont une preuve séparée, sans changement du runtime de l’union ; ils ne démontrent pas une différence flagrante au premier coup d’œil. Inventaire 634 ≠ gate intégral exécuté.
- **À améliorer :** Direction artistique .134 prospective : planches visuelles avant Blender, silhouette/tête et position portée plus distinctes à caméra native, maintien des contacts rig et des coûts, pictogrammes de niveau en complément seulement ; pas de promesse de lisibilité universelle ou de FPS sur matériel physique.
- **Reste à faire :** Attendre .132 réellement fusionnée et vérifiée publique, rattacher exactement l’arbre .133 à son main définitif, revue et gate intégral 634 sans fail/skip/flaky, autorisation production puis artefact/manifeste HTTP et smokes publics. Aucun J6, Massif, Marais, Aulnaie ni nouvelle évolution de fenêtre II au-delà de .132 n’est activé par cette tranche.

## Staging .132 — vrais volets de fenêtre II (LAB, NO GO publication)

**État de préparation :** .128 reste la dernière publication publique vérifiée dans ce laboratoire ; .129 qualification de production toujours en cours, .130 qualification PR séparée, .131 non publiée. Aucun passage .132 public ni rattachement à une version non fusionnée. Attendre la véritable .131 publique et vérifiée avant décision de publication.

- **Fait et vérifié en laboratoire :** fenêtre I conservée, amélioration II facultative en Camp 2 planches + 1 corde et Établi proche ; deux véritables volets Blender à course libre, ouverture réelle et fermeture opaque, même empreinte/ID. Geste d'ouverture/fermeture gratuit ; coupe-vent du Goulet selon position fermé seulement, aucune protection de combat ni promesse d'étanchéité. Préflight vrai II avant débit, aucun substitut I, montage avant sauvegarde ; copies et besoins I/II protégés indépendamment, retry et ancien lecteur préservés.
- **Preuves :** [1121 natifs, 60 CI, build/type, 629 identités/200 fichiers, ancien lecteur .131 4/4 et 8 permutations](docs/QA-FENETRE-II-INDEPENDANCE-I-FULL-24DEC.md), [14 ciblés réels (II9 + I5)](docs/QA-FENETRE-II-CUMUL-BROWSER-24DEC.md), [art II original editable et preuve de rayons/course](art/paroi-fenetre-ii/README.md). Inventaire ≠ gate navigateur intégral.
- **À améliorer :** qualité visuelle et confort sur appareils physiques, caméra/zoom et habitat progressif ; pas de revendication de test téléphone ni de coupe-vent absolu.
- **Reste à faire :** .131 véritablement fusionnée, qualifiée et vérifiée publique ; reparent exact, revue et gate intégral 629 sans échec/skip/flaky ; autorisation explicite avant production, manifeste et smokes. Aucun J6, Massif, nouvel étage ni autre lot dans ce staging.

## Staging .131 — mur à fenêtre I authentique (LAB, NO GO publication)

**État de préparation :** .128 demeure la dernière publication publique vérifiée (main `c3ea1890`, production 51582317330, 583/583). .129 est en qualification de production et .130 en qualification PR parallèle ; aucune publication .129/.130/.131 n'est revendiquée ici. Le staging .131 reste un lot de développement à rattacher à la véritable .130 fusionnée et qualifiée avant décision de publication. Les mentions précédentes de statut sont historiques.

- **Fait et vérifié en laboratoire :** vraie fenêtre Blender fixe, visible mais non traversable, pose/remboursement coût natif, catalogue 14 plans, liaison aux parois, guard modèle/aperçu/montage et sauvegarde avant reprise, retry, avis obsolète strictement ciblé. Conservation des appuis et avis .130.
- **Preuves :** [1066 natifs, 60 CI, type/build, 620 identités](docs/QA-131-CUMUL-FENETRE-NATIVE-24DEC.md), [10 parcours distincts verts](docs/QA-131-CUMUL-FENETRE-BROWSER-24DEC.md), [lecteur .130 réel](docs/QA-131-LECTEUR-130-EXACT-24DEC.md), 615/615 anciens titres et aucun retrait. Inventaire ≠ gate complet.
- **À améliorer :** retours visuels réels sur appareils et angles, comportement de camp, avis et lisibilité ; fenêtre II, J6, Massif restent prospective, non intégrés.
- **Reste à faire :** .129 production et .130 qualification séparées, rattachement à la fusion .130, requalifier 620 identités, autorisation explicite avant production, vérification des octets publics et smokes.

## Staging .130 — confort visuel et authenticité (LAB, NO GO publication)

**État de préparation :** .128 est la dernière publication vérifiée (main `c3ea1890`, production 51582317330, 583/583). La .129 corrigée (`ec2c4b1e`, PR125) reste en qualification intégrale : [CI 51600128833](https://github.com/FabienROSIER/Duskvarn/actions/runs/51600128833). Aucun résultat public .129/.130 revendiqué. Cette tranche .130 est un staging LAB distinct, à rattacher à la véritable .129 fusionnée seulement après décision et preuve appropriées.

- **Fait et vérifié en laboratoire :** appui exact J2/J3 du vrai héros sur dessus/rampe avec semelles et portée conservées ; avis passif placé selon les rectangles réellement projetés, adaptation de largeur portrait sans masquer le texte ; suppression préventive des fallbacks Goulet, modèles auteurs existants uniquement. Pas de nouveau gameplay, mission, coût, sauvegarde ni géométrie.
- **Preuves :** [994 natifs, 60 CI, type/build, 615 identités/198 fichiers](docs/QA-130-CUMUL-NATIVE-24DEC.md), [9 ciblés verts sur runtime identique, RED harnais conservé](docs/QA-130-CUMUL-BROWSER-GREEN-24DEC.md), 0 identité historique perdue. Inventaire ≠ gate navigateur intégral.
- **À améliorer :** lecture de silhouette, avis en cas sans place sûre, qualité à toutes les caméras et performance réelle sur matériel. Aucun nouvel escalier J6 ni fenêtre dans le lot.
- **Reste à faire :** .129 qualification/publication séparée, rattacher le staging à sa fusion exacte, requalifier 615 identités sans échec/skip/flaky ; décision explicite avant production, octets publics et smokes. Pas de PR ni publication .130 anticipée.

## État vérifié au 24 décembre · 14 h 39 CET

[.128 publiée et vérifiée le 24/12 à 14 h 14 CET](https://fabienrosier.github.io/Duskvarn/?v=c3ea1890) : main `c3ea1890adba3c5bd9b5f960db8879bed58b22af`, [production 51582317330](https://github.com/FabienROSIER/Duskvarn/actions/runs/51582317330) 583/583 parcours, 863 natifs, 60 CI, 81/81 fichiers HTTP contrôlés, 5/5 smokes. [Preuve publique](https://github.com/FabienROSIER/Duskvarn/blob/95f6d134fbf25eb03913b86ba4852f6de6e78d45/docs/QA-PUBLIC-128-24DEC.md).

[.127 publiée et vérifiée le 24/12 à 12 h 15 CET](https://fabienrosier.github.io/Duskvarn/?v=ddda6493) : `ddda6493707a36151892bd7137e66332d7bf50a3`, [recette production 51563948370](https://github.com/FabienROSIER/Duskvarn/actions/runs/51563948370) 555/555, 794 natifs, 60 CI, 80/80 fichiers HTTP, 3/3 smokes. [Preuve publique](https://github.com/FabienROSIER/Duskvarn/blob/9410837f4db09bbc9e49e3b6e1674dfc5fa8b05a/docs/QA-127-PUBLIC-24DEC.md).

La [première recette intégrale PR125](https://github.com/FabienROSIER/Duskvarn/actions/runs/51584388648) du candidat `64acf66a` a obtenu **608/612** : quatre échecs (inventaire statique du catalogue historique obsolète, trois délais PC atteints). Aucune publication .129 ; les quatre diagnostics, corrections ciblées et nouvelle recette exhaustive sont nécessaires, sans supprimer ni assouplir les invariants de jeu.

Mise à jour 14 h 59 : les quatre échecs reproduits ont chacun un rejeu ciblé réussi, 18 identités ciblées contrôlées et 971/60 moteur/CI locaux. [Diagnostic et preuves](docs/QA-129-CI-125-CORRECTIFS-24DEC.md). La recette intégrale de 612 identités reste obligatoire.

Les descriptions de préparation et de préqualification ci-dessous sont historiques ; elles ne sauraient remplacer cet état vérifié. Les tranches futures (J6, Massif, rendu des semelles et notifications passives) restent hors .129.


## Candidat .129 — camp vertical utile et approvisionnement local (LAB, NO GO publication)

- **Fait et vérifié en laboratoire :** palier J2 +72 cm sur 4 pilotis Blender, rampe indépendante, marche/reprise et remboursement ; J3 terrasse +1,50 m à même niveau, vrai joint sans rail fermé et 8 appuis, appuis/accès natifs ; HUD et stock protégés en paysage, catalogue lisible et volontaire ; J4 débit sous vrai auvent (−10 % durée simulée, rendement inchangé) ; J5 planche/corde locales uniquement avec poste/casier choisis, devis natif, sac en priorité, coût atomique et ticket périmé refusé même après ABA. Toutes ces activités sont facultatives, aucune modification de mission/voile gratuite, aucun transfert global ni toit simulé.
- **Preuves distinctes :** [J2 reparent](https://github.com/FabienROSIER/Duskvarn/blob/bdf06f48b58b24a0dbb6730cdc3965c6dbde975a/docs/CONSTRUCTION_J2_REPARENT_129_24DEC.md), [J3 UI](https://github.com/FabienROSIER/Duskvarn/blob/bc831caaa190c5a887270fb5f549babb94756756/docs/QA-J3-REPARENT-129-UI-GREEN-24DEC.md), [J2/J3/HUD](https://github.com/FabienROSIER/Duskvarn/blob/d9f9c621d9c6f2f034821810cadd378ecd62794f/docs/LAB-CONSTRUCTION-HUD-POCKET-24DEC.md), [J4](https://github.com/FabienROSIER/Duskvarn/blob/835d9219ec5c1b87bfae8e5c99f1a9dc7400d0a9/docs/QA-J4-REPARENT-129-GREEN-24DEC.md), [J5](https://github.com/FabienROSIER/Duskvarn/blob/857a063e83d4d5b2ff2234a0ec19c4a301e4c33f/docs/CONSTRUCTION_J5_REPARENT_129_24DEC.md). Ces recettes ciblées sont sur commits exacts différents, pas une recette exhaustive du candidat final.
- **À améliorer :** menus en conditions étroites et zoom extrême, retour HUD/toasts et lecture de silhouette à la caméra normale, intérêt joueur des aménagements facultatifs et visée en jeu, appareil physique non testé. Les nouveaux ouvrages J6, notice pure, Massif, autres décors/DA restent hors lot.
- **Reste à faire :** .128 main fusionnée `c3ea189`, lancement production distinct ; au moment de ce reparent .127 reste la dernière publication vérifiée. Après preuve publique .128, revue indépendante du candidat .129, préqualification/draft éventuel décidé par le responsable, gate complet 612 identités sans échec, skip ni flake, autorisation explicite de fusion et production intégrale puis manifeste SHA des octets publics et smokes. [Provenance LAB](docs/QA-129-CANDIDAT-LAB-24DEC.md). Aucun GO publication .129 ici.

## Candidat .128 — construction portante et auvent (LAB, NO GO publication)

- **Fait en laboratoire :** déplacement/pivotement de l’établi payé sans coût ni duplication ; plancher porteur carré (+11,24 cm) et casier porté (pose, marche, démontage protégé) ; auvent de travail Blender et socket scierie I/II, passage et mission voile protégés. Ancrage confirmé ou absent explicitement, catalogue par familles, coûts/prérequis et portrait compact ; aucun bonus de production introduit.
- **Preuves ciblées sur sources antérieures exactes :** [cumul 18/18](https://github.com/FabienROSIER/Duskvarn/tree/d2ef742a70173f9377f709a36a9e2969ed78c884/docs/QA-CUMUL-98978-24DEC.md) (runtime 98978d5) ; [menu complément c205](https://github.com/FabienROSIER/Duskvarn/tree/ad17f4ded5ef686ad24ab0a9440bcf99fa9068fa) (4 nouveaux cas verts) et [menu final](https://github.com/FabienROSIER/Duskvarn/tree/7403ca1e722f4159c9dc40dc3f24c260a32ac70b) (3/3 ciblés sur 656a21b). Ces preuves ne sont pas une recette exhaustive du staging.
- **Base candidate .127 :** 140f875f9b5ed419fe295d972ac49759c77c02e9, PR122, [recette en cours](https://github.com/FabienROSIER/Duskvarn/actions/runs/51555151766). Correctif test prix recopié sans aucune modification ; compilation .127 identique avant/après. .126 reste seule base publique vérifiée à ce stade.
- **Correctifs de recette historique .128 (LAB) :** [foyer 4/4 et P1 PC 3 CPU 1/1, interactions 5/5, bac Cale 4/4](docs/QA-128-REGRESSIONS-HISTORIQUES-CUMUL-24DEC.md) sur sources isolées exactes. Défilement/hit-test et état compact réels, aucune assertion de jeu retirée ; Pause paysage garde sa poche physique de 50 px. Le cumul exact nécessite encore ses retests et la CI complète ; aucune publication promise.
- **Reste avant publication .128 :** rattacher à la véritable .127 publique après son déploiement, revalider le cumul exact et tous les carnets, recette CI intégrale et autorisation explicite. J2 (pilotis et élévation), J4, portes futures, haches lisibilité et décor durci restent des lots LAB indépendants, non intégrés ici.

## Candidat .127 — construction, équipements et bâtis II (LAB, NO GO publication)

- Les murs, caillebotis et ateliers s'ajustent par contacts géométriques natifs ; angles sauvegardés et vrais modèles triangulaires Blender sans découpe runtime. Modèles complets des équipements et bâtis améliorés, aucune superposition de renforts pour ces variantes. Restitution des pièces payées au démontage du Mur II.
- À qualifier : disponibilité et secours véritables, parcours tactiles/PC et reprises, recette cumulative intégrale sans skip ni flake. Massif et modification des structures hors lot.
- La [construction comme pilier principal](docs/CONSTRUCTION_PILIER.md) définit les jalons futurs de fondations portantes, architecture verticale, confort spatial et logistique ; ce sont des objectifs et non des fonctions livrées par .127.

## Base publique .126 — vérifiée le 23/12 à 19 h 50 (CET)

- **Fait :** [jouer à .126](https://fabienrosier.github.io/Duskvarn/?v=a0edd6e4), main `a0edd6e4d46b4ff7773d3cdbf0039c88216a018d`. Cumul modèles Blender, gardes de chargement et interface .114–.125 + P2 et carte/canot publié en une seule version. PR121 #221 et [production #222](https://github.com/FabienROSIER/Duskvarn/actions/runs/51401748168) 546/546, 734 moteur, 60 contrôles CI, 77/77 fichiers SHA exacts, 2/2 smokes publics. [Recette et preuves](docs/QA-126-PUBLIC-23DEC.md).
- **À améliorer :** retours de joueurs, lisibilité nocturne et performance sur téléphone physique (non mesurées). La pondération CI a donné des lots réels de 182/200/164, la plus longue lane production 39 min ; comparaison de durée indicative, pas de causalité garantie.
- **Reste :** conserver la base publique jusqu’à une nouvelle qualification ; enrichir exploration et choix libres en laboratoire, sans sacrifier carnets, coûts ou contrôles de publication.

## Dent Blanche / Massif — M3, laboratoire non publié

- **Fait :** propriétaire de session unique, traversées tactiles natives Dent–Massif–Goulet, sauvegardes transactionnelles et retour avec 12 planches du Moulin (E1 2/2). E2 graine 42 : récolte, toit et feu payés, pluie réelle, chaleur/abri, retour et reprise ; graine 317 complète rouge. E3 : retour volontaire au refuge dans la pluie avec alerte de froid et réchauffement sans coût ni décès (317, test distinct vert).
- **À améliorer :** richesse et lisibilité de l’environnement, notamment nocturne ; parcours E2 complet graine 317 non validé, pas de conclusion de durée humaine ni rétention. Repères réels sans waypoint imposé, préserver le choix libre.
- **Reste :** reparent et qualification sur la .126 publique ; validation de découverte et d’un retour volontaire récurrent par joueurs/agents neutres, puis éventuel atelier de versant facultatif si intérêt réel démontré. Recette intégrale et publication séparées après preuve. État de laboratoire : [E3 app](https://github.com/FabienROSIER/Duskvarn/tree/fbdd2d3bfd23b43154b51f9cd5d30db00d8f2d25).

Les points .123 et antérieurs ci-dessous sont des archives historiques de préparation ; la .126 est la seule publication de ce cumul.

## Candidat groupé .123 — restitutions .118 et DA .119–.123 (laboratoire non publié)

- **Fait :** base stable .113 vérifiée ; sources artistiques .119 ponton/stations/bac/cordage, .120 optiques physiques, .121 hache, .122 Naufragé et .123 cape préservées. Cumul correctif .118 réappliqué sans perdre garde câble ni anciens tests.
- **À améliorer :** contrôle ciblé cumul .123 exact et recette exhaustive, vraie restauration simultanée des modèles, profil mobile et qualité visuelle.
- **Reste :** qualification avant PR complète, aucune promotion raccourcie. Les jalons précédents ci-dessous sont historiques, pas des publications distinctes.

## Point candidat .118 — regroupement Blender + UI (non publié)

- **Fait :** 0.1.112 publique vérifiée : main c805e516361c96a7587b58ab0660798ae326dd64, PR116 et [production #215](https://github.com/FabienROSIER/Duskvarn/actions/runs/51291250345) 491/491, 73/73 fichiers Pages SHA exacts (manifest 03ae521831e337c500e6239cfeb200db81fe3970f82951c71fad0182f0a14f68), deux smokes sur Page réelle 2/2 en 1,3 min (lame Cloches et pictogrammes), [lien public](https://fabienrosier.github.io/Duskvarn/?v=c805e516). 0.1.113 publique vérifiée : PR117 et [production #217](https://github.com/FabienROSIER/Duskvarn/actions/runs/51300251888) 495/495 sans échec, skip ni flake, 654 natifs et 49 CI ; main 62bbfaff66c7ad6939853b342275c73653631b29 arbre 7b51dd7822141f73a68331221dde20fecc70a9eb. 75/75 fichiers Pages identiques au manifeste CI SHA256 95ae11f6a089b2c39c6bc4dec577a176b970707069fc8874a289d70ca0d9cf96, 2/2 smokes publics (amers nuit, poissons jour, 14,1 s, un worker zéro retry), [jouer](https://fabienrosier.github.io/Duskvarn/?v=62bbfaff), [preuves](docs/proofs/release-113-public/verify-public.log). Candidat .118+UI initial reparenté sur main exact, produit/tests c97f081c inchangés ; 700 natifs, 49 contrôles CI et 531 scénarios, 482 identités .113 conservées +13 contrats secours renforcés +36 nouveaux nets. PR118 : 496/531 verts, 35 échecs confirmés, cumul de correctifs en laboratoire. QA sources et cumul historique conservées ; [revue](docs/QA-REGROUPEMENT-118-UI-23DEC.md), [reparent](docs/QA-REPARENT-118-MAIN-23DEC.md).
- **À améliorer :** recette exhaustive réelle, revue indépendante, vraie reprise des carnets sous gardes multiples, téléphone physique et performance au boot. .119 convergence distincte, aucune DA exhaustive revendiquée.
- **Reste à faire :** Recette ciblée exacte des correctifs, nouvelle PR de validation intégrale, recette production complète sans raccourci et preuve des octets Pages/smokes. Les sections .114–.117 ci-dessous sont des jalons historiques intégrés, non des publications distinctes ni des prérequis de publication intermédiaire.

## Point laboratoire .117 — Fours, ferrures et quai Rivage (non publié)

- **Fait :** cumul des deux familles déjà qualifiées séparément sur .116 finale. Vrais GLB et gardes locales, vrai retour marin.
- **À améliorer :** vraie recette cumulative dont reprise Cloches quai/calcaire, ferrures/pose et stock, retour marin sans quai et garde canot/héros.
- **Reste :** recette exhaustive du candidat groupé .118 ; .117 n'est pas publiée séparément.

## Point laboratoire .116 — foyer et abri/voile (non publié)

- **Stage 2 :** carrelet et bloc vrais GLB, halo natif et portage ancien protégé ; QA source 4/4, recette cumulative à faire.
- **Fait :** cumul des sources foyer, abri et voile déjà qualifiées ensemble (25/25) sur .115, placeholders supprimés, vrai Rivage provisoire validé.
- **À améliorer :** qualification exacte du cumul et des voisins chaleur/couverture, anciens carnets, garde hache/canot et dégradations simultanées ; autres familles distinctes.
- **Reste :** .116 intégrée au candidat groupé .118 ; pas de publication séparée.

## Point laboratoire .115 — canot et Rivage authentiques (non publié)

- **Fait :** cumul canot UX et ressources/amers synchrones sur .114 corrigée ; garder modèles .112–.114 et gardes de reprise. Deux recettes source ciblées 8/8 et 18/18.
- **À améliorer :** recette ciblée cumulative (26 cas sources + voisins des gardes et du statut Cloches, axe/héros, murs et optiques), vrai contrôle du rendu et de la disponibilité. Autres familles en lots distincts.
- **Reste :** .115 intégrée au candidat .118 ; QA cumulative 68 identités sur même produit, recette exhaustive .118 requise. Aucune durée nouvelle ou conformité exhaustive revendiquée.

## Point laboratoire .114 — secours authentiques (non publié)

- **Fait :** cumul des familles Mur I/potager/scierie et Naufragé/hache avec .113 ; contrôles CPU et inventaire 500 parcours. Deux QA source indépendantes (9 et 18 parcours). [Contrat](docs/QA-CUMUL-SECOURS-114-LAB.md).
- **À améliorer :** recette ciblée cumulative, préflight sur carnets anciens et contrôle des accès après transport indisponible ; familles de secours restantes à qualifier séparément.
- **Reste :** QA cumulative .114 40/40, lot inclus dans .118 ; attendre .113 publique vérifiée et recette exhaustive .118. Pas de conformité Blender exhaustive ni de nouvelle durée annoncées.

## Point .113 — publique vérifiée

- **Fait et vérifié CPU :** banc de Veillemer (9 instances), optiques des amers et débris/entailles Blender cumulés sur candidat .112 exact. 654 natifs, build, 495 parcours uniques dont 491 conservés, 19/19 ciblés Chromium. Budget Goulet 32 seeds inchangé max 9 980 ; baisse des triangles poissons/débris et optiques toujours deux appels cadre/verre. Source/planches archivées. [Détails](docs/QA-CUMUL-DA-NORMAL-113-LAB.md).
- **À améliorer :** QA visuelle cumulative réelle jour/nuit/mobile, vérifier les petites silhouettes, les entailles et le retour sur un carnet. Les contrôles isolés archivés ne remplacent pas la recette de cumul. Gardes des secours legacy trompeurs séparées .114 à qualifier, aucune conformité DA exhaustive revendiquée.
- **Reste à faire :** .112 publique vérifiée, .113 reparent/fusion et gate PR réussis ; production .113 et preuve Pages obtenues. Aucune nouvelle durée de jeu revendiquée ; les projets de longévité et ligne rouge restent séparés. Les détails et états ci-dessous concernent préparation .112 et jalons historiques.

## Historique de préparation 0.1.112 (état à ce jalon)

À cette préparation, version **publique et vérifiée** : .111 (b3269acf, [jeu](https://fabienrosier.github.io/Duskvarn/?v=b3269acf), 478/478 parcours, 49 garde-fous CI, 68/68 fichiers Pages SHA exacts, manifest `2eff15eab3e7ea373c2e7c036697aa495f558c295811b34b50fc6f5c1f7d1a21`; [production #212](https://github.com/FabienROSIER/Duskvarn/actions/runs/51275268968) et deux smokes publics sur les vrais gestes, 2/2 en 39,4 s). Cette .112 reste **candidate non publiée**, reparent préparé sur cet arbre exact ; PR115 a révélé deux attentes historiques de statut Cloches à actualiser, nouvelle recette exhaustive nécessaire avant fusion. .110 demeure un jalon public historique (db25a0ba).

### Fait et vérifié

- Socle public .110 : premières nuits et choix toit/treuil, camp et fabrication, canot, Goulet/Cité/Cloches, vestiges et ouvrages natifs, Mur II/porte et Aulnaie Blender. La publication .110 a été vérifiée sur l'artefact réel ; aucun téléphone physique vérifié.
- Cumul .111 corrigé, fusionné, publié et vérifié après recette PR114 : repères Goulet/Aiguilles, vrais Établis I/II, casier et caillebotis ; synchronisation des six parcours historiques sur les modèles chargés, sans retirer d'assertions. Production et octets publics vérifiés 68/68.
- Cumul .112 laboratoire : Halle, toits et jardins, quai de Cloches, aiguilles et lame calcaire authentiques Blender ; pictogrammes complets plans/recettes/cartes du camp. Source 05fb944d, preuve 6bcbe04c : 643 moteur, 491 parcours recensés (478 historiques conservés), 19/19 ciblés Chromium, dont les six historiques .111 réparés. Les captures montrent les objets et libellés à leurs vrais emplacements, sans modifier carnet/stock/relief. [Preuves](docs/QA-CUMUL-DA-UI-112-LAB.md).

### À améliorer

- Qualité artistique : éviter absolument tout modèle procédural final. Les surfaces du relief/placement déterministe par graine et les effets physiques/visuels restent natifs ; chaque objet détaché futur passe par une **planche originale antérieure** puis un vrai Blender, .blend, atlas et GLB. Auditer et remplacer les modèles restants et les secours durables qui trompent le joueur, en gardant récupération de sauvegarde et signal de chargement explicite. [Pipeline et audit historique](docs/PIPELINE-ASSETS.md) (branche d’audit indépendante dot/audit-blender-110-111-23dec).
- Interface : vérifier confort, contrastes et lisibilité sur appareil réel ; le recouvrement historique de certaines notices et boutons paysage aux Cloches reste à traiter séparément. Pictogrammes testés dans Chromium, pas preuve de confort de tous les joueurs.
- Longévité : comparer les choix libres et les destinations qui motivent un retour spontané. Les pistes Massif/Moulin sont en laboratoires séparés, non incluses en .112. Ne pas déduire d'heures de jeu des tests par agents ; garder carnets, progression et chemins facultatifs.

### Reste à faire

| Palier | État au 23/12 (sans revendiquer une clôture intégrale) |
|---|---|
| 0 · Socle cloud | Public .110 et builds reproductibles validés ; conserver lockfile, CI et preuves Pages. |
| 1 · Première nuit | Boucles publiques récolte, camp, choix et reprise ; poursuivre QA appareil réel et feedback lisible. |
| 2 · Autre rivage | Retours et explorations historiques Goulet/Cité/Cloches publiés ; rendre destinations et navigation naturellement lisibles, sans itinéraire imposé. |
| 3 · Le vent travaille | Câble natif public et coûts contrôlés ; Moulin des relais séparé, tester retour et intégration sûre des anciens carnets avant publication. |
| 4 · Archipel qui répond | Laboratoires Dent/Massif et arcs facultatifs distincts ; améliorer découverte, motivations et vrai retour. Ligne rouge finale avec effet réel, partie libre ensuite, encore à concevoir/qualifier ; pas .112. |
| 5 · Version présentable | Reparent .112 exact préparé → revue indépendante et recette GitHub exhaustive 491 ou inventaire actualisé (PR de qualification parallèle possible, sans déploiement) → base .111 désormais publique vérifiée et exacte avant fusion .112 → vérification réelle Pages. Appareils physiques, performance et DA exhaustive restent ouverts. |

Détails, mesures et traces historiques conservés ci-dessous ; les anciennes dates de statut décrivent leur jalon, et ne remplacent pas cette synthèse d'état.

**Priorité : faire du rivage un lieu qu’on apprend à connaître.** Après la première nuit, la carte rend les sorties plus lisibles sans dévoiler d’avance les sites ; la veille raccourcit les temps morts au camp sans supprimer le risque. Le Goulet noir met cette lecture à l’épreuve : traversée, versant abrité et chemin de la réserve au quai. Voir le [cadrage du jeu](docs/GDD.md) et les [références de conception](docs/RECHERCHE.md).

## Qualification artistique des modèles

Mur II et porte : planche préalable et deux variantes Blender lisibles, progression visuelle réelle et battant articulé au pivot natif. Sécurité au chargement sans modifier la construction ; vrai Mur I temporaire et explicite si besoin. Lot public .110 vérifié Pages ; [recette ciblée](experiments/da-construction-integration/VERDICT.md). Caillebotis et distinction Établi II intégrés dans la .111 candidate/cumul .112 laboratoire, publication distincte à qualifier.

Bête de lisière : planche originale puis Blender, morphs de l’alerte et de la pince pilotés par le monde, sans ajouter de combat, de cadence ou de récompense. Lot indépendant de la version 0.1.108, 5 parcours navigateur ciblés et revue DA (320×480 et 844×390), [preuve et limites](experiments/da-lisiere-integration/VERDICT.md). Intégration cumulative et recette complète encore à mener. Aucun secours procédural final, courte pause de présentation locale si GLB absent et reprise consciente.

## Après les versions .106 et .107, base .108 en validation

La [recette parallèle](docs/QA-CI-PARALLELE.md) est intégrée à la .108 fusionnée `182b8f91` (production en cours, Pages .107 seule vérifiée à ce jalon) ; le pilote isolé a conservé les 442 parcours et réduit un passage de recette à environ 34 min. Les [résultats et contrats des travaux de longévité](docs/RECUPERATION-LONGEVITE-22-12.md) ont été sauvegardés séparément après indisponibilité du volume cloud : ils ne décrivent pas du contenu actuellement déployé. Reconstituer et qualifier chaque tranche, puis éprouver ses gestes avec des joueurs.

La 0.1.106 est publiée le 22/12 (`7e1c24de`, 576/576 moteur, 442/442 Chromium, 58/58 fichiers publics attestés) : arpentage, Fours, sabots et correctifs de navigation/ressources. Développement Dent Blanche et terrasses suspendues en laboratoire séparé : le moteur de terrain et les primitives d’appuis sont étudiés, aucun de ces prototypes n’est intégré à la 0.1.106 ni au candidat 0.1.107.

La [liste d’exécution](TODOLIST.md) regroupe les retours du test Android et distingue les travaux intégrés, ceux à vérifier et ceux restant à faire. La 0.1.105 a été mise en ligne le 22/12 (SHA `c65e1060`, 492 tests moteur, 391 tests navigateur, 56 fichiers publics attestés et 26 parcours sur ces fichiers). Les nouvelles évolutions reprennent en branche, sans modifier la version publique avant une nouvelle validation complète. Deux formes de durée de vie à éprouver séparément :

- **Continuer dans le même carnet.** Garder le personnage, les ouvrages et le monde après la fin principale. Faire évoluer le personnage avec des capacités qui ouvrent des actions et des projets facultatifs, plutôt que des bonus cumulés ou des ressources à farmer. Prouver l’usage d’une capacité dans le monde existant, puis sa reprise.
- **Relancer ailleurs.** Ouvrir un autre carnet sans toucher au premier. Comparer les premières décisions et les voies réellement prises sur deux parties ; un décor différent ne suffit pas si l’on refait les mêmes gestes dans le même ordre.

Ces objectifs orientent le nouveau cycle de développement. Deux [bancs exploratoires](docs/EXPERIENCES-APRES-FIN.md) testent une signalisation dont le joueur décide en grotte et un châssis réglable pour terrain accidenté ; ils restent isolés jusqu’à preuve d’activités utiles. Les prototypes comparés à la meilleure voie existante ne comptent pas comme contenu publié. Une première progression personnelle native, [l’arpentage aux Cloches](docs/QA-ARPENTEUR.md), est intégrée en 0.1.106 : apprendre, tracer puis revenir bâtir précisément sans contourner le coût, recette cumulée 516 moteur et 36 navigateur réussie. La capacité n’est pas obligatoire et ne constitue pas encore une nouvelle campagne. Une première difficulté de pilotage a été reproduite lors d’une vraie approche du Rivage : le joueur reçoit désormais un retour temporaire de butée, sans pilotage automatique. La proue repeinte préserve le modèle Blender et les commandes, avec comparaison visuelle à taille native. Petite tranche de découverte : départ de l’indice au carrelet sans obligation (0.1.106, [preuve](docs/QA-DEFILE-LIBRE.md)); puis activité spécifique future réellement différente. Deux variantes de position de départ écartées : départ épave et départ Goulet sont déjà des choix jouables depuis le Rivage.

Priorité de recette après le retour joueur du 22/12 : [corriger la lisibilité et le rendu des ouvrages du Goulet, les limites de navigation côtière et les messages](docs/RETOURS-FABIEN-22-12.md). Le mystère reste libre : le geste et son effet local doivent être lisibles, sans fournir la solution. Valider sur des situations jouées, pas seulement sur les textes ou les plans. Les nouveaux prototypes restent en laboratoire jusqu’à preuve de leur utilité locale.

Direction de campagne : le mystère de la ville noyée est le premier arc du fil rouge, pas un ordre de quêtes. Les îles doivent offrir des gestes différents. Le joueur peut rejoindre la cité par les hauteurs d’exploration ou par les accès qu’il aménage, puis achever cet arc sans perdre sa sauvegarde. Voir [le découpage du premier acte](docs/CAMPAGNE-LIBRE.md).

État du développement : deux accès aux Aiguilles, digue réversible au sud vers la mare ou l’oseraie, et boucle calcaire des Cloches creuses au nord-ouest. Le banc de Veillemer peut ouvrir une passerelle sèche ou un véritable ponton secondaire ; ce choix local n’est pas requis pour la cité. L’Aulnaie et la boucle calcaire historique restent sur le Goulet ; un trajet facultatif dessert une île distincte, les Cloches, à ne pas confondre avec la boucle à pied. Le dénouement de la cité est jouable dans la version 0.1.105 : deux accès et deux issues qui changent les lieux sans fermer la partie. Les parcours existants connaissent déjà l’itinéraire ; il reste à vérifier la découverte et à mesurer la durée utile avec les quêtes optionnelles.

La 0.1.105 intègre un quai distinct, deux vents et deux côtés de navigation vérifiés au moteur sur deux graines, la reprise v7 et une page d’Atlas après le premier débarquement. Les deux approches tactiles et les reprises ont été validées, y compris les contrôles avec les fichiers effectivement publiés ; Une activité propre est désormais intégrée en 0.1.106 : apprentissage de l’arpentage, puis [Fours des Cloches](docs/QA-FOURS.md), avec une ressource locale finie et un choix entre abri et capacité de construction ailleurs. Recette technique ciblée puis recette complète réussies ; la seconde sortie neutre a trouvé la forge et restauré l’abri, l’usage transféré des sabots reste à éprouver par de nouveaux joueurs. Un essai neutre de retour a bloqué à la navigation ; choix de cap explicite [vérifié techniquement](docs/QA-CAP-CLOCHES.md), sans pilotage automatique. L’établi mural a été écarté : dans six essais, un établi ordinaire posé de côté permettait de fabriquer sans gêner le passage. Priorité à une activité que la zone rend possible, pas à un meuble supplémentaire.

## Historique de validation · tranche du Goulet (intégrée à 0.1.105)

- **Intégré dans 0.1.105 :** vraie aube avant le premier départ, pêche manuelle sans hache ni stèle, les deux gestes au quai, réveil sur un sol accessible, appuis cohérents dans les pentes et un cap qui n’indique plus de traverser le récif. Le filet n’est plus masqué par un panneau sans action.
- **Vérification :** au même quai, la voile reste utilisable avant l’aube et le comparateur ne s’ouvre qu’après ; un ancien carnet déjà en mer peut toujours accoster. La série ciblée ne remplace pas la validation complète GitHub ni un essai sur téléphone physique.
- **À explorer séparément :** rendre la pêche intéressante à pleine santé sans dupliquer les baies ou le pansement. Le concept des deux mares reste en réserve : le détour et l’observation sont facultatifs, mais la seconde visite n’apporte pas encore une nouvelle activité.

## À éprouver · réimplanter un camp sans le démolir

- Une maquette permet de reporter à ses frais le tracé d'un toit, d'un foyer et d'une palissade. Dans cet essai, la repose exige cinq gestes contre treize à la main ; les pièces sont présélectionnées et les gestes de marche et de démontage sont exclus. Ce n'est pas une mesure du jeu complet.
- Au Goulet, une halte au quai réchauffe dès l'arrivée. Sur le plateau, elle est plus rapide à rejoindre depuis la réserve avec le contrepoids. C'est l'implantation qui change l'usage, pas le plan.
- Conserver d'abord les poses unitaires : dans une halte vérifiée, toit et feu seuls donnent la même protection sans payer le mur. Le plan ne doit ni imposer de démonter l'original, ni prendre de ressources dans un casier ou le bac, ni permettre une pose partielle.
- Pas de menu ni de format de sauvegarde avant une comparaison contre le meilleur chemin manuel, sur petit écran tactile avec la vraie grille. Étudier une seule empreinte lisible, annulable sans conséquence.

## Laboratoire · la caisse ouverte, la cale reste à portée de marche

- À la lisière du premier quai après la caisse du treuil, un appui sans action disponible indique simplement d’approcher la cale si le canot est prêt. Ce conseil ne déplace pas le joueur et n’apparaît pas avant la vraie aube.
- « Ouvrir », « Choisir la voile », « Embarquer », la récolte et la construction gardent leurs propres gestes, au clavier comme au tactile. Ailleurs, l’aide de récolte reste inchangée.

## Laboratoire · au quai, bâtir ou reprendre la mer

- À la cale du Goulet, le bouton replié rappelle la passe choisie, même après une fermeture ou un retour sans traversée. Le choix reste libre et n’occulte ni le bac ni Rembarquer.
- Au Goulet, une ligne signale les pierres du bac seulement si un foyer proche peut effectivement les utiliser. Récupérer la charge et repartir restent possibles ; aucune pierre ne passe dans le sac lors de la pose directe. Un foyer protégé par un toit permet une halte météo facultative.
- Au Rivage, le rappel de scierie ne paraît que si un lot est retirable près d’un canot à quai, après une vraie traversée. Les signaux de froid, les menaces et les caisses priment. Le joueur peut retirer le lot dans Camp ou repartir sans détour.
- De retour au camp du Rivage, le signal de stèle s’efface sous le vrai abri chaud même après un premier voyage. Il revient en sortant ; récolter et ressemer ne rendent pas le repère obligatoire.
- Pas de ration de poisson à emporter pour l’instant : elle ferait doublon avec le soin transportable. Un nouvel usage ne vaut le coût d’un changement de carnet que s’il laisse une activité propre.

## Laboratoire · distinguer les camps des deux rives

- Dans Fabrication → Camp, ne mesurer à pied que les ouvrages de la rive actuelle. Un casier de l’autre rive reste consultable dans Archipel → Relais des deux rives, sans laisser croire qu’il est accessible en marchant.
- Aucun changement des recettes, de la maturation, de la portée de retrait ni des carnets. Vérifier un retrait réel sur chacune des rives et un camp vide lorsque le casier est de l’autre côté.
- À pied, lorsque plusieurs lots mûrs sont à portée, le geste propose un lot que le sac peut recevoir. À disponibilité égale, le plus proche reste prioritaire ; si le seul lot est bloqué, le geste explique toujours comment faire de la place.

## Laboratoire · le foyer avant la hache

- Si le joueur choisit de récolter à la main puis d’allumer un foyer à l’abri, le jeu reconnaît ce camp tant qu’il y reste. La hache reste dans Fabrication, et son aide revient dès la sortie du refuge.
- La première nuit conserve son compte à rebours. La traversée reste indisponible avant la vraie aube ; aucun changement de coût, de survie ou de carnet. Le trajet de construction à main nue est vérifié sur sept graines dans la simulation.

## Laboratoire · la voie du Goulet après l’aube (non publiée)

- **Réalisé :** départ et retour sans hache ni stèle, choix de la voile indépendant au quai, carrelet installé à la main ou via le câble. Ni le mode d’emploi ni les ressources ne constituent un but obligatoire.
- **Vérifié en simulation :** deux premières nuits jouées, passage du chenal, pêche, retour et revisite, graine 42 et 233. Les sauvegardes maritimes divergentes ont une enveloppe v5 ; consulter [le plan de vérification](docs/superpowers/plans/2026-12-21-voie-du-goulet.md).
- **Vérifié dans le cumul :** à 100 PV, on peut relâcher une prise au carrelet, réarmer le filet, reprendre un poisson et le retrouver après reprise du carnet. Pas de recette ni de soin ajouté pour pouvoir repêcher.

## Candidat privé · dégager la vue du carrelet

- Hors zone de « Rembarquer », masquer le panneau passif du récepteur si le bac n’est pas monté et n’offre aucune action ; le filet redevient visible sans flèche ni quête. À la cale, la passe reste compacte.
- Vérifié dans Chromium tactile émulé à 320 × 480 : accoster, longer la rive, reprendre le canot ; réparation à la source, charge, frein, retrait et remontée à vide toujours accessibles. Aucun changement de commande, de modèle ou de carnet.
- Si le filet visible reste difficile à reconnaître lors d’un essai joueur, évaluer d’abord un simple nom à proximité, sans objectif supplémentaire.

## Candidat 0.1.101 · garder deux choix au quai

- Au Goulet, permettre de récupérer un contrepoids posé à portée même depuis la zone « Rembarquer ». Le clavier et le tactile doivent laisser le choix de repartir sans le bloc.
- Vérifier une vraie pose, la réouverture du carnet, le chemin clavier et la reprise tactile sans prendre la place de la carte ou de la commande du canot. Pas de changement du format des carnets.
- Suite à explorer séparément : une activité réellement distincte et durable sur une autre rive, sans ouvrir une échappatoire gratuite à la première nuit.

## Correctif non publié · retrouver le sol au réveil

- Conserver le premier toit de la rive s’il est praticable. Si sa palissade ou un rocher actif recouvre le centre, réapparaître juste à côté et toujours dessous lorsque c’est possible. Sinon, préférer le toit suivant ou le repli normal de la rive.
- Les abris, objets et ressources ne bougent pas. Aucune migration des carnets, aucun point de repli à configurer. Vérifier le réveil, la marche, puis la fermeture et la reprise.
- [Plan de correction](docs/superpowers/plans/2026-12-21-reveil-au-camp.md).

## Candidat privé · retrouver le bloc laissé au Goulet

- Une chute en portant le contrepoids (ou une pose volontaire) laisse l’objet au sol. S’il n’est plus saisissable à son ancien emplacement, le feuillet du Goulet indique le point réel et le levier renvoie à la carte plutôt qu’à la réserve.
- Aucun repère avant découverte ; pas de flèche, de quête, de nouvelle sauvegarde ou de rappel une fois le bloc repris. À la cale, « Rembarquer » et « Soulever le bloc » restent distincts.
- Chute de froid, retour au ponton ou au toit de cette rive, reprise du carnet, récupération par l’épaule et remontage vérifiés à 320 × 480 en Chromium tactile émulé. Pas de test sur téléphone physique.

## Candidat privé · pas de flèche à travers le récif

- En mer, si le trajet direct vers la prochaine balise ou le mouillage traverse la zone solide pour le canot, le bandeau l’indique sans flèche. Le cap reparaît dès que le trajet direct est dégagé ; le froid, les gestes de cale et l’atlas gardent leur rôle. Aucun détour n’est imposé ni piloté.
- Vérifié en Chromium tactile à 320 × 480 : sortie de passe, lecture de l’atlas, contournement puis accostage, avec un ancien carnet de test. Sur 24 traversées moteur normales (trois graines, deux passes, deux sens, sec et pluie), aucun avertissement indu et état identique à la référence. Pas de changement de format des carnets ni de mise en ligne dans ce lot.

## 0.1.100 · distinguer un repère d’un itinéraire

- À la bouche du refuge, remplacer la flèche seulement si la direction réelle et le geste qu’elle indique traversent la roche. Les deux côtés restent utilisables. Conserver la carte, le geste de lecture et les alertes.
- Si une ressource à portée n’est pas celle indiquée par le repère éloigné, le bouton nomme sa cible sans modifier sa priorité. Le potager et la scierie restent des projets facultatifs.
- Poisson : conserver la prise de secours déjà utile après une traversée froide. N’ajouter ni ration ni appât tant qu’une activité distincte n’en justifie pas l’usage.

## Laboratoire · le porteur reste visible au bord du toit

- Au Goulet, une toile juste devant le porteur du contrepoids se voile si elle le masque. À côté ou au-delà de 2,45 m, rien ne s’ajoute au comportement habituel ; le bois, le feu, la construction et le voile proche ne changent pas.
- À vérifier en portrait/paysage : sortir de l’abri sous la pluie, rejoindre le vrai levier et y monter le bloc. La lisibilité ne change ni l’abri réel ni les commandes.

## Laboratoire · les pieds de la palissade

- Une nouvelle palissade suit l’axe réel de ses pieds : en bord de relief, la pose qui flotte est refusée avant dépense. Pivoter peut rendre la même dalle constructible. Les anciennes palissades, le toit et le foyer ne sont pas recalculés.
- Après deuxième arrivée au Goulet, vérifier la pose au clavier/tactile et la protection réelle d’un mur orienté sur l’épaule exposée du plateau. Cette correction ne change ni le vent ni les sauvegardes.

## Candidat privé · comprendre plutôt que déverrouiller

- Au Goulet, une palissade correctement orientée ralentit le refroidissement même sans avoir étudié le vestige. La lecture enseigne le placement, sans changer l’effet matériel. Le mur ne protège ni de la pluie ni d’un froid déjà dangereux. Le badge « Vent freiné » reconnaît le bon côté du mur sans masquer l’alerte de froid ni indiquer un faux toit. La pose et la reprise ont été vérifiées en navigateur tactile émulé.
- Pour un futur lieu, s’inspirer du carrelet : l’intervention doit laisser une activité effectivement disponible en revenant. L’établi à l’identique, la route répétée pour un même stock ou une météo qui ne change que la jauge n’ajoutent pas de deuxième manière de jouer.

## Candidat privé · première nuit à son rythme

- La première nuit indique le délai avant l’aube sans demander de rester sur place. Deux sorties sous la même pluie ont permis de couper du bois ou de lire la stèle avant de rentrer au même foyer ; une veille volontaire reste possible sous toit et près du feu.
- Les alertes et le repère du refuge continuent d’aider une personne sans hache ni foyer. Aucun ordre supplémentaire, aucun bonus nocturne, aucun changement de météo, de sauvegarde ou de départ. Le confort a été contrôlé en navigateur tactile émulé, pas auprès de novices.

## Candidat privé · le projet local passe d’abord

- Après l’aube au Rivage, à portée d’un lot mûr que le sac peut recevoir, le potager ou la scierie ne partage plus sa bulle avec la flèche vers la stèle ou le canot. Le cap réapparaît si on s’éloigne ou qu’on retire le lot. La carte et l’action restent accessibles ; le danger garde la priorité.
- Les travaux à terre ne débloquent ni n’imposent de voyage. Un lot qui ne tient pas dans le sac est conservé sans forcer sa collecte. Ne pas généraliser à la disparition des repères : loin d’une activité locale, la stèle inconnue n’est pas encore visible sur la carte.
- Pas de nouvelle règle de récolte, de coût, de ressource ou de sauvegarde. La version publique est contrôlée séparément.

## Candidat privé · ne pas confondre trajet et chargement

- Le retour à vide du bac reste lisible dans le panneau local sans faire du départ un objectif. Le test vérifie les quatre stocks réels, la remise en marche, l’arrivée à vide et l’absence de deuxième retrait.
- Ne pas masquer les véritables cargaisons engagées pour rendre le Goulet libre. Conserver les alertes et la lecture du retour au port.

## Candidat privé · un conseil de repli qui ne se contredit pas

- Après le retour au Rivage, si le froid impose un repli et qu’il pleut sans protection immédiate, le texte du quai conseille de se mettre à l’abri. Il ne neutralise ni le comparateur ni le bouton de départ et ne fixe pas de destination non connue.
- Le seuil d’alerte, la protection de la roche et du feu, les alertes d’attaque et les commandes ne changent pas. Les parcours secs et non urgents conservent leurs indications d’origine.

## Candidat privé · mettre le soin en contexte

- Le carnet Survie indique qu’un soin ne réchauffe pas seulement quand le froid fait réellement perdre de la vie. Près d’un foyer, il indique la récupération seulement lorsqu’elle est effective. Rien ne s’ajoute à la hauteur du carnet ni ne remplace un retour d’action.
- Comparaison après un vrai retour pluvieux : même repli sans feu, de 100 à 46 PV stabilisés à 17,43 de chaleur au quai, contre 64 PV à 37,50. L’abri nu coupe l’exposition et réchauffe ; ne pas confondre accessibilité physique et orientation. Aucun résultat de test sur un nouveau joueur humain.

## Candidat privé · une planche sans attendre

- À l’établi, l’aide du pic renvoie à la planche taillée uniquement quand la planche est le seul manque et peut être fabriquée à la main. Aucun clic, geste automatique ou nouveau coût ajouté.
- Comparaison jeu : cueillir sert à un besoin immédiat, semer ou débiter sert à préparer la suite. La cape a pu être fabriquée avant la récolte du lin ; le pic n’a pas besoin de scierie. Ne pas modifier les durées sur la seule base d’un minuteur restant, ni prétendre avoir testé le repérage auprès de joueurs humains.

## Candidat privé · choisir son premier abri

- Le cap reconnaît le foyer abrité réellement posé, conserve le geste sur la voile à portée et indique le besoin d’un feu sans confondre protection et chaleur. Avant la hache, l’aide pour trouver les matériaux reste prioritaire.
- Le retour tactile sans hache, aube ni stèle est prouvé en laboratoire distinct. Séparer lecture de la stèle, accès en canot et protection physique de la cale ; ne pas changer les carnets tant que la reprise et la concurrence ne sont pas vérifiées. La nuit et la météo restent des risques, pas des objectifs à supprimer.

## Candidat privé · explorer sans flèche imposée

- Au Goulet, ne pas guider vers un chantier choisi par le jeu. Indiquer le retour à la cale, le vestige lorsqu’il est réellement à portée, les ressources proches et les manipulations déjà engagées. En cas de froid dangereux, le repli accessible prime toujours. Les premiers départs, la carte et les carnets historiques sont inchangés.
- Vérifié en tactile émulé : retour volontaire sans basalte, poisson après une vraie installation et visite du vestige sans réserve. Quatre parcours témoins sauvegardent exactement les mêmes octets ; trois carnets historiques réexportés à l’identique.
- À améliorer séparément : tester en campagne un départ sans stèle et la reprise de son carnet sur deux onglets. Deux ordres (jardin puis mer, mer puis jardin) sont joués en prototype privé, pas dans la version distribuée. Ne pas traiter un carnet illisible comme libre. Le Bois des Échos reste une exploration optionnelle en prototype, pas une étape imposée.

## Candidat privé · découvrir le carrelet

- Au premier soulèvement réussi, le message existant explique que le bloc sert au filet. Il présente le bac seulement s’il est libre en haut et qu’une corde est disponible ; sinon le portage reste l’option immédiate. Pas d’annonce persistante ni de changement des portées, du cap, des commandes, du rendu ou des stocks. Le froid urgent et l’alerte de la Patelle restent prioritaires.
- Contrôles de ce lot : premiers gestes, cadrage tactile court et large, absence de répétition et garde d’alerte dans `tests/carrelet-premiere-prise.spec.ts` et `tests/carrelet-avis.test.ts`. Rejeu à bras et au bac, de la prise jusqu’au poisson, sans prélèvement de pierres. Build, 345 tests unitaires et 14 parcours Chromium vérifiés, sans publier ce candidat.

## Candidats en validation · 0.1.83 à 0.1.88

- Préparation maritime : origines, destinations et sens des bouées partagés par le comparateur, le guidage et l’atlas. Les traversées existantes et les carnets historiques sont rigoureusement inchangés. Aucun accès à une nouvelle île dans ce lot.

- Préparation de la troisième rive : attribution des ouvrages centralisée sans changer les deux rives actuelles. Comparaison exacte sur cinq graines, dans les deux sens, par temps sec et sous la pluie. Trois carnets historiques réexportés à l’identique.

- Sauvegardes : une enveloppe future dans le carnet ou son secours protège l’emplacement ; import futur refusé sans mutation, autres carnets utilisables, corruption ordinaire toujours récupérable. Ce garde ne s’applique pas aux anciens builds déjà en cache. Pas de nouveau format ni d’extension géographique publiée.

- Lecture du récif : sept comparaisons tactiles synchronisées en portrait et paysage montrent l’ombre d’embruns. Positions, chaleur et état de reprise identiques entre builds ; eau sèche identique au pixel près. Aucun nouvel appel de rendu ; pas de mesure sur matériel mobile physique.

- Préparation du retour : deux stratégies jouées sous la pluie dans Chromium tactile, abri à la cale et passage par le large, ou économie de matériaux et refuge par le chenal. Le quai annonce uniquement un véritable foyer abrité et accessible à l’arrivée. L’icône du poisson est distincte ; ni les recettes, ni les sauvegardes ne changent.

- Carrelet : deux solutions choisies puis jouées en navigateur tactile, portage à bras et transport par corde au bac ; le filet ne donne du poisson que si le joueur le relève au passage d’un banc. Aucun effet sur les pierres ordinaires. L’arbitrage pluie du portage et du câble est mesuré sur trois graines. Modèles et atlases originaux Blender.
- Le poisson garde une seule place dédiée au chantier. En simulation, le braiser permet de repartir plus vite après un choc de la Patelle ; noyau contrôlé sur les graines 42 et 233, au sec et sous la pluie. Veiller au feu ou se soigner d’un pansement peut rester préférable.
- Suite des travaux : comparer des missions et créatures qui changent réellement les décisions, puis éprouver des variantes de partie sur plusieurs graines sans écraser un carnet existant.

## Fait et vérifié

- Crête du Goulet : Patelle ancrée en dehors du parcours du basalte, souffle frontal précédé d’une annonce, vestige étudiable sans tuer. Déplacement, esquive, impact confirmé, retour au Rivage et ancien carnet éprouvés avec Chromium tactile. Combat, collisions, sauvegarde et effet d’une vraie palissade orientée testés dans la simulation.

- Scierie et potager : en proximité, un geste récupère le lot mûr, sans rouvrir le carnet. Retrait hors portée, sac plein, délais, reprise et absence de doublon couverts ; portrait et paysage dans Chromium.

- Bac du Goulet : envoi volontaire dès la station haute, sans descendre à la manivelle au préalable. Portage, envoi à la cale, reprise et collecte unique vérifiés dans Chromium tactile. Ce correctif rend l’action compréhensible ; il ne rend pas les pierres ordinaires difficiles à porter.

- Première aube : l’objectif nomme la stèle quand la partie reprend, sans confondre le nord avec la direction à suivre à l’écran. Rotation, carte, lecture et transition vers le canot testées en Chromium portrait court ; caisse et alertes de nuit gardent la priorité.

- Premier abri : toile du treuil reconnaissable au refuge, atlas original et modèle Blender (784 triangles, GLB de 80 Ko). Parcours tactiles depuis le quai sur deux graines, dont foyer sous la pluie, repli, voilement et reprise ; deux scènes mesurées gardent le même nombre d’appels de rendu. Aucun test sur téléphone physique.

- Câble du Goulet : le rappel à l’embarquement compte uniquement la cargaison en trajet ou à quai, sans modifier le cap de repli ni empêcher le départ. Frein, reprise, retour, retrait unique et absence de doublon vérifiés en Chromium à 320 × 480 et 844 × 390.

- Fabrication : le carnet relie une recette bloquée au casier proche qui contient tous ses ingrédients manquants. Pic et cape fabriqués depuis leur casier réel en Chromium tactile portrait et paysage ; rien n’est prélevé automatiquement ni proposé depuis un casier hors de portée.

- Cape doublée : surpièce Blender et atlas original, 672 triangles et GLB de 26 Ko. Fabrication, cueillette, reprise, angle de caméra, mouvement réduit, canot nocturne et chargement retardé ou refusé rejoués dans Chromium. La protection thermique ne dépend pas du chargement. Pas de mesure sur téléphone physique.

- Avant le choix de la toile : pendant le premier orage, une indication de repli ne contredit plus le cap du treuil. Même point joué au sec et sous la pluie, découverte réelle du refuge, retour du cap à la sortie après réchauffement et toit déjà engagé vérifiés en Chromium tactile. Aucune destination nouvelle ni aucun coût ajouté.

- Pic : silhouette et atlas originaux Blender, 584 triangles, 46 Ko. Le geste et le mot « Miner » distinguent le travail au pic du ramassage. Captures Chromium de jour et de nuit, mouvement réduit et modèle indisponible ; cadence, stock et sauvegardes inchangés.

- Trois carnets indépendants : un vrai export avancé du Goulet est importable dès l’accueil d’un navigateur vierge, dans un emplacement libre. Reprise, format rejeté, annulation et refus d’écriture contrôlés en Chromium tactile portrait et paysage ; à capacité pleine, les carnets existants, y compris un carnet illisible et un carnet au seul secours, sont restés intacts.

- Foyer : la pose nomme son état réel. Sous la pluie, le toit ou la roche protègent le feu ; la chaleur reste locale. Contrôles Chromium en portrait et paysage, au sec, sous la pluie, sous roche et dans les deux ordres de pose.

- Passes du Goulet : comparatif à quai (distance et refroidissement estimé), conseil lié à la pluie, guidage en mer et retour sur la protection réelle du récif. Mesures sur trois graines : le large est environ 3,5 s plus rapide, le chenal préserve 6 à 9 points de chaleur sous la pluie.

- Documentation : cadrage existant conservé ; protocole de validation et recherche sourcée ajoutés.
- Premier lot : 15 tests de simulation réussis, dont 32 graines, boucle récolte–hache–abri à pied, obstacle de face et à 45°, protection de la paroi contre la charge, sauvegarde et première aube. Les cinq parcours Chromium du premier lot sont passés localement et dans la CI de la PR #1.
- Carte du rivage : position, profil réel de l’île et notes sur les lieux repérés. Les repères connus survivent à la reprise des sauvegardes. Essais de simulation et parcours Chromium documentés dans le prochain lot.

- Ouverture : vue fixe du vrai littoral et caps vectoriels. Validés sur Chromium dans les deux orientations tactiles ; le jeu démarre au même endroit et au même temps.

- La veille : arrêt sur le premier tick du Fend-Sel, sur l’aube, la caisse et toute perte de feu ou de couverture (simulation à pas fixe). Les trois volumes sont stockés indépendamment.

- Carnet de traversée : carte locale du Rivage ou du Goulet visité ; atlas en mer. Relief teinté d’après la graine, flèche de cap, distances aux repères découverts et prochaine balise de la passe choisie. En paysage, la légende est à côté de la carte. Vérifications locales en Chromium tactile 320 × 568 et 844 × 390 ; appareil physique non testé.

- Marche à haute fréquence : positions visuelles continues et vrais appuis alternés ; contrôles clavier et tactile Chromium. La netteté et les performances d’un appareil physique restent à mesurer.
- Confort en forêt : filtrage des petits écarts du pouce et effacement progressif des seules cimes qui masquent le personnage ; la géométrie des pins et la résolution du jeu ne changent pas.

- Le Naufragé : planche interne issue de captures du jeu, modèle et atlas Blender, export web léger. Postures à pied et en canot, secours au chargement ; tests Chromium de nuit et en simulation tactile.

- Le Fend-Sel : planche interne et source Blender ; alerte par la silhouette, chevron et texte indépendants, pose fixe en mouvement réduit. Vérification du combat et du secours sans le modèle.

- L’établi : source Blender, texture originale et aperçu de pose identique au modèle final. Parcours Chromium tactile : pose, fabrication d’un pic, reprise ; sur clavier-souris, fabrication possible et rechargement du modèle après un GLB refusé.

- Le potager : bac, lin, baies en pousse et fruits mûrs modélisés dans Blender avec un atlas partagé. L’aperçu utilise le même bac ; production et sauvegardes inchangées. Chromium a vérifié la pose, le semis, la reprise des lots mûrs, la récolte des baies et le rechargement du modèle après un GLB refusé. Captures en 320 × 568 et 844 × 390 ; aucun téléphone physique testé.

- La scierie : bâti, lame sur pivot et débit en Blender. Placement et aperçu vérifiés en Chromium, puis fabrication, arrêt de la lame à maturité, récolte et reprise. Le modèle de secours fonctionne et le mouvement réduit immobilise la lame.

- Le ponton du Goulet Noir : mêmes onze positions, deux longrines et six pieux, avec un atlas original Blender. Débarquement et réembarquement vérifiés dans Chromium pendant le retard ou l’échec du GLB. Les conditions de navigation ne changent pas.

- Les deux stations du câble : cadres, réa et manivelle Blender. La rotation dépend du trajet réel du bac et s’arrête au frein ou en mouvement réduit. Le nouveau modèle ne change ni les quantités ni l’embarquement. L’indication de portée reste utile sous la pluie sur mobile.

- Les vestiges du Rivage : mêmes 42 placements, linteau, blocs et fragments Blender fusionnés autour de la stèle et de son motif inchangés. Le chantier ne touche pas aux accès, à la navigation ni à la sauvegarde ; Chromium a vérifié la lecture et la reprise avec le modèle, ainsi que la lecture sous la pluie en cas de refus puis relance du chargement. Aucun téléphone physique testé.

- Le refuge sous roche : ouverture et dalle de mousse texturées dans Blender, soubassement séparé et coupure de caméra conservée. Parcours Chromium sous la pluie : vraie entrée, sortie, foyer qui reste actif et fonctionnement en cas d’absence du modèle.

- Le quai de départ et son épave : 75 pièces de bois aux emplacements d’origine, texturées dans Blender et fusionnées en deux maillages. Le choix de la voile, la caisse et l’aller-retour en canot ont été rejoués dans Chromium, y compris sans le GLB puis après relance. Le nouveau bois coûte 928 triangles de moins sans augmenter les appels WebGL dans les quatre cadrages mesurés.

- Ressources du Rivage : mêmes branches, pierres et fibres, désormais couvertes d’un atlas UV original. La récolte, l’épuisement, le retour en sauvegarde et le stock de la réserve haute ne changent pas. Tests Chromium avec GLB refusé et relance, réserve à la main/au câble et deux régressions du Fend-Sel ; comparatifs à zoom normal. La pierre reste identifiable sous la pluie, mais le cerclage du secours est plus voyant. Aucun téléphone physique testé.

- Canot des grèves : texture de bois et de patine sur la coque et les deux avirons d’origine. Identité des 1 381 triangles et de l’assise, zéro différence des compteurs WebGL sur quatre cadrages Chromium, reprise au large et deux niveaux de secours vérifiés.

- Bac du Goulet Noir : caisse ajourée et pierres indépendantes texturées, poses, freinage et stock inchangés. Envoyer, freiner, recharger, reprendre et retirer une seule fois ont été rejoués dans Chromium. Le chargement attend l’accostage ; cinq mesures WebGL sans appel supplémentaire. Le nombre de pierres reste donné par le panneau lors de la réception.

- Foyer construit : même anneau de neuf pierres et trois bûches, avec base Blender texturée dans l’aperçu et dans le jeu. La pose, l’extinction sous la pluie, le rallumage après la pose d’un toit au même endroit et la reprise ont été rejoués dans Chromium. La flamme et sa lumière restent indépendantes du maillage ; aucun appel WebGL ajouté.
- Mur de bois : veinage, traverses et chanvre texturés sur le maillage Blender original ; les huit lames, les deux poteaux, la jonction et la paroi qui bloque le Fend-Sel gardent les mêmes cotes. Pose et rotation en série rejouées dans Chromium clavier et en tactile émulé.
- Treuil du premier choix : le bâti, la toile et la caisse ont un atlas commun sur leurs maillages Blender d’origine. Corde, mouvement et récompense sont conservés ; la disparition de la voile (choix toit), la reprise du treuil et l’ouverture unique de la caisse ont été rejouées dans Chromium.
- Toit construit : la toile safran cousue distingue l’abri fabriqué de la voile récupérée au premier choix. La toile seule s’efface à la caméra, avec la couverture et le foyer inchangés. Pose orientée, refus, secours et vieux carnets vérifiés en jeu.

- Caisse du quai : à portée, un seul repère désigne la caisse et le bouton tactile indique Ouvrir. La voile ne masque plus entièrement la caisse au cadrage latéral testé ; à distance, le repère des ruines reprend. Volume, trajectoire et récompense sont conservés.

- Protection lisible : la confirmation d’une charge interceptée par la palissade la distingue d’une esquive réussie. Le message attend la fin de la charge ; la reprise du carnet et le comportement de la créature ont été contrôlés.
- Dégâts lisibles : une brève indication nomme la cible d’un impact confirmé. Les coups ratés ou interceptés n’affichent pas de faux contact ; le signal reste fixe dans le HUD en mouvement réduit.

- Halte du Goulet sous la pluie : à partir du crépuscule, le bouton d’attente d’un camp équipé s’arrête à la fin de la pluie sans attendre l’aube. La reprise du contrôle et l’interface 320 × 568 ont été rejouées en Chromium. Cette halte favorise un avant-poste, sans suffire à justifier un retour pour tous les joueurs.

- Construction : chaque plan affiche son rôle et son mode d’emploi avant la pose. Le coût ou la raison du refus reste dans le panneau, sans boîte flottante sur le terrain. Pose et fabrication d’un pic rejouées sur écran tactile Chromium.
- Caméra : glissement horizontal du décor au doigt ou au bouton droit, boutons conservés. Boussole et déplacements suivent l’angle visible ; aucune rotation au glissement de placement en construction. Parcours Chromium avec deux pouces, en mer et sur clavier-souris ; appareil physique non testé.

- Collisions du refuge et des palissades : la roche arrête la marche, la charge et les coups ; l’ouverture et le surplomb restent praticables. Palissades bloquantes dans les trois orientations de référence, y compris au montant ; les anciens carnets au milieu d’un solide peuvent en ressortir.
- Collisions des vestiges et du mobilier : les piliers et la stèle bloquent sans fermer l’arche ni empêcher la lecture ; l’établi et la scierie restent contournables et utilisables de près. Sauvegardes anciennes, angles de pose et secours sans GLB vérifiés.

- Carnet du Goulet : mémorisation de la réserve dès la première approche, indépendante du stock ou de la pose du câble. Aucune découverte imposée aux anciens carnets.

- Bouton d’interaction : le verbe annonce l’action disponible ; la destination ou la ressource reste dans le libellé accessible. Pas de nouvel élément à l’écran et le clavier conserve E.

- Cap après l’aube : après lecture de la stèle sans hache, l’objectif indique la recette manquante plutôt que la simple survie. La lecture, les conditions d’accès au canot et le format des sauvegardes restent inchangés.

- Première traversée : le cap annonce la réserve de basalte avant le départ, sans épingler son emplacement. Au Goulet, les vitaux distinguent « Sous le vent » et « À couvert » ; le toit et le feu restent nécessaires à la halte de pluie.

- Retour du Goulet : quand le stock permet de poser une scierie, un objectif facultatif indique l’usage des matériaux. Le joueur peut l’ignorer ; la caisse du quai reste prioritaire. Cas limites et reprise vérifiés, catalogue joué et capturé à 320 × 568. Lot de développement, non publié.

- Toile de l’épave : avant de choisir, le panneau annonce le délai et le contenu du casier, la protection du foyer et le repli sous roche sans toile. Le choix du toit donne ensuite un cap vers le refuge tant qu’aucun foyer n’a été construit et que le cap de l’aube ne prime pas. Aucun changement de coût, de gain ou de sauvegarde. Lot de développement, non publié.

- Météo de traversée : la cale explique quand le chenal protège des embruns et quand le large reprend son avantage. Une fois le Goulet découvert, un camp au Rivage peut aussi servir de halte météo jusqu’au premier instant sec, sans déclencher le départ. Lot de développement, non publié.

- Accès au canot : l’aperçu refuse une construction qui condamnerait le dernier point d’accostage, même avant le déblocage du canot. Une ancienne cale obstruée reste récupérable en démontant l’ouvrage gênant. Lot de développement, non publié.

- Carte du Goulet : le repère du camp indique en priorité un toit avec foyer protégé, plutôt que le premier feu posé. Sans toit à proximité, il reste un repère de camp ordinaire. Le feuillet reste masqué avant le premier débarquement. Lot de développement, non publié.

- Démontage volontaire : le carnet annonce puis rend les matériaux de construction et les pièces de l’amélioration. La voile récupérée au treuil n’en fournit pas ; aucun ouvrage n’est retiré si le sac ne peut pas tout recevoir.

- Au Goulet, une pose à la réception peut prendre les pierres manquantes directement dans le bac arrivé. Le carnet annonce la part dans l’aperçu ; annuler ne coûte rien. Le reliquat reste disponible au quai. La sélection de traversée s’efface pendant la pose puis retrouve son état sans changer la passe.

- Casier de repli : un coffre par rive, 12 unités de bois, pierre et fibre. Les réserves restent sur place et survivent à la perte partielle du sac. Pose, secours en cas de GLB indisponible, dépôt, restauration et retrait testés dans Chromium tactile émulé. Vérifié en ligne dans la 0.1.44.

- Repli au Goulet : quand le froid menace, le cap secondaire indique une halte sous toit réellement construite et proche, puis reprend l’indication d’exploration une fois à couvert près du feu. Lot de développement, non publié.

- Appoint en construction : à portée d’un casier, la pose peut prendre les matériaux manquants si le joueur active « Utiliser le casier ». L’aperçu indique ce qui sera prélevé, sans dépense à l’annulation ni retrait du reliquat. Branche de développement, non publiée.

- Du ponton au basalte : le premier cap suit le plateau réellement abrité, puis la réserve haute. Le carnet n’inscrit la réserve qu’une fois approchée ; les manœuvres du câble restent facultatives. Branche de développement, non publiée.

- Casier : récupération groupée en un geste, sans transfert entre rives ni modification du format de sauvegarde. Fait en local ; candidat à vérifier avant publication.

- Carte d’archipel : comparaison des passes à terre ; une seule route suivie en mer ; tracés tirés des bouées, même estimation qu’à la cale. Validé en Chromium tactile portrait et paysage ; candidat 0.1.48.

- Carnet de l’archipel : après un premier débarquement, les relais indiquent les foyers protégés et les stocks réels de chaque rive, sans transfert à distance ni nouvel état d’enregistrement.

- Le câble du Goulet indique où débloquer le bac s’il est freiné au retour et qu’il reste du basalte. Quand il remonte seul ou que la réserve est vide, pas d’objectif supplémentaire.

- Avant de tendre la toile, le choix du refuge indique si un foyer existe déjà dessous ou ce qu’il manque dans le sac pour en construire un. Gratuité de la toile et contenu du treuil inchangés.

- La scierie peut lancer un débit avec le bois manquant d’un casier attenant. Le bouton annonce la quantité prise ; le reste reste rangé, les coûts et le temps du lot sont inchangés.

- Face à une charge imminente, le HUD remplace la collecte par un repère de position si une palissade sépare réellement le joueur du Fend-Sel. L’interception reste confirmée seulement après la charge.

- Construction en tactile paysage : les deux flèches de caméra restent utilisables. Le plan conserve sa cible et son angle ; le balayage du décor ne vise ni ne tourne la caméra pendant la pose.

- À la cale du Goulet, une réserve vide ne suggère plus de remettre en service un câble jamais monté. Les interactions avec un bac déjà installé et les informations du carnet restent inchangées.

- Première hache : près d’une ressource déjà suffisante, le cap et le losange montrent le matériau manquant hors de portée. Les interactions pertinentes et avertissements de danger gardent la priorité. Le bouton de récolte et la recette sont inchangés.

- Première nuit : le cap affiche une menace ou un abri sans ajouter une flèche trompeuse vers le treuil. Le repère de la voile avant la nuit, celui de la stèle après l’aube, la carte et les actions restent inchangés.

- Après le choix de la toile comme toit, la confirmation reconnaît le foyer déjà couvert, au lieu de demander de le refaire. Aucun changement de coût, de survie ni de carnet.

- En construction tactile, un tap du décor vise la pose ; un balayage, un pincement ou le relâchement après annulation conserve la cible affichée. La marche à deux pouces et la caméra hors construction restent indépendantes.

- Première pluie : à 35 de chaleur ou moins, le cap indique un refuge sous roche déjà découvert, à 11 m maximum et accessible à pied depuis la position du joueur. Il disparaît au vrai couvert, sans changer l’objectif ni révéler un lieu inconnu. Conserve le guidage du canot et le choix de la toile.

- Pendant une charge proche, le repère du Fend-Sel suit le côté affiché par la caméra et remplace momentanément le cap de récolte. La palissade garde la priorité ; les temps, les dégâts et les commandes ne changent pas.

- Canot : après la dernière bouée, le cap annonce le mouillage réel du Goulet ou du Rivage, à l’aller comme au retour. Ni trajectoire, ni estimation de froid, ni sauvegarde modifiées.

- Fabrication → Établi : si aucun établi n’existe sur la rive actuelle, affiche le prix du plan, le manque dans le sac et un accès direct à l’aperçu. Le raccourci ne confirme pas la pose ni le coût ; il disparaît si un établi est déjà sur cette rive.

- **Cale du Goulet, correctif local non publié :** une dalle praticable et des matériaux disponibles permettent au titre du bac de signaler la pose d’un foyer sans retrait manuel. Le coût natif confirme les pierres prises dans le bac et le retrait reste accessible ; ne rien promettre si la manivelle est hors de portée ou le chantier infaisable sur la dalle témoin.

- Au Goulet, une réserve entamée à la main indique le nombre de pierres restantes seulement à portée. Le retour reste possible ; s’éloigner rétablit le cap de la cale et n’épuise pas le stock.

- Récolte et reprise : le souffle vérifié correspond au coût réel de la coupe. Deux gestes tactiles rapprochés et la coupe à souffle exact ont été rejoués dans Chromium avec pause et rechargement ; le format de sauvegarde reste inchangé.

- Repli après un combat : le message de réapparition distingue une perte effective de ressources d’un petit sac intact. Des charges létales, la reprise et le casier ont été rejoués dans Chromium tactile ; outils et règle de perte inchangés.

- Comparateur des passes en portrait court : le panneau suit le HUD, préserve les zones tactiles et dégage le quai. Départs sous pluie et au sec, caméra, câble et arrivée relus sur des captures Chromium ; ni trajectoire ni estimation modifiées.

- Réserve du Goulet épuisée : le panneau n’invite plus à installer un câble vide au plateau ni à la cale. Le câble déjà chargé garde ses commandes. Récolte, retour, frein et collecte rejoués dans Chromium tactile.

- Réserve de basalte du Goulet : modèle Blender et atlas dédié, 272 triangles, 29 Ko. Revue en jeu au sec, sous la pluie et caméra reculée ; récolte jusqu’à épuisement, reprise et secours vérifiés dans Chromium tactile.

- Choix toit ou treuil rejoué depuis un même état sous la pluie : véritable feu protégé ou livraison des matériaux et repli sous roche. L’objectif reconnaît désormais le couvert réel ; sortie, aube et charge rejouées en Chromium.

- Le Rivage peut être un lieu où s’installer, pas seulement la route du Goulet. Après la première aube, un refuge habité retire le cap distant sans retirer les choix. À vrai couvert et vrai foyer, la halte s’arrête au premier pas sec sans visite préalable. Deux modifications développées ensemble, non annoncées en ligne avant validation sur les fichiers publiés.
- Cap du jeu libre : comparer les décisions rendues possibles, pas le nombre de nouveaux systèmes. Toile libre écartée pour l’instant : sur trois graines le treuil laisse le temps de cueillir la fibre et sa caisse finance le même toit. Le vrai abri local existe et peut déjà écourter un repli ; une raison durable d’occuper la lisière reste à trouver. Le départ avant la stèle est encore une expérimentation de compatibilité des carnets.

- **Versant du Goulet, correctif local non publié :** avancer à demi-manche ne donne plus accès à une pente fermée au clavier. Le retour par le plateau et la diagonale vers la crête restent jouables ; réserve, Patelle et relief sont inchangés. [Comparaison et tests](docs/superpowers/plans/2026-12-21-appuis-goulet.md).

## À améliorer

- Au Goulet, transporter les pierres ordinaires en bac ne surpasse pas le sac. En essai séparé : un contrepoids qui ne rentre pas dans le sac, portage gratuit contre bac plus rapide avec une corde, puis pêche active au carrelet. Ne pas publier avant vérification en jeu du vrai avantage du trajet et de l’usage de la prise.

- Carnet de mer : confronter l’accueil illustré, les jauges nommées et la fabrication aux usages sur un téléphone physique ; en particulier la taille des commandes et la place laissée au jeu en paysage.

- **Actifs 3D :** contrôler le raccord des actifs Blender sur différentes graines ; donner une forme aux équipements du carnet lorsque le jeu les utilise réellement. Suivre l’[inventaire et le protocole Blender](docs/PIPELINE-ASSETS.md) pour chaque lot et chaque nouvel objet ; conserver le monde déterministe et les modèles de secours.

Revue 3D à 844 × 390 (Chromium, écran émulé) : le joueur, le rivage, le quai et le treuil chargent leurs assets Blender. La corde de la caisse est un effet de tension animé, lisible à environ un pixel au cadrage de jeu. Aucun remplacement n’est planifié pour ce seul détail ; réévaluer si la lecture du treuil exige un nouveau cadrage, avec une référence avant toute modélisation.

Priorités de revue, à confirmer en jouant :

1. **Rendre le choix évident sans le résoudre à la place du joueur.** Voir le toit, le treuil et l’abri sous roche depuis des points lisibles ; comprendre ce que la toile change avant de la poser. Écarter une branche si elle n’apporte qu’un bonus chiffré ou si l’autre domine sur toutes les graines.
2. **Faire comprendre le danger par la scène.** Pluie et protection doivent modifier la température de façon observable. Le Fend-Sel annonce sa charge et laisse choisir entre éviter, défendre ou se replier ; ne pas dépendre de la couleur ou du son seuls.
3. **Réduire les gestes pauvres.** Préférer une récolte qui enseigne, puis un casier qui voyage réellement, aux chaînes d’outils, à la manutention répétée et à l’inventaire envahissant. Sur téléphone, réserver l’espace central à l’action.

**Choix de conception après essai au Goulet :** le câble à fibres et une caisse de pluie ne constituent pas une raison de refaire la traversée. Sur trois graines, à abri équivalent, les potagers mûrissent de la même façon sur les deux rives ; deux parcours Chromium ont montré le même lot de lin. Le câble ne supprime pas le retour au potager pour resemer ; une caisse ponctuelle est utile si on passe déjà sur la grève, pas pour imposer un détour. Rechercher un travail ou une découverte propre au lieu plutôt que renforcer le rendement ou multiplier les trajets.

## Reste à faire

| Palier | Livrable | Condition de sortie |
|---|---|---|
| **0 · Socle cloud** | Vite + TypeScript strict + Three.js ; île et caméra iso ; commande de build reproductible. | Installation depuis le lockfile ; types, tests disponibles et build de production réussis ; `dist` démarre depuis un serveur statique, sans dépendre de Vite en dev. |
| **1 · La première nuit** | Île forestière-littorale, récolte bois/pierre/fibres, hache de silex, inventaire, feu et pose sol/mur/toit ; pluie, froid, choix toit/treuil, Fend-Sel, aube et reprise. | Contrôles fonctionnels **J1–J7** ci-dessous documentés, dont une partie clavier et deux parcours tactiles. Pas de second biome tant que la boucle n’est pas validée. |
| **2 · Un autre rivage** | Deuxième île et nouvelle façon de lire le relief ; premier avant-poste, navigation compacte, acclimatation liée à la préparation et aux abris. | Une traversée aller-retour et deux itinéraires utiles réellement joués ; 32 graines contrôlées ; trois emplacements et export/import testés sans perte. |
| **3 · Le vent travaille** | Premier poste extensible (treuil puis ligne de transport mécanique) : source, trajet et dépôt effectifs, sans PNJ et sans ressources créées de nulle part. | Une chaîne de bout en bout fonctionne, explique ses arrêts et garde son état à la reprise ; temps actif et allers-retours comparés au portage manuel. |
| **4 · Un archipel qui répond** | Combiner terrain, climat et ressources pour varier les expéditions ; élargir le combat et l’artisanat seulement s’ils changent un choix. | Sur plusieurs graines, au moins deux préparations défendables, une destination motivée par une découverte et aucune graine bloquée. |
| **5 · Version présentable** | Réglages, performance et contraste nocturne, accessibilité, vérification appareil réel, CI et publication autorisée. | Rapport lié à un SHA, aucune régression bloquante connue, reprise contrôlée et URL vérifiée sur l’artefact effectivement publié. Ce palier ne conditionne pas une préversion plus tôt, elle-même soumise à sa validation et à son autorisation. |

**Prochain sous-lot :** observer si les joueurs utilisent les deux relais pour préparer une sortie et choisissent de répartir leur stock plutôt que d’aller tout chercher au Rivage.

**Transmission locale en test :** trajet séparé de l’inventaire, frein, fermeture/reprise et récupération unique en Chromium tactile à 320×568. Mesure instrumentée de la graine 42 : 13,92 s d’aller-retour à pied à vitesse constante contre 7,63 s de descente sans arrêt, installation exclue. Ce sont deux mesures de simulation, pas une durée de jeu ni un gain pour tout usage.

**Résultat de navigation en développement :** 32 graines d’aller-retour instrumenté ; un aller par le chenal et un retour au large joués via de vrais gestes tactiles dans Chromium depuis un quai déjà débloqué, sans réécriture après le départ. Ce parcours comparait des conditions météo différentes ; ses durées ne constituent pas une mesure d’équilibrage. Tests distincts au clavier : cap, inertie, sauvegarde et reprise en mer. Aucun appareil physique testé.

### Checklist du premier lot

Les dimensions sont en pixels CSS. Un résultat n’est inscrit qu’avec le scénario, la graine, le navigateur, le support, le SHA testé et une trace reproductible. Un test accéléré n’est pas un temps joueur. Une simulation tactile n’est pas un essai sur téléphone physique.

| Test | Critère d’acceptation | Résultat consigné |
|---|---|---|
| **J1 · Démarrage et commandes** | Build servi à froid ; 1366 × 768 clavier/souris, 320 × 568 portrait tactile, 844 × 390 paysage tactile. Dans chaque cas, on peut se déplacer, interagir, poser puis annuler ; pas de défilement parasite, commande coincée ou HUD qui se chevauche. Cibles tactiles ≥ 48 px ; joueur ≥ 26 px. | Clavier et manche tactile déclenchés dans Chromium; shell mesuré aux trois formats. Téléphone physique non testé. |
| **J2 · Récolte et construction** | Sur chacun des 3 formats : bois/pierre/fibres obtenus, une hache fabricable, un feu allumé, un mur et un toit posés. Les coûts sont exacts ; deux placements invalides (terrain impraticable, collision) et une annulation n’enlèvent aucun matériau. Un rocher bloque de face et en diagonale. | Parcours récolte–hache–trois ouvrages en simulation marchée ; feu posé en portrait tactile et coût vérifié. Tous les placements ne sont pas rejoués dans chaque format. |
| **J3 · Temps et température** | Cycle cible ≈ 15 min à vitesse normale ; départ en fin d’après-midi. À météo et durée égales, la pluie refroidit à découvert ; protection et feu changent la courbe. L’aube est atteinte en jeu ; 30 s hors onglet ne font pas avancer la simulation. | Pluie/couverture/foyer vérifiés dans la simulation ; aube en Chromium depuis une reprise en fin de nuit. Pas encore deux nuits complètes au chronomètre. |
| **J4 · Toit ou treuil** | Deux parcours complets sur une même graine et une même météo initiale. La même toile ne sert qu’à une branche à la fois ; protection effective côté toit, vrai casier livré et comptabilisé une fois côté treuil. Les deux branches atteignent l’aube ; le repli sous roche est viable. La conséquence est perceptible dans les 20 s suivant l’installation. | Toit et arrivée réelle du casier à 12 s en navigateur ; crédit unique et exclusivité vérifiés. Équilibrage prolongé par graine à faire. |
| **J5 · Fend-Sel** | Sur les 3 formats en situation de nuit ou de crépuscule : le joueur voit l’annonce avant la charge ; au moins une esquive et une défense ou un repli démontrés. Vérifier un toucher à portée et un raté hors portée. Jouable sans audio. | Charge annoncée et mur bloquant en simulation ; revue navigateur de la silhouette/télégraphie. Validation sur appareil physique à faire. |
| **J6 · Sauvegarde et reprise** | Fermer réellement l’onglet et rouvrir dans le même profil et à la même origine, une fois pour chaque branche. Comparer position, graine, phase/météo, température, inventaire, constructions, feu et état du treuil à la dernière sauvegarde confirmée. Un fichier ou emplacement corrompu n’est pas écrasé par une nouvelle partie automatique. Pas de double crédit du casier. | Fermeture d’onglet et reprise exacte en Chromium ; toit relu, sauvegarde import invalide refusée. Test inter-appareil à faire. |
| **J7 · Génération et preuve visuelle** | 32/32 graines fixes et rejouables : ressources et terrain constructible atteignables avec le rayon réel du joueur ; secours déterministe si nécessaire. Même graine + version ⇒ mêmes positions et identifiants. Captures midi/crépuscule/nuit sur les deux formats tactiles ; aucune interaction bloquée par un décor masquant. | 32 graines vérifiées, gabarit et obstacles ; captures Chromium des deux formats. 26–45 appels, 65 734–68 419 triangles sur les scènes mesurées, sans mesure de FPS sur téléphone. |

**Test joueur proposé :** 5 novices clavier et 5 tactiles, si un essai est disponible. Cibles : premier choix en moins de 3 min en médiane ; au moins 8/10 savent dire ce qu’ils gagnent et ce qu’ils laissent ; au moins 4/5 par groupe atteignent le matin sans aide. Noter la deuxième sortie entreprise spontanément ; ces seuils ne sont ni des résultats ni une mesure de rétention.

### Bloc Vite / TypeScript / Three.js

- Simulation à pas fixe, indépendante du rendu et du temps réel ; même monde sur les profils de qualité. Séparer génération, simulation, rendu, commandes, contenus et sauvegarde. Tester la géométrie des collisions ; n’ajouter Rapier que si un besoin est démontré.
- Sauvegarde versionnée : `graine + version de génération + état du joueur + modifications du monde`. Publier un seul instantané cohérent par emplacement ; conserver la dernière sauvegarde valide si une écriture ou une migration échoue. Nommer les limites du stockage navigateur ; export/import avant une diffusion qui promet de conserver les parties.
- Performance : relevé par scène, navigateur et matériel. Cibles, pas mesures : mobile ≤ 70 appels de rendu, ≤ 90 000 triangles, DPR ≤ 1,25, sans ombres dynamiques, p95 ≤ 33,3 ms ; bureau ≤ 120 appels, ≤ 200 000 triangles, p95 ≤ 16,7 ms. Mesurer trois séquences actives de 60 s après chauffe, dont nuit et combat. Reporter les budgets graphiques émulateur et le temps/image sur matériel réel séparément. Voir [Three.js : compteurs de rendu](https://threejs.org/docs/pages/WebGLRenderer.html) et [Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).

### Bloc GitHub Pages · après validation et autorisation

1. **Branche de travail** : faire tourner les vérifications, la revue et les tests sur `dist` servi sous le préfixe du dépôt. Configurer `base: '/Duskvarn/'` si l’URL d’un site de projet est retenue et si le chemin publié correspond ; contrôler JS, CSS et ressources sous ce préfixe. [Guide Vite](https://vite.dev/guide/static-deploy.html#github-pages).
2. **Intégration** : lier le SHA testé, le rapport et la CI à la PR. Ne pas fusionner dans la branche de production sans autorisation explicite. Aucun déclencheur de déploiement ne doit contourner cette autorisation.
3. **Publication** : quand un déploiement est autorisé, vérifier que la source Pages est GitHub Actions et que le workflow téléverse puis déploie le bon artefact avec les seules permissions requises. Confirmer l’URL issue du job et le SHA servi ; ouvrir en profil vierge, jouer une interaction et vérifier qu’aucun asset ne renvoie 404. [GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

### Reprise du même carnet dans plusieurs onglets

Une sauvegarde tardive ne doit pas faire disparaître un toit construit dans l'autre onglet ni recréer un carnet supprimé. L'essai de non-régression utilise deux pages de la même origine, l'export de la variante en mémoire et la copie vers un carnet libre. La protection concerne les onglets qui exécutent cette version ; elle ne fusionne pas deux parties.

### Risques à suivre

| Risque | Contrôle |
|---|---|
| Tactile illisible ou commandes bloquées après rotation/arrière-plan | Tests portrait/paysage, multitouch et reprise ; relâcher les entrées à l’annulation du pointeur et au changement de visibilité. Tester sur téléphone réel avant de déclarer la compatibilité. |
| Terrain procédural qui empêche la première nuit | Vérifier les chemins avec la taille du joueur et la hauteur utile, pas seulement la présence des ressources. Conserver graines de régression et correction déterministe. |
| Sauvegarde incohérente, quota refusé ou nouvelle version | Écriture cohérente, validation au chargement, cas de détérioration et d’écriture refusée ; ne pas promettre de reprise entre origines ni après effacement du navigateur. |
| Nuit spectaculaire mais illisible, scène mobile trop lourde | Garder les silhouettes et les annonces lisibles sans couleur seule ; réduire les ombres, décor et effets, pas les signes utiles au joueur. |
| Jeu gonflé artificiellement, ou mise en ligne prise pour test réussi | Prioriser le choix avant la nuit, éviter les trajets identiques imposés, distinguer artefact construit, artefact testé et URL vérifiée. |

**Trace à conserver par palier :** date et heure, SHA, navigateur/support, graine, commande ou scénario, résultat (`réussi`, `échec`, `non exécuté`), capture ou lien de CI, limites restantes. N’inscrire un SHA public et une URL qu’une fois identifiés et vérifiés.

### Candidat de regroupement avant validation

La navigation, le carnet distinct et l’Atlas des Cloches ont été réunis avec les correctifs sur une branche d’essai. Première traversée libre et reprise en mer possibles ; l’Atlas n’identifie l’île qu’après accostage. Tester ensemble l’ancien Goulet, le nouveau quai, la fin de la Cité et leurs retours avant de juger cette branche prête. L’activité propre aux Cloches reste à éprouver, sans compteur ni trajet obligatoire.

## Décisions du laboratoire 22/12

La [synthèse longévité](docs/LONGEVITE-22-12.md) distingue les preuves techniques des activités à valider. La Dent, la Cale, le Marais et les techniques de construction restent hors 0.1.106. La [proposition Dernière Halte](docs/LIGNE-ROUGE-DERNIERE-HALTE.md) retient comme fin un vrai service matériel facultatif entre rives, sans obligation de visites ni de collecte de clés ; l’atelier flottant seul n'est pas une finale. Prouver deux projets distincts, leur utilité après la fin et la reprise avant de développer ce fil rouge.

### Découverte des Fours après la Cité (0.1.108 publiée et vérifiée)

L’essai neutre 42 a visité Goulet et terrasses, mais la carte ne promet aucune activité aux Cloches déjà repérées. Une [piste d’exploration facultative](docs/QA-PISTE-ATLAS-CLOCHES.md) rappelle le vrai geste de passe en mer, sans révéler l’île avant son premier débarquement ; ensuite, un atelier à l’ouest du quai éveille la curiosité sans recette ni nouveau marqueur. L’essai neutre au quai 233 a découvert la forge, compris le choix de garder la paire et regagné le Goulet ; pas de pose réellement tentée avec les matériaux requis. La priorité distincte est une [aide locale lisible du four](docs/QA-FOUR-HINT.md) et la preuve d’un projet transféré non redondant, pas l’ajout d’un verrou ou d’une nouvelle recette. Aucun motif durable de retour démontré. Recette complète et nouvelle exploration neutre avant toute conclusion sur la durée de vie.

### Candidat .109 — premier cumul DA

Cité et Bête de lisière : quatre ouvrages/objets Cité et un animal réellement modélisés Blender avec leurs planches préalables, sources, atlas et preuves ; indices et gestes historiques conservés. Cité 6/6 et Lisière 5/5 en recette ciblée émulée, pas de téléphone physique. Garde explicite pour danger invisible en cas de panne Lisière et retry Cité sans changement de sauvegarde. Délai borné et réessai distinct en cas de transport suspendu vérifiés sur les deux modèles dans le cumul. La recette cumulative globale et la publication restent à valider. Continuer les familles non encore traitées (halle/toits/jardins, ouvrages Goulet, banc de poissons, objets Cloches) ; recenser les sources déjà Blender dont la planche prospective n'est pas conservée. Ne pas confondre ce progrès artistique avec la preuve de longévité ou d'un jeu entièrement Blender. Voir [Cité](docs/QA-CITE-BLENDER-109.md), [Lisière](experiments/da-lisiere-integration/VERDICT.md), [inventaire DA](art/da-public-2212/INVENTAIRE-PUBLIC-108.md).

> Tranche future .110 séparée : vrai modèle Blender des trois ouvrages Aulnaie/Veillemer et supports natifs, pas de changement de gameplay. 608 natifs, 8/8 ciblés et revue DA GO (émulations), intégration future après .109 publiée et qualification globale, aucun déploiement direct. Voir `docs/QA-AULNAIE-BLENDER-LAB.md`.

### .110 publiée · ouvrages et construction + politique CI
Aulnaie/Veillemer : vrai passage/ponton, repère local d’indisponibilité indépendant du geste. Mur II/porte : vrai renfort, vrai battant, aperçu et collision natifs, garde modèle absent avant paiement/obstacle invisible. Planche originale et sources conservées. Nouvelle politique CI en première adoption (fallback exhaustif obligatoire), aucun raccourci de recette. Base .109 non publiée au scellement initial ; qualification et preuve publique préalable nécessaires. Aucun ajout de gameplay/biome ou preuve de durée de partie. Autres objets non conformes à directive Blender restent à traiter.

> Laboratoire futur .111 : repères de gestes Goulet/Aiguilles en vrais modèles Blender, tablier réemployé, états natifs inchangés. [Recette](docs/QA-GESTES-GOULET-LAB.md), aucun déploiement.

### Candidat .111 — repères et ateliers
Aiguilles : lever visible au vrai relief, tablier et gestes Aulnaie lisibles ; Atelier I/II, casier et caillebotis utilisent leurs vrais modèles et aperçu. Paliers, portées, coûts, stocks et carnets inchangés ; garde locale si obstacle invisible et refus avant dépense. Établi I temporaire pour II existant explicitement indiqué. La base .110 est vérifiée publique. Qualification cumulative et recette complète .111 encore nécessaires, politique CI inchangée. Autres objets non conformes à directive Blender restent à examiner ; aucune nouvelle durée de partie prouvée.
