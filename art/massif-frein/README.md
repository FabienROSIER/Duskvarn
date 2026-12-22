# Frein optionnel Massif — art Blender prospectif

**Laboratoire, aucun runtime/main/publication.** Planche originale `planche-frein.svg` faite AVANT le modèle, commit distant 93d54bcf0566aa954c01159a41285aef8f162085 sur `dot/da-massif-frein`. Base moteur checkpoint 1d941ab035f8a5191e4c0d79a8f7bc3bc65e92a4 (tree fd509ec076e0126c0ecfa366b6e6df5ec2b19670), coordonnées figées validées par intégrateur moteur. Nouveau sabot, pas révision rétroactive du traîneau; l'asset traîneau d'origine a une planche ancienne non prouvée avant modèle, ne pas prétendre autrement.

## Jeu et forme

Bois : 1 planche, 1 corde, 1 pierre, semelle plate en bois frêne lié, ballast pierre et chanvre clair. Fer : paire de sabots de ferrure réemployée (1 vrai kit) et corde; deux surfaces émoussées gris-bleu. Aucune pointe, arme, propulsion, lumière ou animation autonome. La force/masse relative sont seulement paramètres moteur du jeu, pas des performances physiques certifiées. Le joueur décide, ni nouveau coût ni collision supplémentaire.

## Source et budget

`FreinMassif.blend`, Blender 4.3.2 éditable, atlas emballé. `textures/traineau-source.png` copie exacte du pigment original de la luge, réemployé pour le bois et le chanvre; `peindre.py` peint les nouveaux pigments pierre/ferrure dans l'atlas 512×512, PNG source et JPEG web. Aucun service externe ou asset tiers. `FreinMassif.glb` 108612 octets, SHA256 **355b1d1b23f8f9a5b2f4410c53dd061ebd2ec0215853c99f18c0a03ba103b0b9**, pivots identité, 4 primitives, 1 matériau et 1 image JPEG, 1176 triangles exportés, 740 max montés bois ou 896 fer (attaches et deux liens). `verifier.py` contrôle les 4 coins, repli strict, UV et exactitude des quatre hauteurs native. Vrai traîneau source utilisé pour les studios : `Traineau.glb`, SHA256 1cc84151088252a6c1701dfdbc48ed6d37075ae6521a6829de08d634474428fc, branche récupération `dot/recovery-asset-blender-2212` f41ec351f1abcff0afc0f3cbdfacf7a2d7fd5ee6. Le nouveau GLB ne duplique pas la luge. Axes Three/glTF +Y haut, +Z avant.

| Nœud | triangles | Contrat |
|---|---:|---|
| SabotBois | 300 | X±.10, Z±.12, Y0… .0742253 ; pivot centré au dessous, 4 coins Y=0 |
| SabotFer | 456 | X±.10, Z±.12, Y0… .0607122 ; mêmes coins, pivot |
| FreinAttaches | 400 | Racine **luge** identité, ligatures à X±.072,Y.302,Z−.393 sur barrette arrière native |
| FreinCordeUnit | 20 | Pivot départ, Y0…1, rayon .01 ; deux instances entre attaches et sabot |

## Montage natif (futur intégrateur)

Un unique sabot visible selon `s.anchor.method`; aucun modèle si non équipé. Ajouter les attaches directement à la vraie racine luge, y compris si luge portée quand vrai modèle visible. Déplacer/replier le sabot seulement par les états natifs. **Repli** : coordonnées locales de luge `position=(0,.145,-.521), rotation.x=Math.PI/2`. Le rectangle est vertical derrière l'assise, Y .025… .265, Z−.521…−.4468 (bois) / −.4603 (fer), entièrement dans AABB luge X±.360166,Y0… .3565,Z−.53108…+.545334. Attaches et cordons pareil. Le sabot ne s'étend pas sous les vrais patins; aucun collider. Aucun déploiement au chargement, en mer, après choc, à pied, ou quand contact non valide, y compris frein ordinaire.

