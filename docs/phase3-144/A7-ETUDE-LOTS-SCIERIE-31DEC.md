# A7 · Valeur d'un deuxième lot de scierie (étude T7b)

**Papier uniquement.** Aucun changement de règle, d'interface ou de code de jeu. Source exacte LAB .150+A0 3023eab39e7dd2cf3ebb20d7f7610b8977447848 (src 76d016511e8be7df92f0244dcd4f3afd5ac5eca2). Le plan directeur demande 15/30/45/90 secondes, comparaison 1 lot/2 payés/2 machines et réception réelle sans production hors-jeu.

## Mesure native

Camp contrôlé graine 118, même stock initial (100 bois, 100 pierres, 100 fibres, 20 planches et 20 cordes, plan établi II et hache disponibles). **Les quantités initiales sont volontairement contrôlées**, comme un test d'économie, pas une progression réellement récoltée. Les machines/auvent sont placés légalement et payés, améliorations payées avec la vraie commande, les lots lancés et collectés par les transactions natives ; horloge de monde avancée par son API native à pas 0,25 s. Aucun injecteur de production, aucun changement de coût, aucun faux lot mûr. Second emplacement validé par `canPlace` ; deux machines réellement posées et payées. Prix du chantier et coût du bois de chaque lot mesurés séparément. Contrôle : tentative de collecte immédiate refusée sans mutation.

Deux comportements :
- **Absent** : le joueur lance tous les lots possibles sur les machines existantes, ne revient pas avant l'instant mesuré ; « prêtes » restent dans la machine, pas dans le sac.
- **Présent optimisé** : le joueur revient à chaque échéance, collecte puis relance une fois, 6 planches maximum (deux lots de 3 bois payés). Cette comparaison est une borne basse de temps de monde, hors marche/menus/interruption ; elle n'est pas une moyenne humaine.

| Atelier | Coût installation (bois/pierre/fibre ; pl./cordes) | Durée du lot | Prêtes absent 15/30/45/90 s | Collectées présent 15/30/45/90 s |
|---|---|---:|---|---|
| 1 I | 6/4/2 ; 0/0 | 45 s | 0/0/3/3 | 0/0/3/6 |
| 1 II | 6/4/2 ; 2/1 | 22,5 s | 0/3/3/3 | 0/3/6/6 |
| 1 I + auvent | 12/4/6 ; 0/0 | 40,5 s | 0/0/3/3 | 0/0/3/6 |
| 1 II + auvent | 12/4/6 ; 2/1 | 20,25 s | 0/3/3/3 | 0/3/6/6 |
| 2 I | 12/8/4 ; 0/0 | 45 s chaque | 0/0/6/6 | 0/0/6/6 |
| 2 II | 12/8/4 ; 4/2 | 22,5 s chaque | 0/6/6/6 | 0/6/6/6 |

Un lot consomme 3 bois pour 3 planches ; deux lots consomment 6 bois pour 6 planches (indépendant du nombre de machines). Les 3 ou 6 planches prêtes n'apparaissent pas dans le sac de l'absent ; le nombre dans le stock n'augmente qu'à la collecte. La scierie améliorée permet déjà un véritable gain de cadence payé et choix d'implantation. L'auvent a un bénéfice modeste (−10 %), n'est pas exigé.

## Comparaison prudente avec un éventuel deuxième lot payé d'avance

**Hypothèse papier, non implémentée** : deux lots de 3 bois prépayés à une seule machine, travail séquentiel sans relance volontaire, sans accélération ni collecte magique. Pour un atelier I, 0/0/3/6 à 15/30/45/90 s ; II, 0/3/6/6 ; II couvert, mêmes valeurs discrètes mais 40,5 s pour les deux. Ce résultat égale seulement le meilleur joueur présent avec une machine. Le deuxième lot ne doit pas produire durant l'absence réelle hors jeu.

Ce service épargne **un retour à la machine et une transaction**, pas un trajet maritime garanti ni un travail entièrement nouveau. Une seconde scierie offre le vrai débit parallèle (6 planches à 45 s au lieu de 90 en I ; à 22,5 s au lieu de 45 en II), en échange d'un travail de construction supplémentaire ; ajouter une file qui produirait en parallèle dans la même machine annulerait ce choix. Le prepay peut intéresser un joueur qui part réellement explorer jusqu'après le deuxième délai, mais ce besoin n'est pas encore observé de façon spontanée.

**Arbitrage : maintenir l'économie et la scierie actuelle.** Ne pas engager un nouveau système de file à ce jour. Si des joueurs réclament naturellement une deuxième coupe pendant une autre activité, tester seulement un second lot séquentiel, réservé/consommé clairement au geste, avec annulation/reprise et sortie pleine contrôlées. Deux lots max ; prix inchangé, pas d'accumulation hors-ligne. Conserver un avantage substantiel à la deuxième machine et aux niveaux II. Si demande inexistante ou premier lot reste rarement collecté, abandonner le prototype.

Annexes : script diagnostic et JSON reproductibles à exécuter depuis la racine du candidat exact (Node 24). Aucune sauvegarde de joueur ou règle modifiée. Les choix et l'intérêt ludique nécessitent toujours un playtest humain ; la courbe de production objective ne prouve pas l'agrément.
