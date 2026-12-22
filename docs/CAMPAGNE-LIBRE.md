# Duskvarn : la ville noyée

Direction retenue et intégrée dans la 0.1.105 publiée le 22 décembre 2026. Le Rivage et le Goulet restent une boucle de survie jouable sans quête prescrite. L’aperçu d’un toit sous l’eau et le son de la cloche déclenchent une question, pas une liste de tâches. Il est possible de continuer à bâtir, puis reprendre l’enquête plus tard.

## Premier acte : les Aiguilles
Ajouter une seule nouvelle côte, deux accès réellement différents et un lieu à découvrir. Depuis le Goulet :
- **Lire le terrain** : aligner deux formes naturelles et atteindre une corniche praticable. On peut trouver la passe sans avoir lu le carnet ni réparé quoi que ce soit.
- **Aménager l’accès** : remettre en service un bac ponctuel ou une passerelle depuis un autre débouché, sans attendre une marée ni retourner chercher un objet unique sur une autre île.
- Les deux accès donnent une information concrète sur la ville et laissent une sortie pérenne. Ne pas imposer les deux. Sur un petit écran muet, un repère visible donne un indice sans révéler l’entrée au loin.

La première tranche raccorde désormais une côte claire à l’est du Goulet, sans changer l’identité du quai. Corniche libre ou pont de service abaissable mènent à la terrasse d’où observer les toits. La v6 n’est écrite qu’en cas de pont abaissé ou de découverte confirmée, et se compose avec la porte. La corniche seule n’impose aucune migration.

## Étapes suivantes
- **Aulnaie noyée** : une langue de terre relie toujours le Goulet à la manivelle. Oriente à volonté la digue vers l’oseraie ou vers la mare : une seule liaison sèche à la fois, chaque aller permettant le retour. Le choix reste en place au rechargement, sans marée ni attente, et n’est pas requis pour la ville. La courte quête facultative du banc de Veillemer a deux résolutions utiles : baisser la claie en un passage sec indépendant vers l’oseraie, ou l’amarrer au sud et ouvrir un vrai second lieu d’accostage. Les poissons s’échappent dans les deux cas ; seul l’amarrage ajoute un mouillage, seul le passage laisse la digue libre de viser la mare tout en gardant un accès pedestre direct. Le canot navigue depuis l’ancien quai jusqu’au ponton et retourne par la mer, sans raccourci. Cet accès reste rattaché à la même rive technique.
- **Cloches creuses** : calcaire, boyaux et circulation de l’air visible. Garder la traversée haute libre et la visite facultative. Première tranche : montée à pied au nord-ouest du Goulet, poussière sèche et retour par l’autre versant. Pas de nouveau quai ni de lien de campagne requis. L’atelier suspendu n’existe que s’il exploite un transport encombrant réellement distinct de l’établi ordinaire.
- **Cité** : les toits et la halle rejoignent le dernier ouvrage. Placer un caisson en travers de la brèche dégage les jardins, ou le placer au quai laisse la passe navigable. Conséquence annoncée avant fixation ; chemin piéton de sortie dans tous les cas. La résolution conclut l’arc local de la Cité et n’efface ni les camps, ni les quêtes locales. Après ce chapitre, le joueur peut réellement construire sur les terrasses ou accoster au ponton.

## Intégration par tranches
1. Cartographier les deux voies, la sortie à pied et la traversée en canot dans les APIs existantes. Vérifier `src/navigation.ts`, génération du terrain, état et validation de carnets, carte et rendu. Étendre en ajoutant une identité/rive, sans redéfinir la liaison historique Rivage/Goulet.
2. Tester moteur sur deux graines avant intégration visuelle : deux voies possibles depuis la même partie et arrivée persistante lors d’un vrai départ. Les anciens carnets restent lisibles sans migration anticipée. Si une nouvelle enveloppe est requise, préserver le comportement « nouvelle version, ne pas réécrire » du lecteur précédent.
3. Tester un vrai parcours navigateur par chaque route (petit mobile tactile et clavier), fermeture/reprise et sortie sans prérequis arbitraire. Ne pas étendre le monde si le premier acte n’a qu’une seule solution effective ou un détour forcé.
4. Installer les autres lieux jouables, concevoir la vraie finale multi-îles, puis prouver les parcours et la continuation. Mesurer séparément fin de chapitre, fin de campagne et tour du jeu sur une version jouable ; aucune durée n’est démontrée.

