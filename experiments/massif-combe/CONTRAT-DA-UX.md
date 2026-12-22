# Combe alpine — contrat DA/UX LAB105 natif

Base frein f8b235c7, aucune intégration appareil/UI dans ce banc. Planche prospective originale obligatoire avant Blender. Le terrain réel est inchangé : Y évalué par `massifBaseSite(s).height`, profil seed déterministe, poussière neige si Y≥14. Une vraie combe basse autour d'un rocher préexistant, pas une forêt infinie. Aucune découverte forcée. 

| Profil | Centre local | Seed | Centre monde |
|---|---|---|---|
|legacy|(-48,+49)|42|(122,-236)|
|legacy|(-48,+49)|233|(126,-236)|
|bifurqué|(-50,+51)|317|(124,-234)|

Offsets X/Z mètres, pivot centre sol, +Y haut +Z avant, yaw artistique libre déterministe sans rotation collision circulaire. Hauteurs approximatives de DA, pas de nouveau volume moteur hors empreinte. Les ressources et sol y exacts sont exposés dans `presentationMassif(s)?.combe.resources/decorative` (uniquement combe activée, le site n'est pas activé dans le jeu public).

| Objet (id) | Offset | Quantité | Rayon solide VRAI tant actif | Gabarit DA |
|---|---|---:|---:|---|
|combe-bois-1|(-3,0)|6 bois|.64|pin tordu récoltable ~3.2m haut; couronne 1.4–1.65m, vrai tronc au pivot|
|combe-bois-2|(+3,0)|5 bois|.64|Autre silhouette récoltable, même lecture de ressource|
|combe-pierre-4|(-2,+3)|5 pierre|1.15|affleurement 1.1m hauteur max, texture fissurée lisible|
|combe-fibre-5|(+2,+3)|3 fibre|0|touffe basse ~.45m, sans collision|
|combe-pin-tordu|(0,-3)|aucune|.64 permanent|silhouette décorative contorsion distincte, sans apparence de récolte|

Le décor ne possède aucun champ left/max ni id de récolte ; le joueur doit pouvoir le distinguer avant action (silhouette radicalement différente, absence de marque de récolte). Toute ressource avec left>0 garde le rayon natif intact : ne pas réduire collision à chaque coup. Épuisé left=0 : rayon0, pin souche très basse ≤.1m cohérente sans collision, pierre quelques éclats au sol d'une hauteur négligeable, fibre absente. Repousse visible uniquement au retour réel left=max après délai monde natif 1800/2700/900s ; si acteur à <2m, chantier à <4m ou support réel incompatible, reste épuisé. Aucun chrono mural, aucune animation fictive qui récolte à la place du joueur. 

`presentationMassif(s).combe` expose centre, resources (id,kind,left,max,regrowAt si épuisé, x,z,y,radius), decorative, targetId réel ou null, ready calculé par la transaction native (portée2.65m, terrain/occupants/hauteur directe, joueur à pied, stock disponible et endurance). UX futur : utiliser **ready**, pas proximité brute ; choisir la cible native `gatherCombe` (id facultatif et contrôlé), aucun bouton actif au décor ou à la ressource épuisée. Texte bref « Pin · bois », « Affleurement · pierre », « Fibres » ; action et effet clair, aucune recette/itinéraire révélés. Le joueur chargé peut ignorer la combe et aller au chantier haut; ni repère obligatoire ni gate. Sons/hache/pic existants confirmés seulement sur vraie récolte, futurs tests mobiles/DA sur captures, pas revendiqués ici.

Collision solide réelle (pierre a bloqué une ligne du test, détours pratiqués, aucun déplacement terrain). L'activation technique `enableCombe(s)` au vrai quai sûr préserve anciens 101–104 ; version105 si activé, même si presqu'île non visitée, et refus atomique si ancien camp est dans l'emplacement. Future intégration nouveau carnet par défaut après revue, ancienne compatibilité soigneuse, jamais une clé du joueur.