L'intégrateur moteur expose `presentationMassif(s).anchor={method,contact:AnchorContact|null}` (ou API équivalente native), contact **effectivement appliqué au dernier vrai pas**, pas recalcul sur input brut. Sur contact nonnull : ordre quatre points monde `[along−.84 cross−.10, along−.84 cross+.10, along−.60 cross−.10, along−.60 cross+.10]`; tous neige/support valides et abs(delta)≤.14, aucun blocage moteur. Centre exact moyenne XZ des quatre points, yaw **dérivé des points**, forward = moyenne des deux points avant − moyenne des deux arrière, `atan2(dx,dz)`. Ne pas déduire le contact de la pose actuelle si le pas a avancé depuis (les points sont autorité). Le sabot est une vraie géométrie Blender éditable, clone de géométrie une fois pour pose seulement, pas une primitive générée. Positions immuables `(x,y,z)` locales. Altitude centre `H=(h00+h10+h01+h11)/4`; root world=(centreX,H,centreZ), yaw natif extrait ci-dessus, **pas** le tilt de la luge. Pour position locale `u=(x+.1)/.2, v=(z+.12)/.24`, altitude de pose `y+(1-v)((1-u)h00+u h10)+v((1-u)h01+u h11)-H`. Édition uniquement composante Y, UV et topo Blender inchangées; normals/box recalculées si nécessaire, sinon rotation orientation stable. Cette déformation permet aux 4 coins bas de coïncider exactement avec les échantillons, même s'ils ne sont pas coplanaires; le moteur ne garantit pas une semelle continue sur chaque millimètre entre contacts. Lors du repli, restaurer les positions source avant transformation locale.

Chaque corde utilise `FreinCordeUnit`, départ `A=(±.072,.302,-.418)` transformé par **matrice monde réelle de la luge**, arrivée `B=(±.072,.049,0)` transformée par sabot replié **ou** la déformation et le yaw du contact réel. Position A, quaternion setFromUnitVectors(+Y,normalize(B-A)), scale Y=distance(A,B), X/Z=1. Aucune corde fictive au sol ni nœud flottant; attache visuelle taille/position native. Si module pas chargé/invalide, signaler vrai état, aucun proxy procédural final. Matériaux/texture partagés, disposer les clones déformés et cache à fermeture, pas de ghost persistant. Ni lire le bouton seul ni afficher s'il n'y a pas de contact effectif; indépendance absence de force et de collision. 

## Vérification et studio

`sites.mjs` produit `sites.json` avec les 4 contacts exacts et les surfaces natives 42 cap150° et 317 cap180°, grade≈−.62, hauteur calculée avec le support réel de la luge (aucun terrain modifié). `verifier.py` vérifie les 4 coins et hauteurs exactes (tolérance 1e-6) à partir des 2 pentes. `studio.py` réimporte le **GLB vrai traîneau + vrai GLB frein**, utilise les échantillons natifs et deux copies de même pente, **déployé à gauche, replié à droite** dans les rendus `frein-42-studio.jpg`, `frein-317-studio.jpg`. Les studios n'illustrent pas un héros ni le vrai HUD; pas une preuve tactile/terrain continu/physique réel. L'échelle est petite, donc la différence de frein doit aussi être lisible dans l'état UI réel, non dans un halo fictif.

Reproductibilité : `python peindre.py`, `blender -b -t 2 --python-exit-code 1 --python construire.py`, `node --experimental-strip-types sites.mjs`, `python verifier.py`, `blender -b -t 2 --python-exit-code 1 --python studio.py -- /chemin/Traineau.glb`. Vérifier SHA du vrai traîneau uniquement; pas de nouveau modèle du traîneau.

Futur QA : vrais contacts 42/317 et repli portage/reprise/pause, frein tenu sans contact route non neigeuse, pente trop forte et collision normale, vrai relâchement/déploiement et absence fallback, les deux variantes distinctes en 320/844 sans écran physique revendiqué.
