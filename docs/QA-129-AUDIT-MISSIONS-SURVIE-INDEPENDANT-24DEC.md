# Candidat .129 — audit indépendant partiel missions et survie

Source exacte 64acf66a7b5ab596c239716fa05064c0ba99205d, arbre b837e0d8909ec223436976c133da8df19a14fa90, comparée à c3ea1890adba3c5bd9b5f960db8879bed58b22af. Checkout vérifié, aucune modification source, aucun navigateur, aucune CI distante déclenchée et aucun PR/main. Audit de code et micro-probes natifs exécutés depuis les modules originaux; pas de nouvelle suite complète ni preuve exhaustive.

## Prédicats et compatibilité déjà couverts

- J2/J3 : previewJ2Kit/previewJ2Ramp/previewJ3Extension (world.ts 726–798), Rivage seulement, pas en mer ni sur un palier, Établi II et coût exact, protection du quai/râtelier/stèle/refuge/ressources principales, assise et accès réels, interdiction de chevauchement physique réciproque, dernier accès au casier. Démontage refuse ouvrage occupé/dépendant/sac plein, remboursement une seule fois. La voile de mission gratuite conserve son appendice à 101 après 100 pièces payées; lecteur strict (j2CapValid, readJ2), pas de généralisation du cap. Sources/tests : construction-j2-native.test.ts, construction-j2-sail-capacity.test.ts, construction-j3-native.test.ts (dont réserve refuge, dernier accès casier, vrai départ côtier, v7/v8/v9).
- Goulet/Aulnaie/Cloches/ferrures : J2/J3 interdits hors Rivage; protections historiques de cale, dernier accès ponton Aulnaie, levier et contrepoids, crête et vestige dans canPlaceGeometry conservées. sailAction exige descente du palier avant embarquement. syncBoatPlayer et mort effacent j2.on; canWakeAt teste les nouveaux volumes. Wrappers Cloches v7/8/9 conservent ordre canonique et marqueurs; placeFerrure garde son débit après seule pose native réussie, manageClochesSession garde son remboursement et bloque l'excursion. Aucune nouvelle commande de forge ou progression de mission.
- J4 : coveredSawing restreint au même rivage sec, Établi II, vrai socket et vrai auvent; newBatch grave seulement le nouveau lot, pas le lot en cours. production utilise le marqueur verrouillé, durée simulation 45→40,5 s ou II22,5→20,25 s; coût 3 bois, sortie 3 planches, collecte à capacité, effacement lot unique inchangés. Ajout/démontage de l'auvent pendant lot ne refait pas le calcul. manageClochesSession refuse nouveau lot couvert si modèle requis absent. Tests auvent-debit.test.ts : ancien lot, casier, capacité, refus transport, marqueurs historiques et vrai départ.
- J5 : quoteLocalSupply limité planche/corde, même rive, deux ID explicites, trajet court libre et vrai support casier, pas de joueur sur J2/J3 ni excursion. commitLocalSupply compare identité, octets et epoch, revalide puis appelle l'ancien assemble sur draft privé. Pas de nouveau champ de sauvegarde. Prérequis hache, recette, capacité 99, coûts inchangés; objectif et progression historique utilisent stocks/équipement. gather, craft, attack, assemble, collecte, fabrication ordinaire et acquisition d'outils ne reçoivent pas de nouvelle condition mission hors invalidation de ticket. Tests approvisionnement-local.test.ts (ABA, modèle/support, porte réelle, ancienne fabrication sans poste, deux sources distinctes et v7–9).
- Chaleur : warmth reste toit/refuge et foyer; stepLandThermalVitals conserve le seul bénéfice historique caillebotis au sol. Ni auvent J4 ni palier/extension ne confèrent automatiquement chaleur, couverture, immunité pluie ou récupération. J2 est une surface de marche, pas abri. Les portées historiques au sol (récolte, atelier, combat) sont calculées X/Z; la hauteur analytique J2/J3 ne s'injecte pas dans toutes les interactions. Aucun exploit de ressource impossible à atteindre démontré; il n'existe pas dans cette tranche de promesse universelle de portée 3D pour toutes actions.

Les tests cités sont ceux du code exact et de la qualification CPU antérieure, pas de prétention à les avoir tous rejoués dans cette recette.

## Hypothèse « J5 contourne le combat » réfutée par exécution native

