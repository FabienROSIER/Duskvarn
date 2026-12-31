# A7 — Deux camps : raison concrète de rester sur une autre rive (étude à règles constantes)

**31 décembre 2026 — papier et diagnostic natif seulement.** Base 0.1.151, checkout `579c42ace21ab5e7e6b770c2ff279c807aef263c` (arbre `60c1c9349cb7e15a7ebf9173820e36c11a4b2fb0`, source `88d1d659b906eef835d71d7006827cdb6fb47739`). A7/T7 : comparer deux camps sur deux graines et reconnaître une motivation existante avant d'ajouter quoi que ce soit. Aucun changement de règles, de sauvegardes, de ressources, d'assets ou de code produit.

## Hypothèse et protocole

Un camp principal est le foyer réellement payé sous le refuge naturel du Rivage. Le deuxième camp serait un relais au plateau du Goulet noir, sur la route de la réserve de basalte. Deux options existantes : toit seul (4 bois, 3 fibres) ou toit + foyer (7 bois, 3 pierres, 3 fibres). Comparaison avec zéro construction locale et le relief naturel. Ce n'est pas une nouvelle mission, ni une nouvelle restriction de transport.

- Graines 42 et 233, parités opposées et relief/côte/position du plateau différents ; deux terrains seulement, pas une preuve de généralité pour tout l'archipel. Même routine selon le terrain natif.
- Depuis `newWorld`, marcher, récolter et payer le foyer du Rivage, survivre jusqu'à la vraie aube grâce à ce foyer. Pas de hache ni de stèle imposée. L'autre lot de 7 bois/3 pierres/3 fibres est récolté via `reach/gather`, pas injecté. Temps d'acquisition des 13 unités avec l'aller-retour depuis le foyer après l'aube : respectivement 19,467 s et 19,800 s.
- Faire avancer le temps réellement au foyer jusqu'à 1460 ou 1474, quitter le refuge à pied jusqu'au quai, emprunter le large avec les commandes de canot natives et débarquer réellement. Arrivée plateau avant pluie (t1495,058 / t1494,417) ou juste avant le début de la pluie à t1510 (t1509,058 / t1508,417). Distance d'une randonnée au basalte ~22 m ; parcours retour ~22 m. Les temps sont des **secondes de simulation native**, non des mesures de vitesse de joueur humain ni de GPU ; les commandes synchrones de pose/récolte ne chronomètrent pas le choix d’un plan, le temps de visée ou les pressions humaines.
- À chaque arrivée, sérialiser et cloner le même état valide pour les alternatives. `inspectConstruction` et `place` sur le point du plateau autorisent et débitent réellement chaque ouvrage, sans obstruer de ressource renouvelable. Au retour, vérification de réouverture et identité des bytes sérialisés. Aucun setter de joueur, inventaire, heure, drapeau ni dommage artificiel. Les anciens carnets de production ne sont pas lus ou modifiés.
- Prendre une pierre du stock réel de quatre puis revenir au plateau pour mesure de température. Réitérer le parcours une fois **uniquement comme durée d'exposition contrôlée**, représentative d'une poursuite locale de l'exploration. Il n'y a pas de raison de fractionner la récolte de basalte : le diagnostic complémentaire prend les **quatre pierres en une seule visite**, sans plafond ni voyage imposé, et revient au Rivage. Le coût de 13 unités n'est jamais présenté comme amorti en quatre pierres : le relais n'a de sens que si le joueur souhaite rester, revenir, ou continuer d'explorer les lieux.
- Critère commun de récupération mesuré : atteindre 90 de température (seuil de comparaison de cette étude, pas une règle ni une obligation du jeu). Au départ, toutes les branches ont 100 PV. Pas de mort ; aucun raccourci de mouvement. Le scénario de retour au foyer puis reprise immédiate de la traversée est un **contre-exemple expérimental risqué**, non une recommandation de navigation en temps réel. On teste les deux passages pour la retraite unique, sans obligation de réembarquer sous la pluie.

## Mesures

### Excursion courte, avant la pluie

| Graine | Arrivée plateau (t) | Temps de marche aller+retour réserve | Température au premier retour, sans relais | Sans relais, toit seul, toit+foyer |
|---|---:|---:|---:|---|
| 42 | 1495,058 | 9,550 s | 100 | Tous 100 PV, récupération 0 s |
| 233 | 1494,417 | 9,475 s | 100 | Tous 100 PV, récupération 0 s |

À cette heure et pour ce court objectif, pas d'intérêt thermique immédiat à construire un deuxième camp. Le joueur peut garder ses matériaux. Même avec le début de l'averse pendant la seconde boucle expérimentale, les deux graines restent au-dessus de 88 à 100 PV sans ouvrage local. Pas de course forcée à la construction.

### Poursuite au début de la pluie

| Graine | Sans relais au premier retour | Au relief naturel, après 10 s | Toit seul : 1re récupération jusqu'à 90 | Toit seul : 2e récupération | Toit + foyer : 1er / 2e retour |
|---|---|---|---|---|---|
| 42 | 67,050 °j, 100 PV | 60,250, 100 PV | 7,25 s (69,761→90,061) | 8,75 s (66,043→90,543) | 90,236 / 90,236, 100 PV, 0 s d'attente |
| 233 | 68,927 °j, 100 PV | 62,127, 100 PV | 6,75 s (71,684→90,584) | 8,25 s (66,926→90,026) | 91,506 / 90,212, 100 PV, 0 s d'attente |

