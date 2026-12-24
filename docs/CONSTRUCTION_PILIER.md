# Duskvarn — construction comme pilier principal

## 1. Intention et point de départ

**Une petite base doit rester viable ; une architecture élaborée doit être agréable à concevoir et réellement utile.** Le joueur bâtit parce qu'il souhaite mieux habiter, produire, explorer et défendre ses îles, et parce qu'il peut créer un lieu qui lui appartient. L'ambition n'est pas de reproduire un autre jeu, mais de faire de l'archipel procédural, de ses reliefs et de ses liaisons un terrain de décisions architecturales.

Référence auditée : candidat `275218070ec3124cb68f58cc2526a92ec916434e`. L'état de départ comprend neuf catégories natives au sol (feu, mur, porte, toit, casier, établi, jardin, scierie, caillebotis), une limite de 100 constructions, une thermique de proximité et un stockage limité. Le véritable système d'étages, fondations, escaliers, topologie structurelle, déplacement et dégâts de bâtiment reste à concevoir. Ce document est une **spécification prospective**, pas un rapport de fonctionnalités livrées ou de tests passés.

Boucle cible : explorer → découvrir un matériau ou un lieu prometteur → concevoir → construire → habiter/produire → améliorer ou étendre → explorer à nouveau. L'automatisation libère du temps pour les projets, au lieu de créer une nouvelle corvée.

## 2. Décisions transversales

- **Géométrie expressive** : éléments carrés et triangulaires compatibles, ancrages explicites, orientation contrôlée, mode Lié/Libre y compris murs et ateliers. Le caillebotis adaptatif emploie la variante appropriée aux bords et changements de direction, sans trou ni intersection. Pas de génération de maillage visible dans le moteur pour remplacer une variante manquante.
- **Réalité physique lisible** : colliders cohérents avec les modèles, surfaces réellement praticables, chemin d'accès et espace d'utilisation réels. Un objet visible n'est pas une promesse de support : son rôle est déclaré et vérifiable. Aucun sol invisible permanent, escalier purement décoratif ou téléportation déguisée en déplacement vertical.
- **Stabilité prévisible** : graphe de dépendances ancrées au terrain, limites de portée définies par familles de pièces, déterministes et affichées. Valider avant chaque pose et modification. La suppression d'un appui indique exactement quelles pièces deviendraient non supportées ; proposer remplacement simultané ou dépose explicite d'un groupe, sans effondrement surprise ni destruction obligatoire en chaîne. Les cycles non ancrés ne comptent pas comme support.
- **Construction réversible** : déplacement et remplacement transactionnels, coût affiché, conservation des stocks, niveaux et états compatibles. Annulation avant confirmation gratuite ; démantèlement et reconstruction ne doivent pas servir de taxe répétée sur l'expérimentation. Aucun gain de matériaux par boucle de déplacer/déposer/remonter.
- **Interface PC/mobile égale** : souris ou tap sélectionnent la cible et montrent ghost, socket et niveau. Lié/Libre, rotation, ancre suivante, confirmer et annuler disposent de commandes visibles. Glisser pour placer une série nécessite un mode distinct de la caméra ; gestes secondaires non obligatoires. L'état de collision/support donne une raison textuelle et visuelle, pas uniquement un code couleur.
- **Progression d'art** : chaque amélioration et pièce visible est une création distincte, issue d'une planche d'intention validée avant production Blender, avec source .blend et export GLB. Les silhouettes, proportions, matériaux, points d'ancrage et détails de l'usage doivent changer de manière intentionnelle. Les variantes adaptatives utilisent des maillages préconçus. On peut produire des données non visibles (graphe, volumes, colliders simples, marqueurs de sélection) pendant l'exécution, pas substituer des formes visibles improvisées. Préserver cohérence isométrique et lisibilité des niveaux.
- **Sauvegardes** : versionner les nouveaux champs, garder identifiants stables, transformer les anciennes pièces en cas compatibles avec leur position actuelle, ne pas détruire ou déplacer automatiquement une création. Migration idempotente et récupération si une donnée inconnue est détectée.

## 3. Feuille de route en sept jalons

### A — Liberté et expression

