# Ce que coûte une nuit à Duskvarn

Note indépendante. Les essais proposés dans cette note sont des options. Voir les [arbitrages](AUDIT_DECISIONS.md), notamment sur le butin de la bête.

La décision qui m’intéresse le plus est de quitter un feu sûr pour gagner quelque chose avant l’aube. Aujourd’hui, je sais très vite comment sauver ma peau. Je sais beaucoup moins bien ce que je gagnerai à la risquer. Le carrelet et les ouvrages qui changent les trajets donnent une bonne piste pour la suite.

Cet examen porte sur le Rivage et le Goulet noir de la source publique 0.1.144. Les mesures proviennent du moteur TypeScript exécuté en mémoire avec Node 24, sans navigateur. Les temps sont ceux du monde. Les parcours guidés par coordonnées ignorent la recherche visuelle, les menus et le doigté humain. Les mentions « Lecture » décrivent le code. Les propositions restent à éprouver en jeu.

## 1. Six récoltes suffisent pour la nuit

**Mesure** — 66 parties neuves, trois parcours sur chacune des graines 1 à 20, 42 et 29039. Le champ de départ de `index.html` affiche 42 et `chosenSeed` dans `src/main.ts` utilise 29039 si le champ est vide. Pas de course, de repas, de hache, de voile, de combat volontaire ni de veille accélérée.

| Parcours puis immobilité jusqu’à l’aube | Parties sans mort | Vie à l’aube | Navigation débloquée |
|---|---|---|---|
| Trois bois, trois pierres, feu au centre du refuge | 22 sur 22 | 100 dans chaque partie | 22 sur 22 |
| Marche directe sous la roche | 7 sur 22 | 100 sur ces sept graines, 42 à 46 après quatre morts sur les autres | 22 sur 22 |
| Aucun geste depuis le départ | 0 sur 22 | 85 après six morts dans chaque partie | 22 sur 22 |

Le Fend-Sel est apparu dans les 66 parties. Le trajet avec foyer prend de **6,47 à 7,42 secondes simulées**. La vie ne descend jamais sous 100. Sur 42, le camp est prêt en 7,28 s. Le simple repli sous roche y coûte quatre morts et laisse 45 PV à l’aube, tandis que sur 29039 il suffit pour rester indemne. Ce résultat dépend du trajet et du point d’arrêt. La dernière colonne vérifie directement `navigationUnlocked`. L’embarquement lui-même sort de ce test.

Pour reproduire, depuis la racine publique, lancer `node --experimental-strip-types --input-type=module` et importer `* as w` depuis `./src/world.ts`. À chaque pas de `w.step`, utiliser 1/60 s et le vecteur cible moins joueur, ou le vecteur nul à l’arrêt. Partir de `w.newWorld(seed)`. Viser successivement `s.nodes[0]` et `s.nodes[3]` à 1,90 m ou moins. À chaque site vérifier `w.reach`, appeler trois fois `w.act` avec 30 pas immobiles après chaque action. Viser `s.shelter` à 1,40 m ou moins et appeler `w.place(s,'feu',s.shelter,0)`. Pour le deuxième parcours, ne garder que la marche au refuge. Pour le dernier, rester au départ. Avancer jusqu’à `s.t >= 900.01`. Relever `s.died`, `s.player.hp`, `s.enemySeen` et `w.navigationUnlocked(s)`. Aucun déplacement instantané ni stock ajouté dans cette expérience.

**Lecture** — Le départ à 498 laisse 112 s avant la pluie et 402 s avant l’aube. La veille à vitesse quadruple commence au plus tôt à 595 et s’interrompt à l’apparition du prédateur. Le feu correctement placé reste allumé sans recharge, réchauffe de 14 par seconde, soigne jusqu’à 0,6 par seconde et empêche le départ d’une nouvelle alerte. Il n’annule pas une charge déjà lancée. À l’inverse, la pluie au Rivage fait perdre 3,1 de chaleur par seconde dehors. À partir de 100, il faut environ 28 s pour atteindre le seuil de dommages, puis 36 s pour perdre 100 points de vie. Une cape double la première durée. Le choix de la tenue compte réellement au retour d’une expédition.

