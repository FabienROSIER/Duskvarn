# Carnets de test des appuis de palissade

Carnets issus de la simulation du candidat natif 0.1.103 (`98aed95`) et reproductibles avec ses gestes normaux. Récolter 12 bois (branches de départ), 6 pierres et 5 fibres. Allumer un foyer sous le refuge du Rivage. Attendre la vraie aube, embarquer par le chenal, revenir au large puis accoster une seconde fois au Goulet par le chenal. Ni hache, ni stèle, ni ressources ou positions attribuées par le banc de test.

- `42-plage.json` et `233-plage.json` : rejoindre à pied (148,5) ou (147,12). On se tient à 2,8 m du point visé, avec 9 bois, 3 pierres et 5 fibres. À 90°, un pied entier reste à 0,86 m ou à 1,08 m au moins au-dessus du vrai relief. Pivoter dans l'autre axe le repose sans changer le terrain.
- `233-mur-existant.json` : le joueur a déjà payé et posé la palissade tournée à 90° dans la .103 native. Le lecteur doit conserver ses données, même si la nouvelle pose serait refusée.
- `42-pluie.json` et `233-pluie.json` : depuis la deuxième arrivée, atteindre à pied l'épaule exposée du plateau, hors rayon du vent naturellement freiné, puis laisser le temps avancer jusqu'à la vraie seconde pluie à t=1510,03. Les dalles (142,−4) et (142,2) supportent une palissade est-ouest qui coupe effectivement le vent.

Ces fichiers n'ont jamais été des sauvegardes d'utilisateur. Chaque carnet est un export moteur non retouché. Les gestes de pose/clavier et tactile sur les deux premières vignettes sont rejoués dans Chromium séparément ; les navigations de préparation, le relief et la mesure thermique sont des tests de simulation.
