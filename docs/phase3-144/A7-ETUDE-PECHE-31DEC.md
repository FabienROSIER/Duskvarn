# A7 — Deuxième pêche volontaire : repas, réserve ou simple attente ? (31 décembre)

**Décision proposée : conserver.** Ne pas transformer le carrelet en objectif cyclique, en source de butin supplémentaire ni en passage obligé. La prise supplémentaire a une utilité conditionnelle bien réelle (réserve renouvelable de soins après une sortie depuis un foyer déjà construit), mais peu de valeur immédiate dans une partie calme où les vitaux sont pleins. La spontanéité du choix reste à vérifier par un test humain.

## Périmètre et méthode

Produit .151, commit de référence GitHub `477d55a1c565662841db956ac8b901f561c65025`, arbre `60c1c9349cb7e15a7ebf9173820e36c11a4b2fb0` (checkout cloud isolé `579c42ace21ab5e7e6b770c2ff279c807aef263c`). Cette étude n'altère ni code de jeu, ni assets, ni règles, ni sauvegardes de production ; aucune nouvelle fonctionnalité. Elle complète A7-scierie, sans refaire les tests normatifs déjà acquis dans `tests/a7-native-value.test.ts`.

- Deux graines 42 et 233, simulateur natif, pas une mesure de FPS, de temps réel humain ou de difficulté perceptive. Aucun setter de pose, d'horloge, de sac, de santé, de météo ou de progression. Départ par `matinSansHache` : nouvelle partie, récolte de 3 bois/3 pierres, vrai paiement du foyer du Rivage, première aube réelle. Puis marche, ressources supplémentaires réellement récoltées, canot dirigé par l'API native, portage réel du bloc, montage, deux vrais gestes abaisser/relever, foyer du Goulet réellement payé.
- Les comparaisons après la première ou seconde prise sont des clones **serialize → restore**, vérifiés octet pour octet avant action ; les branches ne constituent pas une chronologie parcourue par un seul joueur. Les gains sont lus après l'action réellement exécutée. Le stress « blessure » est volontairement provoqué par une vraie attaque territoriale de la Patelle après une vraie marche, pas par affectation de PV ; ce n'est pas la simulation d'une intention spontanée.
- Tous les parcours sont sans décès, sans hache ni stèle, sans corde, sans prélèvement artificiel du basalte (4 restent sur place). Le bloc est porté à bras ; pas de cadeau ni d'usage du bac. Le test s'arrête au Goulet ; pas d'affirmation sur le temps du retour maritime.
- `A7-peche-diagnostic-31DEC.mjs`, à lancer depuis un checkout compatible avec Node 24 : `node --experimental-strip-types docs/phase3-144/A7-peche-diagnostic-31DEC.mjs .`. Résultats `A7-peche-mesures-31DEC.json`, deux exécutions locales identiques octet pour octet (SHA-256 `f46602cbb16bdf2ce29d3afc6686d232b1fc0883759f3f87f37111791558c777`). Les mesures en secondes sont exclusivement des secondes de jeu.

## Ce que les règles actuelles produisent réellement

