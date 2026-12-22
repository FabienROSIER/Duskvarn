# Tour du Rivage
Base incrémentale : 66c71b4 (correctif oriental Goulet). Extension privée,
aucun déploiement.

## Reproduction
Sur .105 exacte c65e1060 et base .106 + Goulet, une véritable navigation sur
36 points à 5 m du rayon de côte s'arrête dans l'eau :
- 42 sens horaire : x=47.0989542451 z=47.2296442086, vitesse nulle (bord ouest du corridor).
- 233 sens antihoraire : x=58.7303656450 z=-35.6917273257, vitesse nulle (bord nord).
Pas de collision avec le relief, le corridor historique coupe l'île.

## Correction
Union du corridor déjà validé vers Goulet avec un disque de rayon 80 m au
Rivage. La limite du générateur de terrain est 74 m : six mètres d'eau
supplémentaires même au maximum théorique. Ce disque ne touche pas les
Cloches, qui commencent au-delà de x=97. Aucune nouvelle entrée ni
traversée automatique, aucun changement de terrain ou de contenu. Le
récif et la vraie coque gardent leur contrôle natif. La Cité, l'Aulnaie et
Veillemer utilisent exactement la même mer côtère corrigée. Le bord
extérieur reste borné, sans couper les côtes. L'Atlas garde tous ses repères,
avec 8 unités de marge ponctuelles à l’extrême ouest.

Caméra .105 examinée : eau = plan 680×460, caméra orthographique suiveuse
de la position réelle, terrain du Rivage chargé depuis la graine et conservé.
Le cercle de 80 m est à l'intérieur de ce volume visuel, sans modification
de caméra. Pas de preuve Chromium.

## Sauvegarde
Un jeton séparé coastal-home.v1, uniquement pour une pose maritime autrefois
hors corridor. Il est inconnu de .105, .106 et de la correction orientale
seule ; les trois lecteurs réels refusent les nouveaux exports de 42/233
à x=-79. Les deux gestionnaires .106 et Goulet protègent les copies dans
les deux ordres (sans sélection et sans rotation). Le jeton oriental
coastal-nav.v1 et les enveloppes v6/v7/v8/v9 existants restent compatibles.
Pas de jeton si retour dans les anciennes limites.

## Vérification
RED 2/2 puis GREEN : route côtière complète en sens inverses (42,233),
détour x=-79, reprise sans normalisation à chaque étape, marqueur dans
l'Atlas, retour effectif au quai historique sans mort ni excursion.
Les tests Goulet et forge/craie restent verts. 556/556 tests moteur et build
verts, aucun Chromium. Pas de push.