#### J1. Le geste de construction devient fiable
- Précision des ancrages, réorientation, Lié/Libre, aperçu d'occupation et ressources, déplacement et remplacement.
- Carré/triangle et choix explicite des bords de caillebotis et de mur ; variantes GLB originales.
- Pose répétée d'une ligne, copie d'une pièce existante, annulation avant engagement. Les plans personnels de groupes deviennent pertinents après stabilité : aucun coût économisé artificiellement.
- **Choix joueur** : terrasse carrée simple, belvédère triangulé, atelier libre dans une cour, chemin irrégulier mais jointif.
- **Acceptation** : sur PC et tactile, position et orientation du ghost identiques à la pièce finale ; aucune pénétration, jointure manquante, intersection d'atelier ou placement accidentel pendant un geste caméra. Déplacer un casier plein conserve son inventaire ; opération invalide ne modifie ni pièce ni stock. Série et coût affichés correspondent exactement aux placements effectivement validés.

#### J2. Première véritable plateforme surélevée — prototype vertical minimal
Avant tout catalogue d'étages, réaliser un seul assemblage jouable : **un plancher original Blender porté par quatre appuis visibles ancrés au terrain** (ou quatre variantes d'appui ajustables par choix discret), avec un escalier ou une rampe original(e) et réellement praticable. Terrain stable et hauteur unique suffisent pour ce prototype. Données de modèle : pivot, sockets haut/bas, surface de marche, volumes solides, zone de dégagement, points d'accès, relations d'appui et hauteur courte contrôlée.
- Construire appuis puis plancher puis accès ; un même solveur valide aperçu et engagement. L'appui doit toucher un support accepté, pas seulement la projection horizontale du terrain.
- Le personnage monte par une pente/une succession de marches tolérée par son déplacement, reste à la hauteur du plateau, redescend ; il traverse l'espace en dessous si le dégagement réel suffit. Aucun saut instantané ni collider fantôme permanent.
- La suppression de l'accès bloque uniquement le chemin, non le support de la plateforme s'il n'est pas structurel. La suppression d'un appui requis montre la dépendance exacte ; refus sans changement ou remplacement atomique. Le personnage ne peut rester piégé/encastré dans une modification validée.
- **Acceptation bloquante** : monter/descendre de manière répétée, collision latérale et dessous cohérentes, placement invalide de plancher flottant refusé, test sur bord et pente, occupation du joueur/atelier respectée, 3 appuis si 4 exigés refusés, pas de cycle flottant, changement d'appui refusé sans mutation des autres pièces, sauvegarde/rechargement retrouvent toutes les positions, supports et surfaces. Vérifier PC et mobile, vidéo de jeu et données de tests ; aucune annonce de véritable élévation avant preuve.

#### J3. Système architectural extensible
- Étendre J2 à fondations, pilotis, poutres, escaliers, planchers carrés/triangulaires, murs, toits, garde-corps et paliers, hauteurs et variantes de matériaux limitées et dévoilées progressivement.
- Définir quels éléments supportent quels autres ; une toiture s'appuie sur murs/poteaux cohérents. Les pièces peuvent étendre ou trianguler une portée, sans « calcul magique » de poids. L'étage actif devient lisible par coupe/occlusion de caméra, pas par téléportation.
- **Choix joueur** : bâtiment de plain-pied économique ou étage pour conserver place au sol ; pilotis sur pente ou fondations larges ; passerelle courte autonome ou pont avec piles.
- **Acceptation** : maison plain-pied, vraie maison sur deux niveaux et plateforme irrégulière sur pente réalisables ; toiture et escaliers ont support/accès valides ; test négatif de porte ou atelier obstrué, suppression sur plusieurs niveaux avec liste de dépendances exacte. Test de cycle de sauvegarde et rechargement sans changement. Un plan de groupe ne peut passer en validant une pièce qui dépend d'une autre invalide.

### B — Pièces utiles, confort et logistique

#### J4. Habiter réellement un lieu
- Abri : vérifier couverture au-dessus, ouverture/vent selon une approximation documentée, accès. Chaleur d'un foyer et exposition sont spatiales, sans rendre une base étanche obligatoire. Confort : catégories diverses (repos, lumière, assise, décoration, chaleur), rendement décroissant par catégorie et bonus doux plafonnés. Un même objet reste décoratif/utilisable même si sa contribution est saturée.
- Forge ou établi fonctionne à l'extérieur ; sous l'abri avec passage et zone de travail libres, gagne un avantage modeste, clairement expliqué (régularité ou préparation, à équilibrer). Cuisine, repos, jardin ou stockage s'organisent selon le lieu : aucune salle carrée, surface minimale arbitraire ou revêtement imposé.
- **Choix joueur** : une pièce mixte compacte, zones ouvertes spécialisées avec auvent ou grande maison confortable ; la cour reste un espace utile, pas un échec.
- **Acceptation** : trois plans réalisent les mêmes fonctions de survie ; les bénéfices de chacun sont expliqués, aucun progrès bloqué par décoration/score. Enlever toit ou bloquer passage change uniquement l'effet concerné. Dix chaises identiques ne donnent pas dix fois le bonus ; varier les catégories fait mieux, sans obliger à remplir une salle. Un atelier inaccessible ne peut pas être utilisé à travers un mur.

