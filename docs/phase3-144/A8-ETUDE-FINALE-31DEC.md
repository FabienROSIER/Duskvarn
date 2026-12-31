# A8 · Étude papier de la fin de Duskvarn (31/12/2026)

**Statut : étude, pas une spécification de développement.** Aucun changement de règle, de sauvegarde, de modèle, d'asset ou de gameplay. Références : plan directeur consolidé (e2616a43, T8), intention historique `docs/LIGNE-ROUGE-DERNIERE-HALTE.md` ; candidat LAB .150 intégrant A0 **3023eab39e7dd2cf3ebb20d7f7610b8977447848**, source 76d016511e8be7df92f0244dcd4f3afd5ac5eca2. Ce travail ne signifie pas que ce candidat est publié, ni que sa recette complète est verte.

## 1. Le besoin du joueur, non celui du concepteur

Un port préparé a de la valeur si l'on y revient pour un vrai usage. L'explorateur veut découvrir et récupérer, le bâtisseur veut créer une nouvelle possibilité physique ; ni l'un ni l'autre ne doit accomplir une liste pour avoir le droit de continuer. Chaque proposition est comparée à la solution la plus économique déjà disponible, et non à un joueur qui ignore volontairement ses outils.

Le résultat du test papier est un **NO-GO pour introduire une livraison inter-îles de ressources génériques comme finale**, et un **GO pour prolonger la recherche d'un vrai ouvrage physique**, sans autorisation d'implémenter. La Cité reste une clôture locale ; ne pas la rebaptiser fin globale.

## 2. Mesure native du transport existant — graines 42 et 233

Deux vraies parties natives issues de `matinSansHache` : première nuit et foyer acquis par les gestes du moteur, récolte de 7 bois/3 pierres/3 fibres aux gisements de départ (4+3 bois, 3 pierres, 3 fibres), retour sous roche, marche jusqu'au quai, départ à l'heure native. Aller puis retour par chacune des deux passes, commande de rame/gouverne et accostage légaux, aucun déplacement ou temps imposé. Le contrôle sans sac est un clone **diagnostique** de la même situation de départ, et non une partie inventée à présenter au joueur ; seules ses quantités de sac ont été mises à zéro. Vent, horloge, pose, découverte et reste de l'état identiques. Le trajet chargé est réellement obtenu par récolte ; le contrôle mesure la sensibilité de la navigation au poids du sac.

| Graine | Passe | Récolte + marche locale (s de monde) | Aller chargé | Retour chargé | A/R chargé | A/R contrôle | Surcoût du chargement |
|---|---|---:|---:|---:|---:|---:|---:|
| 42 | Chenal | 19,47 | 17,38 | 17,58 | 34,97 | 34,97 | 0 |
| 42 | Large | 19,47 | 12,03 | 12,05 | 24,08 | 24,08 | 0 |
| 233 | Chenal | 19,80 | 18,10 | 18,08 | 36,18 | 36,18 | 0 |
| 233 | Large | 19,80 | 12,75 | 12,73 | 25,48 | 25,48 | 0 |

À l'arrivée et au retour, lot chargé intégralement conservé (13 unités), aucune mort. Distance, durée et variation de chaleur identiques entre chargé et le contrôle de chaque scénario. Les deux passes diffèrent réellement en longueur/exposition, mais la charge ne crée aucune raison de transport supplémentaire. Ne pas prendre ces durées de simulation avec pilotage régulier pour une moyenne de temps humain, ni pour un FPS.

Données et script diagnostic annexes : `A8-transport-mesures-31DEC.json` et `A8-transport-diagnostic-31DEC.mjs`, uniquement documentation/reproduction ; à exécuter depuis la racine du candidat exact avec Node 24, aucun fichier de partie en production.

## 3. B : livraison de matériaux bruts / atelier distant

**Faits établis.** Le sac accepte 1 000 000 unités par matériau ; casier 12 unités au total, coût 3 bois/1 fibre (world.ts, resource-gather.ts). Le canot n'applique pas de surcoût au lot de 13 unités dans les quatre trajets ci-dessus. Deux casiers seraient nécessaires pour déposer ce lot au départ si l'on imposait la conservation en casier ; coût 6 bois/2 fibres, et autant à l'arrivée si elle exige aussi des casiers. Un lot partiel est possible, mais ajoute un second transfert. Rien ne nécessite cela en transport manuel. Les matériaux n'ont pas de volume physique au sac.

La scierie I coûte 6 bois/4 pierres/2 fibres et convertit 3 bois en 3 planches en 45 s (II 22,5 s, II avec vrai auvent 20,25 s). L'amélioration II et l'auvent ont leurs coûts réels ; ne pas les rendre obligatoires. L'atelier local fait mûrir un lot selon l'horloge du monde, y compris pendant une autre activité ; un lot mûr doit être récupéré et n'en relance pas un autre sans paiement. La planche taillée manuelle coûte 2 bois, donc 6 bois pour 3 planches si hache disponible ; une scierie économise 3 bois par lot, avec coût de station à amortir. Le joueur peut déjà porter le résultat ou travailler ailleurs pendant le débit, et les planches (stock global limité à 99) voyagent avec lui. 2 stations existantes permettent 2 lots en parallèle si le besoin le justifie, avec vrai coût d'une seconde machine. Comparaison non exhaustive : une nouvelle file de production généralisée ne fait pas partie de cette étude.