La silhouette lointaine restait sous 2 000 triangles avec Aulnaie et Cloches seules ; revalider avec la Cité : maille 1,66 m, sans changement du relief jouable ni de la maille de visite (0,80 m). Les reliefs des Cloches et de la rive basse restent échantillonnés.

## Tranche jouable du dernier ouvrage

La halle des Aiguilles se rejoint à pied par le quai haut depuis les toits, ou depuis le débouché du tablier via son passage de service direct. Aucun indice à valider ni objet de l’Aulnaie ou des Cloches requis. Depuis le treuil de la halle, on essaie les appuis en se déplaçant réellement sur le quai. Le caisson se déplace en 3D ; avant « Fixer définitivement », le jeu annonce l’effet et permet de revenir. On peut alors essayer l’autre appui.

- **Ponton :** le canot existant reste à son amarre. On peut le conduire par la passe depuis le large, accoster et larguer l’amarre à la Cité. La cale historique reste utilisable.
- **Terrasses :** le caisson ferme la brèche. Le fond est asséché, praticable et reçoit de vrais ouvrages dans la zone des jardins. Le passage piéton du quai haut reste libre.

La fixation marque la fin du chapitre de la Cité et garde la partie ouverte. Le carnet ajoute seulement un état pérenne (`cite`) à la v6 commune ; il ne transforme pas les anciens carnets et n’enregistre pas les positions d’essai. Région et navigation historiques restent les mêmes. L’Archipel indique le repère réellement trouvé ou aménagé.

Preuves de la tranche isolée : deux entrées, marches de retour, construction et navigation moteur sur 42/233 ; Chromium tactile compact via « Reprendre » pour la fixation des terrasses, la construction, et l’accostage depuis un carnet en approche. Le cumul 0.1.105 a été joué au moteur sur deux graines et validé par 391 parcours Chromium en CI, puis 26 contrôles sur les fichiers publics. Il reste à améliorer la découverte à l’aveugle, à finir la direction artistique et à mesurer la durée utile et le rendu sur téléphone réel.

Après extension à la Cité, la maille des silhouettes passe à 1,74 m et celle de visite à 0,84 m (cadre de 90 m et échantillons rapprochés légèrement décalés vers le quai est). Sur 32 graines : 1 862–1 956 triangles en silhouette et 9 458–9 884 en visite avec les décors Blender. Les rayons couvrent les abords des ouvrages sur deux graines et traversent la passe de la Cité sans rencontrer de terre.

### Amorce depuis le Goulet

La piste du vestige sur la crête mène au pare-vent et à la Patelle, pas à la Cité. En 320×480, le premier essai sans solution n’a pas trouvé la halle. Le bord bas du plateau décrit donc le défilé vers l’est, et la crête garde sa propre indication. En suivant la voie basse, l’essai orienté a parcouru environ 41 m jusqu’à la halle puis a traversé le pont, sans que ce parcours valide encore la découverte spontanée. Les aides n’apparaissent que localement et ne remplacent ni un geste actif ni un avertissement urgent.

Au vrai quai de première arrivée, le panneau du bac hors service reste fermé si la réserve est intacte et inconnue. Il ne donne pas une direction à suivre avant d’avoir trouvé la réserve. Le rappel garde sa place au retour si la réserve a été trouvée ou entamée ; une action réelle, la charge et les manœuvres du canot restent disponibles. Aucun changement de relief, de caméra ni de carnet. La découverte spontanée du défilé reste à rejouer.

## Cloches : décision d’extension, pas encore intégrée

Le banc moteur isolé mène du quai historique du Goulet à un quai propre aux Cloches, reprend en mer puis à pied et revient au Goulet sur les graines 42 et 233. Le temps global avance, la repousse historique continue, le sac et les ouvrages existants sont conservés. Une lecture incompatible doit refuser le carnet étendu sans le réécrire. Une tranche native séparée raccorde maintenant les interactions, le froid et le relief. Sur 42, dans Chromium tactile 320×480, le joueur part du Goulet, sauvegarde puis reprend en mer, accoste, reprend à quai et revient au Goulet sans déplacement imposé. Ce n’est ni une intégration au cumul ni une preuve de découverte à vue, de vent opposé ou de contenu sur l’île. Garder deux accès lisibles selon le vent, sans porte liée à la fin de la Cité.