#### J5. Travail et réserves sans corvée
- Maintenir stockage et artisanat manuels. Depuis un atelier, possibilité de tirer des ressources de contenants autorisés et accessibles dans un périmètre de travail ou via lien explicite. Afficher source, capacité et blocage ; choisir entrée et sortie. Un lien n'est pas un coffre global illimité.
- Une amélioration d'atelier change la silhouette et apporte un véritable choix de capacité, débit, usage ou port d'entrée/sortie. Réserver l'automatisation aux opérations déjà maîtrisées par le joueur, sans multiplier des actions identiques pour les débloquer.
- **Choix joueur** : concentrer ateliers et réserve centrale, ou séparer scierie/entrepôt/construction près du matériau ; transférer manuellement ou déléguer des étapes répétitives ; privilégier débit ou flexibilité.
- **Acceptation** : taux/conservation des ressources vérifiés (entrée − coût = inventaire + sorties/encours, sans double débit), sortie pleine arrête proprement, source interdite inaccessible, déplacement/upgrade ne perd pas d'objets, ancienne sauvegarde conserve inventaires. Comparer un petit atelier autonome à une installation connectée : tous deux réalisent la même recette, cette dernière réduit mesurablement les manipulations sans exiger une collecte sans choix.

### C — Archipel habitable et réseau

#### J6. Infrastructures d'île et défense
- Quais accessibles depuis la terre et la mer, phares repères, entrepôts, passerelles, tours de veille, abris de chantier, fortifications et accès réparables. Le site et le besoin local justifient un aménagement : minerai proche, débarquement sûr, traversée plus courte, visibilité, vent/exposition ou menace. Le joueur découvre des occasions, pas des parcelles scriptées à cocher.
- Dégâts et réparations deviennent lisibles ; préciser attaque, élément touché, réaction possible. Pas de destruction opaque hors simulation active, pas de catastrophe en chaîne lors du chargement. Toujours offrir un chemin de repli/reconstruction et éviter les dommages qui neutralisent toute progression.
- **Choix joueur** : base côtière connectée ou refuge sur hauteur ; défense par plusieurs lignes de circulation, raccourci de quai ou stockage de proximité, petite station de réparation ou fort complet.
- **Acceptation** : mêmes pièces et règles sur au moins deux reliefs/graines nettement différents ; quai utilisable à pied et depuis l'accès maritime existant, itinéraire réellement raccourci ; menace et réparation laissent un moyen de revenir à un état jouable, sans perte arbitraire des possessions.

#### J7. Production et circulation inter-îles
- Navettes/logistique facultatives entre quais aménagés, avec capacité, délai, état de chargement, réserve de sortie, trajet et éventuelle obstruction lisibles. Commencer par une simulation agrégée, pas une flotte de personnages simulés par image. Ressources et services des îles différencient naturellement les stratégies.
- Les plans personnels réutilisent des assemblages déjà conçus, à coût réel, avec validation terrain et supports avant pose. Les variantes et améliorations élargissent les choix, ne forcent pas à raser toute une base. Option de spécialisation ou autonomie locale ; aucun passage obligatoire par un « hub maximal ».
- **Choix joueur** : port central et petites îles spécialisées, deux bases autonomes, une résidence et un atelier de l'autre côté d'un chenal.
- **Acceptation** : acheminer une petite commande puis une série, annuler/modifier route sans dupliquer/perdre le stock, état persistant au rechargement et hors caméra, blocage explicite ; deux organisations distinctes fonctionnent sans utiliser un bâtiment obligatoire. Mesurer la réduction de voyages répétitifs avec les mêmes quantités produites.

## 4. Garde-fous et définition de terminé