recipeState, assemble, transferCrate, withdrawCrate ne bloquent historiquement pas un Fend-Sel actif. main.blocked()/lisiereBlocked() concerne notamment les modèles indisponibles, pas la simple présence d'un ennemi; le carnet met la simulation en pause conformément au comportement existant. Ne pas ajouter un interdit J5 seul pour corriger un supposé refus historique qui n'existe pas.

Protocole reproductible (mêmes coordonnées que fixture camp() d'approvisionnement-local.test.ts) :
1. Seed118, acteur x−9,z19,8, hache et stocks de fixture. Vrais place(etabli,{-9,17},0), place(casier,{-7,18},0), six dépôts natifs (3 bois, 1 pierre, 2 fibres); sac de fixture bois1/pierre4/fibre0/baies3. Temps initial de test t707. Préparer aperçu planche.
2. Avancer le vrai step(s,1/60,{x:0,z:0}) jusqu'au Fend-Sel vivant actif à moins de 3,5 m. **226 pas**, temps710,7667, ennemi traque HP42, x−5,56707 z20,28247, distance3,466667, joueur HP100/temp63,3233. Ennemi réellement généré par le moteur, non injecté dans cette expérience.
3. Confirmation de l'ancien aperçu : **refus** « Le camp ou le carnet a changé. Reprends l’aperçu. », octets strictement inchangés. Deux restore(raw) du même carnet actif : sur la première, vrai retrait 1 bois puis assemble('planche'); sur la seconde, vrai aperçu J5 + confirmation.
4. **Les deux chemins acceptent** et leurs octets finaux sont **strictement identiques**. Aperçu J5 pur. Le même camp hors combat donne également sac bois0, casier bois2/pierre1/fibre2 et stock planche1. Ce sont deux reproductions d'un même paiement, pas un artefact de comparaison d'un sac déjà consommé.

Conclusion : aucune régression J5 liée au combat reproduite. Interdire la fabrication en combat serait une nouvelle décision de gameplay générale, distincte du chantier.

## Observation réelle de combat J2 — avantage directionnel, pas invulnérabilité

Les PNJ restent volontairement au sol (voir limites du contrat CONSTRUCTION_J2_NATIF_LAB.md). solidHit ajoute l'empreinte basse, tandis que attack/enemyStep utilisent leurs seuils horizontaux historiques et interception mur/roche/meuble. Une protection géométrique directionnelle est possible.

Protocole : même site réel que construction-j2-native.test.ts, seed42, pose x−20,z9,a3π/2, stock de fixture Établi II et matériaux, vrai placeJ2Kit + attachJ2Ramp. Départ worldPoint(pose,0,-2.65), 32 pas natifs à60 Hz dans la direction locale +Z jusqu'à j2.on.part==='deck'. Pied3,835846, sol sous joueur3,116296. Temps de test t710, ennemi de fixture contrôlée HP42 en traque, pas une apparition aléatoire; on ne change pas la physique ni les phases, le vrai step conduit la charge. Facing joueur vers l'ennemi par un vrai pas de longueur faible sur le palier; attaque par attack normale.

| Approche de l'ennemi (local du palier) | Terrain départ | Distance minimale mesurée | Vie joueur après charge | Résultat |
|---|---:|---:|---:|---|
| (0,−4), face au pied de la rampe | 3,146388 | 2,413603 | 100→100 | traque→alerte→charge→fuite; vraie frappe ensuite, ennemi42→19 |
| (−4,0), premier flanc | 3,088074 | 1,060109 | 100→80 | charge touche réellement |
| (+4,0), autre flanc | 3,311149 | 1,060109 | 100→80 | charge touche réellement |

La rampe est un obstacle au PNJ sol; le centre joueur reste à portée de sa propre frappe dans le premier cas. Les deux flancs démontrent que le palier n'est **pas** invulnérable. Pas de nouvelle règle de ruse, pas d'extrapolation à toutes poses/ennemis/extension ni démonstration d'un exploit général en partie libre. L'avantage peut être tactique et intentionnel ; si le game design souhaite qu'un monstre contourne aussi la rampe, prévoir un test natif d'approche alternée et une modification séparée de l'IA et de l'interception, pas un changement silencieux de portée.

## Bilan

Audit partiel indépendant : pas de régression de mission/coût/ressource concrète démontrée dans ce périmètre. Une limitation/possibilité tactique directionnelle a été reproduite et quantifiée. Aucun correctif, aucune modification du candidat, aucune conclusion de qualification E2E complète.