La maquette de rendu isole depuis le canot les deux amers et l’aiguille. Elle montre à pied la direction du souffle même en mode réduit. À 320×480 dans Chromium, elle mesure de 810 à 1 836 triangles eau comprise, hors du jeu. Elle ne démontre ni l’orientation du joueur ni le coût du monde complet. À prouver au raccord : reconnaître les chenaux depuis la vraie caméra du canot, et conserver exactement le vieux quai et l’ancienne boucle du Goulet.

L’établi mural est écarté : six essais ont comparé une vraie fabrication et son retour avec un établi ordinaire posé de côté. Le déplacement et la reprise restent identiques. Ne revenir sur cette idée que si un lieu offre une activité impossible avec l’agencement actuel, sans rétrécir artificiellement le passage.

L’option du cerf-volant comme amer permanent est écartée. La maquette permet de reprendre le contrôle du fil après une perte de portance sous deux vents, mais un bon repère fixe sur la falaise est déjà visible des deux approches grâce aux angles de caméra existants. Un geste intéressant ne suffit pas à justifier une nouvelle quête sans conséquence propre.

### Extension facultative de progression personnelle (0.1.106)

Une veine calcaire des Cloches permet d’apprendre l’arpentage, indépendamment de la Cité. Le joueur marque ses propres projets, revient après une autre sortie et aligne ses ouvrages grâce aux traits qu’il a réellement tracés. Ni ressource renouvelable, ni trajet forcé, ni nouveau verrou de fin. Voir [recette et conditions](QA-ARPENTEUR.md).

### Fours des Cloches : seconde activité locale (0.1.106)

Un ancien atelier fournit un stock fini de trois fers. Avec une vraie latte et du bois récolté, préparer, chauffer, puis former une paire ; décider de la garder pour une nouvelle possibilité de construction, ou de la consacrer à rétablir l’abri de l’île. Aucun besoin d’avoir terminé la Cité, ni obligation de savoir arpenter. Le savoir est conservé dans le même carnet ; retour libre et aucune réinitialisation de l’arc Cité. La capacité répond à un refus réel de pose native sur une pente sèche stable, pas à une amélioration abstraite. Les murs ferrés gardent coût et collision natifs. La première tranche n’est ni une métallurgie complète ni une nouvelle île. [Recette technique et limites](QA-FOURS.md).

## Clôture de la Cité et future ligne rouge globale (laboratoire)

La 0.1.106 publiée a effectivement un dernier ouvrage pour l’arc de la ville noyée : après fixation, le champ pérenne `cite.ouvrage` décrit le ponton ou les terrasses. Il ne représente ni la fin de partie ni un état de victoire multi-îles. Les campements, le voyage, les activités, les capacités et les autres explorations restent accessibles. Le carnet et le monde continuent ; aucun compteur global de campagne ou choix de recommencer n’est lié à cette fixation. Historiquement, la quête Cité s’appelait « quête principale » ; le jeu s’étend désormais au-delà de cet arc.

L'essai neutre B233 a réussi les deux appuis et construit/semé après fixation, mais a interprété l'annonce « Quête principale terminée » comme une conclusion globale prématurée. La retouche UI isolée distingue **« Ouvrage de la Cité achevé »** et la continuité libre de la partie. Le détail rappelle l'effet réellement obtenu et garde « Continuer l’exploration ». Aucune nouvelle destination ni quête future annoncée, pas de changement moteur ou sauvegarde ; la confirmation définitive est maintenue. La **véritable ligne rouge multi-îles, son terme et les choix de continuation/rejouabilité restent à concevoir et éprouver**. Cette clarification ne constitue pas sa réalisation.

Recette de la retouche : RED Chromium 2/2 (deux vraies fixations abouties, ancien titre et retour textuel reproduits). GREEN 2/2 ; 320×480 tactile, confirmation annulable, fixation des terrasses, reprise, construction et marche de sortie ; clavier, fixation du ponton puis Atlas. Captures des deux dialogues sans recouvrement/troncature en 320×480, bouton de poursuite visible. Vingt tests moteur voisins et build verts. Moteur et carnets identiques à la base de cette retouche. Le nouveau libellé reste à apprécier en test neutre ; ne pas le confondre avec l'arc multi-îles futur.
