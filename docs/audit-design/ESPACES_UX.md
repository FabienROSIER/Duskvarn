# Lire le monde avant de lire l’interface

Les références B et M renvoient au [protocole](PREUVES.md). Les itinéraires et les captures viennent du jeu. Les réactions proposées sont des hypothèses à éprouver, y compris celles prêtées à un novice.

## Deux premières minutes, deux lectures

| Moment | Ce qui se passe | Lecture probable et choix de conception |
|---|---|---|
| Titre | Sur PC, une gravure, une tempête, une urgence. En 320 × 480, « Carnets alpins » recouvre une partie du lettrage au-dessus du seul bouton de départ. Après une expédition, deux boutons Reprendre cohabitent. B01, B02, B11. | Un novice ignore encore ce qu’est un carnet alpin. Un habitué veut sa dernière aventure. Regrouper les reprises par aventure avec lieu, graine et dernière action. Mettre import et historique dans Mes sauvegardes. |
| Arrivée | La roche est visible en haut à gauche sur PC. Le personnage est au centre du chemin. Le texte du bas donne la hache, le haut ses coûts, la flèche une fibre au sud-est. En portrait court l’annonce masque momentanément une partie du personnage. B01, B02. | Un joueur méthodique risque de suivre le compteur en sens inverse du refuge. Montrer la roche et la première ressource utile dans le même mouvement de caméra, sans prendre les commandes. Conserver la flèche comme aide. |
| Approche | E trop tôt donne une liste de trois ressources. Après approche, « +1 fibre », « Cueillir », et déjà une flèche vers la pierre. B01. | Les trois informations sont individuellement exactes. Donner la priorité au verbe actuel, conserver le gain contre le tas. Passer au prochain indice dès que le joueur tourne le dos ou épuise sa cible. |
| Fabrication | La hache illustrée, les ressources possédées et les besoins se lisent ensemble. Le troisième objet est coupé en bas du petit écran. L’aide explique réserve/coût. B02. | Préserver le papier, les silhouettes et les manques chiffrés. Laisser entrevoir la suite, tester défilement et retour au même objet. Ne pas remplacer un manque précis par un cadenas. |
| Construction | Le plan actif est « Foyer » alors que la liste s’ouvre sur « Parois et ouvertures ». Le choix « Feu » est plus bas dans « Réserves et confort ». L’angle de 90° fonctionne, mais il est répété et suivi de numéros d’ancrage. B02, B09. | Le débutant cherche le plan pourtant actif. Le constructeur veut savoir ce qui porte réellement. Au premier accès, montrer au centre le plan actif, son coût et sa silhouette. En mode avancé, isoler la section des appuis et entourer le bon support en 3D. |
| Tempête | « Au sec · pas de foyer allumé » est juste et la commande donne le prochain geste. La notification de reprise occupe encore le centre. La roche peut restaurer la chaleur sans couper toute menace. B09, M1, M5. | Reprise réussie discrète, avertissement persistant uniquement en cas de perte potentielle. Donner deux signaux distincts pour pluie bloquée et ennemi en approche. |
| Conflit de gestes | Sans corde le bloc est déjà porté. Sur l’écran court, l’action la plus large est « Sangler · 1 corde ». Le héros se trouve derrière les panneaux. Deux textes expliquent l’absence de corde. B04. | La solution gratuite est de marcher. Garder « Poser » sous le pouce, la distance et un indicateur sur la charge. N’ouvrir le détail du câble que sur demande ou à portée avec de quoi l’utiliser. |
| Combat | Un coup porté perdure dans la sauvegarde. Signal visuel bref, action tactile et signal audio programmés. En capture nocturne, la silhouette sombre se détache peu du terrain et la fuite peut être manquée. B06. | Tester sans son et sans couleur. Départ de charge par abaissement du corps et axe de carapace, fuite par rupture nette de la pose. Distinguer choc sur bois et blessure. Ne pas doubler les textes pour compenser une animation trop discrète. |
| Reprise | La pause et le profil alpin recourent à des notions internes comme la révision. Au passage nord, une croix directionnelle et des boutons rectangulaires remplacent le manche et les verbes habituels. B11. | Le joueur doit réapprendre comment piloter pendant une traversée. Conserver la disposition et les gestes déjà appris, annoncer la destination de la reprise avant le passage. Tester aussi le retour ordinaire après expédition. |

