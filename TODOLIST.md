# Duskvarn | Liste d’exécution avant publication

Base publique au départ de ce lot : 0.1.104. Les tâches ci-dessous distinguent développement, vérification et mise en ligne. À chaque lot : ajouter le changement prouvé au changelog, mettre à jour cet état, noter la preuve et sa limite. Ne pas cocher un lot isolé avant son intégration et ses tests.

## Intégré, tests ciblés
- [ ] Après intégration, vérifier sur téléphone physique le faîte visible du belvédère (deux graines au format tactile Chromium 320×480 dans le lot privé).
- [ ] Dès intégration, vérifier sur téléphone physique la bifurcation et les deux appuis de la halle ; ne pas ajouter de guidage permanent ni de découverte forcée dans le carnet.
- [x] Agir jaune quand le geste est faisable, gris si aucun ; aide conservée. Moteur et quatre parcours Chromium isolés.
- [x] Patelle : distinguer la défaite confirmée de l’état calme. Moteur et deux approches tactiles Chromium 320×480 validés sur le Goulet ; pas d’essai sur téléphone physique.
- [x] Patelle : premier impact, attente de 0,60 s et deuxième coup confirmés sur deux côtés ; une troisième ligne bute sur le relief hors portée, pas d’immunité reproduite. Voir [le parcours de contrôle](docs/QA-PATELLE.md).

## Correctifs et progression
- [x] Pause → retour à l’accueil ; reprise et protection des carnets vérifiées en Chromium isolé, portrait et paysage.
- [x] Son et effets visuels distincts sur coups reçus/portés, vibration sur navigateurs compatibles ; Chromium isolé, sans téléphone physique.
- [x] Contrepoids : anneau lisible au sol et au bac, invisible quand il est porté ; fixe en mouvement réduit. Vérifié sur captures Chromium tactiles 320×480.
- [x] Filet réarmable sans perdre des PV ; deux prises et reprise vérifiées dans le cumul en Chromium tactile compact.
- [x] Fend-Sel après la première aube : retour après défaite, répit, couvert et vrai coup tactile vérifiés. [Limites et cadence mesurée](docs/QA-FEND-SEL.md).
- [x] Bête de lisière : avertissement, contact et repli vérifiés au toucher en Chromium 320×480 dans le cumul. Téléphone physique non vérifié.
- [x] Barque : masque d’eau intérieur, capture et reprise en mer Chromium mobile isolé.
- [ ] Eau : écume stylisée, reflets discrets et fond de coque lisible sur une scène Chromium en mer. Comparatif de rendu logiciel non concluant sur le coût ; téléphone physique à vérifier.
- [x] Demi-tour : jambes et torse coordonnés au moteur et sur six captures d’une inversion rapide du joystick en Chromium tactile portrait. Pas encore vérifié en paysage, sur pente ou sur téléphone physique.
- [x] Repousse des arbres, fibres, baies et pierres ordinaires au temps du jeu ; récolte de fibre après reprise testée sur petit écran tactile. Le basalte reste fini.
- [x] Marques claires des pins récoltables visibles avant la frappe : deux arbres récoltables et deux décoratifs cadrés en Chromium 320×480.
- [x] Poses de portes, ouverture/fermeture des deux côtés et reprise, testées en Chromium tactile portrait et paysage dans le cumul.
- [x] Caillebotis II : pose, déplacement et effet thermique validés au moteur ; placement et reprise vérifiés dans le cumul Chromium 320×480.
- [x] Construction progressive : renfort du mur en place et caillebotis II. Prix et effet avant achat ; mur renforcé repris après achat en Chromium tactile 320×480.
- [x] Établi II et hache, pic et veste II : achat tactile compact puis reprise vérifiés dans le cumul, anciens carnets lisibles. Les recettes initiales restent disponibles.

