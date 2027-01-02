# Historique

## 0.1.156 · Audit de cohérence et corrections (candidat LAB)

- Construction plus cohérente : les parois interceptent récoltes, retraits, approvisionnement, fabrication et gestes sur un ouvrage distinct ; les portes et ouvrages respectent aussi les obstacles naturels. Un passage libre redonne accès aux mêmes actions.
- Les carnets historiques de deux mondes différents ne sont plus écrasés par rotation ; navigation et frein du contrepoids donnent le bon conseil, les baies ne sont pas dépensées sans effet, un foyer du Massif soigne comme un foyer ordinaire.
- Les commandes, menus et cartes sont adaptés aux petits écrans et au texte agrandi dans les limites vérifiées ; le clavier permet de naviguer dans les commandes ordinaires et alpines. Les 22 constats corrigés et les audits sans anomalie figurent dans `docs/audit-155-1jan`. Aucun changement de modèle, de coût de construction ou de format de sauvegarde.

## 0.1.155 · Reprise, lisibilité et aides de construction (candidat LAB)

- Reprise des carnets indépendants et des mezzanines accélérée, sans modifier la propriété des sauvegardes. Une visée réelle de construction ne devient pas un appui ni ne prolonge le plafond de sauvegarde passive.
- Le carnet du nord déjà connu reste consultable au départ vers le sud, sans révéler de nouvelle côte. La pose refusée peut indiquer les sabots lorsque ceux-ci résolvent réellement le problème. Les noms des ouvrages et le retour au quai sont plus naturels.
- Lisibilité du titre à 200 % et des textes du HUD à 12 px ; présentation du comparateur adaptée aux petits écrans.

## 0.1.154 · Aventures indépendantes, un choix au titre (candidat LAB)

- Le titre propose un accès explicite aux aventures indépendantes. Les anciens carnets restent accessibles séparément, sans conversion automatique ni confusion de propriétaire. Les nouveaux carnets utilisent la chaîne de sauvegarde identifiée ; les validations J6 payées évitent les comparaisons natives redondantes tout en préservant les vrais contrôles de paiement, de modèle et d’intégrité.

## 0.1.153 · Carte et carnet côte à côte (candidat LAB)

- En paysage sur smartphone, les repères choisis restent visibles pendant le défilement de la légende du carnet alpin. Le récit reste accessible, sans modification des coordonnées ni des sauvegardes.

## 0.1.152 · Carte alpine lisible (candidat LAB)

- Le nord et l’échelle du carnet alpin restent lisibles sur smartphone en portrait et paysage ; repères, coordonnées natives et sauvegardes inchangés.

## 0.1.151 · Construction : messages compréhensibles (candidat LAB)

- Lors du chargement ou du refus d’un palier sur pilotis, d’une terrasse ou d’une mezzanine, le jeu nomme l’ouvrage visible et l’action utile plutôt que son identifiant technique interne. L’aperçu à attendre distingue palier et rampe ; protections de paiement, modèles 3D, sauvegarde et diagnostic avancé inchangés.

## 0.1.150 · Massif : comprendre l’ancien chantier (candidat LAB)

- Le carnet du Massif explique pourquoi un plancher à réparer peut être utile : accéder à l’établi, pour fabriquer une cape facultative qui ralentit le refroidissement. Indication de coût et de stock réels, puis statut réparé ou cape équipée ; aucun nouvel objectif imposé.

## 0.1.149 · Repousse : les obstacles sont visibles immédiatement (candidat LAB)

- Au Rivage et au Goulet, une ressource encore récoltable indique si un ouvrage empêche son renouvellement. Après épuisement, le HUD ne promet plus une repousse à la fin du délai si un ouvrage la bloque déjà ; après démontage, le vrai état redevient visible. Le rendement et la priorité des actions ne changent pas.
- Déplacer un établi, un casier ou une scierie annonce avant confirmation les ressources dont la repousse serait bloquée ou rendue possible par la nouvelle position ; aucun matériau consommé, mêmes ancrages et collisions.

## 0.1.148 · Combe : récolte et chaleur (candidat LAB)

- Au Massif, le HUD indique le stock local renouvelable, le temps de repousse ou son blocage par un ouvrage ou le joueur. Rien ne change aux coûts, aux sauvegardes ni aux règles de récolte.
- À pied au Massif, la chaleur indique sa tendance réelle (↑/↓/=) et si le joueur profite d’un foyer, d’un abri ou du versant sous le vent. Aucun changement de survie ; pas de tendance alpine inventée en mer.
- Avant de poser un toit ou un foyer, la visée prévient des ressources renouvelables dont cette nouvelle construction empêchera la repousse ; le joueur peut déplacer ou annuler la pose. Le HUD signale le blocage même avant la fin du délai. Les distances, coûts et appuis natifs restent inchangés.

## 0.1.147 · Contours plus légers et bois renouvelé

- Intensité des contours noirs réduite de moitié, sans modifier la lumière ni la postérisation.
- Pins renouvelables : retour du bois en 5 minutes au lieu de 30, y compris au chargement d’un ancien carnet (délai raccourci au prochain pas). Les ouvrages et le joueur proche bloquent toujours la repousse ; branches et gisements finis inchangés.

## 0.1.146 · Rendu illustré

- Contours noirs selon le relief, ombres portées, sol peint et reflets marins.
- Diffusion des lumières, légère postérisation et couleurs adaptées à la météo.
- Chute et fondu des ennemis vaincus, abattage des pins, éclats de roche et coupe des fibres.

## 0.1.145 · Corrections du plan directeur — phase 3 (candidat de production)

