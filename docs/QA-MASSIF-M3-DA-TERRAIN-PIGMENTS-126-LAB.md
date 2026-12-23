# Massif M3 DA — pigments du relief natif, lot distinct LAB

Parent fonctionnel `d4d060b4bc52d3c92b6527fb3fe78cb8d6c3bef9` (culling des murs seulement). Le changement est limité à la couleur des sommets lors de la construction des tuiles du **Massif**, sans toucher à la Dent, au modèle, aux sommets, aux normales, aux indices, à la caméra, aux collisions, aux saves ni au seuil thermique natif de 14 m. Aucune source Blender remplacée, aucun mesh, feu, éclairage, texture, shader ni waypoint ajouté. L'écart de profils reste celui du relief existant (42 crête/317 bifurque), pas des routes peintes.

## Diagnostic et solution minimale

Le code précédent faisait alterner le blanc et le bleu de manière sinusoïdale, sur un axe x/z répété; au-dessus du seuil, même les pentes fortes ne recevaient que le pigment neige assombri. Une différence de 2 cm de hauteur suffisait à changer de palette brutalement. Coloration Massif seule: deux champs déterministes interpolés en coordonnées monde, à maille de 9,5 m et 3,7 m approximativement, pour des plaques irrégulières et sans axe sinusoïdal privilégié. Mélange neige/roche selon pente réelle (transition de la pente .36 à 1.08) et altitude (transition de couleur de -2.5 à +2.5 m autour d'une légère variation visuelle locale; **la règle physique snowline demeure strictement inchangée**). Surfaces raides dominées par une ardoise neutre, replat enneigé et plus clair. Aucune géométrie ajoutée : la même topo native donne les variations des deux profils.

## TDD et vérification CPU

- RED: seuil de neige visuel abrupt, distance couleur .48353 pour 2 cm (objectif <.06), grade 1.3 restait bleu (b-r=.16272 en couleur linéaire, objectif <.08). Les deux tests de conservation géométrie et coutures étaient déjà verts au parent.
- GREEN: 4/4 ciblés; test palette contrôlée même point avec dérivée réelle, contraste pente, 42 et 317. Comparaison exacte SHA256 des positions/normales/indices pour 8 tuiles near/distant, y compris couleurs Dent (byte-identiques au parent). Test de 25 sommets de couture near/distant, 42 et 317, pigments égaux. Suite entière 818/818, typecheck 0.
- Micro-mesure CPU indicative (3 paires de passages après échauffement, 60 constructions de tuiles par passage, deux profils), 23 940 sommets et 42 000 triangles identiques chaque fois; avant 119.6/110.7/109.7 ms, après 113.0/391.8/105.9 ms. Un outlier cloud, aucune conclusion de vitesse ni revendication de FPS WebGL. Aucun travail par frame ajouté; la colorisation évalue uniquement le matériau déjà construit.

## Qualification visuelle suspendue

Comparer séparément baseline, correctif culling uniquement, puis cette coloration avec les mêmes paires, sur l'app réelle LAB (pas harness de rendu), 320×480 et 844×390. Utiliser le refuge 317 réel enregistré E3 et un 42 réellement rejoint en fixture native; ajouter la Combe 42 de jour et une pente 317 depuis la paire d'alerte E3 pour juger la neige à altitude pertinente. Examiner relief, lisière neige/roche, coutures et étendue de vraie neige en vue joueur. Vérifier silhouette des ressources réelles, lisibilité, absence de fausse piste. Garder les captures et l'état scellé, aucune déclaration d'amélioration artistique globale sans vérification visuelle.

**Candidat CPU validé; WebGL et qualité DA non vérifiés, pas de déploiement.**