## Campagne libre
- [x] Accéder depuis le Goulet aux Aiguilles par la corniche ou le pont de service. Les deux approches ont été testées en Chromium tactile dans le cumul ; la lisibilité des toits en situation reste à vérifier.
- [x] Accès et retours depuis la ville intégrés via les toits ou par la halle basse, vérifiés en parcours moteur complet sans drapeau obligatoire.
- [ ] Vérifier à l’aveugle la découverte des deux accès sur petit écran ; le chemin valable ne suffit pas à prouver qu’il se lit. Un essai sans indication a pris la piste de la Patelle. Une aide locale distingue désormais le défilé de la crête. Premier essai à l’aveugle depuis le vrai quai (graine 42) : le texte de la réserve haute incite à remonter et le joueur atteint la Patelle, pas la Cité.
- [x] Accès et retour de la rive basse de l’Aulnaie sur deux graines (moteur ; pas de migration).
- [x] Deux positions réelles de la digue : traverser et revenir à pied vers la mare ou l’oseraie, sauvegarde commune v6.
- [x] Aulnaie : première résolution du banc de Veillemer, claie qui devient un passage sec réellement traversable.
- [x] Aulnaie : autre résolution avec ponton utilisable, traversée, accostage, reprise et retour à l’ancien quai (moteur sur deux graines), geste d’accostage et reprise en Chromium tactile.
- [x] Cloches creuses : boucle calcaire au nord-ouest du Goulet, montée et retour vérifiés au moteur et au joystick tactile Chromium 320×480. C’est une première zone, pas une île navigable à ce stade.
- [x] Accès choisi aux Cloches au moteur : « Prendre la passe » à portée, aucun départ automatique ni priorité sur les quais existants (deux pontons, graines 42/233). Contrôle tactile/clavier préparé, à rejouer dans le cumul.
- [ ] Cloches : accès nautique distinct et exploration optionnelle avec un usage propre ; pas de monte-charge sans bénéfice concret. Le prototype moteur reprend en mer et à quai sur deux graines. Le lot candidat réunit trajet, protection v7 et Atlas, issus de branches vérifiées séparément. Protection et Atlas validés en navigateur sur les deux graines. Les vrais trajets tactiles complets par l’ouest (42) et l’est (233) passent, avec reprise en mer et à quai. À l’est, longer la dent avant de braquer suffit ; aucune modification de collision ni de portée. L’indice « Roche · longe le bord » remplace provisoirement le cap en cas de butée prolongée et laisse « Accoster » prioritaire. Établi mural écarté après comparaison avec la pose latérale ordinaire.
- [x] Tranche Cité isolée : accès par les toits ou par la bretelle du pont de service (42/233), caisson positionné puis confirmé, sortie à pied, deux conséquences physiques et reprise dans la v6 commune.
- [x] Cité dans le cumul : deux amarres alternées et ancien quai sur le même carnet, départ authentique jusqu’à la fin puis retour sur deux graines, et tests tactiles ciblés avec reprise.
- [x] Navigation facultative vers les Cloches : 22 tests ciblés en navigateur et deux pilotages complets 42/233 réussis en Chromium tactile. Deux parties guidées au moteur confirment le départ volontaire, la conservation de Veillemer et le retour après la Cité.
- [ ] Cité : vérification à l’aveugle des indices visuels, habillage final et téléphone réel.
- [ ] Vérifier les possibilités et la durée utile d’une seule partie : départ libre, première découverte, route alternative, fin réelle et tour de l’archipel. Deux ordres et deux fins passent au moteur guidé (42 et 233) ; découverte et temps humain restent à vérifier. Ne pas additionner les deux parcours.

## Feu vert publication

- [x] Protéger les carnets exigeant une capacité inconnue : conserver leurs données sans effacer le principal ou le secours, et pouvoir jouer avec le carnet voisin. Six cas Chromium sur le cumul.
Suivre les [parcours de validation du lot complet](docs/VALIDATION-AVANT-PUBLICATION.md).

- [ ] Empêcher un ancien build de réécrire un carnet des Cloches ; reprendre et exporter la bonne copie, même si elle n’est qu’en secours. Validations en branche isolée avant intégration.
- [x] Au Goulet, reprendre le contrepoids et choisir la passe au clavier ou au toucher sans afficher le bac inerte ni masquer le sac ou la caméra. Quatre échecs reproduits puis rejoués au vert en branche, sur portrait court, paysage et bureau.
- [ ] Parcours réels dans le build final, petits écrans et clavier, nouveaux et anciens carnets, vérification des performances de rendu. Distinguer navigateur émulé et téléphone physique.
- [ ] Changelog, feuille de route et liste synchronisés ; branches intégrées sans régression ; publier le prochain lot seulement si les objectifs convenus sont atteints et la version complète est validée ; vérifier Pages avant d’annoncer le lien.

## Boucle suivante, après publication

- [ ] Dans un carnet terminé, tester une évolution du personnage qui ouvre une nouvelle action facultative ; vérifier sa persistance sans perte du camp ni des ouvrages.
- [ ] Dans un autre carnet, tester un départ qui change les premières décisions et un parcours ultérieur, sans réécrire la partie précédente.
- [ ] Comparer les deux bénéfices en jeu ; ne pas les confondre avec la durée brute, les statistiques cumulées ou le nombre de décors.
