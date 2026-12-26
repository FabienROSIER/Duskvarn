# J6 — prospective DA B/H et P18 (avant Blender)

Planche originale de conception, non modèle et non rendu Blender. Source de vérité : code pur [P0c fd77ae8f7e0519b905e21b759c0bffdfd67ec823](https://github.com/FabienROSIER/Duskvarn/tree/fd77ae8f7e0519b905e21b759c0bffdfd67ec823) et art D/L/P28 [271df59e1a36157198c6ed3b906b71822d1a0d17](https://github.com/FabienROSIER/Duskvarn/tree/271df59e1a36157198c6ed3b906b71822d1a0d17). Ne rien fabriquer avant validation DA.

![États et détail de fabrication](planche-bh-01-etats.png)

![Dimensions, assises et modules P18](planche-bh-02-cotes.png)

## Contrat dimensionnel

Toutes les valeurs sont en mètres, axe Y relatif au datum G immuable, X/Z dans le même repère que D/L (pivot Blender compatible). B et H sont deux corps complets distincts, eux-mêmes dépourvus de cap ou fondations fantômes. B : axe X −1.37, X réel [−2.37,−.37], clair [−2.27,−.47], Z de −2.22 à −5.42 (sens −1), dix marches. H : axe X +.65, X réel [−.35,1.65], clair [−.25,1.55], Z de −5.02 à −1.50 (sens +1), onze marches. Giron .32, montée .15, épaisseur .10, largeur 2.00, clair 1.80. Pour i=1..N, le dessus est base+.15*i, le dessous est dessus−.10, l'intervalle Z est entre start+dir*.32*(i−1) et start+dir*.32*i. B base 0, H base 1.50. Gardes latéraux exactement .10 d'épaisseur et .96 de hauteur, par marche. AABB B X [−2.37,−.37], Z [−5.42,−2.22], Y [.05,2.46]; H X [−.35,1.65], Z [−5.02,−1.50], Y [1.55,4.11]. Pas de joue ou limon oblique ni contre-marche en dehors de l'épaisseur .10 ; le jour vertical .05 entre les marches est un fait natif. Joues réalisées comme chants de marche, pignons de lisse, montants de garde jointifs de volume légal, pas comme appendices. Chaque marche remplit sa boîte (planches réelles matérialisées sans trou ni coplanaire interne à la marche). Chaque garde est une structure étagée, stiles aux bouts et lisses découpées entre stiles sans volumes positifs superposés ; contacts de face au joint, extrémités de main courante sans excroissance. Les stiles adjacentes ont une hauteur de contact .81. Bois miel sombre/teal, fer patiné, atlas J2/D/L packé et UV explicites.

Deux SEATS seulement, chacune véritable face adjacente : B10/L.low-slab Z−5.42, X[−2.37,−.37], Y[1.40,1.50] ; H11/D-slab Z−1.50, X[−.35,1.65], Y[3.05,3.15]. L.high/H1 n'est qu'un portail à Z−5.02 (X clair [−.25,1.55]), niveaux 1.50 → 1.65 ; dessous H1=1.55, donc .05 de jour vertical sans bearing. Ne pas reconstruire une fausse assise, un biseau de raccord ou un support fictif. P18 planifiés sous H1 et suivants. Le plan ne prouve pas la résistance mécanique de volées à jours et sans limon. La DA vise à matérialiser exactement le LAB, pas à modifier ce contrat pour des raisons décoratives.

## Fondations P18

8 vrais futurs modèles indépendants rigides, pivot face basse, section .18×.18. Base .06, coiffe .04, segments .05/.10/.20/.40/.80/1.60. 64 hauteurs totales .10–3.25 par .05, chaque longueur unique au plus une fois, ordre décroissant. Aucun scale. P28 existant inchangé. P18 centres B X[−2.22,−.52], Z−2.38 / −3.66, sockets Y=.05/.65 ; H X[−.20,1.50], Z−4.86/−3.58/−2.30, sockets Y=1.55/2.15/2.75. Exemple sol plat G : hauteurs totales respectives .10/.70/1.60/2.20/2.80, tip −.05. Encastrement terrain admissible .02–.09 selon code. Aucune fondation devant un portail ni hors empreinte.

## Présence par état et tests à venir

DL fermé : 3 caps existants ; LB : seulement cap L haut ; DLB : caps L haut/D avant ; DLH : seulement cap L bas (H isolé du sol) ; DLBH : aucun cap. Les caps sont des nœuds indépendants déjà authentiques, jamais un garde supprimé par découpe runtime. Aucune nouvelle géométrie D/L/P28 ici. État complet illustré + LB + DLH. Silhouette/enveloppe historique Ø.58 × H2.732, .05 marge verticale requise (2.782), demi-outil .81805, marge axe .08195 au garde; le schéma d'enveloppe n'est pas une preuve de navigation. Repères du passage central et portails de géométrie pure seulement. Pas de mouvement réel qualifié, collisions moteur, pose, sauvegarde/mission, ombrage ni performance qualifiés ici.

Budget indicatif à examiner avant fabrication : B/H chacun < 3 000 tris, 8 P18 < 360 tris, plus D/L/P28 existants inchangés. À la fabrication, valider tous les 63 volumes B/H (21 marches +42 gardes), rayons nez, faces d'assise et absence géométrie dans le jour natif, clair du centre et joints de garde, 10 sockets et 64 P18 empilements source/réimport; identité, AABB, UV/atlas et photos des états réels. Pas de test de mouvement déduit de ces rayons.

## Reproduction (cloud, un seul cœur)

Depuis le dossier prospectif, Node >= 22 (support TypeScript natif), six fichiers exacts P0c dans src du checkout référencé :
```
taskset -c 4 node cotes.mjs /chemin/checkout-fd77/src cotes.json > cotes.log
taskset -c 4 node planche.mjs .
for f in *.svg; do taskset -c 4 inkscape "$f" --export-type=png --export-filename="${f%.svg}.png"; done
```
cotes.json produit localement, pas un asset runtime. Extraction vérifie le plan natif exact, 5 états étudiés, deux seats, unique portail L.high/H1, longueurs P18. Les PNG/SVG sont la planche 2D originale et non des modèles. Le générateur est la source des illustrations. Les vues stylisées D/L/P28 sont schématiques dérivées des volumes réels, pas un rerender des modèles déjà approuvés.