La mort conserve les outils et prélève la partie entière de 33 % de chaque ressource brute. Trois unités de chaque type sont donc intégralement protégées. Les planches et cordes échappent au prélèvement. Le temps continue. Le message « Tu as tenu jusqu’à l’aube » peut ainsi saluer six morts consécutives.

**Priorité haute** — Garder le repli sûr et l’accès au bateau. Distinguer une première nuit sans chute d’une reprise à l’aube dans le texte de réveil. Au premier foyer protégé, proposer une sortie facultative avec un bénéfice précis, par exemple rapporter les matériaux d’un potager avant le crépuscule pour rentrer récolter sous la pluie. Comparer en essai libre le nombre de sorties depuis le foyer, les retours réussis et le temps passé immobile. Éviter de transformer le refuge en corvée de combustible.

Repères — `src/world.ts` dans `hearthBurns`, `warmth`, `enemyStep`, `applyLandThermalVitals`, `advanceWorldClock`, `recoverDeathVitals` et `navigationUnlocked`. Voir aussi `src/veille.ts` dans `watchAvailability` et `watchStop`.

## 2. La toile offre une assurance mal expliquée

**Lecture** — Au quai, le choix irréversible est annoncé et le texte précise déjà que la roche coupe la pluie. Le feu est naturellement protégé à moins de 1,85 m du centre. Avec la toile, le rayon passe à 2,65 m. Pour le personnage, les rayons sont de 1,58 et 2,45 m. Surtout, un toit est candidat au réveil après la mort, selon l’ordre des toits et l’espace libre. La roche seule ne bénéficie pas de cette priorité.

Avec un feu bien centré, je choisis le treuil. En 12 s, il livre cinq bois, trois pierres et deux fibres, soit exactement un établi et une pierre restante. Sans camp, la caisse couvre aussi tout le coût du feu. La toile reprend l’avantage si mon foyer déborde de la roche ou si je veux favoriser un réveil à l’abri. C’est une différence de stratégie que le seul libellé « Garde le foyer au sec » exprime mal.

**Priorité haute** — Dans le choix du quai, distinguer « Ton foyer est déjà au sec » de « La toile couvrira ton foyer ». Ajouter « Repli possible au réveil » et, pour la caisse, « De quoi poser un établi ». Tester avec un foyer à 1,5 m puis à 2,2 m et avec un autre toit plus ancien. Ne promettre aucun réveil garanti.

Repères — `index.html` dans `choice-title`, `src/main.ts` dans `updateChoiceRoof`, `src/world.ts` dans `sailRoofPreparation`, `choose`, `wakePoint` et `costs`.

## 3. La première hache change la collecte, la seconde surtout le souffle

**Mesure isolée** — Graine 29039, tous les gisements initiaux du Rivage vidés une fois, sans repousse. À chaque geste, remettre le souffle à 100 et appliquer `planSelectedResourceGather` puis `applySelectedResourceGather` de `src/resource-gather.ts` jusqu’à épuisement du nœud. Répéter avec l’équipement indiqué préattribué. Cette mesure isole le rendement, sans trajets ni fabrication.

| Équipement | Gestes pour 106 bois | Souffle cumulé | Gestes pour 102 pierres | Souffle cumulé |
|---|---|---|---|---|
| Mains nues | 106 | 424 | 102 | 408 |
| Hache et pic | 41 | 287 | 40 | 160 |
| Avec tranchant renforcé | 41 | 246 | 40 | 160 |
| Hache II et pic II | 39 | 195 | 37 | 128 |

**Lecture** — Sur un pin renouvelable de six bois, trois ou quatre unités par coupe demandent toujours deux gestes. Sur sept, le gain apparaît. Les outils II coûtent ensemble quatre planches, deux cordes et sept pierres, une fois les prérequis acquis. Leur bénéfice en endurance est sensible sur une coupe intensive. Marcher rend déjà neuf points par seconde et une baie porte ce chiffre à seize pendant 55 s. Une promenade entre deux petits dépôts peut absorber tout le gain de souffle.