| Solution | Règle native |
|---|---|
| Carrelet | Bloc porté une fois, pas de coût de consommable si portage à bras. Relever sur le banc : approche 0–3,5 s, passage 3,5–6,5 s, cycle 11 s. Quitter la portée du levier annule le filet abaissé. |
| Poisson | Une seule prise en réserve (hors sac, pas d'empilement), relance refusée tant qu'elle est gardée. Peut être braisé près d'un vrai foyer qui brûle ; aucun autre ingrédient, jusqu'à +22 vie/+22 souffle et récupération **portée** à 55 s, non cumulée. Refus si vie/souffle pleins **et** repas encore à 55 s. |
| Baie | Une baie, même plafond +22 souffle et repas 55 s, aucun soin de PV, sans foyer ; peut être consommée à terre. |
| Pansement | 2 fibres + 1 baie, jusqu'à +25 PV à terre, sans foyer et sans rafraîchir le repas. Refus si vie pleine. |
| Infusion chaude | 2 baies + 1 bois, foyer allumé, jusqu'à +40 chaleur et +35 souffle, sans soin direct ni rafraîchissement du repas. |
| Pas de consommable | Souffle régénéré à +9/s à terre sans repas, +16/s avec repas lorsqu'on ne court pas ; +0,6 PV/s près d'un foyer allumé, sous réserve de ne pas subir le froid ni une nouvelle attaque. Foyer nu éteint sous la pluie s'il n'est pas abrité. |

Références : `src/contrepoids.ts` (`operateCounterweight`, `stepCounterweight`, `counterweightNet`) ; `src/world.ts` (`useCarrelet`, `carreletFishBlocker`, `carreletFishPreview`, `eatCarreletFish`, `eat`, `recipeState`, `assemble`, `warmth`, `applyLandEndurance`, `applyLandThermalVitals`). La pêche n'est pas un remplacement arbitraire de l'alimentation ou de l'exploration.

## Mesures — coût de mise en place et deuxième prise

| Temps depuis l'aube (s de jeu) | Graine 42 | Graine 233 |
|---|---:|---:|
| Sac préparé : 4 bois, 3 pierres, 2 fibres, 3 baies | 11,03 | 10,33 |
| Accostage au Goulet | 45,22 | 43,60 |
| Montage du contrepoids | 66,98 | 65,73 |
| Première prise | 70,80 | 69,55 |
| Deuxième prise (après braiser la première au foyer construit à portée) | 74,62 | 73,37 |
| Durée propre d'une prise, après montage, dans chaque cas | 3,82 | 3,82 |

Les durées ne comprennent pas le temps humain d'observation, de décision, d'interface ou de raté. Ici le diagnostic relève le filet 0,30 s après le **vrai** passage du banc détecté, et non à partir d'une horloge écrasée. Le foyer ajouté au Goulet coûte 3 bois + 3 pierres et est placé sur un emplacement réellement accepté. Il est à portée du levier et brûle à cette heure sèche. Il reste dans le sac 1 bois, 0 pierre, 2 fibres, 3 baies. Il y a zéro nœud de baies dans le Goulet généré pour chacune de ces deux graines ; les trois baies ont donc été emportées du Rivage (1,17/0,93 s pour les trois après l'approche du nœud, sur ce trajet précis ; pas une durée générique garantie). Sans foyer, le poisson pêché est réellement refusé à la cuisson alors que la vraie baie se mange immédiatement, sans dépenser les 3+3 de camp.

**À vitaux pleins :** la première prise braisée ne donne ni PV ni souffle ; elle donne le repas de 55 s, exactement comme la baie. La première prise peut aussi rester en réserve si l'on mange une baie. La deuxième prise arrive 3,82 s après le premier repas : le repas reste à 51,18 s. Braiser aussitôt ne fait que rafraîchir de 3,82 s et consomme l'unique prise, sans PV/souffle gagné. À l'inverse, la deuxième prise conservée survit dans le carnet, sans nouvel emplacement de stock ; une attente native de 56 s laisse le repas expirer, la prise est toujours là, le nouveau braisage rend les 55 s. Pas de preuve qu'attendre 56 s uniquement pour se nourrir soit agréable : on peut faire autre chose.

## Mesures — intérêt concret de garder la deuxième prise

**Effort bref identique**, même base payée et même prise gardée, course réelle aller-retour vers la cale. Au retour, les deux graines ont 76,67 souffle, 100 PV et chaleur pleine, repas 49,52 s. Comparaisons au même instant :