« °j » : unité de température du jeu, pas des degrés Celsius ni une unité physique. Au plateau en pluie, `thermalForecast` sur un pas de 0,25 s donne **−0,17** sous le relief, **+0,70** sous le toit seul et **+3,50** auprès du foyer abrité à ces niveaux de température. Ce sont les règles natives, pas une chaleur fictive : +2,8/s à couvert contre +14/s près d'un feu allumé, avant saturation. Le toit coupe la pluie et le foyer couvert reste actif. La construction ne change ni la marche vers la réserve ni son stock. Le toit seul laisse les 3 bois/3 pierres disponibles pour un autre usage ; le foyer coûte ces 6 unités supplémentaires. Sur ces deux cycles contrôlés, le foyer évite 16 s et 15 s d'attente respectivement, sans qu'une attente soit un passage obligatoire.

### Une seule récolte de quatre pierres et retour sans relais : alternative de liberté

Le stock est réellement vidé de 4 à 0 en **un seul passage** à la réserve ; le joueur revient avec exactement ses matériaux de départ et les quatre pierres, sans achat de camp. Temps ci-dessous depuis le plateau, incluant la visite, la traversée de retour et le réchauffement au refuge jusqu'à 90.

| Graine, horaire | Chenal : temps, PV finaux | Large : temps, PV finaux |
|---|---|---|
| 42, tôt | 54,783 s ; 100 | 49,700 s ; 97,790 |
| 233, tôt | 53,733 s ; 100 | 48,867 s ; 100 |
| 42, pluie | 55,767 s ; 62,630 | 50,217 s ; 57,520 |
| 233, pluie | 54,900 s ; 66,985 | 49,633 s ; 60,265 |

Cette stratégie est tout à fait réalisable. L'heure et le choix de navigation comptent ; le détour par le chenal préserve mieux les PV dans ces essais, le large économise du temps. Elle ne requiert ni nouvelle pénurie ni quête artificielle. En pluie, si l'on **veut reprendre immédiatement la même expédition** après retour au refuge, le chenal aller/retour coûte au total 86,450 / 85,075 s depuis le plateau après la première pierre, et l'arrivée à nouveau au plateau est dangereusement froide (11,100 / 10,397, PV 59,225 / 63,105), malgré la récupération à 91 / 91,35 avant de quitter le foyer. Refuser ce retour immédiat est une bonne décision de joueur : les essais n'en font ni une route recommandée ni une obligation. Le relief, quant à lui, ralentit la perte mais ne permet pas de se réchauffer sous la pluie.

## Arbitrage A7

**Conserver la mécanique de camp existante ; ne pas créer un système de deuxième camp ni une mission obligatoire de relais.** Le choix est déjà naturellement motivé : une visite courte et planifiée à la belle heure garde tous les matériaux, tandis qu'un joueur souhaitant prolonger l'exploration au Goulet dispose d'un vrai intérêt à abriter localement sa chaleur (toit seul, foyer si les trajets se prolongent). Le second camp n'est pas dominé dans tous les cas par le camp initial ; il n'est pas non plus universellement optimal. C'est l'arbitrage recherché.

Les interfaces existantes distinguent les rives (Tests `camp-par-rive.spec.ts`) et la chaleur localisée est déjà vraie. La .148–.151 ajoute de la lisibilité et des avertissements de repousse : aucun défaut de fonctionnement supplémentaire mis en évidence par ce diagnostic. Ne pas inventer une réserve par rive, un plafond de charge, un consommable de feu, une récompense de relais, un verrou ou une obligation d'établir deux camps. Si la motivation est spontanément peu comprise au playtest, retravailler uniquement un conseil optionnel au départ du quai, en fonction de la météo et de ce qu'il reste réellement à explorer ; ne pas annoncer un nouveau but. Ne pas présenter « construire le second foyer » comme l'unique solution, ni imposer d'attendre 90.

**Critère humain restant :** sans guider le joueur, observer s'il prévoit la pluie, choisit une visite courte ou un relais, sait pourquoi le toit seul est un compromis et retrouve son camp à l'autre rive. Demander son motif réel, pas une confirmation de l'interprétation de l'audit. Le diagnostic prouve les coûts, l'effet thermique, les routes, les états enregistrables et la possibilité de partir sans camp, mais ne prouve ni plaisir, ni intuitivité, ni intérêt durable.

## Reproduction et intégrité

Depuis le checkout exact .151 (ou une branche dont les mêmes fichiers source et fixtures sont byte-identiques) :

```sh
node --experimental-strip-types <chemin>/A7-camps-diagnostic-31DEC.mjs > mesures.json
cmp mesures.json <chemin>/A7-camps-mesures-31DEC.json
```

Deux exécutions indépendantes ont produit exactement la même sortie, SHA-256 `05341a49bdce61c34c7c175496c6979c1f10354146360541494ae7798d296e73`. Le script joint contient les assertions de paiement, récolte, déplacement, navigation, absence de mort, conservation du sac en mer et restauration. Les données détaillées et états terminaux par stratégie sont dans le JSON compagnon ; ce ne sont pas des sauvegardes de joueur.