## Géographie mesurée

Dans `world.newWorld`, graines 0 à 63 puis 118, 233, 317 et 29039. Pour chaque famille, prendre le nœud le plus proche à vol d’oiseau parmi les nœuds du Rivage, axes avant rotation de caméra. Mesurer aussi les distances euclidiennes vers les sites. Comparer les valeurs de `passagePreview` à quai, après l’aube, à t = 1050 et 1520. Dans le [CSV](preuves/geographie.csv), les colonnes « sec » et « pluie » sont des **points de chaleur estimés**, les colonnes de distance sont en mètres du jeu. Statistiques sur les valeurs arrondies. Ni collision, ni fatigue, ni erreur de cap dans ces mesures.

| Repère | Minimum | Médiane | Maximum | Conséquence probable |
|---|---:|---:|---:|---|
| Refuge depuis le départ | 9,32 | 11,31 | 13,60 | Toujours au nord-ouest. `discover` utilise moins de 11 m pour l’inscrire. Sur 42, on le voit à 11,66 m mais la carte peut encore être vide. |
| Stèle | 35,02 | 37,10 | 39,17 | Une excursion raisonnable, mais le détour mérite un indice recoupable plus loin. |
| Quai | 53,33 | 57,77 | 63,66 | Le retour avec la toile a une vraie échelle. Montrer sa destination depuis le chemin évite un aller-retour pour comprendre ce qu’on a acheté. |
| Débarquement du Goulet → repli | 11,56 | 13,56 | 15,18 | Assez proche pour apprendre la protection au vent par contraste. Un repère de végétation couchée peut guider sans itinéraire imposé. |
| Repli → basalte | 22,17 | 22,93 | 23,92 | Séparation suffisante pour envisager le câble. La valeur de quatre pierres seules justifie mal l’installation si on a déjà un pic. |
| Large / chenal | 54,17 / 74,46 | 60,29 / 79,36 | 66,02 / 84,06 | Le chenal est plus long mais protège du froid. Graine 42, il économise 1,04 point par temps sec et 7,53 sous la pluie. |

Les 68 premiers bois sont au sud-ouest, les 68 pierres au nord-ouest et les 68 fibres au sud-est. La roche ne change jamais de quadrant. Ce résultat porte sur les voisins immédiats, pas sur tout l’archipel. Conserver cette grammaire du premier abri. Après l’aube, faire d’abord varier les **projets** à partir de la topographie existante. Redistribuer les ressources seulement si les habitudes dominent encore. Les anciennes graines doivent garder leurs ancrages.

## Lecture par lieu

