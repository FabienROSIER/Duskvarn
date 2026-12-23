# Dent Blanche — étude alternative navigation/activité, 23 décembre 2026

**NO-GO navigation côtière comme activité distincte. Une piste puzzle seulement conditionnelle, aucun GO produit.** Parent preuve révision volet 9a051e4159c3ff9ce6a29718a3fc0916adc8e832. CPU exécuté sur checkout exact eb6487c0e6c2f745e01171e1448d086234235fda, arbre 3efe8929145adf3170f3381987a310d7271db220. Aucun Chrome, modèle, waypoint, art, code product ou changement de sauvegarde. Le volet reste retiré de la proposition d'activation.

## Modèle maritime réel

`dentLeg` reprend reef/forward/side/routes du Rivage→Goulet, adapte centres, ports, bounds et hauteur max native (worldHeight et dentIsland.height). `stepNavigation` bloque terre + HULL .46m sur quatre directions, reef elliptique et limites ; aucune bathymétrie marée/profondeur/dégât de submersion. Vitesse max 5,55m/s, accélération 3,85, steer 1,72rad/s ; dérive vent scalaire, jusqu'à .48×wind×exposure, carte side FIXE. Le vent E/O Dent est terrestre, pas utilisé pour inverser la dérive. `seaWeather(t)` jour (.16,.41), pluie (.92,.78), nuit sèche (.33,.60). `waterExposure` quadrature locale du reef historique et des distances aux quais ; ce reef est très loin au sud de Dent (42 centre102,39;12,66 / 317 centre98,58;15,32 ; Dent berths136/140,-68,8). `stepSeaThermalVitals` retire .2+3.9×exposure par seconde avec plancher 18 (ne soigne pas un joueur déjà plus froid), aucun naufrage. Pas de bonus maritime au volet, pas de vrai rôle à donner à l'amer sans changer le moteur.

Méthode : fixtures versionnées experiments/dent-render-lab/fixtures.json, clone par `readNativeDentSave`, pour aller copie explicite `deriveDentCopy(source,true)` qui possède déjà le passage, actions et pas `interactNativeDent/stepNativeDent` 1/60s, vrais helm. Même contrôleur que diagnostic row : delta atan2(sin,cos) ; steer clamp(delta×3), throttle min(.75,distance×.48) si |delta|<.3 et distance>.74, sinon 0, objectif arrivé d<.87 et |v|<.35. Aucun changement de position/horloge/météo ni double simulation simultanée. Diagnostic coupe après 181 ticks throttle>.25 avec déplacement<1e-7 (pas mortalité). Pour retour pluie : fixture refugeNight, vraie marche via reverse west jusqu'au quai avant clone du départ. Intégrale thermique brute calculée au vrai point après chaque pas : (.2+3.9×waterExposure)×dt, distincte de la vraie perte plafonnée. Actions d'accostage réelles ; jamais une simple simulation de ligne. Clearance approximative non-contractuelle : tous les .5s, 16 rayons et échantillon .5m, distance jusqu'à terre proche. Pas un test neutre humain.

### Aller depuis la véritable passe (z~-30)
| seed | route native pilotée | temps s | distance m | perte temp | accostage |
|--|--|--:|--:|--:|--|
|42|direct|10,800|38,942|9,224|oui|
|42|ouest 15m|14,983|49,358|13,404|oui|
|42|est 15m|14,133|49,144|12,562|oui|
|317|direct|10,800|38,938|9,225|oui|
|317|ouest 15m|14,967|49,355|13,388|oui|
|317|est 15m|14,117|49,169|12,544|oui|

Déviations : milieu z entre entrée et berth, x berth ±15, puis vrai berth. Aucune terre/arrêt sur ces 6 (shadow=0). Direct domine, pas de choix utile.

### Retour natif (table : secondes / perte brute / arrivée Goulet)
Itinéraires diagnostic : direct vers berth Goulet ; pour ouest -k, (Dent.center.x,-30), (Goulet.berth.x-k,-30), (Goulet.berth.x-k,Goulet.berth.z), berth Goulet. Aucune route UI ou waypoint ajouté.

| seed | phase | direct | -3 | -12 | -26 |
|---|---|---|---|---|---|
|42|jour t967,753|14,80 /13,13/non|21,05 /19,38/non|30,10 /26,83/oui|36,90 /33,65/oui|
|317|jour t969,620|15,70 /14,03/non|23,23 /21,56/non|32,40 /29,11/oui|39,12 /35,87/oui|
|42|pluie t1600,903|14,15 /45,05/non|20,58 /68,79/non|29,58 /94,98/oui|36,37 /120,18/oui|
|317|pluie t1601,020|15,10 /48,55/non|22,77 /76,84/non|31,82 /103,22/oui|38,58 /128,38/oui|

