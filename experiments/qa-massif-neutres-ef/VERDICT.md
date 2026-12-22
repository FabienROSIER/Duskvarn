# Massif LAB105 — E partiel et F terminé : preuve indépendante, après correction de lecture

Base source destinée à l'essai : branche LAB105 découverte, commit fbc59a42a22378a7355c3dc09309be5f46ef36e4, arbre 0cf2cfe4a6bcff97f416aa5e1eac2bd1cedade10. Les deux traces enregistrent les cinq flags exacts massif-lab/chantier-lab/combe-lab/assises-lab/frein-lab=1 et les empreintes des mêmes carnets préqualifiés que C/D : E42 sha84a5de33cdac179f03b0573c21e76ef72639deb0429b813ba8706e3e796ca493, F317 sha b7addc1a53815475c00f640f87eced340097a1cb7b974aa55f44715debc51685, confirmées dans l'arbre source exact. Le runner cloud est archivé et haché ; il n'a pas capturé une attestation des octets dist au démarrage, ne pas déduire une preuve cryptographique du build servi. Le joueur-agent n'a vu que les écrans et utilisé taps/drags/cartes, sans source ni carnet. Notre évaluation lit le carnet synthétique après finish. Aucun carnet personnel ni téléphone physique.

## Comparaison des essais

| Cohorte | Découverte spontanée et contenu exécuté | Limite |
|---|---|---|
| C/D avant correction (42/317) | 0/2 combe/chantier, aucune ressource Combe touchée ni camp ; chacun 1 mort réelle ; intérêt traîneau mais ne recommence pas le sommet. | Deux carnets évaluateurs complets, latence importante ; preuve de manque de repères, pas temps humain. |
| E (42 portrait 320×568) | Abri du quai, carte, combe, ressources récoltées, foyer construit, vrai ancien chantier et dialogue atteint volontairement. | Échange interrompu par indisponibilité technique ; 28 captures, **aucun finish ni carnet final**. Ne pas déduire réparation, utilisation de son établi ou seconde sortie. |
| F (317 paysage 844×390) | Carte, vrai abri, combe autonome, 3 bois/3 pierre/1 fibre, foyer payé et réchauffement complet. Intention exprimée de visiter vestiges. | Finish et deux octets archivés. Le chantier reste ruine, le traîneau porté, pas de retour au quai, aucun second voyage, vestiges non atteints. |

E captures E-011 pin interactif près du joueur, E-022 coût foyer 3 bois+3 pierre et stock 7/5/1, E-023 vraie pose / notice foyer exposé, stock 4/2/1, chaleur65 ; E-027 ancien chantier à109m du quai et chaleur97 ; E-028 vrai dialogue « Réparer · 3 bois » encore non exécuté. E rapporte envie de comprendre le chantier et de le réparer, mais interruption avant geste. Ce sont indices à l'écran, non ledger final. Le déplacement initial contre paroi abri a nécessité contournement.

F-004 carte distingue les deux secteurs réels ; F-014 première arrivée visible à la combe, F-019 corps partiellement/totalement occulté par le houppier du pin malgré bouton Bois actif, F-029 pierre +3 et bag3 bois/5 pierre/0 fibre, F-033 foyer posé et payé / bag0/2/0, chaleur52, F-035 fibre +1 et chaleur100 ; F-037 carte finale montre triangle camp réel et intention de vestiges (déclarée, pas exécutée).

### Ledger F vérifié par lecture native indépendante

Carnet principal et secours sont v105 canoniques, mêmes six capacités exactes (massif-nav.rebuild1, massif-profile.rebuild1, massif-sled.rebuild1, massif-camp.rebuild1, massif-old-yard.lab1, massif-combe.lab1), même graine317, profil bifurqué, mêmes équipements hache/pic/cape et traîneau porté, zéro pageerror. Principal t1403.0867 vs backup t1400.5867, même pose/stock/camp. Début t1061.17, 100PV/chaleur74.55, bag bois0,pierre2,fibre0. Stock Combe initial [6,5,5,3], final [6,2,2,2] : +3 bois, +3 pierre, +1 fibre en vrai. Prix natif foyer 3 bois +3 pierre => final bag0/2/1 exactement. Camp feu (125.7,-233), aucune toiture, vrai feu actif, taux thermique +14/s dans le carnet final. Pied (127.356859,-229.451808), altitude14.96m, à83.66m du quai, 5.65m du centre Combe, 86.37m du chantier. 0 mort, 100PV/100 chaleur. Chantier phase ruine, aucun matériau offert ni action hors zone. Aucun trajet téléporté ou seconde sortie observé.

### Distinguer action, latence et temps simulé

Trace C 421.9s murale /130.2s commandes dont116.0s drag, D417.6/117.3 dont106.6, E290.8/82.3 dont69.8, F461.1/96.0 dont85.7 et 2.0s attente explicite. Le reste comprend délais humains simulés, appels d'outil, observation, captures et pauses. Le jeu natif F a avancé de341.9s, y compris les délais hors commande et hors menus de pause. F rapporte une exploration initialement visuellement pauvre, des blocages de déplacement parfois frustrants sans feedback obstacle, ainsi qu'une petite icône maison difficile à déchiffrer ; E rapporte seulement le contournement initial de la paroi d'abri. Ce sont signaux d'UX, pas temps de jeu humain ni preuve de collision défectueuse. F n'a expérimenté ni descente ni réutilisation de chantier ; son intention de continuer n'est pas une seconde partie accomplie.

## Verdict et prochaine étape

**GO direction UX, exploration locale et premier usage réel** : C/D 0/2 découvertes contre E/F 2/2 Combe et foyers, E seul a atteint le chantier ; preuve d'usage local préférable à des marqueurs abstraits. Le feu améliore une vraie autonomie, pas une récompense gratuite. **NO-GO longévité démontrée/publication** : résultat partiel et petit échantillon, aucun second voyage, chantier, descente ou retour durable terminé dans ces deux essais. Aucun nombre d'heures revendiqué ; aucune preuve téléphone physique.

Priorités (deux corrections maximales avant nouvelle cohorte) :
1. Collision/occlusion : diagnostiquer le vrai déplacement bloqué (terrain/corps d'arbres) avec trace de commandes et divergence réelle position, feedback discret seulement si intention soutenue et déplacement effectivement refusé ; fondu/variation locale du houppier lorsqu'il masque réellement le héros, préserver silhouette, cible et collider. Ne pas rendre les rochers traversables pour masquer le défaut. Tests moteur/écran avec marche et contournement réel.
2. Carte : rendre maison, quai et pion distincts aux petites échelles (forme contrastée, séparation visuelle/mini légende et repères d'approche vrais, pas de pin de ressource/solution ni parcours obligé). Tester en 320/844 le choix libre du joueur. Puis nouvelle cohorte qui décide spontanément de revenir ou de poursuivre le chantier, sans imposer l'action. Mesurer vrai bénéfice local et motivation de revisite, pas rallonger un corridor.

Archive : E/F traces natives, F carnet de test complet, runner source et MANIFEST (toutes 65 empreintes PNG, 13 JPEG sans recadrage avec empreintes sources). Aucune intervention sur code/production/PR.
