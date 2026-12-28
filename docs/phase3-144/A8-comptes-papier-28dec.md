# A8 — Comptes papier et témoins natifs

Complément de [l'étude de finale](A8-etude-finale-28dec.md). Référence produit privée `c8600f308167126594ec0ccdb76330904eb615d8`. Ce compte est une comparaison analytique **à règles constantes**, pas un prototype, une simulation nouvellement exécutée ou une mesure de joueur humain. Les valeurs d'un futur appareil (prix, vitesse, capacité ou trajectoire) restent volontairement inconnues. Une hypothèse généreuse est signalée comme telle.

## 1. Deux graines et conditions communes

Pour chaque paire A/B ou A/C, ordre des préparations inversé sur 42 puis 233 (papier). Même carte initiale, même véritable première aube et déblocage du canot, même équipement acquis, même stock déclaré avant l'action, mêmes possibilités de pose et météo. Les coûts à réunir depuis une partie neuve sont les vrais coûts natifs indiqués ci-dessous ; aucune ressource offerte dans le jeu. On compare après la même ouverture et à préparation identique entre variantes. Les stocks de test B sont **déclarés sur papier**, non prétendus récoltés dans une nouvelle campagne.

Référence géométrique : [terrain.ts](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/terrain.ts#L167) et [shoal.ts](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/shoal.ts#L116) déterministes. Les positions des cales du Rivage sont celles de la capture authentique `vide` dans [relais-bac-retour.v5.json](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/tests/fixtures/relais-bac-retour.v5.json), graines 42 et 233, joueur revenu et canot amarré, non un déplacement inventé. Elles coïncident avec le premier recul natif de 6,8 m du bord (à l'arrondi près). Ces anciens carnets ont une réserve déjà épuisée et une scierie payée ; ils ne sont **pas** utilisés comme stocks initiaux neufs. Leur variante `charge` enregistre réellement 4 pierres en réception au Goulet et le joueur au Rivage. [relais-lots-fixture.ts](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/tests/relais-lots-fixture.ts) relie ensuite les vraies cales, marche à la scierie, dépense 3 bois, repart et constate que le lot mûrit pendant le temps effectivement joué. Il démontre la logique du témoin, pas une nouvelle durée mesurée par A8.

### Calcul du trajet de comparaison

`navigation.ts:makeNavigationMap` : distance entre mouillages D, vecteur longitudinal du même segment ; passe du large par (0,48 × D, −1,4 m), chenal par (0,24 × D ; 0,52 × D ; 0,79 × D), déports 18,48 / 21 / 18,48 m. Somme des segments réels. Mouillage Rivage = rayon du bord à l'angle de la cale + 3,15 m ; mouillage Goulet = bord ouest calculé par la vraie approche − 3,4 m. Calcul également du centre du Goulet avec la formule native par graine. Les deux mouillages du Goulet calculés concordent avec les positions réelles utilisées dans les preuves natives.

`world.ts:passagePreview` utilise une allure indicative de 4,45 m/s et échantillonne la perte de chaleur le long de la ligne des bouées. Ici météo de jour sec, t=1040 après l'aube : tempête 0,16, vent 0,41, mêmes valeurs dans les deux bras. Intégration de la formule native `waterExposure`, abri du récif et froid (0,2 + exposition × 3,9), sans modifier l'endurance ni simuler le pilotage. **Temps nominaux de papier**, et pertes indicatives non plafonnées comme le calcul de l'interface, pas chronométrage réel : le canot réel accélère jusqu'à 5,55 m/s, tourne, dérive, ralentit à ≤0,62 pour accoster, exige une cale libre ; le joueur peut suivre un autre trajet. La chaleur en mer réelle a le plancher natif de 18 lorsque la température l'autorise, et le temps de préparation/réchauffement doit rester payé en jeu.

| Graine | Cale Rivage (x,z) | Cale Goulet (x,z) | Distance mouillage→mouillage D | Large (m / secondes nominales / chaleur indicative) | Chenal (m / secondes nominales / chaleur indicative) |
|---|---|---|---:|---|---|
| 42 | (62,210 ; 6,922) | (133,991 ; −1,436) | 55,90 m | 55,97 / 12,58 / 10,24 | 75,88 / 17,05 / 9,20 |
| 233 | (56,010 ; 4,510) | (132,514 ; 6,172) | 59,79 m | 59,86 / 13,45 / 11,11 | 79,01 / 17,75 / 9,57 |

Aller-retour nominal (hors terre, manœuvres, préparation et froid évolutif) : large 25,15 / 26,90 s ; chenal 34,11 / 35,51 s. Distance droite entre les deux cales terrestres historiques : 72,27 / 76,52 m ; aucune présomption de passerelle ou de route praticable sur cette droite. La route la plus courte n'est pas nécessairement celle que le joueur préférera (embruns vs abri). Sources : [navigation.ts](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/navigation.ts#L154), [passagePreview](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/world.ts#L1646), [vraie action d'accoster](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/world.ts#L1713), [source météo et froid](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/world.ts#L1640). Les mètres et secondes ne sont pas un score de plaisir.

### Le câble : vrai témoin matériel déjà local

D'après [createCableRoute](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/cable.ts#L28), longueur 3D entre ancrages locaux, réception près de la grève, descente divisée par 4,65, retour par 3,95. La réserve native de basalte contient 4 pierres **finies**. Aucun chargement de bois/planches entre îles. Le frein, charge, réception, retrait et retour vide sont des états sauvegardés ; avancer le temps réel du système sans jouer ne fait rien.

| Graine | Distance horizontale réserve→réception | Longueur câble 3D | Descente native | Retour vide natif | Marche droite à 4,7 / portée à 56 % (indicatives) |
|---|---:|---:|---:|---:|---|
| 42 | 35,29 m | 35,49 m | 7,63 s | 8,99 s | 7,51 / 13,41 s |
| 233 | 35,95 m | 36,16 m | 7,78 s | 9,15 s | 7,65 / 13,66 s |

La marche droite n'est pas une simulation de sentier, ni tout le trajet du contrepoids jusqu'au levier (objet situé à proximité du haut, levier ailleurs). Elle distingue seulement l'ordre de grandeur. Les [tests natifs câble](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/tests/cable.test.ts) vérifient entre autres un vrai trajet manuel de plus de 30 m dans chaque sens sur 42, les quatre pierres identiques par récolte ou bac, le frein et la reprise sans duplication. Pour le bloc, [contrepoids.ts](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/contrepoids.ts#L37) fixe la corde à 1 et la vitesse à 56 % ; [tests contrepoids](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/tests/contrepoids.test.ts) vérifient l'objet unique, terre/levage, impossibilité d'embarquer avec le bloc, transport facultatif avec corde, montage, filet et reprises. C'est l'exemple natif d'un bénéfice logistique local, pas d'un service maritime nouveau.

## 2. B1 : le sac est un très bon témoin

**Facture native du camp :** toit 4 bois + 3 fibres ; feu 3 bois + 3 pierres = **7 bois + 3 pierres + 3 fibres (13)**. Même kit payé dans chaque bras. Un emplacement sec conforme, permettant au feu d'être abrité et au joueur d'y accéder, est recherché par les mêmes règles natives ; aucun raccourci de pose créé. Au Rivage, le refuge naturel ou la voile unique peuvent rendre un autre premier camp moins coûteux ; on prend ici le kit ordinaire parce que le besoin déclaré est une halte construite au Goulet. Le raccourci du refuge reste légitime.

| Poste | Témoin optimisé : sac + canot | B optimiste : livraison entre rives |
|---|---|---|
| Matériaux du projet | 7/3/3 réellement consommés à la pose | Identique, jamais de gain gratuit |
| Recevoir toutes les matières | Sac 1 000 000/matière, 13 sans ralentissement de marche/navigation par poids ; l'acteur transporte déjà ces matières | Casier **12 au total** : ne peut contenir le kit complet. Au mieux 12 puis 1, ou sous-lots ; un casier par rive, pas deux casiers de réception empilés |
| Facture de stockage si requise | 0 casier supplémentaire pour transporter ; ceux que le joueur veut indépendamment restent permis | 2 casiers payés 3 bois + 1 fibre chacun = +6 bois + 2 fibres si les deux rives en sont dépourvues ; 0 ajouté si déjà construits (hypothèse favorable) |
| Préparer l'autre rive | Un aller avec kit, emplacement voulu et deux poses légales | Si réceptacle préalable obligatoire, au moins aller le préparer puis retour à la source avant service : deux traversées personnelles en plus avant la première livraison. Le joueur aurait pu apporter son kit à l'aller initial |
| Manipulations minimales | Embarquer, ramer, accoster, bâtir ; pas de transfert si la matière est déjà au sac | Déposer 7 bois/3 pierres/2 fibres puis 1 fibre = au moins quatre dépôts groupés et deux expéditions, vider réception si nécessaire ; même si le chantier débite directement le casier à portée (témoin optimiste), la capacité 12 et la préparation subsistent |
| Voyage du joueur pour bâtir | Un aller, large nominal 12,58 s (42) / 13,45 s (233), sans compter manœuvres et marche | Toujours un aller ; aucun personnage ne bâtit pour le joueur à distance. Le réceptacle plein bloque le dernier matériau tant qu'il n'est pas libéré |
| Résultat utile | Vrai camp couvert/chaud, avec règles natives | Le même camp, pas un deuxième effet matériel distinct |

Le protocole initial envisageait un « lot partiel et plusieurs casiers ». **Correction factuelle :** dans cette version, la pose refuse déjà un deuxième casier de la même rive ([world.ts](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/world.ts#L1020)), le décodeur le contrôle aussi. On peut en avoir un au Rivage et un au Goulet, pas plusieurs à la réception pour résoudre arbitrairement 13 > 12. Les dépôts/retraits sont natifs, locaux, limités en stock ; A3 renforce spécifiquement l'appoint de scierie, pas une autorisation universelle de transfert. La construction peut déjà utiliser un casier local explicitement choisi et du basalte à réception (déficit réel, portée réelle), sans nouveau service maritime.

**Hypothèse B maximisée** : aucun prix supplémentaire pour une machine ou un pilote, deux casiers déjà utiles, transport autonome pour rien. Même dans ce modèle extrêmement généreux, celui qui doit aller bâtir transporte le kit complet en même temps que lui-même. Si l'utilisateur ne vient pas, aucun acte de construction à distance n'est natif. Si les casiers n'existent pas, l'aller-retour de préparation nominal large 25,15/26,90 s s'ajoute avant le premier service utile (hors travail local). Si B prend le seul canot pour le faire naviguer à vide ou le fait partir sans son propriétaire, le joueur perd sa propre possibilité de traverser ; une deuxième embarcation, un retour autonome ou un câble maritime seraient de nouveaux systèmes, prix et appuis **inconnus**. Ne pas les supposer existants ni leur attribuer un prix fictif.

## 3. B2 : une vraie différence de calendrier, pas une nouvelle valeur assurée

[A7 mesuré, référence A3 antérieure](https://github.com/FabienROSIER/Duskvarn/blob/2a79871060b37378e8cf2dfa7075eeb28146970f/docs/phase3-144/A7-prep-28dec.md) : recettes et durées natives identiques à cette référence ; comparaisons de production réelles sur 42/118, non rejouées par A8. A7 final continue de montrer le vrai refus de retrait si stock plein ([a7-native-value.test.ts](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/tests/a7-native-value.test.ts)). Les valeurs suivantes sont planches collectées + mûres, jamais des planches déjà dans le sac si non retirées :

| Implantation | 15 s | 30 s | 45 s | 90 s | Matériaux de préparation |
|---|---:|---:|---:|---:|---|
| I un lot | 0 | 0 | 3 | 3 | scierie 6 bois/4 pierre/2 fibre |
| I deux lots payés successivement | 0 | 0 | 3 | 6 | même scierie ; 6 bois d'intrants au lieu de 3 |
| I deux scieries payées en parallèle | 0 | 0 | 6 | 6 | 12 bois/8 pierre/4 fibre ; deux vrais paiements |
| II un lot | 0 | 3 | 3 | 3 | scierie I + 2 planches/1 corde |
| II deux lots manuels successifs | 0 | 3 | 6 | 6 | même installation ; nouveau paiement au retrait |
| II deux scieries parallèles | 0 | 6 | 6 | 6 | deux installations améliorées payées |

Auvent natif 6 bois/4 fibres ; durée de lot capturée à l'entrée : 40,5 s ou 20,25 s selon amélioration lorsqu'abrité. Aucun rendement au-delà des 3 bois réellement engagés par lot. A7 mesure un vrai choix de moment de retour et non une raison de livrer une queue automatiquement.

**Modèle papier volontairement favorable à B2.** On note :
- T : temps nominal de traversée (12,58 s sur 42, 13,45 sur 233, large sec), sans ajouter arbitrairement de détour au témoin.
- P : durée d'un vrai lot (45 s pour I).
- d : durée de l'activité que le joueur a de toute façon choisie au Rivage avant de prendre le canot (exemple d=30 s), identique dans la comparaison.

Trois alternatives :
1. Le joueur part avec les 3 bois à t=d, paie explicitement la scierie de destination : lot prêt à d+T+P.
2. **Service idéalisé** : une vraie charge indépendante part à t=0, arrive à T et alimente la station déjà posée avec une hypothétique autorisation valide ; le lot finit à T+P. Le joueur vient à d+T, donc le résultat n'est utilisable par lui qu'à T+max(d,P).
3. Meilleur témoin si la scierie source existe : le joueur paie le lot au départ à t=0, fait son autre travail et prend le canot à max(d,P), avec les planches dans son sac. Premier usage de ces planches au lieu prévu : T+max(d,P), identique à B idéal, sans transport autonome.

| Graine | 1. Lot payé à l'arrivée, accessible à | 2. B idéal, accessible à | 3. Lot source puis canot, accessible à |
|---|---:|---:|---:|
| 42, I, d=30 | 87,58 s | 57,58 s | 57,58 s |
| 233, I, d=30 | 88,45 s | 58,45 s | 58,45 s |
| 42, II, d=30 | 65,08 s | 42,58 s | 42,58 s |
| 233, II, d=30 | 65,95 s | 43,45 s | 43,45 s |

Les tableaux ne comptent pas la construction, les gestes, l'attente de mouillage et la marche ; ils ne favorisent pas le meilleur témoin en lui attribuant une production gratuite. Dans le cas I, B permettrait de passer 15 s plus tôt sur la rive d'arrivée en attendant le même résultat ; la scierie source permet de passer ces 15 s à finir un autre travail avant de partir. Il y a **un déplacement de la fenêtre d'activité**, non un résultat accessible plus tôt que le meilleur témoin. En II, même cet avantage disparaît quand d=30 : le lot est déjà mûr avant le départ. Si d=0, B arrive comme le joueur et n'épargne même pas le temps de fabrication par rapport au lot payé à l'arrivée.

Si seule la scierie de destination existe et si le joueur souhaite rester longtemps à la source, un service pourrait théoriquement anticiper ce premier lot ; c'est précisément le cas favorable à noter plutôt qu'à nier. Mais une scierie source supplémentaire est une installation polyvalente payée 6/4/2, tandis que le prix, les ouvrages de préparation, le pilote/liaison et la sécurité d'un service entre îles sont inconnus, et non nuls par convention. Un trajet indépendant ne peut être déclaré naturel alors que le joueur dispose d'un seul canot. Le temps d'un lot déjà payé passe réellement pendant une autre activité : il est possible de payer à destination puis de partir explorer, si c'est le projet voulu. L'[exemple authentique de retour au camp](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/tests/relais-lots-fixture.ts) constate la maturation à distance sur le même temps de monde, et les stocks/réceptions sont distincts.

Enfin, une station distante ne peut inventer une autorisation actuelle sur un autre quai : A3 exige joueur, scierie et casier à portée réelle, choix/stock/lot exacts, vraie réception et modèle qualifié, retrait séparé possible. Le casier à 12 unités ne peut être transformé silencieusement en stock réseau ; 3 planches ne peuvent être collectées si le stock actuel dépasse 96. Un nouveau service devrait réserver explicitement une charge et comptabiliser un transit puis un résultat, et jamais débiter un coffre parce que l'on l'a sélectionné autrefois. **Les coûts et le second usage ne sont pas établis, même lorsque B2 est modélisé de manière idéalement favorable.**

## 4. C : comparer une vraie pièce entière aux vraies alternatives

| Besoin | Meilleure alternative actuelle | Ce qui manque pour C |
|---|---|---|
| Déplacer le contrepoids entier | Porter à 4,7 × 0,56 = 2,632 m/s ; poser stable et conserver l'unique bloc. Ou bac local libre + 1 corde (2 fibres si fabriquée), descente réelle puis réception et trajet au levier. Même appareil remis en service, pas d'obligation de câble ni de nouvelle pierre. | Rien pour ce besoin local, il fonctionne déjà. Le bloc ne peut pas embarquer ; l'utiliser comme nouveau fret inter-îles modifierait une règle et son identité. |
| Déplacer un atelier ordinaire | Si libre de lot/stock et dans l'état admissible, démonter avec remboursement natif matériaux/composants (respect plafonds), transporter dans le sac et reconstruire sur sol légal. Déplacement local de l'établi/scierie/casier au sol sous règles réelles. | Objet récupérable impossible à rendre en matériaux/reconstruire, arraisonnement physique sûr, appareil de destination qui change d'usage et seconde utilisation irréductible. Rien de cela n'est identifié dans le code ou les scènes réelles étudiées. |
| Faire servir une pièce provenant d'une autre île | Les sabots des Fours : 3 pièces de fer à façonner (stock fini), 1 bois pour chauffer chacune, technique emportable, restauration d'abri ou mur ferré réellement posé et compté ; retour pour utiliser le résultat. | Ce n'est pas un poste de récupération maritime, et cela montre déjà qu'une fabrication transportée honnêtement peut modifier durablement une autre rive. Aucun besoin prouvé d'un second appareil de récupération. |
| Passer ou bâtir autrement | Pose terrestre légale, meilleure implantation et canot ; tablier/corniche des Aiguilles, digue/claie Veillemer, Cité ponton/terrasses ; appuis et casier porteur déjà natifs. | Une travée née sur deux vrais appuis, dégagement du canot démontré, chantier réellement utilisable inaccessible autrement ; aucun site choisi ni nouveau solveur qualifié. |

[world.ts:salvage/manage](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/world.ts#L3154) : remboursement établi par le vrai prix, excepté toit gratuit de l'ancienne voile ; un lot actif, un casier chargé ou un plancher avec dépendant ne peuvent être démontés en contournant les gardes. Ces restrictions naturelles ne deviennent pas un prétexte pour forcer la nouvelle machine. En papier, comparer la récupération intacte à *attendre la fin du lot*, *vider le casier* ou *réparer au lieu d'origine*, puis reconstruire à la bonne implantation. Si le besoin disparaît, pas de nouveau dispositif.

Pour la travée, l'espace entre les cales historiques (72–77 m droits) n'est pas un site qualifié. Un franchissement plus local n'est pas pour autant validé : les vraies règles de [pose et paiement](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/world.ts#L1130), [sol porteur Cité](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/world.ts#L1491), [Aiguilles/Cité](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/cite.ts) et [Aulnaie](https://github.com/FabienROSIER/Duskvarn/blob/c8600f308167126594ec0ccdb76330904eb615d8/src/aulnaie.ts) doivent rester. Laisser une passe réelle dessous exige de vérifier hauteur, charge, appuis et collision avec le vrai bateau ; une jolie image de Blender ne suffit pas. Le meilleur chantier fixe doit être essayé avant d'inventer une grande portée. Aucune maquette géométrique, aucun artefact ni solveur créés.

**Limites de la preuve :** ces calculs reprennent les formules existantes, deux ancres sauvegardées authentiques et les mesures précédentes ; aucun gameplay A8 n'a été exécuté. Ils excluent volontairement un prix/une durée d'un service non conçu et ne démontrent ni préférence ni récurrence humaine. La variante A′ reste une hypothèse narrative à éprouver, non une nouvelle règle. Voir le verdict et les décisions dans [A8 — étude de finale](A8-etude-finale-28dec.md).