Tous les retours réussis HP100, zéro décès. Direct et -3 : 181 vrais ticks arrêt, rockPress >=.35 sur 157..160 ticks, terrain réel. -12/-26 : zéro arrêt, clearance échantillonnée min 3,5/4m ou 4/3,5m selon seed (nulle preuve avantage systématique large). Jour arrivée -12/-26 : seed42 37,59/30,77°C, seed317 32,88/26,12. Pluie tous -12/-26 atteignent vrai plancher 18°C. Les traces -12 et -26 ont 100,79/128,84m (42 jour), 110,19/138,19m (317 jour). Temps plus long, exposition sans refuge supplémentaire. Shadow=max 0 pour chacune. Un tour est artificiel par x183/185 puis z28 échoue réellement deux seeds ; aucun passage côtier sûr supplémentaire démontré. Optimisations ouest -7/-9 réussissent jour 27,75/28,72s (42),30,02/30,95s (317); diagonale unique vers x berth-12,z berth échoue42 et réussit317 24,02s: segment géométrique clair n'est pas une garantie de pilotage. L'amer existant peut être utile comme repère visuel, mais ne crée ni route ni activité de retour.

**Décision :** le vrai apprentissage éviter la côte du Goulet existe déjà. Aucune nouvelle stratégie Dent qui renverse préférence selon météo, direction du vent ou profondeur. Ne pas inventer compétence, badge, carte route, balise obligatoire, mini-jeu bateau ou assistant B après NO-GO. Une nouvelle mer pourrait être conçue distinctement, mais hors mandat actuel.

## Une seule piste puzzle terrestre conditionnelle — lentille de relais des anciens

Concept, PAS de modèle, d'objet ni d'action existants : le rocher nord local(-3,-13), r2,1m, est plus loin que refuge mais distinct, accessible des deux côtés. Deux inscriptions physiques complémentaires sur un ancien dispositif imbriqué dans l'obstacle natif, énigme d'ordre/position à résoudre par observation puis une manipulation réelle de plaque, pas collecte répétée. Une lentille/élément optique récupéré une fois, porté au premier relais optionnel du futur **Feu des Rives**, alternative concrète à l'assemblage de ce relais (ne doit pas être requisitoire ou exclusif de la quête). Ce n'est ni combustible/soin/bois, ni fret Massif, ni nouvelle barre de progression. Récompense : une intervention matérielle persistante sur autre île, pas un badge, un indicateur HUD ni une lueur artificielle. Libre choix d'ignorer la plaque et de terminer le fil rouge par une autre solution ; le puzzle a une fin et ne justifie pas à lui seul une prétendue longévité.

Preuve de terrain : même `stepNativeDent` pas 1/60, depuis vraie fixture quay par west witness jusqu'à shelter.approach puis branches W [(-3,-6.2),(-3,-9),(-5.5,-10.5),(-5.5,-13)] et E [(3,-6.2),(3,-10),(0,-11),(-.5,-13)]. Retour réel par points inverses et sentier west, aucun waypoint gameplay. Jour deux seeds : W8,77s/E8,93s arrivée, A/R 17,52/17,85s, HP100 et aucun décès. Nuit/pluie vraie fixture refugeNight : départ via approche, W2,83/E2,98s ; température atteinte 42(92,197/90,10),317(90,64/90,10), retour à vrai quai et vrai embarquement 42(11,583/11,900s et temp66,975/62,818),317(11,583/11,900s et temp59,14/58,00), zéro décès HP100. Première tentative retour nuit par segment direct approche→quai a bloqué : correction par sentier west natif, sans modifier terrain. L'endroit est réellement atteignable et le risque pluie mesurable, mais les deux chemins n'inversent pas clairement le bénéfice suivant le vent ; ne pas inventer un puzzle de vent.

Approches local (-5,5,-13),(-.5,-13) standable ; ancrages hypothétiques sur le rocher (-5,-13),(-1,-13), non standable, distance .5m, oeil LOS échantillonné 19 points à hauteur d'ancrage sol+.55 ; delta vertical W1,08m/E.855m, LOS vrai sur42/317. Le côté W n'est PAS compatible tel quel avec la portée verticale .9m du volet : nouvelle ergonomie à prouver si approuvée, pas modifier silencieusement. Ce calcul ne démontre ni visibilité caméra ni espace du mesh, ni puzzle ni utilité. Visibilité de tout modèle à échelle réelle (volet trop petit), nouvelle planche après GO, périmètre physique et reach exacts avant toute production.

**Blocage utile explicite :** le snapshot exécuté n'a aucun lecteur/action de lentille, réel relais Feu des Rives ni effet matériau accepté. Atelier actuel : seules ressources bois/pierre/fibre/baies + corde/planche, les upgrades et protections existent déjà ; aucun prêt-à-l'emploi de cette récompense. Ne pas prétendre un payoff prouvé parce qu'une destination est atteignable. Précondition = fil rouge ayant vrai relais natif, deux options de mise en service et bénéfice mesurable indépendamment de l'UI ; si pas de relais concret, abandonner également cette proposition au lieu d'une collection de reliques vides. GO d'abord pour conception/utilité du fil rouge, pas pour art/puzzle Dent. Si le contrat existe : test CPU refus à distance, pas coût/duplication, paire et capability explicites, véritable retour marin puis mise en service sur autre île sans badge ; test neutre 2 seeds, découverte spontanée et action matérielle utile, au moins un retour volontaire sans prompt obligatoire. Aucun claim longévité avant ces preuves.