- Exploration et reprise : carnet, repères et observations plus lisibles ; sauvegardes et accès préservés, y compris les déplacements entre les régions.
- Survie et progression : choix de départ libres, indices concrets, conséquences visibles, atelier et stocks réellement contrôlés ; devis, paiement et production explicites.
- Construction : assistance facultative Lié/Libre, appuis et jonctions véritables, alternatives de pose, scierie accolée avec face d’accès ; vrais modèles Blender, paiement unique après aperçu effectivement rendu, absence de débit pour un refus ou une annulation.
- Valeur des activités, interface et textes : bénéfices réels des outils et lots, actions contextuelles, catalogue mobile, prix et notices naturels et lisibles.
- Qualifié sur LAB : [2 290/2 290 tests natifs](https://github.com/FabienROSIER/Duskvarn/actions/runs/52331240015), [787/787 parcours navigateur](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330224703), [7 parcours spécialisés](https://github.com/FabienROSIER/Duskvarn/actions/runs/52330476285) et [scierie mobile H6](https://github.com/FabienROSIER/Duskvarn/actions/runs/52331281373), sans échec, instabilité ni test ignoré dans les preuves retenues. La recette de production du marqueur .145 et le contrôle public restent distincts.
- Le gestionnaire de carnets identifiés reste derrière son activation de LAB : la recette standard et les sauvegardes historiques publiques ne sont pas basculées automatiquement. A8 (nouvelle fin) reste une étude papier. Le plaisir, l’intuitivité spontanée et les FPS sur matériel réel restent à éprouver humainement.
- [Bilan des corrections](https://github.com/FabienROSIER/Duskvarn/blob/8b538523c51ff25b39aebe38e99a04de08a9f27b/docs/phase3-144/BILAN-PHASE3-28DEC.md).

## 0.1.144 · Rectification des six lots d’audit (candidat)

- Sauvegardes : export fidèle des copies, refus des écritures périmées, protection des anciennes versions et des capacités inconnues ; stocks et paiements atomiques.
- Construction : emprises orientées des ateliers et potagers, battants de portes et gros rochers contrôlés ; anciens ouvrages conservés. Établi I/II local, plans acquis globalement, déplacement avec aperçu Blender fidèle.
- Interface et premiers gestes : catalogue, contrastes et commandes tactiles, carte fidèle au relief, gestes contextuels, voile transportée physiquement, canot visible avant l’aube.
- Massif enneigé et missions : accès à la Combe par l’accostage réel, reprise sûre et indices utiles ; la Cité constitue un chapitre local, non une fausse fin de la quête principale.
- Progression et logistique : outils améliorés utiles à la récolte, dépôts/retraits groupés, relance et abandon explicites des lots, poisson utile même à pleine santé, repères simples précoces, câble chargé réellement en haut.
- Visuel et chargement : pack d’améliorations chargé au besoin réel, variété régionale du décor Blender, notification lisible sans couvrir le héros, loupes de zoom explicites. Le transfert initial mesuré en environnement de test baisse de 15,7 % ; aucun gain de FPS sur téléphone revendiqué. Aucun changement de rendu du Massif faute de gain robuste.
- [Qualification cumulative des six lots](https://github.com/FabienROSIER/Duskvarn/actions/runs/52114138382) : 1 823 tests natifs, 762/762 parcours navigateur, zéro échec, instabilité ou test ignoré sur l’arbre avant marqueur de version. Requalification exacte de la .144 et contrôle public à effectuer.
- Le véritable dénouement de la Dernière Halte et le lot facultatif survie/rejouabilité restent distincts ; aucune nouvelle fin artificielle.

## 0.1.143 · Dent Blanche et Massif enneigé (candidat)

- La passe du nord ouvre Dent Blanche puis le Massif : relief enneigé, surfaces et refuges Blender, vue montagne, Combe, réparation du chantier, camp et Cape.
- Après le retour au Goulet ou au Rivage, le carnet alpin garde le même propriétaire natif et la vraie interface ordinaire (récolte, fabrication, construction, combat, carte, missions et voyages, y compris Cloches). Une seule simulation et une seule chaîne de sauvegarde scellée ; le retour vers Dent est une nouvelle passe explicite.
- Import et export exacts des deux copies du carnet alpin ; une paire occupée ou plus ancienne ne remplace jamais l’historique. Aucun emplacement ordinaire n’est écrasé par le carnet alpin.
- Les mezzanines J6 payées de .142 restent intactes pendant l’expédition et réellement rendues à la reprise ordinaire. Si l’un des deux packs manque, le carnet reste à préserver jusqu’au réessai explicite.
- Le candidat union a réussi 1730 tests natifs, quatre parcours ordinaires et le croisement réel J6/Massif ; le gate standard .143 et la publication indépendante restent à confirmer après .142. Les reprises J6 ont pris environ 21 et 26 s sous SwiftShader dans le candidat : performance à auditer, pas un temps garanti sur le matériel des joueurs.

## 0.1.142 · Mezzanines et escaliers modulaires J6 (candidat)

- Avec Établi II au Rivage, ouvre Mezzanine depuis Structure : dalle, palier, volée basse et volée haute, prix réel selon terrain et raccords. Visée, devis et confirmation séparés ; démontage natif et remboursement exacts.
- Deux vrais packs Blender chargés à la demande et contrôlés avant devis, pose et reprise. Circulation physique clavier/tactile sur les paliers et l’escalier, avec sauvegarde de la hauteur et retour au sol.
- Carnet ordinaire protégé : en cas de modèle indisponible, aucune copie n’est écrasée ; réessai explicite. Le LAB reste isolé et les anciens lecteurs refusent les capacités qu’ils ne connaissent pas.
- Candidat sans Massif, à publier après recette cumulative et publication vérifiée de .141. Les quatre scénarios de qualification du candidat compilé sont intégrés au gate ordinaire.

## 0.1.141 · Lisibilité des équipements et de la scierie (candidat)

- Pic II et Veste II sculptés dans les fichiers Blender éditables, haches C et atlas inchangés.
- Scierie II plus reconnaissable par ses joues et traverses ; stock, lame, coût et emprise conservés.
- Ancrage manuel caillebotis II : choix explicite de l’appoint du casier, nouvelle visée et paiement natif unique, série inchangée.
- Lots indépendants qualifiés nativement, essais navigateur et gate cumulatif à terminer avant publication.

## 0.1.140 · Ancrage manuel et assises d’établi (candidat)

- Choix explicite entre ancrages compatibles : une nouvelle visée après invalidation, sans paiement automatique. La pose en série reste indépendante.
- Assises rigides Blender sous les pieds d’établi lorsque le terrain présente un dévers ; aperçu et pose définitive utilisent le même plan de contact. Coût et sauvegardes inchangés.
- Les lots LAB indépendants ont réussi huit et trois parcours navigateur ; la qualification cumulative et le déploiement restent à effectuer.

## 0.1.139 · Consolidation construction, survie et modèles (candidat LAB, non publié)

Parent exact .137 fusionné 01cbeceb293416016d61bf9b74646b53cca2f7fd, arbre 359e7bee70753640dd247d0ef13fba79b81bf38f ; [qualification #256](https://github.com/FabienROSIER/Duskvarn/actions/runs/51933725631) 672/672 verte, [production #257](https://github.com/FabienROSIER/Duskvarn/actions/runs/51939476120) encore en cours à la rédaction. Le marqueur .138 n'a pas été publié : ses quatre correctifs sont regroupés avec la .139, sans changement des historiques ci-dessous.

- Rochers, levier et passage des Aiguilles, conseil de survie aux Cloches et garde du battant de porte : protections natives ciblées, sans invalider les anciens carnets.
- Déplacer un casier même chargé sans le vider, avec stock et ID d'origine ; poser en série des caillebotis avec une confirmation et un coût par pièce.
- HUD d'équipement clair et récupération du souffle à pied aux Cloches ; modèles Blender des haches I/II visuellement distincts, niveau de base et autres équipements conservés.
- [Qualification cumulative](docs/QA-139-CONSOLIDATION-26DEC.md) : 1 337 natifs et 65 gardes CI réussis, 702 parcours navigateur recensés. Aucune fusion avant gate intégrale et publication .137 vérifiée. Le choix manuel d'ancrage, les assises d'établi, J6 et le Massif restent des lots distincts non intégrés.

Les deux sections .139/.138 suivantes décrivent les anciens candidats, conservés à titre historique et remplacés par ce cumul.

## 0.1.139 · Casier mobile, équipement lisible et pose en série (candidat, non publié)

**Préparation locale uniquement, le 26 décembre 2026 :** sur le candidat .138 encore provisoire, en attente de la .137 et de sa [qualification #256](https://github.com/FabienROSIER/Duskvarn/actions/runs/25651933725631). Aucun état public nouveau n'est revendiqué.

- **Casier mobile :** déplacer ou pivoter au sol du Rivage même chargé, sans coût ni nouvel identifiant, avec confirmation de l'aperçu Blender exact et conservation du stock. Les gardes rocher, accès, cale et support restent actives.
- **Équipement et souffle :** distinguer les équipements acquis de ceux réellement montés ou provisoires, avec niveaux lisibles ; rétablir la récupération du souffle à pied aux Cloches, selon la formule native, sans modifier la navigation ni la survie ordinaire.
- **Pose en série :** option explicite pour les caillebotis avec établi II, une nouvelle visée et une confirmation par pièce ; paiement et géométrie natifs, pas de pose automatique, de duplication ni de lot facturé d'avance.
- [Qualification et limites](docs/QA-139-CANDIDAT-26DEC.md) : 1 318 tests natifs et 65 contrôles CI réussis sur l'union locale ; 698 scénarios navigateur recensés, non exécutés. Attendre la .138 réellement publique, son main définitif et une recette intégrale avant toute publication.

## 0.1.138 · Construction protégée et survie lisible (candidat, non publié)

**État de préparation au 26 décembre 2026 :** trois correctifs intégrés sur la .137 avec sa correction de défilement (arbre `11e47df5905ab097500deea48888c9884659b542`). Les deux optimisations de recette J3 et porte, sans changement du jeu, sont préservées sur le nouveau parent PR134 `ac0b3dde79e25ed1d6e9900ab3712d1eab098192` (qualification #255 en cours à la rédaction). Le parent de qualification suivant PR134 `61c4431c2794615c135f7ab09acfad59621f8bc2` (arbre `359e7bee70753640dd247d0ef13fba79b81bf38f`, [gate #256](https://github.com/FabienROSIER/Duskvarn/actions/runs/25651933725631) en attente à la rédaction) ajoute les deux corrections de durée des scénarios historiques scierie I portrait et porte paysage, sans changement du jeu ni de leurs assertions ; J3 reste inchangé. Le code a été conservé en LAB ; le marqueur 0.1.138 est préparé localement, sans publication. Attendre la .137 réellement publique et son main définitif avant le rattachement et la recette intégrale de cette version. Les historiques ci-dessous restent inchangés.

- Les nouveaux solides ordinaires et les destinations de déplacement ne chevauchent plus les gros rochers actifs ; la pose tangentielle, les petits amas, l'épuisement et la repousse restent inchangés. Les anciens recouvrements sont toujours lisibles et peuvent être quittés.
- Le vrai levier des Aiguilles et sa traversée de service restent libres des nouveaux obstacles solides. Les caillebotis décoratifs non porteurs et les ouvrages hors du service restent disponibles ; aucun carnet historique invalidé.
- Aux Cloches, le conseil à quai reflète froid, pluie, exposition, couvert et foyer, sans masquer le geste contextuel ni modifier les vitaux ou la navigation.
- [Qualification et limites du candidat](docs/QA-138-CANDIDAT-26DEC.md) : 1250/1250 natifs, 65/65 contrôles CI, compilation et anciens carnets vérifiés ; 679 scénarios navigateur recensés mais gate intact à exécuter. Pas de nouvelle capacité ni activation de lots distincts.

## 0.1.137 · Construction plus claire et déplacement des scieries (candidat, non publié)

**État de préparation au 26 décembre 2026 :** parent .136 fusionné, commit d90e6b912385ee26c57351cc506a02b9874d6132, arbre 5724909ea687a4528340495713943e7e5b1557a0, qualification indépendante #251 verte. Production .136 #252 en cours de vérification à la rédaction. Ce candidat n'est pas publié ; attendre le parent réellement public, la qualification complète de .137 et la recette de production distincte. Les sections historiques restent inchangées.

- Aide de construction fidèle : Auvent sans bonus thermique, débit de scierie alignée −10 % pour le nouveau lot et durée verrouillée au lancement ; plancher carré sec/plat et appui valide, activation de porteur sans surcoût au Camp ou lors de la pose du casier. Le triangle ne porte pas de casier. Établi II acquis : nom et vrai pictogramme de la cible ; Établi I, coûts et gardes inchangés.
- Déplacer/pivoter une scierie I/II déjà payée au sol du Rivage, à portée, sans matériaux supplémentaires et hors auvent, sans lot en cours ou mûr à récupérer. L'original reste en place jusqu'à confirmation sûre du vrai aperçu Blender à la pose exacte. Préserver ID, niveau, stock, recettes, mission et carnet. Refus conservateur si terrain, support, collision, accès ou modèle invalide. Les autres rives et scieries sous auvent restent hors de cette première tranche.
- [Clarté construction](docs/QA-137-CLARTE-CONSTRUCTION-26DEC.md) et [déplacement de scierie](docs/QA-137-DEPLACEMENT-SCIERIE-26DEC.md) : preuves natives restaurées, aucun navigateur local actuel disponible ; seul gate intégral GitHub pourra fournir le nouveau verdict navigateur. Ni J6 ni Massif ni autre LAB non qualifié ne sont activés.

## 0.1.136 · Retour aux rives, équipements lisibles et repères libres (candidat cumulatif, non publié)

**État de préparation au 25 décembre 2026 :** parent .134 fusionné, commit 3e45c5b70834ea0d7ba2faf5f76fbfd69c655389, arbre 40ae1ab796c65aa7859f4f0d39fa5a6a06cd7fcc. La qualification .134 est verte, sa production #249 est en cours de vérification ; aucune .134 publique nouvelle n'est revendiquée dans cette note. .135 a été une étape de laboratoire, jamais une publication intermédiaire. Les registres historiques ci-dessous restent inchangés.

- **Survie :** le Fend-Sel nocturne expire au vrai tick de l'aube, y compris hors du Rivage. Un ancien carnet avec marqueur explicite de nuit périmé est corrigé uniquement au tick, sans mutation à la lecture ni changement de cadence. Les ressources indiquent à portée le rendement réel, la repousse, le délai ou ses obstacles, et l'épuisement définitif des stocks finis.
- **Relais des deux rives :** suivre les seuls lots déjà payés, en cours ou mûrs, sur les rives connues. L'estimation utilise le vrai temps de production ; le retrait reste local, selon la place disponible. Aucune collecte distante ni nouvelle action.
- **Construction :** pictogrammes des portes fermées/ouvertes et de leur vrai geste ; comparatifs facultatifs Mur, Potager, Scierie et Établi I/II, avec les photos studio des vrais modèles Blender existants et l'avertissement distinct de la pose/disponibilité. Les achats, prix, modèles requis, gardes, missions et carnets restent natifs et inchangés.
- **Navigation :** Large et Chenal sont clairement des repères conseillés, non une route obligatoire. Le carnet et le HUD distinguent le cap indicatif sans modifier le gouvernail, les découvertes ni les trajets.
- **Qualification :** [bilan et limites du candidat](docs/QA-136-CANDIDAT-25DEC.md). Aucune activation J6, Massif ou autre laboratoire non qualifié. Publication seulement après parent .134 vérifié publiquement, gate propre à .136, revue et contrôle de l'artefact public.

## 0.1.134 · Construction lisible, plancher porteur Blender et haches V2 (staging LAB, non publié)

**État vérifié en laboratoire au 25 décembre 2026 :** ce lot est prêt en branche LAB seulement. Il devra être rattaché à la véritable .133 fusionnée et publiquement vérifiée avant toute PR ou décision de publication .134. Aucun état public nouveau n’est revendiqué ici. Les sections précédentes demeurent historiques et inchangées.

**Fait :** le caillebotis carré activé comme plancher porteur arbore un vrai modèle Blender distinct, sans coût d’activation ni changement de surface/hauteur. Panne du modèle porteur optionnel : ancien vrai Blender provisoire explicitement signalé et rechargement local, casier et reçu J5 physiques conservés. Les triangles affichent leur angle exact et les familles de pictogrammes 45°, 90°, 135° ; l’aide de l’angle explique d’abord qu’il ne porte pas de casier, et Camp distingue terrasse J3, palier, carré et porteur. La tête de hache V2 améliore la lecture à caméra native (preuves A/B séparées) ; le badge I/II de Frapper n’apparaît que pour le vrai équipement correspondant monté, pas un niveau simplement acquis ou provisoire. Les achats et gardes de modèles restent natifs, sans nouveaux coûts, capacités, missions ou migration de carnet.

**Preuves héritées exactes de l’union .133 :** [1150/1150 tests natifs, CI 60/60, TypeScript/build, inventaire 642/204, ancien lecteur 4/4](docs/preuves/union-finale-133-25dec/README.md), [recette Chromium ciblée 9/9 réelle, rapport et captures](docs/preuves/union-finale-133-chrome-25dec/README.md), [Camp mixte triple 1/1 et autres parcours 8/8](docs/preuves/union-triple-133-chrome-25dec/README.md), [A/B V2 séparé](https://github.com/FabienROSIER/Duskvarn/blob/ef5f579496984d08b815062b92fbd3a286a9abdf/docs/QA-HACHES-V2-AB-133-25DEC.md). Les gates navigateur intégraux et contrôles publics restent à faire : 642 inventoriés ne veut pas dire 642 exécutés.

**Reste à faire :** reparent exact après .133 réellement publique, revue et gate intégral 642 sans fail/retry/skip/flaky, décision de production, manifeste HTTP et smokes publics. Les travaux séparés en cours (J6, Massif et autres zones) ne sont pas introduits dans ce lot.

## 0.1.133 · Équipements et ouvrages authentiques, réserve dédiée (staging LAB, non publié)

**État vérifié au 25 décembre 2026, 09 h 09 CET :** .129 reste la dernière version publique vérifiée ([main `77034708`](https://fabienrosier.github.io/Duskvarn/?v=77034708), preuve [publique](https://github.com/FabienROSIER/Duskvarn/blob/07b7a9666e0d9a859068d322d57f5ad867bd8b5e/docs/QA-PUBLIC-129-25DEC.md)). .130 est fusionnée (`72de5a8a824fdcac04db37fafde3a6f0d0abb29a`), sa [recette de production 51747614003](https://github.com/FabienROSIER/Duskvarn/actions/runs/51747614003) reste en cours ; .131 [PR127 draft](https://github.com/FabienROSIER/Duskvarn/pull/127) en [qualification 51748479578](https://github.com/FabienROSIER/Duskvarn/actions/runs/51748479578) ; .132 staging `94526c72` non fusionné. .133 est exclusivement un staging LAB à rattacher à la véritable .132 fusionnée ; aucune publication ni PR .133 anticipée. Les états historiques des sections précédentes sont conservés.

**Fait et vérifié en laboratoire :** Les équipements et ouvrages améliorés utilisent leurs modèles Blender authentiques : haches I/II redessinées, Pic et Cape I/II à disponibilité strictement indépendante, Mur/Établi/Scierie/Jardin II dont l’achat vérifie le vrai propriétaire, la pose et le modèle cible avant débit. Statut explicite du niveau acquis et de celui effectivement monté, refus et réessai ciblés (transport strict, délai 12 s et libération des réponses tardives) sans bloquer les autres gestes. Le modèle dédié de réserve de basalte reste authentique et immédiatement présent lorsqu’une relève réseau échoue : buffers/UV et atlas issus du GLB original, pas de rocher générique substitué. Récolte et stock, vrais besoins des carnets I/II, missions et achats historiques conservés ; aucune économie ou capacité de construction nouvelle.

**Preuves :** [1132/1132 natifs, 60/60 CI, type/build, inventaire 634/201, ancien lecteur exact](docs/proofs/visual-reserve-cumul-132-25dec/README.md), [25/25 parcours Chromium réels sur cette union](docs/proofs/visual-reserve-cumul-browser-132-25dec/README.md), sans retry, fail, skip ou flaky. [A/B authentique haches 6/6, ancien/union](https://github.com/FabienROSIER/Duskvarn/blob/49bb5da807f2ae4eece1931f229d650b101f7ee4/docs/QA-HACHES-AB-NATIF-UNION-25DEC.md) : contraste I↔II mesuré en hausse sur deux orientations (26→40 et 47→59 pixels RGB au seuil), mais la tête portée demeure petite en vue normale ; base↔II n’est pas uniformément amélioré. Les tests A/B sont une preuve séparée, sans changement du runtime de l’union ; ils ne démontrent pas une différence flagrante au premier coup d’œil. Inventaire 634 ≠ gate intégral exécuté.

**À améliorer :** Direction artistique .134 prospective : planches visuelles avant Blender, silhouette/tête et position portée plus distinctes à caméra native, maintien des contacts rig et des coûts, pictogrammes de niveau en complément seulement ; pas de promesse de lisibilité universelle ou de FPS sur matériel physique.

**Reste à faire :** Attendre .132 réellement fusionnée et vérifiée publique, rattacher exactement l’arbre .133 à son main définitif, revue et gate intégral 634 sans fail/skip/flaky, autorisation production puis artefact/manifeste HTTP et smokes publics. Aucun J6, Massif, Marais, Aulnaie ni nouvelle évolution de fenêtre II au-delà de .132 n’est activé par cette tranche.

## 0.1.132 · Mur à fenêtre II, vrai coupe-vent réversible (staging LAB, non publié)

**État de préparation :** .128 demeure la dernière publication publique vérifiée dans ce laboratoire (main `c3ea1890`, production 51582317330, 583/583). .129 reste en qualification de production ; .130 dispose d'une porte de qualification PR séparée, .131 n'est pas publiée. Aucun passage public .129/.130/.131/.132 n'est revendiqué ici. Ce staging .132 est un lot prospectif à rattacher à la véritable .131 fusionnée **et vérifiée publiquement** avant décision de publication.

**Fait et vérifié en laboratoire :** le vrai Mur à fenêtre I reste disponible dans Parois (4 bois + 1 fibre), sans traversée du joueur. Depuis Camp, amélioration unique de son vrai ouvrage I avec Établi proche, 2 planches + 1 corde, deux volets coulissants physiques Blender authentiques, même empreinte et ID. Confirmation seulement après vrai modèle II et préflight exact détaché de la scène ; pose réelle avant sauvegarde. Ouvrir/fermer gratuitement ; **fermés : coupe-vent du Goulet selon position**, ouverts : aucun pare-vent, ni étanchéité, couverture supplémentaire de pluie ou protection de combat. Démontage et remboursement exacts. Les vrais modèles I et II sont indépendants : aucun substitut I à une II invisible, chaque copie du carnet impose ses vrais besoins, reprise/import protégé et retry distinct. Ancien lecteur I .131 refuse les capacités II et préserve les deux originaux. Aucune modification de déplacement, mission ou autres lots .131.

**Preuves :** [1121/1121 natifs, 60/60 CI, type/build, inventaire 629/200 et lecteur .131 réel 4/4 sur 8 ordres](docs/QA-FENETRE-II-INDEPENDANCE-I-FULL-24DEC.md), [14/14 parcours Chromium ciblés](docs/QA-FENETRE-II-CUMUL-BROWSER-24DEC.md) sur arbre runtime exact (9 II + 5 I historiques), [budget bureau mesuré, mobile inchangé](docs/QA-FENETRE-II-BUDGET-BUREAU-24DEC.md), [preuve artistique originale](art/paroi-fenetre-ii/README.md). Ne constitue pas un gate navigateur intégral 629/629. **À améliorer :** lisibilité aux différentes caméras, confort sur matériel physique et usage du vrai coupe-vent en jeu. **Reste à faire :** attendre .131 fusionnée/publiée et preuve publique, reparent exact, revue et recette intégrale 629 sans fail/skip/flaky ; autorisation explicite avant production, manifeste et smokes publics. Ni J6, ni Massif, ni lot sans rapport ajouté.

## 0.1.131 · Mur à fenêtre I authentique et construction intégrée (staging LAB, non publié)

**État de préparation :** .128 demeure la dernière publication publique vérifiée (main `c3ea1890`, production 51582317330, 583/583). .129 est en qualification de production et .130 en qualification PR parallèle ; aucune publication .129/.130/.131 n'est revendiquée ici. Le staging .131 reste un lot de développement à rattacher à la véritable .130 fusionnée et qualifiée avant décision de publication. Les mentions précédentes de statut sont historiques.

**Fait et vérifié en laboratoire :** ajout d'un vrai Mur à fenêtre I, source Blender éditable et modèle dédié, ouverture visuelle sans passage du joueur/ennemis. Plan parois accessible dans les familles, coût 4 bois +1 fibre, Établi proche requis, vrais pieds et collision, aperçu et pose/démontage atomiques ; modèle indisponible interdit la dépense/pose et la reprise d'un ouvrage invisible, retry distinct et montage attesté avant sauvegarde. Les carnets avec fenêtre portent capacité explicite, sans modifier les autres marqueurs ; ancien lecteur exact .130 refuse les deux permutations primaire/secours sans rotation. Avis temporaire obsolète d'indisponibilité retiré uniquement à vrai aperçu valide, identité de source/ton/texte vérifiée ; les avis passifs .130, appuis J2/J3, décor Goulet, anciens contrôles et missions sont conservés.

**Preuves :** [1066/1066 natifs, 60/60 CI, build/type, inventaire 620/199](docs/QA-131-CUMUL-FENETRE-NATIVE-24DEC.md), tous les 615 anciens titres conservés +5 fenêtre. [10/10 parcours ciblés](docs/QA-131-CUMUL-FENETRE-BROWSER-24DEC.md) sur même arbre runtime (fenêtre5, avis3, J2/J3 mobiles2), [vrai lecteur .130](docs/QA-131-LECTEUR-130-EXACT-24DEC.md) v6/v7/v8/v9 et 8 arrangements, bytes préservés, 0 écriture. Pas de gate navigateur intégral 620/620 revendiqué. **À améliorer :** lisibilité sous différents angles/zooms et appareils, cohérence des ouvrages et confort réel en jeu ; aucune fenêtre II ni ouverture interactive, étage J6, Massif, autre lot ajouté. **Reste à faire :** attendre preuve .130 fusionnée/qualifiée, reparent exact, revue et gate intégral 620 sans fail/skip/flaky, autorisation avant production et contrôle manifeste/smokes.

## 0.1.130 · Appuis héros, avis lisibles et décor authentique (staging LAB, non publié)

**État de préparation :** .128 est la dernière publication vérifiée (main `c3ea1890`, production 51582317330, 583/583). La .129 corrigée (`ec2c4b1e`, PR125) reste en qualification intégrale : [CI 51600128833](https://github.com/FabienROSIER/Duskvarn/actions/runs/51600128833). Aucun résultat public .129/.130 revendiqué. Cette tranche .130 est un staging LAB distinct, à rattacher à la véritable .129 fusionnée seulement après décision et preuve appropriées.

**Fait et vérifié en laboratoire :** les appuis visuels du vrai héros sur J2/J3 suivent les dessus plats et la rampe réellement payés ; correction de semelles/IK sur géométrie Blender existante, sans modifier déplacement, collisions, sauvegardes ni coûts. Avis passifs ajustés à la place réellement disponible (texte conservé, largeur adaptative portrait étroit), HUD et commandes protégés ; pas de promesse de silhouette exacte ou d'absence de chevauchement à tous les angles. Décor Goulet : retrait préventif des fallbacks procéduraux, seules pièces auteurs existantes ; décor non solide omis si invalide, aucune nouvelle géométrie ni différence visuelle observable revendiquée sur le chemin normal.

**Preuves :** [994/994 natifs, 60/60 CI, build/type et inventaire 615/198](docs/QA-130-CUMUL-NATIVE-24DEC.md), 612 identités .129 conservées +3 nouvelles. [Neuf parcours ciblés](docs/QA-130-CUMUL-BROWSER-GREEN-24DEC.md) réussis sur runtime identique, après un RED dû à expiration réelle de l'avis pendant le harnais, corrigé uniquement dans le test ; pas 615/615 exécutés. **À améliorer :** vérifier rendu sur appareil physique, visibilité en conditions extrêmes, transparence et naturel du mouvement ; pas de mesure FPS universelle. **Reste à faire :** reparent sur commit .129 effectivement fusionné, revue/gate intégral 615 puis autorisation explicite avant production/manifeste/smokes. J6 mezzanine, fenêtre/ouverture, Massif et autres nouveaux lots exclus.

## 0.1.129 · Construction en hauteur, débit couvert et approvisionnement local (candidat LAB, non publié)

### État vérifié au 24 décembre · 14 h 39 CET

[.128 publiée et vérifiée le 24/12 à 14 h 14 CET](https://fabienrosier.github.io/Duskvarn/?v=c3ea1890) : main `c3ea1890adba3c5bd9b5f960db8879bed58b22af`, [production 51582317330](https://github.com/FabienROSIER/Duskvarn/actions/runs/51582317330) 583/583 parcours, 863 natifs, 60 CI, 81/81 fichiers HTTP contrôlés, 5/5 smokes. [Preuve publique](https://github.com/FabienROSIER/Duskvarn/blob/95f6d134fbf25eb03913b86ba4852f6de6e78d45/docs/QA-PUBLIC-128-24DEC.md).

[.127 publiée et vérifiée le 24/12 à 12 h 15 CET](https://fabienrosier.github.io/Duskvarn/?v=ddda6493) : `ddda6493707a36151892bd7137e66332d7bf50a3`, [recette production 51563948370](https://github.com/FabienROSIER/Duskvarn/actions/runs/51563948370) 555/555, 794 natifs, 60 CI, 80/80 fichiers HTTP, 3/3 smokes. [Preuve publique](https://github.com/FabienROSIER/Duskvarn/blob/9410837f4db09bbc9e49e3b6e1674dfc5fa8b05a/docs/QA-127-PUBLIC-24DEC.md).

La [première recette intégrale PR125](https://github.com/FabienROSIER/Duskvarn/actions/runs/51584388648) du candidat `64acf66a` a obtenu **608/612** : quatre échecs (inventaire statique du catalogue historique obsolète, trois délais PC atteints). Aucune publication .129 ; les quatre diagnostics, corrections ciblées et nouvelle recette exhaustive sont nécessaires, sans supprimer ni assouplir les invariants de jeu.

Mise à jour 14 h 59 : les quatre échecs reproduits ont chacun un rejeu ciblé réussi, 18 identités ciblées contrôlées et 971/60 moteur/CI locaux. [Diagnostic et preuves](docs/QA-129-CI-125-CORRECTIFS-24DEC.md). La recette intégrale de 612 identités reste obligatoire.

Les descriptions de préparation et de préqualification ci-dessous sont historiques ; elles ne sauraient remplacer cet état vérifié. Les tranches futures (J6, Massif, rendu des semelles et notifications passives) restent hors .129.

**Fait et vérifié en laboratoire :** la construction devient une activité de camp facultative, sans nouvelle obligation de mission. Palier +72 cm sur quatre vrais pilotis (7 bois, 3 pierres, 2 planches, 1 corde), rampe liée (3 bois, 1 corde), ascension et descente natives, reprise en hauteur. Extension fixe +1,50 m, 4 appuis supplémentaires et vraies variantes Blender de raccord, même niveau ; démontage avec dépendances, remboursement exact. Catalogue commun familles, recherche/pose distinctes, stock/HUD dégagé, aucune nouvelle dépense si le vrai modèle/aperçu manque. Scierie alignée sous auvent : durée d'un **nouveau lot** verrouillée −10 %, I 40,5 s / II 20,25 s contre 45 / 22,5 s dehors ; 3 bois → 3 planches inchangé, collecte manuelle. « Appoint du casier local » facultatif uniquement planche/corde, poste et casier choisis à portée et accès réel, sac prioritaire, aperçu puis confirmation unique, aucune téléportation/logistique globale. Refus lisible au pied du carnet, un seul canal d’annonce. Sauvegardes J2/J3/lot couvert explicites, aucun nouveau champ J5 ; limite 100 pièces payées et seule voile gratuite historique 101 préservées.

**À améliorer :** lisibilité en situation réelle des grandes structures et délais de notifications, zooms extrêmes, qualité sur téléphone physique et intérêt de l'équilibre/productivité à l'usage ; aucune mesure de rétention, gain de temps réel garanti ni loft/étage libre. **Reste à faire :** revue indépendante et recette intégrale, puis décision explicite de qualification/PR. 971 natifs, 60 CI, 612 identités E2E inventoriées, preuves ciblées sur commits antérieurs exacts ; la vérification publique n'a pas été exécutée pour .129. Parent main .128 fusionné `c3ea1890adba3c5bd9b5f960db8879bed58b22af`, production .128 encore distincte à l'instant de préparation. La .127 est alors la dernière publication vérifiée ; aucune affirmation de publication .128/.129 anticipée. [Provenance du candidat](docs/QA-129-CANDIDAT-LAB-24DEC.md).

## 0.1.128 · Construction portante et auvent (candidat LAB, non publié)

- Déplacement volontaire/pivotement de l’établi existant, contrôle de portée, aperçu pur et confirmation distincte ; identité, stock, coûts et ancien carnet conservés.
- Support porteur explicite du casier sur caillebotis carré, marche native, accès protégé et démontage cohérent. Pas d’élévation J2 ni étage.
- Auvent de travail réellement modelé Blender, quatre pieds physiques, liaison scierie I/II, contrôle de sol et dégagement, canal de travail visible ; ancien choix de voile et dernier accès du casier préservés. Aucun multiplicateur de production.
- Retour d’ancrage réellement résolu, distinction Lié/Libre ; catalogue de plans en familles avec coûts/prérequis et mode portrait compact. Les gardes chargement visibles restent bloquantes quand le modèle est absent.
- Sauvegardes angle/plancher/auvent avec capacités explicites et anciennes versions intactes. Correctif harnais prix .127 conservé. Candidat à reparent après publication .127 ; recette exhaustive et autorisation avant tout déploiement.

## 0.1.127 · Construction et modèles II (candidat LAB, non publié)

- Liaison de murs, meubles et sols ; caillebotis triangulaires Blender 45°, 90°, 135° et placement dans les angles 40–140° sans découpe de sommets à l'exécution. Carnets angulaires identifiés par capacité explicite.
- Modèles Blender complets du héros équipé et des bâtis II (mur, établi, scierie, potager), planches préalables et sources éditables, remplacement sans ancienne superposition de renforts ; vrais anciens modèles provisoires en cas de panne selon priorité de la garde.
- Raccords sol-sol sans chevauchement, choix Lié/Libre et géométrie des angles non entiers conservés. Restitution du Mur II : matériaux de base, deux planches et une corde, une seule fois ; sabots indépendants.
- Protection explicite de la sortie du ponton de l’Aulnaie : l’amarrage refuse si tous les accostages natifs sont obstrués ; une construction ne peut fermer le dernier passage utilisable. Démontage volontaire et alternative passerelle conservés. [Preuve moteur](docs/QA-AULNAIE-EGRESS-24DEC.md).
- Nouvelle [vision construction](docs/CONSTRUCTION_PILIER.md) prospective. Aucun plancher porteur, étage, déplacement d'ouvrage ou Massif ajouté dans ce candidat. Recette exhaustive et autorisation avant publication ; .126 reste la base publique.

## 0.1.126 · Cumul Blender et interface, recette pondérée (publiée et vérifiée)

**Jouer :** [Version .126 en ligne](https://fabienrosier.github.io/Duskvarn/?v=a0edd6e4). Publication vérifiée le 23/12/2026 à 19 h 50 (CET). Main `a0edd6e4d46b4ff7773d3cdbf0039c88216a018d`, arbre `3c6f9ce8303334398688328b82c2fac9ce2d563d`. PR121 et [recette #221](https://github.com/FabienROSIER/Duskvarn/actions/runs/51390640849) : 546/546 parcours, 734 moteur et 60 contrôles CI. [Production #222](https://github.com/FabienROSIER/Duskvarn/actions/runs/51401748168) : 546/546 sans échec, skip ni flake ; 77/77 fichiers Pages conformes au manifeste SHA-256 `8b67e23e2c15bd59e84600f87446ff0e749bd5c9979a01c8d3e386243a6c857e` ; deux smokes Chromium publics 2/2 (carte tactile et pictogrammes, 60,309 s, un worker zéro retry). [Preuves de publication](docs/QA-126-PUBLIC-23DEC.md).

- Cumul .114–.125 intégré sur .113 ; ces jalons de laboratoire ne constituent pas des versions publiques distinctes. Vrais Blender pour modèles et secours, protections de chargement, sources et planches visuelles ; retouches du héros, de la hache, de la cape, du Fend-Sel et de l’établi.
- Interface : ferrures, craie d’arpentage, HUD hache/jour/nuit, prix illustrés P2 (stocks, refus et coûts natifs préservés). Correctif causal carte Archipel : contrôle carte réellement indisponible pendant restauration du vrai canot.
- Corrections de recette après PR119/120 : attendre disponibilité réelle à la reprise tactile/clavier ; budgets de parcours scierie/canot adaptés aux traces réelles, mêmes gestes et assertions. Aucun changement de produit pour ces synchronisations.
- Première politique CI à répartition pondérée effectivement qualifiée, trois runners standard et un worker chacun, 546 identités historiques exactes. Promotion raccourcie refusée pour changement de politique/tests : production complète obligatoire.
- Dent Blanche et Massif restent en laboratoire distinct ; aucune extension de longévité ou qualité paysagère finale revendiquée pour cette version.

## 0.1.125 · Établi I, lecture des outils de début (laboratoire non publié)

- Planche originale préalable, sculpture réelle maillet/chanvre/vis et mors mobile, atlas original. Outils plus distincts en miniatures de studio, même base/table/planche/pivot, même collision et enveloppe, aucune intersection supplémentaire des outils mesurés. Établi II et caillebotis inchangés.
- Qualification CPU et preuve Chromium indépendante conservées ; aucune affirmation de recette cumulative ou de téléphone physique.

## 0.1.124 · Fend-Sel, lecture des pinces et appuis en ardoise salée (laboratoire non publié)

- Planche originale préalable, vraie sculpture localisée des yeux/pinces, atlas original ardoise/sel mat/ambre, meilleure articulation visible en studio faible lumière. Trois plaques et asymétrie historiques préservées, aucune émission ni signal de combat ajouté.
- Ancres, AABB, 25 os, poids, inverse bind, UV et indices bit-identiques ; aucun changement IA, dégâts, collision ou animation. Qualification CPU et preuve Chromium indépendante conservées ; aucune affirmation de recette cumulative ou de téléphone physique.

- Complément interface sabots, craie, HUD hache/nuit : 6 RED authentiques, 8/8 ciblés GREEN sur branche indépendante ; mêmes coûts, états native et carnets. Pré-cumul .125 laboratoire non qualifié sur candidat .123 exact, sans PR, publication ni recette exhaustive.

## 0.1.123 · Cape doublée, reprise portée sur le Naufragé (laboratoire non publié)

- Planche visuelle originale préalable et sculpture réelle sur la source Blender : relief local pour dégager les éclats ocre qui traversaient la surpièce, palette marine et doublure de lin. Pan long, capuche, sac et corde préservés. Même UV, indices, pivot identité, montage Spine et budget 672 triangles; aucun changement gameplay, froid, animation, hache ou pic.
- Studio comparatif porté et qualification native ; aucune affirmation navigateur/mobile.

## 0.1.122 · Naufragé, reprise sculptée et atlas original (laboratoire non publié)

- Nouvelle planche originale préalable, retouche localisée sur la source Blender skinnée, atlas original. Enveloppe, poids, UV, indices, nœuds et matrices de liaison exactement conservés, aucune modification du gait ou gameplay. Le héros historique est déjà un vrai Blender ; ce lot ne lui attribue pas rétroactivement une planche disparue.
- Studio CPU de trois vues et deux phases de pose de contrôle. Qualification native ; aucune affirmation de validation navigateur/mobile.

## 0.1.121 · Hache re-author, provenance artistique originale (laboratoire non publié)

- Nouvelle planche visuelle préalable, vraie source Blender éditable, atlas original, silhouette du silex lisible et poignée à deux accents teal. Nouveau GLB 464 triangles, même enveloppe, pivot et attache Grip_R ; garde de chargement et recettes, y compris Hache II, inchangées. Ancienne source conservée en archive.
- Qualification CPU du lot; aucune modification de gameplay et aucune affirmation de validation mobile réelle.

## 0.1.120 · Optiques maritimes Blender (laboratoire non publié)

- Les quatre pièces optiques physiques des amers historiques sont désormais des maillages Blender conçus sur planche originale préalable, avec atlas peint, mêmes matrices, couleurs distinctes et emprises. Buffers GLB et pixels exacts synchrones sans attente ni fausse balise. Écume lumineuse et terrain inchangés.
- Qualification CPU et audit de provenance séparé ; aucune affirmation de conformité artistique rétroactive ni de recette tactile cumulative.

## 0.1.119 · Ponton, stations, bac et cordages Blender authentiques (laboratoire non publié)

- Corde du treuil : vraie pièce Blender synchrone, UV et atlas exacts, mêmes ancrages et traction. Ponton historique : vrai GLB obligatoire pour accoster ou rembarquer, transport borné et retry ; retour natif Rivage et rendu Cloches préservés.
- Stations, bac et câble Goulet : vrais modèles uniquement, garde locale des gestes et du transit ancien, sauvegardes et copie protégées. Tether de 18 sections Blender, même courbe et budget contrôlé. Le bloc descendant attend aussi son vrai modèle ; retour vide et horloge distante inchangés.
- UI : gravures distinctes Potager II et Scierie II, annonce verbale du même état de couverture aux Fours, avec assertions clavier/tactile et plans historiques conservés. Source UI 13/13 qualifiée, [preuve cumul UI](docs/QA-CUMUL-TRANSPORT-119-UI-LAB.md).
- Sources indépendantes 4/4, 33/33 et 37/37 qualifiées ; cumul à vérifier avec les parcours réels avant toute publication. [Contrat de convergence](docs/QA-CUMUL-TRANSPORT-119-LAB.md).

## 0.1.118 · Cumul Blender et interface — candidat non publié

- Faune et ruines : garde locale avant danger, collision et lecture. Stèle et trio treuil/voile/caisse synchrones vrais Blender, jamais de proxy. Refuge naturel : transport normal transitoire, pause volontaire/délai conservés.
- Source corrigée 25/25 ciblés sur GitHub ; gardes et QA cumulative .117 préservées. [Contrat](docs/QA-CUMUL-DANGER-REFUGE-118-LAB.md).
- Regroupement des lots .114–.118 et du complément UI (Potager/Scierie I/II et miroir couverture Fours) : évite quatre promotions distinctes, pas un seul parcours supprimé silencieusement. 531 parcours, 700 natifs et 49 CI ; 13/13 ciblés UI/Fours, pilotes cumulatifs précédents et correction récif conservés. [Revue](docs/QA-REGROUPEMENT-118-UI-23DEC.md) et [preuve reparent](docs/QA-REPARENT-118-MAIN-23DEC.md). Le premier reparent gardait produit/test c97f081c ; PR118 a donné 496/531 verts et 35 échecs confirmés par retry. Cumul correctif en laboratoire, à requalifier de façon ciblée puis exhaustive ; aucune mise en ligne. La convergence .119 reste hors périmètre.

## 0.1.117 · Fours, ferrures et quai Rivage authentiques (jalon laboratoire historique, inclus dans le candidat .118 non publié)

- Fours et ferrures : vrais GLB, aucune structure de secours ni sabots artificiels ; garde locale avant dépense, collision, travail ou bénéfice thermique, réessai volontaire. Labels Fours seulement après découverte.
- Quai Rivage : vrais modules Blender uniquement, état explicite et gestes terrestres liés au quai suspendus s'il manque. Retour marin et accostage natif restent utilisables au vrai mouillage, sans fausse balise ni nouveau cap ; rayon de retour natif inchangé.
- Sources indépendantes 4/4 +4/4 ciblés ; cumul .116 et protections des carnets préservées. [Contrat](docs/QA-CUMUL-FOURS-QUAI-117-LAB.md). Qualification cumulative et publication non faites.

## 0.1.116 · Foyer, abri et voile authentiques (jalon laboratoire historique, inclus dans le candidat .118 non publié)

- Foyer : vrai Blender dédié ou vrai Rivage provisoire, pas de construction ni bénéfice thermique sans maillage disponible à proximité, réessai borné préserve carnets et coûts. Le feu/particules restent des effets.
- Abri et voile de choix historique : vraie armature et toile dédiées ou Rivage provisoires, garde couverture directe et indirecte du foyer ; choix gratuit et autres branches préservés (aucune dépense ou protection fictive), réessai.
- Source évaluée 25/25 en QA GitHub indépendante ; cumul .115 et gardes/UI historiques conservés. [Contrat](docs/QA-CUMUL-FOYER-TOIT-116-LAB.md). Pas de qualification cumulative navigateur ou publication.

- Stage 2 : carrelet/contrepoids sans secours procédural, disponibilité des deux GLB distincte et bloc porté préservé en attente ; gardes canot/héros/thermie intactes. Source seule 4/4 ciblés, [contrat cumul](docs/QA-CUMUL-CARRELET-116-LAB.md), recette cumul nécessaire.

## 0.1.115 · Canot authentique et ressources / amers synchrones Blender (jalon laboratoire historique, inclus dans le candidat .118 non publié)

- Canot : aucun corps ou aviron de secours procédural ; vrai modèle obligatoire avant embarquement et mouvement en mer, reprise saine automatique lorsque le transport réussit, sinon pause sûre, carnet préservé et réessai volontaire. Section locale décors et quai des Cloches conservée.
- Ressources et amers : quinze maillages exacts Rivage Blender accessibles dès le premier rendu, GLB réseau résiduel de dix-huit pièces conservées ; les trois anciens maillages du canot restent dans l'archive résiduelle mais ne sont pas branchés au bateau strict. Débris, entailles, cadre et verre des petits amers .113 conservés.
- Qualification séparée canot 8/8 et ressources-amers 18/18 ciblés ; cumul à qualifier, aucune mise en ligne. [Contrat du cumul](docs/QA-CUMUL-CANOT-RIVAGE-115-LAB.md).

## 0.1.114 · Secours honnêtes du Naufragé, hache, Mur I, potager et scierie (jalon laboratoire historique, inclus dans le candidat .118 non publié)

- Naufragé Blender obligatoire avant démarrage/reprise ; les carnets restent intacts si absent. Hache non remplacée par un faux outil : coupe/frappe/fabrication concernées suspendues, autres actions libres, retry réel.
- Mur I : reprise provisoire avec les vrais panneaux Rivage uniquement, sinon pause sûre ; potager/scierie : vrais maillages obligatoires avant pose et activité, pas de dépense en échec, conservation du lot et retour par retry.
- Cumul .113 intact ; quatre anciens scénarios de secours volontairement remplacés par leurs contrats plus stricts, cinq nouveaux nets. 500 parcours recensés (491 identités .113 inchangées). QA isolées 9/9 et 18/18 ; recette cumulative encore à faire. [Contrat et limites](docs/QA-CUMUL-SECOURS-114-LAB.md). Aucun changement de modèle ni preuve rétroactive de planche. Aucun déploiement.

## 0.1.113 · Poissons, optiques d'amers et débris du Rivage (publique vérifiée)

- Poissons de Veillemer : vrai modèle Blender corrigé au gabarit historique, neuf instances et matériau nocturne lisible, aucun changement de pêche/placement/état natif ni faux icosa de secours. Claie ou ponton masquent le banc comme avant.
- Amers : verre satiné Blender et cadre de lanterne Rivage existant, formes et pose des deux mouillages natives préservées, absence explicite lors d'un chargement ou refus ; retry borné et libération tardive. Aucune collision, source lumineuse de gameplay ou voie nouvelle.
- Rivage : traces de coupe et fragments d'ornement Blender chargés synchroniquement depuis les buffers exacts, pas de fausse entaille sur pin décoratif ou souche. Terrain et sauvegardes inchangés. Le résultat est une correction DA, pas une nouvelle mécanique ni une preuve de performance téléphone.
- Cumul .112 intact (Halle, quai Cloches, calcaire, pictogrammes, Aiguilles et ateliers). 654 tests moteur verts, build, 495 parcours recensés dont 491 historiques conservés, 19/19 ciblés Chromium cumulés sans retry. [Preuves, provenance et limites](docs/QA-CUMUL-DA-NORMAL-113-LAB.md). 0.1.113 publique vérifiée : PR117 et [production #217](https://github.com/FabienROSIER/Duskvarn/actions/runs/51300251888) 495/495 sans échec, skip ni flake, 654 natifs et 49 CI ; main 62bbfaff66c7ad6939853b342275c73653631b29 arbre 7b51dd7822141f73a68331221dde20fecc70a9eb. 75/75 fichiers Pages identiques au manifeste CI SHA256 95ae11f6a089b2c39c6bc4dec577a176b970707069fc8874a289d70ca0d9cf96, 2/2 smokes publics (amers nuit, poissons jour, 14,1 s, un worker zéro retry), [jouer](https://fabienrosier.github.io/Duskvarn/?v=62bbfaff), [preuves](docs/proofs/release-113-public/verify-public.log). Gardes de secours regroupées dans le candidat .118 non publié.

## 0.1.112 · Halle, quai des Cloches, calcaire et pictogrammes (publique vérifiée)

- Halle de la Cité : portique, fragments de ruines, quatre toits noyés et inlay de jardin sont de vrais maillages Blender dessinés avant modélisation. Les toits suivent les états natifs du caisson, du ponton et des terrasses ; le recouvrement flottant historique est traité sans modifier l'énigme, le relief, les appuis ni la constructibilité. [Preuves Halle](docs/QA-HALLE-BLENDER-LAB.md).
- Quai des Cloches : vrai quai de bois Blender adapté au mouillage, sans placer le tablier à travers la coque amarrée. Accoster et rembarquer restent natifs, aucun faux cube en attente. [Preuves Quai](docs/QA-QUAI-CLOCHES-BLENDER-LAB.md).
- Aiguilles et lame calcaire : deux vrais modèles Blender issus d'une planche originale (112 triangles, GLB 21 988 octets). Gabarits, positions, sol et collisions inchangés ; trois instances Aiguilles et une lame Cloches, budget historique respecté (9 980 triangles maximum sur 32 graines). [Preuves calcaire](docs/QA-CALCAIRE-BLENDER-LAB.md).
- Les trois nouveaux lots ont des statuts explicites si chargement/erreur, réessai volontaire à URL distincte, délai borné et libération des réponses tardives. Les modèles absents ne deviennent ni faux obstacles ni faux ouvrages ; aucune dépense, collision ou progression de carnet liée au décor passif.
- Pictogrammes : porte et caillebotis II ont de vraies silhouettes dans les plans ; Établi II et spécialisations II (hache, pic, veste) ont leurs illustrations propres. Les cartes du camp et rangs de ressources du casier sont illustrés avec libellés, focus et accessibilité conservés. Le mot Caillebotis reste entier sur bouton sélectionné en portrait ; aucune nouvelle recette ni coût. [Conception](docs/superpowers/specs/ui-pictos-design.md).
- Source cumulée laboratoire 05fb944db6535c06ce9b6539168fddf1a7c7925b, preuve scellée 6bcbe04c34fb373592fc981c9eea64dfc273c6b2 : 643 tests moteur, build, 491 parcours recensés dont 478 historiques, 19/19 ciblés Chromium cumulés sans retry. [Recette et limites](docs/QA-CUMUL-DA-UI-112-LAB.md). Cette préparation ne change que la version déclarée et la documentation : test de release vert, TypeScript/Vite vert, inventaire 491 strictement identique ; 72/72 fichiers dist recensés et seul index.html change (v0.1.112), 71 autres octets identiques au build testé. Aucun nouveau parcours Chromium à ce jalon. **Aucune mise en ligne** : reparent préparé sur main .111 fusionnée b3269acf, tree fb024a12 identique à la base qualifiée ; revue indépendante et PR de qualification exhaustive GitHub possibles en parallèle sans déploiement, la preuve Pages .111 a depuis été obtenue ; recette intégrale .112 verte puis contrôle des octets Pages .112 obligatoires. [Reparent et vérification](docs/QA-REPARENT-112-23DEC.md). Aucun téléphone physique testé.

- Correctif de recette PR115 : deux assertions historiques Atlas aux Cloches vérifient désormais l'intégralité du statut enrichi après montage réel quai/calcaire, sans découvrir l'île en mer ; 2/2 ciblés Chromium sans retry. 643 natifs, 49 CI, 491 identités conservées ; aucune modification du produit. [Diagnostic et preuve](docs/QA-CLOCHES-STATUT-112.md). 0.1.112 publique vérifiée : main c805e516361c96a7587b58ab0660798ae326dd64, PR116 et [production #215](https://github.com/FabienROSIER/Duskvarn/actions/runs/51291250345) 491/491, 73/73 fichiers Pages SHA exacts (manifest 03ae521831e337c500e6239cfeb200db81fe3970f82951c71fad0182f0a14f68), deux smokes sur Page réelle 2/2 en 1,3 min (lame Cloches et pictogrammes), [lien public](https://fabienrosier.github.io/Duskvarn/?v=c805e516). [Preuves public](docs/proofs/release-112-public/verify-public.log).

## 0.1.111 · Gestes Goulet et ateliers Blender (publique vérifiée)

- PR114 : recette navigateur 478/478 verte, sans échec, skip ni flake ; main fusionnée `b3269acf548d9c6d5ec4973d18b18debc97fa9c3` (tree `fb024a12d26829af1287dd257f46822db6a9856a` identique au candidat qualifié). [Production #212](https://github.com/FabienROSIER/Duskvarn/actions/runs/51275268968) terminée avec succès. **Publique et vérifiée** : 478/478 gate production, 68/68 fichiers Pages identiques aux SHA CI (manifest `2eff15eab3e7ea373c2e7c036697aa495f558c295811b34b50fc6f5c1f7d1a21`), deux smokes publics 2/2 (39,4 s, Établi II provisoire/réessai et levier natif). [Jouer à .111](https://fabienrosier.github.io/Duskvarn/?v=b3269acf).

- Établi I et casier : vrai mesh Blender sans proxy Clay ; Établi II distinct selon le palier global, caillebotis et aperçus issus des mêmes maillages. Aucun changement de recette, stock, empreinte, accès ou carnet. Modèle absent : garde ciblée et réessai ; I Blender provisoire explicitement annoncé pour un II existant. [Contrat et preuves](docs/QA-ATELIERS-BLENDER-LAB.md).

- Goulet/Aiguilles : levier auparavant enterré ancré au vrai relief, manivelle active distincte des bornes passives, cordage avant vrai choix et tablier réemployant le vrai modèle Blender Aulnaie. Gestes et carnet natifs conservés, indication locale chargement/défaut et retry. 620 moteur sur lot séparé, 9/9 ciblés + cadrage 1/1 et DA GO ; [preuves](docs/QA-GESTES-GOULET-LAB.md).
- Cumul initial sur arbre exact candidat .110, puis reparenté sur .110 main fusionnée db25a0ba (arbre d423b41c), désormais publiée et vérifiée. Correction CI de routage préservée intégralement, 49 garde-fous Python. Nouvelle recette .111 exhaustive obligatoire ; pas de PR avant revue du candidat, aucun déploiement direct.

- Recette caméra : supprime la course entre la visibilité d’une notice et la mesure de sa boîte dans Playwright, sans changer le jeu ni retirer d’assertion. 3/3 scénarios ciblés sans retry à 320/640/844 px. [Incident et preuve](docs/QA-CAMERA-NOTICE-111.md).

- PR113 : six parcours rouges par attente de la garde atelier/casier nouvelle. Synchronisation sur le vrai chargement et rafraîchissement contrôlé de l’horloge de test, aucune assertion historique ni logique de jeu changée. [Diagnostic](docs/QA-ATELIERS-ATTENTE-111.md). Nouvelle recette complète obligatoire.

## 0.1.110 · Aulnaie, construction et politique CI (publiée et vérifiée)

- [Version Pages vérifiée](https://fabienrosier.github.io/Duskvarn/?v=db25a0ba), commit `db25a0ba0e7dffc4c177a5cc6cb626ad7bbde13a`, [recette intégrale #51176798862](https://github.com/FabienROSIER/Duskvarn/actions/runs/51176798862) : 614 moteur, 471 parcours et 49 garde-fous CI. 64/64 fichiers Pages conformes, manifeste SHA-256 `b1417afaced80b38013f5c0e4b7b927e35436ea8447986099164908f5bfdd7e8` ; deux parcours tactiles sur les octets publics, en émulation.

- Mur II : vrai modèle Blender renforcé en X et ligature, dérivé du Mur I original, même pose et appuis natifs ; le Mur I Blender historique reste intact. Porte : vrais jambages et battant à pivot de charnière local, ouverture/fermeture 0/90° synchronisées exactement avec le moteur, sans animation trompeuse. Aperçu porte avec le véritable maillage, coûts, stock, collisions, protection du vent et carnets inchangés. [Preuves et limites](experiments/da-construction-integration/VERDICT.md).
- Modèle manquant : refus avant toute dépense nouvelle de porte ou renfort ; Mur II ancien peut afficher temporairement le vrai Mur I (empreinte identique), explicitement signalé dans Pause. Pas de porte procédurale : garde ciblée avant une collision invisible, export/retour, réessai volontaire à URL distincte et délai 12 s. Aucun changement de format ni de moteur ; source et recette isolées conservées ; qualification cumulative requise.
- Aulnaie/Veillemer : vrais modèles Blender de la digue dans ses deux positions, claie relevée/couchée et ponton, empreintes et états natifs conservés, sans géométrie de secours fictive. Repère local persistant si chargement/erreur, retry borné, aucune autre action modifiée. Recette isolée 608 moteur et 8 Chromium ciblés, revue DA GO. [Preuves](docs/QA-AULNAIE-BLENDER-LAB.md).

### Politique CI conditionnelle (première adoption : recette entière obligatoire)

- Shadow post-fusion #51150851628 réussi : 442 parcours, 57 fichiers scellés, contrôle moteur et inventaire indépendants ; aucune permission Pages. Adaptation production avec relecture de l’archive, preuve stricte ou recette complète, première adoption en fallback obligatoire. 48/48 tests Python, 604/604 moteur, build .109, inventaire 460/163 ; revue GO PR CI uniquement. [Détails](docs/QA-CI-PROMOTION.md).
- La .108 est réellement publique depuis le 22/12/2026 : run #51139392829 complet, 588 moteur, 450 parcours, 58/58 fichiers Pages exacts et 2 parcours tactiles sur les octets publics. La .109 reste en recette PR110 au moment du scellement initial .110, pas encore fusionnée ni publiée. Prérequis atteint le 22/12/2026 à 21 h 55 : .109 publique, run #51158749545 vert (604 moteur, 460 parcours, 61/61 fichiers Pages exacts et deux smoke publics) ; arbre de base exact. Tests, scripts et workflow modifiés : la voie courte ne s’applique jamais à cette première adoption.

## 0.1.109 · Direction artistique : Cité et Bête de lisière (candidat non publié)

- Quatre objets de la Cité remplacés par leurs vrais meshes Blender originaux (caisson, anneau et socle, muret, treuil), avec planches préalables, scripts et source conservés. Appuis, collisions, coûts, actions et carnets inchangés. Statut prêt après montage réel, erreur locale et réessai, aucun faux objet de secours. [Recette Cité](docs/QA-CITE-BLENDER-109.md) : 6/6 Chromium ciblés, revue DA portrait/paysage.
- Bête de lisière : vrai modèle Blender conçu sur planche originale ; collerette liée à avertissement natif et mandibules sur vrai impact uniquement. La fibre co-localisée est rabattue visuellement quand la créature est visible ; aucun déplacement, coût, IA ou stock modifié. Modèle absent près du danger : pause de sécurité locale, réessai, export et retour à l’accueil, reprise volontaire. [Recette Lisière](experiments/da-lisiere-integration/VERDICT.md) : 5/5 Chromium ciblés, revue DA.
- Transport GLB suspendu : délai 12 s, réessai volontaire à URL distincte et réponse ancienne libérée, pour Cité et Lisière. Deux vrais parcours cumulatifs suspendus/retry réussis, anciens carnets et garde danger inchangés.
- Cumul des deux lots sur la base .108 exacte fusionnée `182b8f91` / arbre `763cd140`, dont la publication Pages a depuis été vérifiée. Aucun changement de terrain, économie, cadence ennemie ou format de sauvegarde. Recette CI globale, revue indépendante du cumul et vérification Pages nécessaires avant promotion .109. Émulation uniquement, pas de test sur téléphone physique ni promesse de FPS.
- Direction artistique progressive : ces cinq familles/objets n'impliquent pas que tout le jeu est déjà Blender. Halle, toits noyés/jardins décoratifs, digues/claie/tablier et leviers Goulet, banc de poissons et certains objets Cloches restent à traiter. Plusieurs modèles déjà Blender ont des sources retrouvées mais leur preuve de planche originale préalable reste incomplète. [Inventaire DA](art/da-public-2212/INVENTAIRE-PUBLIC-108.md).

## 0.1.108 · pistes des Cloches (publiée et vérifiée)

- Préparation de la recette parallèle GitHub : build unique scellé, trois machines standard (une tâche navigateur chacune), vérification de l’intégralité des parcours puis préparation des mêmes fichiers Pages. Sept fichiers de recette restaurés à l’identique, sans changement du jeu. Pilote isolé .106 : 442/442 en 33 min 36 s ; recette distante .108 : run #51139392829 complet, publication vérifiée (588 moteur, 450 parcours, 58/58 fichiers Pages et deux gestes publics). Après reconstruction : 27/27 garde-fous, 588/588 moteur et 57 fichiers de build identiques au candidat UX, 450 parcours recensés. [Recette](docs/QA-CI-PARALLELE.md).
- Une piste facultative dans l’Atlas indique la passe au sud du Goulet après la Cité, puis un ancien atelier à l’ouest du quai des Cloches après leur premier débarquement. Aucun marqueur, recette ou destination révélé avant découverte ; pas de nouvelle obligation, modification de cap, contrôle, terrain ou sauvegarde. [Recette](docs/QA-PISTE-ATLAS-CLOCHES.md).
- Au four encore sans préparation, « Four · prépare le fer tordu au sol. » précise le geste et l’objet plutôt que « un fer au tas », mal compris en petit format. Action, refus, état, coût et étapes suivants conservés. [Recette](docs/QA-FOUR-HINT.md).
- **Limites :** deux essais neutres .106 : le 42 n’a pas découvert les Fours après la Cité, le 233 au quai a spontanément forgé puis gardé une paire et regagné le Goulet mais n’a pas construit de mur (matériaux et besoin non établis). Aucun usage durable ni raison de revenir démontrés ; pas de durée extrapolée. Pas de téléphone physique. Revue et fusion sur la .107 publiée réalisées ; recette de production et fichiers Pages vérifiés depuis. Reconstitution du petit lot après indisponibilité du volume cloud, depuis l’arbre exact de .107 ; l’identité de l’ancien arbre privé .108 n’est pas revendiquée. Recette fraîche : 588/588 moteur et build, 450 parcours recensés (443 anciens +7, aucun doublon/omission), 7/7 Chromium ciblés sans retry.

## 0.1.107 · clarifications Cité (version Pages vérifiée au début du cumul .109)

- Avant déliaison, un appui visible mais inactif explique que le caisson est encore lié au treuil. Agir reste grisé ; aucune portée, action, ressource ou condition de progression ne change.
- Après déliaison, l'aide situe le muret bas au bout du même quai que l'anneau, sans révéler le choix. Un nouvel essai neutre en 844×390 émulé, même carnet B233 que l'échec précédent, réussit les deux appuis et construit puis sème après fixation.
- La confirmation définitive conserve ses conséquences ; le titre et la notification distinguent désormais « Ouvrage de la Cité achevé » de la fin de partie. Le jeu reste libre, la véritable ligne rouge multi-îles reste à concevoir.
- Aucun changement du folio : les relais en paysage court sont accessibles par balayage tactile naturel (80 px de défilement, retour à Fermer).

[Recette laboratoire](docs/QA-MURET-INDICE-LAB.md) : 580/580 moteur, build, 5 contrôles Chromium ciblés verts au fil des deux derniers lots dont les deux vraies fixations, les deux appuis et le folio. Comparatif de 36 états contre e614873 strictement identiques ; ni migration ni changement de terrain ou d'action. Cumul greffé sur l’arbre de la 0.1.106 publiée : 580/580 moteur, build, 16/16 Chromium ciblés sans retry et 36/36 checkpoints identiques à cette base. Les 442 cas de la version précédente restent tous dans les 443 scénarios (nouveau test de balayage folio). Revue et recette GitHub complète restent nécessaires avant publication.

## 0.1.106 · Arpenteurs et Fours des Cloches (publié le 22 décembre 2026)

- Retours joueur du 22/12 : surfaces de bois corrigées sans changer la marche, pontons actifs mieux repérés par une vraie lanterne, tours côtiers du Rivage et du Goulet ouverts. Indices locaux distinguant essai et fixation définitive et effet réel de la digue/claie. [Recette et limites](docs/RETOURS-FABIEN-22-12.md). 576 tests moteur, build ; 68 voisins puis 31 parcours de cumul verts, et 17 scénarios ciblés RC couverts (16/17 puis reprise 4/4 après espacement des gestes émulés, même produit). Navigation réelle et reprise validées ; GitHub et mise en ligne validés sur l’arbre exact : production #199, 576/576 moteur, 442/442 Chromium, 58/58 fichiers Pages attestés (`7e1c24de`).

> Version 0.1.106 publiée : aide locale des ouvrages du Goulet et revue des retours. L’anneau en cuivre près du treuil est maintenant identifiable sans indiquer la solution du caisson.

- À quai en paysage court souris/clavier, les indications et le choix de la voile ne recouvrent plus Embarquer. [Recette](docs/QA-QUAI-PAYSAGE.md).
- La proue du canot est repeinte en crème, sans modifier la géométrie Blender ni les commandes. Une vraie butée côtière maintenue invite à reculer puis longer le bord. [Recette](docs/QA-BUTEE-COTE.md).
- Le carrelet cassé distingue le bloc de la réserve haute et le défilé bas vers la Cité, via une aide locale et un folio facultatif. Aucune découverte forcée. [Preuves](docs/QA-DEFILE-LIBRE.md).
- Apprendre l'arpentage aux Cloches, tracer, réorienter ou effacer des repères physiques persistants et aligner un vrai ouvrage sur ces traits. Le coût et les appuis natifs sont conservés. [Preuves](docs/QA-ARPENTEUR.md).
- Les Fours proposent une seconde activité facultative : récupérer du fer et du bois, préparer, chauffer, former une paire de sabots. Choisir de restaurer un ancien abri ou emporter les paires pour poser certains murs sur de vrais appuis en pente. Compétence durable, démontage restituant la paire, modèles et textures Blender. [Recette](docs/QA-FOURS.md).
- Les anciens carnets restent lisibles. v8 après véritable apprentissage de la craie, v9 après un premier geste de forge ; deux copies divergentes sont gardées sans reprise ni réécriture automatique. Exporter chacune ou la copier dans un emplacement libre.
- L'Atlas laisse choisir le quai connu, Cloches ou Goulet, comme repère temporaire en mer. Près d'un obstacle, les indications de barre expliquent le pivot sans flèche traversant la côte ; froideur, vraie roche et accostage prioritaires. [Recette](docs/QA-CAP-CLOCHES.md).
- La véritable rive du Goulet, son quai et ses lanternes sont visibles en mer à portée de caméra lors du retour des Cloches, sans changer navigation ou collision. [Recette](docs/QA-RIVE-CLOCHES.md).
- L'inventaire affiché en excursion reflète désormais le vrai gain de bois au ramassage et sa dépense au four.

- Retours du 22/12 : les notices de récolte/réussite sont plus longues (9 à 18 s) ; dernier historique relisible dans Pause. Sur la halle en portrait compact, la notice laisse le personnage et les vrais appuis visibles, sans changer sa durée. [Preuve](docs/QA-HALLE-NOTICE.md).

**Validation du lot initial :** 551 tests moteur, build et revue indépendante, recette ciblée des Fours, cap, côte, HUD (RED 2/2 puis GREEN 2/2). Le même testeur, après un essai préalable sans accostage, a retrouvé l'île en 2 min 55, fabriqué puis choisi de restaurer l'abri sans solution fournie (5 min 23 au total). Pas d'essai physique ni de durée de partie extrapolée. Recette cumulée et CI complète réalisées au run #199.

## 0.1.105 · Routes libres de l’archipel (publié le 22 décembre 2026)

- En portrait, les huit plans initiaux tiennent sur deux rangées : l’aide de construction réapparaît sans réduire le texte ou masquer la zone de pose.

- Aux abords des Cloches, si la coque bute réellement et qu’on continue de ramer, un message invite momentanément à longer le bord au lieu d’indiquer le quai à travers la roche. La manœuvre et les collisions ne changent pas.

- « Prendre la passe » engage l’excursion sans changer la pose du canot. Traverser l’eau sans choisir ce geste laisse disponibles les mouillages historiques de l’Aulnaie, de la Cité et du Goulet.

- Le souffle des Cloches peut venir de l’est ou de l’ouest selon le jour et la graine. Il influe sur la rame près de l’aiguille sans fermer une passe, et ne change pas au milieu d’une excursion ou à la reprise.

- On peut accoster aux Cloches au sud du Goulet, reprendre sa partie en mer ou sur le nouveau quai, et revenir au Goulet. L’Atlas révèle l’île après le premier vrai accostage, jamais pendant la première traversée. Cette excursion utilise un carnet que les anciennes versions protègent en refusant de le reprendre.

- À la première arrivée au Goulet, le bac hors service ne dirige plus vers une réserve intacte et inconnue. Le panneau revient si la réserve est connue ou déjà entamée ; la réparation, le transport et les gestes du canot restent accessibles. Le bouton « Passe » reste compact sur la cale et n’empiète pas sur les commandes de caméra en petit portrait.

- Au bord bas du plateau du Goulet, une aide locale distingue le défilé vers l’est du vestige sur la crête. Aucun cap, aucune quête ni découverte forcée.

- Les marques des pins récoltables restent visibles sans empêcher le chargement du décor Blender du Rivage.

- Un carnet qui exige une fonctionnalité d’une version plus récente n’est plus repris, remplacé ou importé par erreur. Les autres emplacements restent jouables.

- Du belvédère, un faîte et sa cheminée dépassent de l’eau avant même de choisir Observer. Ce repère de décor ne change ni les passages ni le carnet.

- Aux Aiguilles, la bifurcation nomme brièvement les deux accès à la halle. Au quai, un anneau et un muret brisé distinguent les deux appuis, dont l’usage est annoncé avant de déplacer le caisson. Aucun changement de carnet.

- L’Établi II débloque un caillebotis marchable (3 bois, 1 pierre). Il ralentit le froid humide d’un quart sur les lattes mais ne crée ni toit ni feu abrité.

- Au nord-ouest du Goulet, une boucle facultative monte sur le calcaire des Cloches creuses et redescend par un replat. Les grains en suspension indiquent le souffle sans son ni mouvement obligatoire.

- Avec un établi à portée, 4 planches, 2 cordes et 5 pierres permettent d’apprendre le palier Établi II. Chaque nouvelle recette indique son propre prix.
- La hache et le pic II récoltent une unité supplémentaire sur les pins ou gisements ordinaires renouvelables. La réserve unique de basalte n’est pas concernée. La veste II réduit davantage le froid sous la pluie sans remplacer le toit ni le feu.
- Les achats de niveau II sont conservés dans le même carnet ; les anciens carnets ne changent pas en l’absence d’achat. Achat et reprise vérifiés en Chromium tactile 320×480.
- Au sud du Goulet, une rive basse et ses langues de terre ouvrent un premier accès à l’Aulnaie. Une manivelle oriente la digue vers l’oseraie ou la mare ; une seule rive est accessible à pied à la fois. Le choix est sauvegardé et ne bloque pas la quête centrale. La claie libère le banc de Veillemer et laisse un passage sec vers l’oseraie, même avec la digue tournée vers la mare. On peut aussi amarrer la claie comme ponton : le canot peut y accoster après un trajet réel et repartir dans la même sauvegarde. Les deux solutions sont distinctes et facultatives.

- Au Goulet, la corniche et le pont de service donnent accès à la terrasse des Aiguilles, d’où les toits noyés deviennent visibles. Le pont abaissé est sauvegardé.
- La Cité rejoint les toits et le pont de service par deux entrées à pied. À la halle, le même caisson peut devenir un ponton accostable ou assécher de vraies terrasses constructibles. La fixation est confirmée, la partie continue et le carnet conserve l’ouvrage. Le trajet historique Rivage–Goulet reste possible.

- Un mur en place peut être renforcé depuis Fabrication → Camp, près d’un établi, pour 2 planches et 1 corde. Le mur II interrompt un Fend-Sel qui charge contre lui ; la pose et le stock des autres ouvrages ne changent pas. Validation moteur et achat puis reprise en Chromium tactile 320×480.

- Le bouton Agir ne s’allume que lorsqu’un geste est possible. Les messages qui expliquent un refus restent accessibles.
- La Patelle annonce clairement sa défaite. Si on frappe près de sa coquille après avoir repris la partie, le jeu confirme qu’elle est déjà vaincue.
- Les coups reçus et portés donnent des retours distincts. La vibration dépend du navigateur et respecte le réglage de mouvement réduit.
- Le Fend-Sel peut revenir après la première aube, avec des nuits de répit et sans apparition au refuge ni en mer.
- Le carrelet accepte une seconde pêche : relâcher la prise au levier libère le filet sans consommer le soin. Un anneau rend le contrepoids plus visible au sol et au bac, où il est relevé pour éviter d’être masqué ; la pulsation est désactivée en mouvement réduit.
- La surface d’eau ne traverse plus l’intérieur de la coque. Des reflets légèrement plus marqués et une foulée raccourcie lors des demi-tours sont intégrés.
- Depuis Pause, Retour à l’accueil retrouve le carnet actif et les autres sauvegardes. Une partie dont le carnet a changé ailleurs reste ouverte.
- Fibres, baies et certains pins et gisements ordinaires repoussent après du temps joué. Les ouvrages retardent la repousse ; le basalte de la réserve ne repousse pas. Les pins exploitables portent deux marques claires.
- Une porte de camp est constructible près d’un établi. Le vantail s’ouvre des deux côtés et refuse de se fermer sur le joueur. Son état est sauvegardé. Contrôles de pose validés dans le cumul.
- Une Bête de lisière défend sa touffe le jour, loin des passages usuels. Sa collerette prévient avant le contact ; contourner le lieu ou la repousser suffit. Pas de butin ni de quête imposée.
- La recette GitHub de production du 22/12 a validé 492 tests moteur et 391 parcours Chromium, sans échec, puis le déploiement. SHA public `c65e1060307badb1724a0c527f65aaa3f201511a`, [jeu](https://fabienrosier.github.io/Duskvarn/?v=c65e1060), 56 fichiers contrôlés et 26 parcours rejoués sur les octets publics. Le ressenti et les performances sur un téléphone physique restent à vérifier.

## 0.1.104 · Appuis et visibilité sous la toile (publié le 21 décembre 2026)

- Au Goulet, une palissade doit reposer sur ses deux appuis réels avant la pose. L’aperçu indique de pivoter ou de déplacer la paroi si un pied flotte ; le refus ne consomme rien.
- Les palissades déjà construites restent en place, avec leur protection. La grille de pose et les sauvegardes ne changent pas.
- Au Goulet, une toile devient translucide si elle masque le joueur qui porte le contrepoids. De côté, après avoir posé le bloc ou en mode construction, le comportement habituel est conservé. Le tissu protège toujours de la pluie.

## 0.1.103 · Choisir son camp et ses gestes (candidat)

- Le carnet Camp ne liste que les casiers accessibles sur la rive actuelle. Les installations connues de l’autre rive restent visibles dans l’Archipel.
- Le comparateur replié affiche « Passe · Large » ou « Passe · Chenal », y compris après réouverture de la partie.
- Un premier feu allumé sous abri compte comme un camp prêt, même sans hache. En quittant l’abri, les conseils habituels reviennent ; le départ en mer attend toujours la première aube réelle.
- Si plusieurs ateliers ont un lot prêt, le geste privilégie celui que le sac peut recevoir. À résultat égal, la station la plus proche reste prioritaire. Aucun prélèvement n’est automatique.

## 0.1.102 · Bâtir, récolter ou repartir (candidat)

- Au Goulet, une ligne signale que le foyer peut utiliser les pierres directement dans le bac. Elle disparaît si cette pose n’est pas à portée ou finançable ; la récupération manuelle reste disponible.
- Au Rivage, le rappel de scierie ne paraît que lorsque les planches sont vraiment retirables près du quai. Les caisses, le froid et les menaces passent avant. On peut récolter ou reprendre la mer sans détour obligatoire.
- Le camp abrité ne perd plus son rôle après le premier voyage. Le repère de la stèle revient en quittant l’abri ; un lot mûr reste signalé. Les stocks, les recettes et les sauvegardes ne changent pas.

## 0.1.101 · Ouvrir la voie du Goulet

- Au mouillage du Goulet Noir, « Soulever le bloc » apparaît à portée d’un contrepoids posé. « Rembarquer » reste disponible, y compris sur E, pour repartir sans le bloc.
- Un contrepoids laissé au quai dans une sauvegarde existante peut également être soulevé. Après la première aube réelle, le Goulet devient accessible sans hache ni stèle ; on peut pêcher à la main. Le repère ne suggère plus de ligne directe à travers le récif. Les nouveaux états divergents restent protégés contre l’écriture des anciennes versions.

## 0.1.100 · Indiquer sans tracer la route

- Au Rivage, à la sortie du refuge, le jeu situe la stèle derrière le rocher lorsque suivre la flèche ferait rentrer dans le camp. Depuis les flancs et plus loin, le repère habituel reste disponible.
- Quand le repère indique une autre ressource, le bouton de récolte nomme celle qu’il ramasse réellement. Les commandes, les possibilités de culture et les sauvegardes ne changent pas.

## 0.1.99 · Comprendre le pare-vent

- Au Goulet, une palissade bien orientée freine le refroidissement sans exiger d’avoir étudié le vestige. Le vestige explique toujours le placement.
- « Vent freiné » ne s’affiche que du côté protégé. Le relief reste « Sous le vent », le toit abrite de la pluie et l’alerte de froid conserve la priorité. Aucun changement de sauvegarde.

## 0.1.98 · Une heure, pas un ordre

- La première nuit affiche « Aube dans… » plutôt qu’une consigne d’attendre. Le temps, le repli contre le froid, les avertissements de danger et la veille au feu restent inchangés.

## 0.1.97 · Un projet à portée

- Au Rivage après l’aube, un lot prêt que le sac peut recevoir passe avant la flèche vers la stèle ou le canot. Le repère revient si on s’éloigne ou qu’on récolte. L’alerte de froid et les signaux du Fend-Sel ne sont pas remplacés ; les ouvrages, les stocks et les carnets ne changent pas.

## 0.1.96 · Habiter son camp

- Après la première aube, un camp réellement couvert et chauffé au Rivage n’insiste plus pour trouver la stèle ou prendre le canot. Les repères reviennent en sortant du couvert et les interactions proches restent disponibles.
- Un foyer abrité permet d’attendre la fin de la pluie après la première aube, même sans passage au Goulet. La première veille, les dangers et le déroulement du temps ne changent pas.

## 0.1.95 · Laisser le bac revenir à vide

- Le suivi teste la remontée réelle du bac après retrait : le panneau l’annonce, puis le confirme prêt sans retirer ni dupliquer de pierre. L’objectif du Goulet reste libre pendant la remontée à vide. Aucun changement de commande, de stock ou de sauvegarde.

## 0.1.94 · Se mettre à l’abri en débarquant

- Au quai du Rivage, après un passage au Goulet et lorsque la pluie expose au froid, le conseil de repli ne suggère plus de repartir en même temps. Le canot et le choix de passe restent utilisables.

## 0.1.93 · À couvert, avant les soins

- Le carnet Survie distingue le froid qui fait perdre de la vie d’un foyer qui la rend réellement. Avis contextuel dans le pied existant ; les soins, les coûts et la météo ne changent pas.

## 0.1.92 · Une planche à la main

- Si seule une planche manque pour le pic, sa fiche indique où la tailler à la main lorsque le bois et la hache sont disponibles. La scierie reste une option pour préparer plusieurs planches, pas une étape obligatoire. Les coûts, recettes et délais restent inchangés.

## 0.1.91 · Bivouac sans détour

- Le jeu reconnaît un feu réellement abrité sous roche ou sous un toit et ne pointe plus vers la voile si le camp est prêt. Le treuil reste accessible, sans changement de règles.
- Sous la pluie, le jeu distingue être au sec d’avoir un foyer allumé. Le cap d’urgence n’incite plus à retourner vers le treuil quand le joueur cherche un repli.
- Première aube, stèle, départ en canot et format de sauvegarde inchangés.

## 0.1.90 · Le Goulet à ton rythme

- À l’arrivée comme après la pêche, le jeu ne fixe plus la réserve de basalte comme destination. Le plateau, le vestige et le retour restent accessibles sans récolter.
- La cale nomme le geste de retour. Le guidage reste prioritaire pour un repli au chaud ou une charge déjà engagée ; les gestes de récolte restent lisibles à portée.
- La stèle et les conditions du premier départ ne changent pas. Les parcours comparés réécrivent les mêmes octets de sauvegarde.

## 0.1.89 · Le contrepoids du filet

- Au premier soulèvement, un seul avis indique à quoi sert le bloc et comment l’acheminer. Il propose le câble seulement si le bac est libre et qu’une corde est disponible. La carte, les coûts et les sauvegardes ne changent pas.

## 0.1.88 · Un cap commun

- Le comparateur, le guidage et l’atlas partagent la définition du trajet Rivage–Goulet dans les deux sens. Aucun changement de route, de coût ni de sauvegarde.

## 0.1.87 · Les ouvrages des deux rives

- La simulation et le carnet utilisent la même règle pour rattacher un ouvrage à sa rive. Les anciennes constructions, les trajets et le format des sauvegardes ne changent pas. Trois carnets historiques sont rejoués dans les tests.

## 0.1.86 · Carnets préservés

- Si un carnet ou son secours vient d’une version plus récente du jeu, son emplacement est protégé : aucun remplacement silencieux par l’ancien secours ni effacement. Les autres carnets restent accessibles. Le format d’enregistrement actuel ne change pas.

## 0.1.85 · Sous le vent du récif

- En canot sous la pluie, les crêtes d’écume s’atténuent derrière le récif. L’eau indique où le relief coupe les embruns. Les bouées, les commandes, les distances et la protection réelle ne changent pas. Par temps sec, l’eau garde son apparence.

## 0.1.84 · Préparer le retour

- Au départ du Rivage, le quai suggère un toit et un feu pour le retour, sans empêcher de partir. Si un vrai foyer abrité est directement accessible près du quai d’arrivée, le comparateur le signale. Les routes, les estimations de froid et la météo ne changent pas.
- Dans le carnet, le poisson de carrelet a sa propre icône, distincte des baies.

## 0.1.83 · Le carrelet du Goulet

- Le bloc qui répare le filet est unique : il ne rentre pas dans le sac. Descends-le à bras gratuitement, ou sangle-le au bac avec une corde. Le bac reste utile à ce chantier même après avoir vidé la réserve de pierres.
- Du ponton, abaisse le filet puis relève-le au passage du banc. Une seule prise peut être gardée ; braisée au feu, elle rend jusqu’à 22 points de vie, sans ingrédient supplémentaire.
- Sur écran tactile, finir un déplacement au joystick n’empêche plus l’appui suivant sur le bouton d’action ; un glissement hors du bouton ne prend ni ne pose le bloc.

## 0.1.82 · La crête des veilleuses

- Au-dessus du plateau du Goulet, une Patelle défend un vestige. Sa coque se redresse avant un souffle frontal : esquive sur le côté, contours-la ou combats-la.
- L’ancien pare-vent enseigne comment une palissade bien orientée ralentit le refroidissement au Goulet. Le vestige reste accessible sans combat et sa lecture est conservée dans le carnet.

## 0.1.81 · Les productions au bout du geste

- Auprès d’une scierie ou d’un potager prêt, le bouton d’action retire directement le lot. Il garde d’abord les interactions de traversée et de récolte naturelle. Quantités, temps de production et coût inchangés.

## 0.1.80 · Le départ du bac

- Une fois le câble réparé, envoie le basalte directement depuis la réserve haute. Le portage à la main et la manivelle basse restent possibles. Le bac attend au ponton, sans créditer automatiquement le sac.

## 0.1.79 · Le premier repère de l’aube
- Au lendemain de la première nuit, l’objectif nomme la stèle des ruines plutôt qu’une direction cardinale. Le repère reste orienté par rapport à la caméra et la carte ne dévoile pas les ruines à l’avance.

## 0.1.78 · La voile s’appuie sur la roche
- Le premier abri réutilise la toile du treuil en avancée au refuge. Elle ne traverse plus la dalle et l’entrée reste lisible. Le toit construit et la protection à la pluie ne changent pas.

## 0.1.77 · Ce qui reste au Goulet
- Au moment de rembarquer, le comparateur indique les pierres encore dans le bac si le panneau du câble n’est plus visible. La traversée reste libre ; la réserve non chargée ne compte pas.

## 0.1.76 · Les ingrédients sont au camp
- Quand un casier proche contient tous les ingrédients manquants, la recette propose « Voir le casier » et pointe vers « Retirer ». Rien ne quitte le casier sans une action du joueur.

## 0.1.75 · La cape doublée se porte
- La cape fabriquée devient visible sur le Naufragé, à pied et en canot. Le vêtement d’origine reste disponible si le modèle ne charge pas ; sa protection thermique est inchangée.

## 0.1.74 · Le repli avant le treuil
- Sous le premier orage, le froid est prioritaire : le jeu n’indique plus une direction opposée au repli. La carte ne révèle pas l’abri avant sa découverte. Quand le joueur se réchauffe, le cap du treuil revient.

## 0.1.73 · Miner avec le pic
- Le pic apparaît dans la main au moment de miner, avec un geste distinct de la hache et le bouton « Miner ». Sans pic, le ramassage ne change pas. Si le modèle ne charge pas, la récolte fonctionne toujours.

## 0.1.72 · Reprendre sur un autre navigateur
- Depuis l’accueil, « Mes sauvegardes » importe un carnet exporté sans démarrer de partie provisoire. Seul un emplacement libre est utilisé. Si le navigateur refuse l’écriture, la partie ouverte est conservée et l’import n’est pas annoncé comme réussi.

## 0.1.71 · Un foyer vraiment allumé
- Sous la pluie, le jeu prévient quand le foyer posé doit être abrité. La notice, les flammes et la chaleur suivent la même règle, sans changer les coûts ni la portée du foyer.

## 0.1.70 · Le repli à couvert
- Une fois sous roche, l’objectif reconnaît l’abri naturel. À la sortie, le conseil de repli revient. La première nuit et les alertes restent prioritaires.

## 0.1.69 · Reconnaître la réserve haute
- Le basalte a sa propre silhouette autour du mât du Goulet, sans changer l’endroit où ramasser les pierres. Le modèle de secours reste disponible.

## 0.1.68 · Ne pas réparer à vide
- Le Goulet ne propose plus d’installer le câble après la dernière récolte. Une charge déjà en route reste récupérable à la cale.

## 0.1.67 · Mieux voir le quai
- En portrait sur un écran court, le comparateur des passes masque moins le quai, sans modifier la taille utile des boutons, les estimations ni la navigation.

## 0.1.66 · Savoir ce que l’on garde
- Au réveil après un décès, le jeu indique si des ressources du sac ont été perdues et rappelle que les outils restent acquis. La pénalité et la reprise ne changent pas.

## 0.1.65 · Garder sa récolte
- La hache vérifie le souffle nécessaire avant de couper. Le refus ne retire ni bois ni souffle ; une coupe réussie reste dans le carnet après rechargement.

## 0.1.64 · Reconnaître le foyer déjà sous la toile
- En tendant la toile du refuge, le feu déjà protégé est confirmé. Sans foyer couvert, le conseil d’en poser un reste affiché.

## 0.1.63 · Tenir jusqu’à l’aube
- Pendant la première nuit, le repère ne suggère plus de quitter le feu pour rejoindre le treuil. Le treuil reste accessible et les avertissements de danger sont inchangés.

## 0.1.62 · Trouver de quoi fabriquer la hache
- Le repère indique le prochain matériau manquant même si tu peux encore récolter un matériau déjà suffisant. Le bouton garde sa vraie action de récolte.

## 0.1.61 · Garder son plan, éviter un détour
- En tactile paysage, les flèches permettent de tourner la caméra pendant la pose sans changer la cible ni l’angle du plan.
- À la cale, ne conseille plus de remettre le câble en service si tout le basalte a déjà été pris. Un bac déjà monté reste utilisable.

## 0.1.60 · Rester ou rentrer
- Au Goulet, une réserve entamée indique les pierres encore disponibles tant que tu es à portée. Tu peux repartir sans l’épuiser ; le cap de la cale revient dès que tu t’éloignes. L’abri garde la priorité par grand froid.

## 0.1.59 · Trouver le plan de l’établi
- Depuis l’onglet Établi, affiche le coût et les matériaux manquants si aucun établi n’est sur la rive. Le raccourci ouvre seulement l’aperçu : tu confirmes la pose séparément.

## 0.1.58 · Trouver le mouillage
- Le cap du canot nomme le bon mouillage dès que la dernière bouée est derrière, à l’aller comme au retour sur les deux passes. La carte et le pilotage restent inchangés.

## 0.1.57 · Repérer la charge du Fend-Sel

- Indique de quel côté charge le Fend-Sel, même lorsqu’il est caché sous les commandes. Le repère suit la caméra et laisse la priorité à la protection par la palissade.

## 0.1.56 · Se protéger de l’orage
- Avant l’aube, si la pluie refroidit le survivant, la boussole peut montrer un refuge sous roche qu’il connaît déjà et qu’il peut rejoindre directement. Le cap s’efface dès qu’il est à couvert ; l’objectif principal et la carte ne changent pas.

## 0.1.55 · Préserver son carnet
- Deux onglets ouverts sur la même partie : si le carnet a changé depuis sa lecture, l’onglet resté en arrière ne peut plus l’écraser. Sa partie reste ouverte et peut être exportée ou copiée dans un emplacement libre. Les onglets ouverts avant ce correctif doivent être fermés ou rechargés.

## 0.1.54 · Construire sans viser par accident
- Au doigt, touche le sol pour viser. Un balayage ou un pincement ne déplace plus l’aperçu : « Poser ici » garde sa cible. Souris et boutons de caméra inchangés.

## 0.1.53 · Lire la charge
- Pendant une charge du Fend-Sel, le jeu signale si une palissade se trouve entre toi et lui. Seule l’interception réelle confirme que le coup est arrêté.

## 0.1.52 · Du casier à la scierie
- Le débit peut utiliser le bois manquant dans un casier attenant. Le bouton annonce la part prélevée, le sac est utilisé en premier et rien ne démarre automatiquement.

## 0.1.51 · Préparer la première nuit
- Avant d’utiliser la toile pour couvrir le refuge, vois si le foyer est déjà là, si ton sac suffit ou ce qu’il reste à récolter. Le choix, son coût et le contenu du treuil ne changent pas.

## 0.1.50 · Le bac au frein
- Au Goulet, si le bac vide est freiné pendant sa remontée et qu’il reste du basalte à descendre, le cap indique la cale où relâcher le frein. Pas de détour proposé si le câble fonctionne ou si la réserve est épuisée.

## 0.1.49 · Les relais des deux rives
- Après le premier débarquement, la carte de l’archipel indique quels foyers sont à l’abri et ce que contient chaque casier. Prépare le chargement avant d’embarquer : le stock se retire sur sa rive, sans transfert à distance.

## 0.1.48 · La carte des passes
- À terre, la carte de l’archipel compare les deux routes : de quel côté passe le récif, combien de mètres et combien de chaleur la traversée devrait coûter. En mer, seul le tracé choisi et la prochaine balise restent visibles.

## 0.1.47 · Repartir du camp
- Le casier rend toute la réserve au sac en un appui. Les retraits à l’unité restent disponibles. La quantité est annoncée avant et le détail est confirmé après.

## 0.1.46 · Deux passes, deux usages
- Avant d’embarquer, compare longueur et perte de chaleur : le large est plus court, le chenal abrite du froid. Le conseil suit la météo actuelle, sans choisir à ta place.
- En mer, suis les bouées de la passe choisie. L’indication « Abri du récif » s’affiche seulement là où il coupe les embruns.

## 0.1.45 · À l’abri du vent
- Au premier débarquement, le cap passe par le plateau protégé avant de monter vers la réserve haute. La carte ne montre le basalte qu’une fois approché.
- Si le froid menace, le cap indique une halte sous toit et près d’un foyer, lorsqu’une halte adaptée a déjà été bâtie non loin. Sous le toit, le cap d’exploration reprend.
- En construction, autorise un appoint du casier proche : l’aperçu indique les quantités prélevées et annuler ne coûte rien.

## 0.1.44 · Un camp sur chaque rive
- Pose un casier de repli sur chaque rive pour stocker bois, pierre et fibres. Dans Fabriquer → Camp, la réserve reste accessible après une reprise et n’est pas perdue quand le joueur meurt.
- Le carnet distingue les haltes sous toit. Prépare la traversée selon la pluie, attends au sec sur le premier rivage et retrouve la piste de la scierie au retour.
- La cale reste praticable. Construis près du bac arrivé au Goulet sans retirer les pierres à la main. Le démontage volontaire restitue les matériaux investis, sauf la toile de l’épave obtenue gratuitement.

## 0.1.43 · Le carnet de mer
- Accueil illustré avec aperçu de la graine à la demande. Carte, sauvegardes et pause imprimées sur papier marin.
- Jauges et commandes redessinées, ressources illustrées et recettes réorganisées pour les petits écrans.
- Vie, souffle, chaleur, ressources et état de l’abri restent lisibles sans survol. Aucun changement de simulation ou de sauvegarde.

## 0.1.42 · Cap sur le Goulet
- Au départ, l’objectif indique que le canot mène au basalte du Goulet. La carte ne dévoile pas le gisement à l’avance et il reste possible de faire demi-tour.
- Sous la pluie ou de nuit, les vitaux disent « Sous le vent » là où le relief ralentit réellement le refroidissement, sans confondre ce plateau avec un toit.

## 0.1.41 · Un cap après l’aube
- Si tu as survécu et lu la stèle sans hache, le premier objectif rappelle de la fabriquer et indique ce qui manque. Dès fabrication, il indique le canot au quai. Les conditions de navigation ne changent pas.

## 0.1.40 · Le bon geste, au bon endroit
- Le bouton « Agir » précise le geste possible : ramasser, couper, cueillir, lire, choisir, ouvrir ou embarquer. L’action et son libellé suivent la même priorité ; le clavier garde E.

## 0.1.39 · Le basalte repéré
- Le carnet du Goulet noir retient la réserve de basalte dès qu’on arrive à portée sur le plateau, sans imposer de la récolter. Le repère reste après une reprise ou un retour au premier rivage. Il n’apparaît pas au débarquement.

## 0.1.38 · Entendre la différence
- Un vrai coup sur la carapace claque ; un vrai choc reçu résonne plus sourdement, sans rejouer le signal d’esquive. Un coup dans le vide garde son souffle et une charge bloquée ne déclenche pas de son d’impact.
- Les nouveaux sons sont des effets, désactivables dans le mix existant. Aucun changement de dégâts, de collision ou de sauvegarde.

## 0.1.37 · Le poids du Fend-Sel
- Le Fend-Sel prend appui sur la pente, se tasse avant de charger et amortit sa réception. Les chevrons, la durée de l’alerte et la portée de l’attaque ne changent pas.
- Un vrai coup affiche brièvement « Fend-Sel touché » ou « Tu es touché ». Rien ne s’affiche pour un raté ou un obstacle. En mouvement réduit, le signal reste fixe près de Vie.

## 0.1.36 · Garder le cap et bâtir au solide
- Le joueur et le Fend-Sel ne traversent plus les montants des murs orientés, les piliers du refuge, les pierres principales des vestiges ni le mobilier solide (établi et scierie). Les ouvertures restent praticables, même si les modèles Blender ne chargent pas.
- Les anciens carnets permettent de sortir d’un obstacle déjà occupé. Un mur ne peut plus être posé sur le joueur par son extrémité.

### Carte, caméra et construction
- Le carnet indique le cap, les distances et la direction des repères connus. Le Goulet a sa propre carte après le premier débarquement ; en canot, la prochaine balise ou le mouillage sont indiqués.
- Fais glisser le décor au doigt ou au bouton droit de la souris pour pivoter. Sur téléphone, le manche reste utilisable avec l’autre pouce ; en construction, les boutons gardent la rotation.
- Avant de poser l’une des six constructions, lis sa fonction et le geste pour t’en servir. En portrait, le terrain de pose reste dégagé, même avec une police plus grande. Défile au besoin pour lire la fiche entière ; Fermer, Pivoter et Poser ici restent accessibles.

### Une halte au sec
- Au Goulet Noir, pendant la pluie, une halte sous un vrai toit près d’un feu permet d’attendre le premier instant sec, à partir du crépuscule. La chaleur remonte comme pendant la veille, sans nouvel abri ni effet sur le vent.
- L’attente s’interrompt à la perte de protection, sur mouvement ou en quittant l’écran. La veille ordinaire ne change pas.

## 0.1.33 · La palissade tient
- Le jeu confirme la protection lorsqu’une palissade a arrêté une charge du Fend-Sel qui t’aurait touché. Un simple raté ou une charge qui finit par toucher ne déclenche pas cette confirmation.
- Le texte n’ajoute pas de son d’alerte et ne modifie ni les dégâts, ni la trajectoire, ni les règles de la palissade.

## 0.1.32 · La caisse à portée
- Près du treuil, la caisse livrée reçoit un repère local et une action Ouvrir. Quand la voile la cache, la toile devient translucide, sans déplacer la caisse.
- Le cap vers les ruines reste disponible hors de cette zone. Délai de livraison, ressources et sauvegardes inchangés.

## 0.1.31 · Le toit cousu
- Le toit fabriqué se distingue de la voile du naufrage : toile safran réparée, ligatures et poteaux dans un modèle Blender éditable. Le fantôme reprend le même volume, sans changer les règles de pose.
- La toile s'efface près du personnage sans masquer le foyer. La voile rayée obtenue au premier choix conserve son apparence, y compris dans les sauvegardes existantes.

## 0.1.30 · Le treuil du premier choix
- Le bâti gris se détache du quai, la voile de chanvre et son soleil restent lisibles sous la pluie, et la caisse reçoit les mêmes matières patinées. Les trois pièces Blender partagent un atlas.
- La voile, le câble et la caisse conservent leurs mouvements et positions ; le choix toit ou treuil, la remontée et la récupération ne changent pas. La caisse livrée reste masquée sous certains angles.

## 0.1.29 · Le mur de bois
- Veinage, traverses et ligatures de chanvre ont leur propre atlas Blender. Du fantôme au mur posé, les huit lames, deux poteaux et leurs appuis gardent leurs cotes.
- La pose liée, la rotation et la sauvegarde restent utilisables même sans le GLB. La paroi conserve ses collisions et sa fonction défensive.

## 0.1.28 · Le foyer
- Neuf pierres, trois bûches et un lit de cendres texturés dans Blender remplacent la base du foyer, pour l’aperçu comme une fois posé.
- La flamme et sa lumière restent indépendantes : sous la pluie, un foyer non protégé s’éteint comme avant et se rallume à couvert. La chaleur et la sauvegarde ne changent pas.

## 0.1.27 · Le bac du Goulet Noir
- Le bac suspendu et les pierres qu’il transporte utilisent des planches ajourées, du métal patiné et de l’ardoise texturés dans Blender. Les pierres réelles apparaissent séparément, de zéro à quatre.
- Le trajet, le frein, la reprise et la récupération ne changent pas. Le panneau indique toujours le nombre exact, y compris si le bac est masqué par le bâti ou si le modèle ne charge pas.

## 0.1.26 · Le canot des grèves
- La coque et les deux avirons prennent les tons du bois récupéré, du miel et du vert-de-gris dans un atlas original Blender. La silhouette, l’assise, les pivots et le mouvement des avirons restent les mêmes.
- La navigation et la reprise en mer restent possibles si ce modèle ne charge pas, même sans les anciens décors du Rivage.

## 0.1.25 · Les premières récoltes
- Le bois sec montre son écorce, les fibres se reconnaissent à leurs épis crème et les pierres ont désormais des faces d’ardoise et de minces cassures. Les trois modèles Blender utilisent un seul atlas, sans changer l’emprise ni les stocks.
- La réserve du Goulet Noir garde son repère et fonctionne toujours à la main comme par le câble. Les trois récoltes restent possibles si l’atlas ne charge pas.

## 0.1.24 · Le quai de départ
- Le quai du Rivage reçoit des lames, pieux et têtes de pieux modélisés dans Blender. Les bordés brisés et les membrures de l’épave sont plus sombres que le pont et utilisent le même atlas original.
- Les 75 placements, le treuil, la caisse et les accès du canot restent inchangés. Le quai reste utilisable même sans le modèle.

## 0.1.23 · Le refuge sous roche
- Le refuge naturel du Rivage a une dalle fendue couverte de mousse et une ouverture plus lisible, modélisées dans Blender. La protection contre la pluie et le fonctionnement du feu ne changent pas.
- La dalle s’efface près du personnage pour garder l’abri lisible. Le refuge reste utilisable même si le modèle ne charge pas.

## 0.1.22 · Les vestiges du Rivage
- Le linteau brisé, les pierres du cercle et les dalles utilisent des pièces Blender avec des textures de pierre fendue et de lichen. Les positions et la stèle originale restent inchangées.
- La stèle et son passage dans le carnet restent accessibles si les nouveaux modèles ne chargent pas.

## 0.1.21 · Les stations du câble
- Les stations haute et basse du Goulet Noir ont désormais un bâti, une poulie et une manivelle modélisés dans Blender, dans leur emprise d’origine.
- Les pièces mobiles suivent le bac lorsqu’il se déplace. Le frein les arrête ; le mouvement réduit les laisse fixes. Les commandes et les stocks du câble restent inchangés.

## 0.1.20 · Le ponton du Goulet Noir
- Le vieux débarcadère reçoit des madriers biseautés, deux longrines et six pieux modélisés dans Blender, dans les mêmes gabarits qu’avant.
- L’atlas original donne au bois un grain lisible et des extrémités usées par la mer. Le ponton reste accessible pendant le chargement ou en cas d’échec du modèle ; les contrôles du canot ne changent pas.

## 0.1.19 · La scierie du rivage
- Scierie modélisée dans Blender : traverse vert-de-gris, ligatures et lame en acier patiné. L’aperçu reprend la silhouette de l’ouvrage posé.
- La lame tourne seulement pendant le débit, sauf en mouvement réduit. Les planches s’empilent sur leurs appuis, et la scierie reste utilisable même si le modèle ne charge pas.

## 0.1.18 · Deux cultures au potager
- Le bac, le lin et les baies ont leurs propres formes et textures Blender. Le bac de l’aperçu reprend la silhouette de celui posé.
- Les feuilles distinguent les semis et les baies rouges n’apparaissent qu’à maturité. En cas de modèle indisponible, les cultures et leur récolte restent jouables ; le menu Pause permet de relancer le chargement.

## 0.1.17 · Le bois de l’établi
- L’établi est modélisé et texturé dans Blender : un plateau abîmé par le sel, un étau en bout, du bois fendu et une bobine de corde.
- L’aperçu conserve la même silhouette et l’établi reste utilisable si son modèle ne charge pas. Les recettes et les sauvegardes ne changent pas.

## 0.1.16 · Du lin et des planches
- Construis un potager ou une scierie. Dans Fabriquer → Camp, lance un lot, vérifie son avancement et récupère la production à proximité.
- Deux planches et une corde doublent la cadence. Démonter un ouvrage libre restitue une partie des matériaux après confirmation.

## 0.1.15 · Le camp des artisans
- Neuf recettes dans Fabriquer. Tailler les planches à la hache et tresser des cordes, puis bâtir un établi pour assembler un pic, une cape ou un tranchant renforcé.
- Pansements, infusions au feu et repas. Les équipements passifs et les composants restent dans le carnet.
- Jonction automatique des murs et pose en série, avec option de pose libre.

## 0.1.14 · À la hache et aux avirons
- Le Naufragé se tourne vers sa cible, se baisse pour ramasser, cueille, frappe à mains nues ou à la hache et fait voler des copeaux en coupant les pins.
- Nouveaux gestes pour les interactions, la construction, la fabrication et les repas. En canot, les mains suivent les poignées des deux avirons.

## 0.1.13 · La démarche du Naufragé
- Le bassin et les épaules accompagnent les appuis. Les bras se balancent à contre-pied et les coudes se plient, avec un geste plus court pour porter la hache.
- Les bottes se déroulent pendant le pas et les bras retombent au repos.

## 0.1.12 · Les pins et la rose des vents
- Pins à branches étagées, fruits en grappes, champignons et strates de schiste. Le camp et le treuil portent la rose des vents. Le canot arbore un fanion et une proue sculptée.
- Hache avec manche tressé et dragonne. Le Naufragé et le Fend-Sel utilisent les maillages complets de leurs fichiers Blender.
- Vue rapprochée et zoom étendu. Le jeu écarte les ressources hors champ avant de dessiner la scène.

## 0.1.11 · Mes sauvegardes
- Depuis le titre, reprendre, exporter ou supprimer un carnet après confirmation. Si les trois emplacements sont occupés, Nouvelle partie ouvre la liste.
- La pause indique les modèles 3D utilisés et permet de réessayer après un échec de chargement.

## 0.1.10 · Les bois et les grèves
- Modèles Blender pour les pins, les ressources, le refuge, la stèle et la végétation du Goulet.
- Le campement, le treuil, la caisse, le bac et le canot reprennent les points de fixation du jeu. Les formes procédurales restent disponibles pendant le chargement ou en cas d’échec.

## 0.1.9 · La hache de silex
- Le Naufragé tient une hache en bois veiné, silex et fibres. Le modèle se charge au premier équipement. En cas d’échec, la hache procédurale reste en main.

## 0.1.8 · Le Fend-Sel
- Variante Blender du Fend-Sel : dalles de basalte, fissures de sel et quatre pattes en diagonale. À l’alerte, la carapace s’ouvre et les pinces s’écartent ; pendant la charge, le corps plonge vers l’avant. Le chevron reste visible indépendamment de la créature.
- En mouvement réduit, l’alerte prend directement une pose fixe. Les distances, les délais et les dégâts sont inchangés. Si le nouveau modèle ne se charge pas, l’ancien garde tous ses repères.

## 0.1.7 · Le Naufragé
- Nouveau personnage réalisé et texturé dans Blender : capuche safran, ciré pétrole et sac de toile. Le modèle est adapté à la taille du personnage à l’écran sur mobile.
- Les bottes suivent le relief pendant la marche ; la pose change réellement à bord du canot. Les collisions, la sauvegarde et les commandes ne changent pas. Si le nouveau modèle ne peut pas se charger, le personnage d’origine prend le relais.

## 0.1.6 · Le pouce au repos
- Le centre du manche tactile tolère les petits décalages du pouce : plus de marche ni de virage parasite. Passé cette zone, le mouvement revient progressivement, avec la même amplitude maximale. Le clavier ne change pas.

- Les houppiers qui masquent le personnage s’effacent progressivement sans changer de taille, y compris sans anticrénelage matériel.

## 0.1.5 · Le bac du Goulet
- Au Goulet noir, remets en service un bac à câble pour descendre la pierre jusqu’à la cale. Envoie toute la réserve ou garde trois pierres au plateau pour bâtir un foyer.
- Le frein arrête le bac où il est. La charge suit son trajet dans le décor et n’est ajoutée au sac qu’en la récupérant au quai. La progression du bac est sauvegardée.
- Le rendu ignore les groupes de galets côtiers hors écran, sans retirer le décor visible ni modifier la résolution.

## 0.1.4 · Les deux rives
- Les déplacements à pied et en canot s’affichent entre les pas de simulation : fini l’alternance entre images immobiles et bonds du personnage sur un écran à fréquence élevée. Les pieds alternent leurs appuis et le manteau ne rebondit plus à chaque pas.
- Une fois la hache fabriquée, l’aube atteinte et la stèle lue, un canot permet de rejoindre un nouveau rivage. La passe du large est plus courte mais exposée ; le chenal abrite des embruns au prix d’un détour.
- Carte de l’archipel avec les côtes réelles, les récifs, la passe tracée et la position du canot. Le Goulet noir ne prend son nom sur la carte qu’après y avoir accosté.
- Le Goulet apporte une vraie crête de basalte, un plateau abrité et une petite réserve à récolter. Repartir, accoster ou enregistrer en pleine mer ne remet pas la traversée à zéro.

## 0.1.3 · La veille
- Au crépuscule ou de nuit, veille sous un vrai abri près d’un feu : le temps passe quatre fois plus vite, sans sauter les événements. La veille rend la main au moindre danger ou à l’aube.
- Le treuil indique l’heure d’arrivée de sa caisse et ne crédite les ressources qu’à l’ouverture. Le toit reste perceptible sous l’abri ; pluie, froid et aube sont plus faciles à suivre.
- Mélodies originales selon le lieu et la tension, avec réglages indépendants pour musique, bruitages et ambiance. La pause garde le focus sur ses propres commandes.

## 0.1.2 · Le large
- Écran titre : vue 3D de la vraie île générée, mise à jour par la graine, sans ralentir la prise en main. Si WebGL ne dessine pas cet aperçu, le contour réel du littoral reste visible.
- Caps du HUD indépendants des polices de l’appareil : flèches vectorielles pour les huit directions et texte accessible.
- Point de départ, cycle et sauvegardes inchangés.

## 0.1.1 · Carte du rivage
- Carte de l’île avec contours, position et légende. Les lieux ne sont notés qu’en les approchant.
- Bascule par le bouton boussole ou M, pause pendant la consultation et reprise des repères dans les anciennes sauvegardes.

## 0.1.0 · Première nuit
- Une île déterministe avec un départ contrôlé sur plusieurs graines.
- Récolte, hache, protection contre la pluie, pose de trois pièces, choix réel entre abri et treuil.
- Déplacement clavier et tactile, caméra rotative, affrontement, sauvegarde locale et export.
- Voir la feuille de route pour les essais exécutés et les limites.

### Laboratoire DA futur .110 — Aulnaie (non publié)
- Digue deux positions, claie relevée/couchée et ponton Veillemer remplacés par leurs vrais GLB originaux, ancrages/états natifs et sauvegardes inchangés. Aucun fallback cible final, délai/retry et état local persistant explicites sans changer les gestes. 608 tests natifs, 8 parcours Chromium ciblés verts (dont accostage et traversée), revue DA GO. Reste recette cumulative et future base publiée avant promotion ; voir `docs/QA-AULNAIE-BLENDER-LAB.md`.

### Laboratoire DA futur .111 — gestes Goulet et Aiguilles (non publié)
- Levier réellement ancré au relief, manivelle distincte des bornes passives, cordage Veillemer visible avant le choix natif, vrai tablier Aiguilles réemployant le modèle Blender d'ouvrage. Pivots, portées, états et carnet historiques conservés. 620 moteur, 9/9 ciblés en émulation et revue DA GO, cadrage latéral manivelle/cordage rejoué vert. [Preuves de laboratoire](docs/QA-GESTES-GOULET-LAB.md).
