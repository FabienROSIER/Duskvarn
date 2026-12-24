# QA indépendante .128 — construction réelle, 320 × 480 (LAB)

Source exacte `46e5952258e8f4a3cf8b4d270a37213017ba5a10`, arbre `3cc8b5f4b8251977d335a3dfb037b1648932a1d8`. Archive Git individuelle de ce commit, compilation TypeScript/Vite réussie, Chromium 158.0.8127.0 / Playwright 1.66.1, DPR 1, écran tactile émulé 320 × 480. Aucun appareil utilisateur, aucune modification du code produit ni mutation de la simulation après le chargement. Un seul parcours interactif contrôlé par gestes tactiles réels, captures entre gestes. La reprise de 10 h 37 à 10 h 42 (heures locales cloud) inclut les pauses d'observation et la latence des outils ; ce n'est pas une mesure de temps de jeu humain ni une campagne automatisée exhaustive.

## Point de départ

Carnet historique du dépôt `tests/fixtures/pic-planche-etabli.v1.json` (version v1, graine 42), SHA-256 `817bc0edeeb045bc1c1181b9fe30b99e1c6c201c4917b422f800c7bbe7b12a7a`. Le carnet est injecté **une seule fois avant le premier chargement**, comme fixture de reprise, puis aucune injection. 6 bois, 3 pierres, 2 fibres, 1 baie, 1 corde en atelier ; hache de base, établi I et foyer préexistants. Pas de récolte effectuée dans ce parcours, ni de test des fonctions exigeant Établi II.

## Parcours observé

1. Reprise réelle du carnet. Ouverture via « Construire ». Familles Parois et ouvertures, Couvertures, Ateliers, Réserves et confort ; pas de famille Structure vide avant Établi II.
2. En ouverture du catalogue, les cartes Mur et Porte ne sont pas réellement visibles sous la barre du coût et les commandes fixes. Leur rectangle DOM vaut y404,61→463,80 px (hauteur 59,19), mais la zone du catalogue est clippée avant environ y400. Un swipe tactile (différence de scroll 35px) révèle les titres, mais le coût reste coupé : elles commencent vers y369,61, soit environ 30px visibles, moins qu'une cible entière de 44px. Le parcours est possible mais la première découverte est fragile. [Ouverture](proofs/qa128-neutral-46e-24dec/03-catalogue.png), [après swipe](proofs/qa128-neutral-46e-24dec/04-scroll.png).
3. Sélection Mur. Le panneau se replie, coût explicite 3 bois/1 fibre ; cible ghost et bouton de confirmation distinct. Boutons Fermer, Changer de plan, Lié, Pivoter, Poser ici mesurés à 44px de haut. Première pose réelle : mur n°3 en (-5,16), angle 0 ; stock 3 bois/3 pierres/1 fibre. [Mur sélectionné](proofs/qa128-neutral-46e-24dec/05-mur.png).
4. Une rotation de 45° puis un tap près d'une extrémité donnent « Emplacement occupé », ghost rouge, « Lié — aucun ancrage ». Tap de confirmation refusé : bois/fibres et bâtiments inchangés. [Refus réel](proofs/qa128-neutral-46e-24dec/09-refus.png).
5. Viser l'autre extrémité puis pivoter de nouveau donne un angle droit et « Ancrage confirmé · extrémité n°3 ». La seconde pose produit le mur n°4 (-6,3,17,3), angle π/2 ; bois/fibres tombés à 0, aucune autre dépense. [Visée ancrée](proofs/qa128-neutral-46e-24dec/11-angle90.png), [angle posé](proofs/qa128-neutral-46e-24dec/12-wall2.png). Le raccord est visuellement cohérent, mais passer de l'aperçu à un ancrage voulu demande une visée précise ; pas de preuve de collision défectueuse. 
6. Fermeture du panneau, véritable joystick vers l'établi : joueur de (-2,6591,17,0756) à (-2,6591,14,7050), soit 2,37m. L'établi est accessible à 0,8m. Fabriquer → Camp présente « Déplacer / pivoter · 0 matériau » et une portée de 3,5 m. [Camp](proofs/qa128-neutral-46e-24dec/16-camp.png).
7. Ouverture déplacement : original en place, initial « Libre », « La pose reste inchangée », Déplacer ici désactivé. Un tap sur le terrain à (196,212) déplace le ghost et active la validation distincte. Le bouton devient « Lié » sans tap sur le bouton de liaison ; statut « Lié — aucun ancrage », déplacement autorisé. Le tap de confirmation déplace l'établi n°2 de (-3,14) à (-1,1143,16,6191), angle 0. ID, serial 4, murs, 3 pierres, 1 baie, corde 1 et stock restent identiques. [Début déplacement](proofs/qa128-neutral-46e-24dec/17-move.png), [visée](proofs/qa128-neutral-46e-24dec/18-move-aim.png), [confirmation](proofs/qa128-neutral-46e-24dec/19-moved.png).
8. Pause → Sauvegarder (« Partie enregistrée dans l’emplacement 1 »), rechargement du navigateur puis vraie Reprise. Les quatre bâtiments, ID, angles, positions et ressources sont identiques dans le carnet lu après retour, même position joueur. Aucune erreur JS de page observée. [Sauvegarde](proofs/qa128-neutral-46e-24dec/21-save.png), [reprise](proofs/qa128-neutral-46e-24dec/22-reprise.png).