| Action | Souffle final | Repas restant | Coût / délai |
|---|---:|---:|---|
| Poisson gardé | 98,67 | 55 s | prise consommée, aucun ingrédient |
| Baie | 98,67 | 55 s | 1 baie, conserve le poisson |
| Attendre le même souffle | 98,80 | ≈48,13 s | 1,38 s de jeu, aucun consommable |
| Infusion | 100 | 49,52 s | 2 baies + 1 bois, conserve poisson |
| Pansement | refusé | 49,52 s | vie pleine, aucun débit |

Pour le souffle seul dans ce cas, l'attente de 1,38 s ou la baie est une alternative très forte ; le poisson n'a pas à être promu automatiquement. On ne doit pas épuiser artificiellement les baies ou imposer une deuxième visite pour lui donner de la valeur.

**Blessure réelle contrôlée**, attaque de la Patelle laissée volontairement aboutir. 86 PV au coup, 86,74 PV après retour à pied au foyer (début de guérison passive), 100 souffle/chaleur. Les deux graines donnent les mêmes gains, temps d'approche légèrement différents. Même camp et même possession de la deuxième prise :

| Action | PV final | Repas | Délai/coût |
|---|---:|---:|---|
| Poisson gardé | 100 | 55 s | immédiat, 0 ressource de sac, prise consommée |
| Pansement | 100 | 37,63 s / 37 s | immédiat, 2 fibres + 1 baie, prise conservée |
| Baie | 86,74 | 55 s | immédiat, 1 baie, aucune guérison |
| Guérison passive jusqu'au même PV | 100 | 15,53 s / 14,9 s | 22,10 s de jeu, aucun consommable |
| Infusion | refusée | inchangé | chaleur et souffle pleins, aucun débit |

Économie éprouvée d'un soin d'urgence sans dépenser la fibre ou la baie emportée : une deuxième pêche anticipée peut être un petit détour utile **si** le joueur occupe déjà ce camp et compte s'éloigner. La morsure volontaire n'est pas une stratégie recommandée ; la comparaison illustre seulement une situation où les vitaux sont naturellement altérés par le moteur. Le pansement reste préférable en déplacement loin d'un feu. Le poisson ne restaure pas directement la chaleur et le foyer nu testé ne garantit rien sous la pluie.

## Arbitrage / suites

- **Garder** : une installation physique à bras, un banc visible, une prise réservée, un vrai gain borné ; les alternatives simples (baie, attente, pansement, infusion) et le choix de construire un camp ou de passer son chemin. Ne pas augmenter le rendement ni le nombre de prises, introduire une jauge de faim, exiger un ingrédient artificiel, remplacer le banc par un timer magique, ni créer une récompense obligatoire.
- **Lisibilité** : le texte courant dit vrai (« Poisson en réserve · braise-le au foyer. Fabrication → Survie. ») et le gain courant fait déjà partie des tests A7 (`Récupération portée à 55 s`, valeurs plafonnées, pas de fausse vie). Dans la situation sans besoin immédiat, garder le poisson au lieu de braiser aussitôt est cohérent. Il n'y a pas ici de preuve de confusion imposant une modification ; on pourrait clarifier l'intérêt de garder la prise uniquement si des joueurs l'ignorent réellement ou pensent devoir relancer immédiatement. Le retour autour d'un foyer reste une intention du joueur, pas un checkpoint de mission.
- **Réception humaine** : deux joueurs nouveaux au moins sur deux graines et PC/mobile ; observer sans expliquer s'ils comprennent le portage libre, choisissent une baie ou une prise volontaire, gardent/reprennent une prise après effort ou blessure et identifient le vrai foyer. Consigner ce qu'ils voulaient faire avant la seconde prise, le nombre de prises ratées, le détour réellement choisi, l'occasion de soin, ainsi que l'option abandonnée. Si la pêche répétée apparaît imposée ou ennuyeuse, revoir sa présentation/contextualisation avant toute règle ; si elle reste un petit service facultatif utile à certains camps, conserver. Aucun plaisir ou taux d'adoption réel n'est déduit des deux parcours automatisés.