Le câble existant est un **service local réel**, distinct d'une livraison maritime. À 42/233 sa réserve de 4 pierres est au sommet, la réception est au Goulet et le trajet d'environ 35–36 m, descente 7,63/7,78 s et remontée 8,99/9,15 s. Il est intéressant quand la manutention sur une rive est un problème réel, et la pierre arrive à une station utilisable. Ne pas confondre cette preuve avec un câble entre deux îles ; celui-ci n'existe pas dans le moteur actuel.

| Projet | Témoin actuel optimisé | Service B hypothétique | Décision |
|---|---|---|---|
| Bâtir sur le Goulet | Peut emporter les 13 unités en **un** passage (12–18 s simulées), exactement la même durée et chaleur que sans elles. Les casiers sont facultatifs. Si une récolte locale est plus simple, elle évite même l'aller. | Deux préparations d'appui, dépôt/réception (13 dépasse un casier), dispositif sans pilote, éventuels échecs. Si le joueur allait de toute façon sur la rive : aucun déplacement économisé. | **Non retenu pour la finale.** Installer tout cela pour économiser un clic/capacité fictive n'est pas un usage distinct. |
| Acheminer un lot de planches | Débiter avant de partir, ou station au lieu de travail. Temps global continue pendant exploration. Deuxième lot exige nouveau paiement. | Pourrait livrer quand le joueur veut **rester** sur la rive opposée, sauvant un aller-retour éventuel (environ 24–36 s simulées sur ces deux graines). | Intérêt contingent, pas de demande récurrente démontrée ni deuxième usage durable. Ne pas rendre les autres moyens volontairement pénibles pour créer le besoin. |

L'automatisation reste un pilier : les ateliers, la manutention locale et les systèmes que le joueur organise lui-même servent de références. L'échec de B comme signal de finale ne signifie pas abandonner toute logistique.

## 4. C : un service matériel impossible via le sac ; piste tenue en réserve

L'ancien contrepoids du carrelet est le précédent utile : **état physique unique**, tenue au sol ou en main ou dans le bac ou fixée, jamais un item de sac ; transport à pied possible (mouvement réduit) ou câble avec corde ; sa pose remet en service un filet dont on peut se servir une nouvelle fois. Le joueur comprend à quoi sert la pièce. Cette mécanique n'est pas une preuve de transport maritime autonome. Elle montre comment décrire un besoin, pas comment imposer un nouvel artefact.

Deux hypothèses initiales alternatives et épreuve avant toute réalisation :

- **Explorateur :** récupérer une pièce complète qui remet un appareil existant en état de travail, et dont l'appareil sert réellement un deuxième projet après le premier usage. Refus si fabriquer/remplacer/réparer sur place donne exactement le même résultat à moindre coût, ou si cette pièce n'est qu'une clé déguisée. Aucun appareil/site actuel ne valide encore ce service maritime. Ne pas réutiliser artificiellement le contrepoids fixe du carrelet pour forcer le joueur au Massif ou aux Cloches.
- **Bâtisseur :** poser un élément de grande portée sur de vrais appuis en conservant la navigation. Comparaison à la meilleure construction terrestre et à la Cité (ponton ou terrasses réellement utilisables), à la claie et au canot. Le critère est une nouvelle surface de travail qui porte réellement et sert au moins un second projet, pas une animation de travée ni un déverrouillage cosmétique. À ce jour, aucun site ni recette de traversée irréductible n'est vérifié. Renoncer si le meilleur camp fixe et les modules existants donnent le même résultat.

**NO-GO production** : aucun des deux n'a deux usages durables situés, coûtés, et battant ses témoins. Une simple déduction papier ne valide ni une physique, ni une sauvegarde, ni du plaisir. Une prochaine étape optionnelle (après arbitrage Fabien) est un essai papier à **un seul site existant**, avec une pièce/source réelle et une arrivée qu'un joueur peut comprendre visuellement : au moins 2 ordres préparatoires viables, chemin alternatif, débouché/charge utilisables, résultat après retour puis second usage, aucun obstacle inventé pour imposer l'outil. Tout futur asset sera un modèle Blender authentifié, pas un proxy procédural de production.

La vraie fin continue d'être un résultat matériel vécu, pas une suite de missions. Conserver la clôture locale A (usage visible du ponton ou des terrasses, selon choix) sans forcer le détour. **Ne pas déclencher une fin globale tant qu'un premier service durable et un deuxième usage réellement voulu n'ont pas été éprouvés.** Rester libre de poursuivre et de rejouer dans un autre carnet.

## 5. Limites et validation requise

Deux graines, météo à l'heure native de départ, un lot court et une conduite déterministe. Aucun transport automatique implémenté ni coût/durée de dispositif inventés ; l'argument de coût est une borne inférieure calculée avec les capacités actuelles. Aucun jugement humain sur le fun, aucun pouvoir sur un carnet de production. Le responsable créatif peut valider l'abandon de B pour la finale et choisir s'il veut poursuivre C **sur papier**, mais pas engager une implémentation sans une nouvelle décision explicite et un protocole de réception réel.