## Recommandations indépendantes prioritaires

- **P1 — lisibilité et découverte du catalogue 320 px** : au premier affichage, réserver une surface réelle pour au moins une rangée complète de cartes, coût inclus (cible ≥44px non seulement DOM mais exposée). Variante proposée : phase sélection catalogue distincte, sans barre de confirmation de pose tant que le choix n'est pas fait ; revenir à la vue ghost/commandes compactes à la sélection. Indice explicite de défilement s'il reste nécessaire. Préserver joystick et écran de visée dans la phase de pose. Critère de recette : 320×480 initial et réouverture, carte exposée avec titre/coût, tap réel sans swipe préalable, rectangle intersecté avec le scrollport réel et hit test par elementFromPoint. Ne pas seulement vérifier la hauteur CSS du bouton.
- **P2 — contrôle d'ancrage** : afficher discrètement le socket candidat ou les repères d'extrémité, et éventuellement un moyen de parcourir les ancrages disponibles. « Lié — aucun ancrage » n'est pas une erreur logicielle en soi et le raccord droit est réussi ici ; l'information textuelle ne dit toutefois pas où viser. Ne pas réduire les contrôles géométriques.
- **P2 — cohérence du libellé Libre/Lié (déplacement)** : observation confirmée par lecture seule de la source exacte : `prepareMove` initialise `explicitAlignment=true` (main.ts ligne 862), `liaisonActive` rend alors Libre (785–786) alors que `snapFurniture` est par défaut true (764) ; le tap terrain passe par `aimBuild` qui remet `explicitAlignment=false` (1296), affichant donc Lié sans action dédiée. Il ne s'agit pas d'une corruption de sauvegarde (coûts et déplacement corrects). Possible intention de conception, mais libellé trompeur ; préserver un mode explicite de liaison pour déplacement jusqu'à choix réel joueur, ou expliquer l'auto-liaison à la première visée. Test tactile de non-régression à ajouter avant de changer.

Verdict : fonctionnel sur le scénario joué (coût, refus, angle droit, déplacement, reprise), mais la découverte au catalogue petit portrait reste à corriger pour une construction réellement agréable. Aucun jugement statistique sur la rétention, aucune couverture J2/J4/Établi II ou campagnes CI, aucune publication. Vrai trajet tactile émulé, pas téléphone physique. Trace brute locale conservée mais non publiée ; SHA-256 `eadb21c82095b96d8cd43ca55421e885968adf812746a0b31bb73ca09fed0b21`. Captures originales, non retouchées.

## Empreintes SHA-256 des captures

```text
bf1931b49e6f84043288e67fd2b4389e28f4a929aff7584f8d35868d7154374d  03-catalogue.png
116b7cb688a9905ccf2a06d18c43de00081c30e2cd7e2f3c94775ef3101fd3f4  04-scroll.png
1f45d1bbbc10881d20b79a9353abafa5ac05cb608e3b78b92040770f59552ba8  05-mur.png
52bcebde02e44d47e868d5601e87b64cf21c701fe9f28b5233ff760a770ed211  09-refus.png
03f31722d755c78f387c1020a589332c29369b6c6158472926a767dafa5ffafc  11-angle90.png
ae13116a3fe5a65471d3bee007619ff91ceeaef63355d47472a94a5e69c3deb1  12-wall2.png
fe776ba3c824fa132b1043582673e7dddc925d2838f61684e568cbc61038138a  16-camp.png
c82c33717fe9d7094373abf0dc8c61c41c309c32e26be6f028dcc25af68f428f  17-move.png
8c7932fae89f44ad5ebe8b547f8c99ff9cf5f8472093817774ce584480785df3  18-move-aim.png
4f79e02b859e2c76450eac16ad23acc5e49ab3a6d55a8220701bbbad8944c13f  19-moved.png
528d8dab0346208f1fd2b0402e4d9326cd89cf8adf32051d90fea4cef6ade462  21-save.png
046bfe8c79067ba3bdbb71bec52589886d78943dddb035a6cf8bab7fb1bc183a  22-reprise.png
```
