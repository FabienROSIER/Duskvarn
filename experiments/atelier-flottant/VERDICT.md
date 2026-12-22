# Atelier flottant / Ligne des cales — NO-GO pré-audit natif (22 décembre)

**Base .109 exacte** 5790b0e10410ea46fd4b43748f8eefaedaeed46d, arbre 7386de2cd0df7ca6b5894ba0c70076d721a9a643. Aucun moteur/UI/asset/carnet modifié ; aucune fin, construction flottante ni remorquage implémentés. Le banc était conditionnel à la preuve d'une vraie capacité utile au-delà d'une scierie à terre. Échec de ce critère avant développement.

## Design envisagé, et contrainte qui l'écarte

- Un deck 3,4 × 2,2 m (7,48 m²), une scierie native 2,15 × 0,87 m, rayon joueur .29 m, vrais couloirs .665 m. La construction terrestre refuse le sol sous l'eau `constructionGround<.36`, donc l'espace flottant serait une **nouvelle possibilité créative**. La coque Blender existante 3,727 × 1,614 m ; le moteur historique fait un contrôle 5 points avec rayon .46 m, insuffisant pour prouver un vrai remorquage. Il faudrait une enveloppe balayée d'au moins deux coques et liaison, à chaque translation et rotation, sans modifier la navigation historique.
- Deux cordes vers la même rive sont des liaisons traction seule : elles ne retiennent pas un rapprochement vers terre. Aucun fond bathymétrique moteur. Fixer la plateforme par un état « amarré » serait fictif. Deux bras rigides, encastrés horizontalement aux supports terrestres et articulés verticalement côté flottant, pourraient poser une vraie contrainte, longueur maximum 3 m pour cette tranche, coût selon matière et longueur. Deux simples bielles aux pivots yaw libres ne suffiraient pas non plus (degré de liberté résiduel). Il resterait à démontrer leur stabilité, la charge répartie, et le comportement aux vagues. Ne pas inventer d'ancre de fond, de masse certifiée ou de quai fixe ressorti de l'eau.
- Alternative « ponton déjà présent » : seuls les choix Cité/Aulnaie du Goulet ont ces ouvrages natifs. Le quai historique du Rivage est un couple position terre–berth ; pas deux supports structurels validés. Une extension au ponton peut ouvrir un **espace créatif** mais ne change pas la production de planches ; ne pas retirer à l'autre choix du joueur sa liberté.

## Géométrie réelle : rareté d'amarrages aux bonnes rives

Rejouer `node --experimental-strip-types experiments/atelier-flottant/audit.mjs`, résultats [MESURES.json](MESURES.json). Cherche près des deux quais historiques (cross −24..24 par .5 m, exclut ±4.5 m, along −8..7 par .5 m, 9 angles ±60°). Deck enveloppe 3.6×2.4 m, surface réellement eau à pas ≤.3 ; coque latérale enveloppe 3.8×1.7 m et écart à la plateforme, eau à pas ≤.2. Deux points secs dans le relief (Y ≥.4, quatre points à .15m Y ≥.32). Paires de bras de .25 à 5.05 m échantillonnées tous .1 m ; validation plus fine eau à pas ≤.05 m sur candidats courts. Pas de preuve de support structurel, route balayée, position d'objet libre, collision avec d'autres ouvrages ni hauteur de vagues : géométrie nécessaire, non suffisante.

| Graine | Rivage près quai (candidats eau) | Paire ≤3 m | meilleur max | Goulet paire ≤3m fine | meilleur max |
|---|---:|---:|---:|---:|---:|
|42|15087|0|3.35m|287|.95m|
|233|15319|0|3.45m|251|1.05m|
|317|15057|0|3.55m|265|1.05m|

Extension du scan au périmètre entier du Rivage : 120 angles, 29 rayons, 7 yaws, respectivement 7689/7703/7698 candidats eau. Seulement 1/5/8 paires courtes confirmées échantillonnées, toutes les meilleures à l'ouest (theta 150°/144°/150°) loin de la traversée est. Ni impossibilité mathématique continue ni exigence universelle ; mais modèle trop restrictif pour un service libre utile et répétable près des ports. Ne pas rallonger artificiellement la route, ni modifier la pente du terrain.