Les fibres et baies repoussent après 900 s, certains bois après 1 800 s et certaines pierres après 2 700 s. Il faut vider le gisement. Une construction à moins de 4 m ou le joueur à moins de 2 m retarde le retour. Le jeu sait déjà signaler ces obstacles via `resourceCycleInfo`.

**Essai peu coûteux** — Montrer le nombre de gestes restants sur le dépôt visé. Dans l’aperçu d’une construction, prévenir quand elle bloquera une repousse. Pour juger l’intérêt du niveau II, relever les gestes réellement économisés entre deux retours au camp avant de changer les coûts.

## 4. Le meilleur combat dépend de ce que je protège

**Mesure isolée** — Graine 29039, départ immobile, horloge réglée à 706,99. À chaque pas de 1/60 s, dès que l’ennemi est à 2,7 m ou moins et `fight` nul, orienter le joueur exactement vers lui et appeler `attack`. Les coups portés à mains nues tuent en cinq touches, la hache et le tranchant renforcé en deux chacun. Les trois essais finissent à 100 PV et rapportent deux fibres. L’orientation automatique et la réaction immédiate donnent une borne favorable. Ce protocole ne mesure aucune difficulté tactile.

**Lecture** — Le Fend-Sel a 42 PV. Les dégâts passent de 9 à 23 puis 34. Chaque touche non létale provoque la fuite, y compris pendant une charge. Une palissade peut intercepter le choc, la version renforcée repousse la bête. La Patelle a 54 PV, ce qui donne au tranchant un vrai passage de trois coups à deux. Son souffle engagé sur un cap fixe après 1,15 s récompense le déplacement latéral. La vaincre sécurise la zone. La Bête de lisière garde une touffe éloignée des grands chemins. Sa morsure exige une distance de 1,55 m ou moins, la récolte reste possible à 2,65 m. Observer et cueillir à distance constitue déjà une réponse valable.

**Proposition** — Faire découvrir le bénéfice du tranchant au Goulet. Conserver les trois réponses distinctes, interrompre, contourner ou rester à distance. Pour tester une raison de quitter le feu, comparer le butin actuel du Fend-Sel à une corde directement utilisable pour le contrepoids. La valeur brute reste de deux fibres. Mesurer si la destination de cette récompense devient plus claire.

Repères — `src/world.ts` dans `attack`, `enemyStep`, `attackPatelle` et `lisiereStep`, `src/patelle.ts` dans `advancePatelle`, `src/bete-lisiere.ts` dans `stepLisiere`.

## 5. Un camp productif se joue au retour

**Mesure isolée** — Graine 29039, sac initial fixé à 12 bois, 5 pierres, 5 fibres et 1 baie. Depuis le départ, poser un jardin à l’écart (−2, +1) et une scierie à (+2, +1), angle nul. Lancer `lin` et `sciage` avec `manage`, puis avancer 5 400 pas de 1/60 s. Les deux lots attendent. À distance égale, `footInteraction` propose le jardin posé en premier. `collect-restart` avec le lot courant laisse quatre fibres en poche et replante. La même action sur la scierie échoue faute de bois. `act` permet encore de prendre les trois planches. Après abandon du nouveau semis puis démontage des deux ateliers, le sac contient 9 bois, 5 pierres, 8 fibres, 1 baie et le stock 3 planches. Seule la mise du semis abandonné est perdue lors du démontage précédé de l’annulation.

**Lecture** — Le lin dégage quatre fibres nettes en 75 s, les fruits trois baies en 90 s. Les fruits alimentent le souffle, le pansement et l’infusion. Aucune faim périodique n’oblige à cultiver. La scierie change trois bois en trois planches en 45 s. À la main, il faut une hache et six bois. Deux lots économisent l’équivalent des six bois immobilisés dans la machine, que le démontage restitue par ailleurs. Améliorer divise la durée par deux. L’auvent bien aligné retranche ensuite 2,25 s par lot amélioré. Si je rentre après 90 s, toutes ces vitesses donnent trois planches sur une seule machine.

