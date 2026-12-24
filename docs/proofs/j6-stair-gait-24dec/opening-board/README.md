# Planche originale — retenue ouvrante, J6 LAB
Parent 564a7817b3b1365c11afd7a9151a71a920baf269, diagnostic des refus axiaux et prises statiques. LOD authentique f049b6297c71acef8d8c24ad8506736923f28d64 intact. Demande de validation de concept uniquement, aucune fabrication.

![Planche prospective](planche-ouverture.png)

A/B : vraies projections orthographiques des triangles/UV/atlas de la même Hache II, rig et veste, même cap et échelle. A utilise la pose tenue historique, B le montage fermé LOD qualifié au dos ; aucune interpolation n'est montrée. C : coupe 2D en x/z, tracé du lien et section du manche issus du plan original ; pivot, languette et rotation de principe de 112° sont **proposés**, pas des pièces existantes ni une course prouvée. La rotation présentée est celle du tracé en plan uniquement. Le côté gauche du schéma correspond au flanc droit du héros (x négatif). Le volet partirait vers le côté opposé ; les deux pattes et selles resteraient fixées au sac. Une languette visible projetée côté droit permettrait de commencer l'ouverture sans devoir saisir directement derrière le dos. L'accès réel des mains aux languettes, la course libre du volet, la résistance de la fermeture et la tenue en l'absence d'un lien restent à vérifier. Ne pas provoquer chute ni suspension invisible : au moins un lien reste fermé tant que la main ne soutient pas réellement l'outil, puis la deuxième ouverture nécessite une vraie prise/commande. Reverse pour ranger, lâcher seulement quand fermeture vérifiée. Aucune preuve que les précédentes poses de bras deviennent admissibles avec ce dessin.

Priorité jeu : la construction ne dépend pas de cette animation. Tant qu'un passage étroit avec la hache tenue n'est pas qualifié, refus uniquement local, déplacement libre et demi-tour autorisé, sans recadrer ni cacher l'outil. Toute future fabrication ou animation nécessite validation distincte et mesures réelles de contact, de peau/veste/retention/rails et continuité des transformations ; ne pas affirmer faisabilité, stabilité ou naturalité à ce stade.

Reproduction de la planche (Node/Three exact du dépôt, numpy/Pillow, Inkscape) :
```sh
node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/opening-board/export.mjs > .retention-opening-geometry.json
python docs/proofs/j6-stair-gait-24dec/opening-board/board.py
inkscape docs/proofs/j6-stair-gait-24dec/opening-board/planche-ouverture.svg --export-type=png --export-filename=docs/proofs/j6-stair-gait-24dec/opening-board/planche-ouverture.png
```