## Contre-épreuve B native, sans nouvel ouvrage

1. **Contrôle sec des six sites témoins**. État de jeu qualifié à la première attache sèche (horloge aube920, 9 bois/4 pierre/2 fibre, pas récolte ni arrivée jouées). `canPlace` trouve 128/89 (42 Rivage/Goulet), 85/62 (233), 229/111 (317) scieries candidates à ≤9m (positions multiples et potentiellement superposées, pas autant de places simultanées). Première scierie payée vraie à 1.25,2.50,6.75,3.25,2.75,2.25 m ; marche native si >3.5 m, 0.725s au maximum. `place(scierie)` débite 6/4/2, `manage(sciage)` 3 bois, 181 pas de .25 s puis `manage(collect)` => 3 planches à 45.25 s, sac vide, aucun dégât, 100PV tous. Les services secs ne dépendent donc pas d'un atelier flottant.
2. **Deux scieries près des vrais quais historiques**, départ qualifié (pas de collecte préalable) 18 bois/8 pierre/4 fibre, aube920, mêmes recettes réelles. Pose première scierie et démarre lot, embarque au Rivage, navigue par bouée du large, vrai accostage, place/démarre seconde scierie au Goulet, vrai retour, collecte Rivage puis vraie deuxième traversée et collecte Goulet. 3 traversées par graine, 9 restaurations exactes du carnet en mer (joueur/canot et horloge), ni téléportation ni bascule directe de région après départ. La scierie native produit déjà de façon asynchrone quand le joueur fait autre chose, les deux lots s'exécutent en parallèle. Le bref temps à attendre est mesuré, pas du contenu.

| Graine | Traversée native chacune (temps monde) | Temps total pour 6 planches | PV | Température finale |
|---|---:|---:|---:|---:|
|42|11.525s|56.825s|100|70.25|
|233|12.225s|57.675s|100|66.96|
|317|12.000s|57.500s|100|68.12|

Deux lots à terre = 6 bois (pour produire 6 planches) ; deux machines 12 bois/8 pierre/4 fibre, démontables avec restitution exacte si aucun lot. Une seule machine flottante coûterait au moins 6/4/2 machine + 16 bois/4 fibre pour deck et flotteurs, puis de vrais bras, attaches, remorque aux deux rives. Le sac natif transporte 1 million de chaque matière et 99 planches ; la capacité de fret ne constitue pas un bénéfice distinct. Une seule machine n'offre pas un parallélisme supérieur à deux ; à production égale deux lots successifs 90s, hors traversées. Taille/atelier/stock visuels ne justifient pas de fin. Le débit manuel actualisé en `assemble(planche)` reste 2 bois→1 planche immédiate si hache, moins rentable mais utile ponctuellement.

## Verdict et prochaine recherche

NO-GO utilité, durée et ligne rouge. Aucune A/B exécution flottante revendiquée : le **pré-audit B** falsifie la raison d'investir et la géométrie nécessaire est rarement viable au Rivage. Seul un intérêt créatif spatial pourrait subsister près d'un vrai ponton, à demander au joueur plutôt que transformer en fin. Aucun nouveau token/save ni test RED/GREEN du moteur parce qu'aucune implémentation n'a été entamée. Cette décision conserve tous les anciens carnets, le moteur et l'inventaire des parcours à l'identique.

Chercher une chaîne **automatique de flux matériel réellement utile** entre ateliers (source stock payé, destination matière machine limitée, énergie et charge réelles). Il faut démontrer une action répétitive réellement évitée **au-delà du parallélisme terrestre déjà disponible**, et non un bac qui transporte à la place du sac. Vérifier corridor/portées/appuis, énergie, conservation, vrai travail pendant activité indépendante, absence de clé et décision optionnelle. Si le meilleur camp + canot + inventaire reste aussi utile, NO-GO à nouveau. Aucun nombre d'heures de jeu.

Qualification du banc documentaire : 604/604 tests moteur, build Vite OK (avertissement historique de taille du bundle, non modifié), inventaire 460 parcours/163 fichiers, aucun navigateur démarré. Le premier essai moteur a signalé le titre de laboratoire placé avant l'en-tête 0.1.109 dans CHANGELOG, corrigé en sous-section avant la recette complète verte. Pas de changement de version.
