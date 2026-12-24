# QA navigateur cumul menu + déplacement — source exacte 8a26

Source 8a26f13e463dfbe0f0be6dd4808775613c5a7943, arbre 70eefbb253df7075c333b2103453c81438e94d5d. Build propre, aucun changement de source pendant les tests. Chrome cloud, 1 worker, zéro retry, arrêt premier échec activé. **9/9 ciblés**, trois tranches, environ 3,7 min.

| Tranche | Cas | Durée |
|---|---|---:|
| critique | Lecture catalogue, premier rang complet seed42 |21,3 s|
| critique | Souris Libre, aperçu distinct de confirmation |33,6 s|
| critique | Tactile Libre/Lié stable, aucun coût |44,9 s|
| menu | Familles tactile 320×480, prix et navigation |36,4 s|
| menu | Compact 320×480, ancrage/refus/toast |16,1 s|
| menu | Paysage, catalogue et commandes historiques |7,1 s|
| menu | Raccourci Établi portrait, aucune dépense |7,5 s|
| historique | Arpenteur portrait, refus puis pose après récolte |18,1 s|
| historique | Halle Cité, fixation/annulation/retour et pose terrasse |26,9 s|

Journaux originaux : critique.log (1,8 min, inclut mesures DOM réelles), menu.log (1,1 min), historique.log (47,2 s), dossier proofs/correctifs-8a26.

Dans la lecture catalogue acquise, clip (100,290,206×172), panneau (94,240,218×232), joystick (8,388,84×84), deux cartes Mur et Porte entièrement visibles à scrollTop0, prix et pictos contenus, aucun aperçu/pose accidentelle pendant lecture. Après sélection le panneau est compact, coût et ancrage réel visibles. Cas déplacement : le choix Libre reste Libre à la première visée réelle et après clic, Lié explicite persiste à la visée suivante, retour Libre persiste. La capture Lié indique honnêtement « aucun ancrage » au point visé. La confirmation distincte et les coûts/identité du carnet sont testés. Les flux historiques garde prix/refus, angle, stock et mission ne perdent aucune assertion avec le nouveau vrai geste Réduire.

Captures PNG originaux : catalogue initial/sélection, refus compact, arpenteur stocké et terrasse/foyer. Cadres JPEG issus des traces (aucune retouche), les timestamps en ms sont l'horloge monotone de la trace, et non des durées :
| Cadre | Fin assertion | Frame |
|---|---:|---:|
| tactile-libre.jpeg |96141.447|96147.309|
| tactile-lie.jpeg |99047.440|99059.723|
| tactile-libre-retour.jpeg |101489.895|101495.927|
| souris-libre.jpeg |54680.440|54707.751|

Aucune recette exhaustive 583 revendiquée, ni validation de production. Chrome libéré. Seul dossier de preuve ajouté après les tests, aucune source produit/test modifiée. Les autres preuves du staging demeurent exactes sur leurs arbres d'origine.

## SHA256
f00240721a5cab3d36e16dd1ef98a973c84b370280e53d8d4e753f9a6fd96d19  docs/proofs/correctifs-8a26/align-stocked.png
fec7ad446cde51beba2b3c7cc617badde54160ce68a30eb1bf0a32012dd024ae  docs/proofs/correctifs-8a26/catalogue-320-initial.png
e05459b1d967f6cb8dcaa3204fcba041b12ac74473b53dfba7b91f0233c99673  docs/proofs/correctifs-8a26/catalogue-320-selected.png
5da8d286769c2f759a8270114535c6b2605240babd9d0f1c5e82f3967dee0899  docs/proofs/correctifs-8a26/compact-refus-320.png
14703e079f5aa4c328d476fd6eddb3cf5d7b62f9b86c832ea41e55ec3701e13c  docs/proofs/correctifs-8a26/critique.log
6a127ab9d106041124dc4e235aa3c1e140a56fd87fdd258f13c92c50e488fb38  docs/proofs/correctifs-8a26/historique.log
35f5d3fab9d7a3e2dafdd17a7643a8ab4a49fcd826f567edea6d6aae41ef0683  docs/proofs/correctifs-8a26/menu.log
bf13122f77a894d57cf50872334edaa63e75e8ee5d39b2466f6925546e290d9b  docs/proofs/correctifs-8a26/souris-libre.jpeg
95cbfa2b6590f7b661c6af0139f1e7b5ddd8ff7e151177727b5c4b5349e14663  docs/proofs/correctifs-8a26/tactile-libre-retour.jpeg
c666a321efee25a53bffada76c78fa1539edf420368bd6df7c13fbb927ae1037  docs/proofs/correctifs-8a26/tactile-libre.jpeg
c5f9d06bd626e00556d8a283431d95680bff11ae94237f4c94268fae9dde20f2  docs/proofs/correctifs-8a26/tactile-lie.jpeg
685871da8468f2bfd847b1da2c466375ba7d4868765e037e95359cbad2a7a501  docs/proofs/correctifs-8a26/terrasses-et-foyer.png