Le casier contient douze matériaux bruts par rive, le sac jusqu’à un million par type. Le casier se défend comme réserve contre la mort et appoint local. Le débit peut puiser dans un casier au lancement, la relance vérifie le sac. La récolte proche est pratique mais une porte à portée ou une ressource peut passer avant un lot prêt.

**Priorité haute** — Rendre le retour au camp plus utile. Présenter le prochain rendement net et l’origine du bois de relance. Signaler un second lot disponible quand une autre action capte le geste. Tester ensuite deux lots prépayés à la scierie améliorée. Après 90 s loin du camp, vérifier six planches pour six bois et aucune production gratuite. Définir au préalable le sort du second lot lors d’une annulation et d’une sauvegarde.

Repères — `src/world.ts` dans `jobs`, `assemble`, `batchDuration`, `readyStation`, `footInteraction`, `scierieCratePayment`, `manage` et `salvage`.

## 6. Le carrelet donne un sens au câble

**Lecture** — Le câble peut envoyer toute une réserve de pierre en une manœuvre. Sur 29039, le Goulet n’en contient que quatre dans la réserve haute. Deux gestes au pic suffisent. Le câble économise du souffle et permet de bâtir directement depuis le bac à réception. Sa vraie réussite est le contrepoids. Le porter ramène la vitesse à 56 % et empêche la course. Dépenser une corde épargne ce portage sur le trajet du bac, qui doit alors être libre. C’est un choix logistique tangible.

Le banc passe sur le filet de 3,5 à moins de 6,5 s dans un cycle de 11 s. Quitter la portée du levier annule la tentative. Un seul poisson peut être gardé. Au feu, il rend jusqu’à 22 PV, 22 de souffle et le même effet de repas qu’une baie. Le pansement soigne 25 PV sans feu pour deux fibres et une baie. Le poisson est renouvelable sans nouvel intrant et cumule deux usages, mais impose de revenir précisément là où la vie remonte déjà.

**Essai** — À la première prise, indiquer le gain réellement disponible et le foyer accessible. Observer si le joueur revient pêcher après le premier repas. Si l’usage reste unique, tester un effet de repas prolongé pour le prochain trajet à pied. Éviter d’augmenter seulement les soins au camp.

Repères — `src/cable.ts` dans `operateCable`, `src/contrepoids.ts` dans `operateCounterweight` et `stepCounterweight`, `src/world.ts` dans `step`, `constructionFromCable`, `useCarrelet` et `eatCarreletFish`.

## 7. Ce qui me ferait recommencer

**Lecture et hypothèse** — Les emplacements de départ encadrés par `STARTERS` et `generate` dans `src/terrain.ts` rendent le premier trajet fiable. Les ressources sauvages varient davantage. La pluie et la nuit reviennent aux mêmes phases d’un cycle de 900 s. Après la première nuit, le Fend-Sel peut réapparaître les nuits d’indice pair à partir de 2, entre 735 et 840 s du cycle, si le joueur est exposé au Rivage. Mon camp sûr reste une bonne solution.

Les décisions que j’aurais envie d’inverser dans une seconde partie changent les chemins. La claie permet une traversée à pied ou un accostage. À la halle, le ponton et les terrasses opposent accès en canot et terrain constructible. Les terrasses donnent d’autant plus envie de bâtir qu’une installation sur place modifie une tournée de production. Voir `act`, `fixerCaisson` et `canPlaceGeometry` dans `src/world.ts`, ainsi que `src/cite.ts`.

**Test de rejouabilité** — Reprendre une même sauvegarde avant le choix de la halle, essayer les deux ouvrages et demander de rentrer avec une récolte ou de préparer une halte chaude. Comparer les détours, les constructions effectivement utilisées et le motif donné pour préférer une branche. Si les deux trajets deviennent identiques dès la seconde tournée, déplacer une occasion de récolte ou de halte existante avant d’ajouter une nouvelle catégorie d’ouvrage.
