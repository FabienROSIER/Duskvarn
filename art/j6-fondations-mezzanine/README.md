# J6 — planche de conception prospective (LAB, avant Blender)

![Planche technique originale](planche-apercu.png)

Source visuelle originale et vectorielle : [`planche-prospective.svg`](planche-prospective.svg). Rendu de contrôle PNG 1800 × 1270 avec Inkscape cloud, inspecté visuellement. Aucun GLB, modèle, simulation structurelle, texture définitive ou code de jeu n'est créé. Le dessin donne des volumes candidats et une direction bois patiné/ferrures mates, pas une autorisation de fabrication.

Parent canonique de preuve `361bcee693604847b5da7237023ac3fe9e14d75d` (83 232 évaluations, 652 reçus complets). Contrat source C `84ddbb32919d241eccbe41f8c3045fbec1632405`, repère local XZ, Y vertical; G = datum choisi explicitement. Les anciennes études U et Uwide restent immuables. La planche montre des modules autonomes, pas un achat de kit obligatoire; choix exact de découpage, dépendances et économie en jeu restent à décider. Les faces/assises et zones protégées sont des exigences, pas un calcul de résistance réel.

## Répertoire prospectif et interfaces

| Pièce | Dimensions / repère local | Sockets / contraintes |
|---|---|---|
| Dalle | X [-1.80,1.80], Z [-1.50,1.50], Y [G+2.97,G+3.15], ép. .18 | 4 appuis P28 à X±1.50, Z±1.20; ouverture avant X[-.25,1.55] |
| Palier bas | X[-2.57,-.36], Z[-7.82,-5.42], Y[G+1.32,G+1.50] | P28 à X−2.33, Z−7.58/−5.66 |
| Palier haut | X[-.36,1.85], Z[-7.82,-5.02], même Y | P28 à X+1.61, Z−7.58/−5.26; contact latéral X−.36 |
| Volée basse | 10 marches, X centre−1.37, Z−2.22→−5.42, Y=G+.15n | 4 P18 sur marches 1 et 5, X=centre±.85, Z au milieu du giron, coiffe au dessous réel |
| Volée haute | 11 marches, X centre+.65, Z−5.02→−1.50, Y=G+1.50+.15n | 6 P18 sur marches 1, 5, 9, mêmes offsets |
| Marche réutilisable | 2.00 large solide, .32 giron, .10 épaisseur, .15 élévation de surface | 1.80 clair; sous-face Ymarche−.10, aucun solide de contremarche additionnel validé (vide nominal .05). La planche ne prescrit pas son ajout. |
| Rail autonome | .10 largeur nominale, .96 hauteur au-dessus de surface | Géométrie visuelle interne à enveloppe originale, pas d'infill traversant le clair; rail/stub exacts du module pure à conserver. |
| Assises terminales | Basse 10 / palier bas, haute 11 / dalle | Face Z coïncidente, recouvrement X2.00, Y.10; pas d'interpénétration. |
| Supports P18 / P28 | sections carrées .18 / .28 (10+8 piles indépendantes) | Base .06, segments .05/.10/.20/.40/.80/1.60 (ordre décroissant, jamais répétition), coiffe .04. 64 longueurs .10–3.25 par .05, max 6 segments + base/coiffe. |

Chaque longueur/section nécessitera une véritable pièce auteur rigide dédiée, **pas de scale**, pas de géométrie visible procédurale runtime. Joint horizontal face à face même XZ, base terrain-anchor, internes `joint:P18/P28`, coiffe `bearing:P18/P28`; socket final à Y exact, aucun support enfant/cascade. Base intentionnellement enfouie dans .02–.09 seulement, sol sec et intact. Intervalle de longueur admissible `socketY−minTerrainPad+.02 ≤ L ≤ socketY−maxTerrainPad+.09`; vide ou aucune longueur catalogue ⇒ refus. Pièces bois/ferrures doivent rester dans ces enveloppes et ne jamais créer d'intrusion dans une voie; tout détail auteur futur doit être confronté au véritable mesh.

## Parcours réellement testés

- Rez X : (-2.50,0)→(2.50,0); rez Z : (-3,−1.70)→(0,−1.70)→(0,2.20); approche basse (-3,−1.82)→(-1.37,−1.82).
- Étage : centre de basse, 10 portails jusqu'au palier, demi-tour à Z−6.62 de X−1.37 à +.65 (portail transversal X−.36, clair Z[-7.72,−5.52], 2.20m), haute 11 et dalle. 24+24 franchissements vérifiés par certificat natif; couleur orange = aller (retour inverse), bleu = chemins rez. Les surfaces au-dessus d'un même XZ gardent leurs identités, jamais un max Y global.
- Coupe dépliée : ordre et hauteurs exacts, projection simplifiée du demi-tour (ce n'est pas une coupe longitudinale réelle); rails supérieurs tracés schématiquement, supports projetés représentatifs, plan XZ montre les 18 positions exactes.
- Exemple réel seed42 index10532, monde (0,16,π) : G fixe3.058225412525327, 92 pièces d'appui, clair2.877125325737785; G seuil3.0850030460907654, 93 pièces d'appui, clair2.9039029593032235. Différence de datum2.677763cm; les schémas de joints sont conceptuels (pas profils du terrain ni hauteurs réelles à cette échelle). Le choix fixe est au centre dalle (0,0), seuil au centre du départ bas (-1.37,-2.22); aucun choix automatique ou changement caché.

## Non résolu — pas de GO Blender

C 4035/41616 fixe, 12707/41616 seuil, union12793; sensibilité union ≥2.782/2.792/2.802m : 12793/12752/12694. Minimum 2.7820226269056305; marge très fragile dans certains cas. Poses échantillonnées sur deux graines, pas garantie universelle ni hors voies certifiées. Silhouette hache II .81805m demi-largeur bande rail, espace outil centré .08195m, marge .05 limitée à ±.03195m; rayon demi-tour 1.010276 pour clair1.10, animation hors axe/IK/attaque toujours à qualifier sans centrage forcé ni réduction du rayon gameplay. La planche ne valide ni pose modulaire au détail, ni prix, ni accessibilité visuelle des bords. Étudier ensuite stow/tuck contextuel ou collision locale (aucun choix implicite), budget pratiquable, tests joueurs portrait sur deux vrais sites; seulement sur décision ultérieure, planche artistique puis fabrication Blender réelle et vérification mesh/UV/joints.