- **Rivage.** Le joueur voit des bûches, des roseaux et des roches cohérents avec les gestes. Il voit également de l’herbe décorative. Le losange des touffes agit comme une vérification d’intention. Laisser les silhouettes lisibles quand les boutons de caméra changent de côté.
- **Goulet.** Le candidat le plus solide à un lieu mémorable. Le relief abrite, les murs peuvent prolonger cet effet, le bac et le filet partagent le même contrepoids transportable. Un seul plan large devrait permettre de suivre mentalement la ligne du câble jusqu’à la réception. Demander au joueur de montrer le trajet avant de lire le panneau.
- **Aiguilles et Cité.** L’accès libre et le pont de service sont une bonne application de `docs/CAMPAGNE-LIBRE.md`. Tester séparément l’avantage au retour. Si les deux chemins donnent le même effort, la manivelle devient une étape de plus. Le caisson a une vraie conséquence topologique. Un son de treuil et une variation de ligne d’eau localisée valent mieux qu’un paragraphe de victoire. Ne pas prétendre que le canot a été déplacé.
- **Aulnaie et Veillemer.** La digue déplace le chemin praticable, la claie fait choisir entre arrivée à pied et accostage. Deux gestes proches par leur thème. Distinguer la digue réorientable par les deux sorties visibles depuis la poignée et la transformation permanente par la voie piétonne à laquelle on renonce dans l’aperçu. Vérifier la lisibilité de l’aller et du retour avec charge et par mauvais temps.
- **Cloches.** Le vent et les vestiges industriels donnent une raison locale au fer, au calcaire et aux Fours. Le rapprochement visuel du sabot manquant et d’un pied de mur mal assis doit mener au retour vers un projet réel. L’air et les grains du relief n’ont de portée ludique que si l’on peut s’en servir pour choisir un trajet. Ne pas ajouter de couche de collecte minérale indépendante.
- **Dent et Massif.** `projected` dans `expedition-dent.ts` exige entre autres la dernière cale du Goulet et une bande nord profonde de huit unités. Dans le carnet du Massif les trois abris portent le même nom. Celui du bas, le joueur et le mouillage se confondent sur B08. C’est précisément là qu’il faut distinguer le départ du retour. Donner une forme différente à la rive et au toit, déporter le nom du lieu sélectionné hors de la carte. Garder la brume sur l’inconnu.
- **Vie du monde.** Le vent, les récoltes qui repoussent, l’activité animale et les lots en cours pendant une sortie donnent déjà des signes de continuité. Leur simulation ne justifie pas une obligation de connexion. Une hauteur d’eau ancienne, une trace de corde usée et le bruit d’un appareil qui termine sa course peuvent raconter la fonction d’un site. Un nouveau collectible à chaque station serait une distraction.

## Voix et lexique proposés

| Lu ou rencontré | Formulation à essayer | Situation et garde-fou |
|---|---|---|
| « Fabrique une hache · manque 2 bois, 2 pierre, 1 fibre » | « Avant la pluie, mets un feu à l’abri » | Seulement si le foyer est encore un but possible. Si le joueur choisit la hache, rétablir son coût en pictogrammes. |
| « Cherche » puis une liste d’objets hors de portée | « Roseaux à droite · 6 m » | Direction relative seulement si la caméra et la flèche sont synchronisées. Sinon garder la flèche seule. |
| Foyer, Feu | « Feu » pour le plan, « Allumé », « Éteint par la pluie » pour l’état | Le lieu peut rester « près du foyer » dans le récit. |
| Toit, voile, toile | « Toit de bois », « Voile de l’épave », « Voile tendue » | Distinguer le plan reproductible de l’objet unique et de son état posé. |
| Caillebotis, plancher, palier | « Caillebotis », « Caillebotis porteur », « Palier » | Montrer le support que prendra le casier. Un triangle reste praticable sans porter le casier. |
| « Ancrage confirmé · angle n° 1 + n° 2 » | « Ajusté au coin » | Garder les identifiants en diagnostic, l’angle exact en vue détaillée. |
| « Intrant manquant pour relancer le lot » | « Il manque du bois dans ton sac » | Si le débit utilise le sac. Pour le potager nommer la baie ou la fibre. |
| « Niveau acquis I · modèle I Blender monté » | « Scierie · 3 planches en 45 s » | Lire la durée effective du lot, auvent et amélioration compris. Le diagnostic reste accessible en pause. |
| « Piste libre » et « chapitre accompli » | « Au nord, deux rochers se font face » ou « Le quai est praticable » | La première phrase suppose de vrais amers à cet endroit. La seconde suppose un accostage réellement possible. |
| « Dent Blanche · dent-1 · rév. 2 » | « Dent Blanche · en mer · monde 42 » | Reprendre le dernier lieu validé, conserver le numéro technique dans les détails. |

La langue a le plus de caractère quand elle nomme une matière, un geste ou un bruit. Garder Fend-Sel, Goulet noir, Aiguilles et carrelet. À la première rencontre, montrer le filet qui monte, puis laisser le mot savant s’installer. La stèle peut garder une voix obscure si l’action immédiate reste compréhensible. Aucun arbre de dialogue avec interlocuteurs n’a été identifié dans les parcours livrés. Les chaînes de statuts, inscriptions et monologues portent donc l’essentiel du récit.