- Pas de plafond de pièces augmenté avant d'avoir mesuré le coût réel. Profiler d'abord 20/50/100 pièces (limite actuelle), puis prototype 250/500/1000 seulement pour anticiper, pas promettre ces volumes. Mesurer temps de simulation et rendu, plus haut temps de frame, appels de dessin, RAM, sauvegarde/chargement et latence de validation. Définir des budgets desktop/mobile avec le matériel de test cloud disponible ; comparer au candidat avant/après, enregistrer résultats et contexte. Le graphe ne se recalcule que sur la zone modifiée ; éviter détails hors caméra, employer instanciation des GLB compatibles et simulation agrégée.
- Pas de grind : ressource et coût visibles avant le geste, placement en série ne prélève que les pièces posées ; pas d'XP récompensant l'assemblage/démontage en boucle ; réparation/expérimentation non punitives. Jeu minimal accessible tôt ; améliorations intéressantes via exploration et besoins, non via nombre forcé de murs ou chaises.
- Tester la compatibilité des saves existantes avec fixtures : base au plafond de 100, inventaire plein, ancien caillebotis, atelier près d'un mur, objet ancien sans champ ajouté. Les données persistent à deux chargements. Aucune migration destructive silencieuse.
- Tester chaque nouveau GLB : présence de planche/source Blender, variantes distinctes, pivot, dimensions, ancrages, collider et accessibilité ; comparer aperçu/final et modèle en jeu. Les tests de données seuls ne remplacent pas une démonstration jouée.
- Scénarios de validation : cabane compacte, cour artisanale, base sur pilotis. Même survie de base, stratégies et parcours distincts ; test d'exploration d'une seconde île. Observer raisons de bâtir spontanément, nombre d'actions répétitives, compréhension des refus et confiance lors d'un remaniement. Les objectifs chiffrés sont à fixer après mesure, sans présenter des estimations comme résultats.
- Pas de modification en production par ce document. Chaque jalon requiert branche de développement, vérification ciblée et traces de tests avant de prétendre à une livraison.

## 5. Références de conception

### Fonctionnalités documentées par les studios
- [Valheim — Hildir's Request, notes de mise à jour](https://store.steampowered.com/news/posts/?appids=892970&enddate=1693393302&feed=steam_community_announcements) : sélection précise des ancrages et réglages de partie.
- [Grounded — Super Duper Update](https://grounded.obsidian.net/news/grounded/update-1-2) : placement groupé, confort et diversité des objets, rendements décroissants des doublons.
- [Grounded — Update 1.1](https://grounded.obsidian.net/news/grounded/a-holiday-treat) : trajet par tyrolienne dans les deux sens.
- [Enshrouded — Souls of the Frozen Frontier](https://enshrouded.com/en-US/news/enshrouded-souls-of-the-frozen-frontier-update) : abris, habitants, animaux et ressources produites.
- [V Rising — notes 1.1](https://blog.stunlock.com/v-rising-1-1-patch-notes/) : inventaire de domaine, transfert entre stations. [Gloomrot](https://playvrising.com/expansions/gloomrot/) : étages.
- [Satisfactory — présentation officielle](https://www.satisfactorygame.com/) : logistique et production ; [Update 7](https://store.steampowered.com/news/posts/?appids=526870&enddate=1686668490&feed=steam_community_announcements) : conception de plans réutilisables.
- [Sons of the Forest — présentation officielle](https://store.steampowered.com/app/1326470/Sons_Of_The_Forest/) : construction matérielle et saisons.

### Témoignages qualitatifs, sans représentativité statistique
- [Valheim — temps consacré aux bases](https://www.reddit.com/r/valheim/comments/1abtebf) : des projets architecturaux spontanés deviennent un objectif à part entière.
- [Enshrouded — projet de base de 300 heures](https://www.reddit.com/r/Enshrouded/comments/1foql1r) : intérêt de l'expression personnelle, et limite de l'efficacité pure lorsqu'elle rend les bâtiments uniformes.
- [V Rising — conseils de construction](https://www.reddit.com/r/vrising/comments/1d9pmdu) : joueurs organisant stockage, accès, ateliers spécialisés et villages.
- [Grounded — base favorite](https://www.reddit.com/r/GroundedGame/comments/134uilc) : intérêt des réseaux d'avant-postes et de leur confort.
- [Valheim — frustration liée à la stabilité](https://www.reddit.com/r/valheim/comments/lggn8r) : difficulté à prévoir les échecs de support.
- [Valheim — transport du minerai](https://af.reddit.com/r/valheim/comments/1f74e33/stone_golem_destoryed_my_portal_seeker_camped_my/?sort=confidence) : une corvée de transport peut décourager et conduire à modifier les règles du jeu.

La recommandation est une synthèse de conception, non un classement mesuré des jeux ou une garantie que leur mécanique produit les mêmes effets dans Duskvarn.
