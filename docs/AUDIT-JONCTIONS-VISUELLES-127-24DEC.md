# Audit des jonctions visibles — 24 décembre

**Analyse géométrique, pas un test de rendu ni une modification du jeu.** Base publique .127 `cfe5ab639074b4434c22175d69dc79f113561ca5`. Les mesures ont été exécutées sur `7d9cde3ce10735c8566e3731b0bf3868c12088c5` (comparaison GitHub : seulement deux fichiers de documentation ajoutés, aucun changement code/asset). Historique .126 `a0edd6e4d46b4ff7773d3cdbf0039c88216a018d`. Source `world.ts` de la copie historique utilisée SHA256 `45710e5ec7f7a5a5f8f796a16d0f1c0693fc59d878143b8b178890aa670ff82c`, correspond à git show a0edd. Cloud Dot, Node 24.24.0 et Blender 4.3.2. Ni Chrome, ni nouveau mesh, ni runtime modifié. Les valeurs numériques échantillonnées ne sont pas des pixels observés en jeu.

## Actifs réellement sélectionnés et repères

| Fichier / objet | SHA256 |
|---|---|
| `src/assets/mur.glb` / Wall I, 1654 tris | 06d9e28afca32d7d2a1309b64466a69db5924798af35b015deace74f1a3ff08a |
| `src/assets/construction-bois.glb` / WallII historique, DoorPosts + DoorLeaf | 52abb5fab7e00f175024513ce79f71463c926d8af4d9e043fdebbf56fa203b79 |
| `src/assets/ateliers-ameliorations.glb` / Mur II final, 2674 tris | c5b0e5998a7a715f6efb0c439d5fed6c4a504ec79b1e9570f998c5408b903726 |
| `src/assets/caillebotis-triangles.glb` / 45,90,135 | cb54791961951ada20e00904dcd5ffec2c2e3320bbbba176665a5f56faf6104f |
| `art/da-public-2212/ateliers/Ateliers.glb` / Caillebotis carré | 68adc7da43c2aac0cc16fb097237d7770719d3abbb81f28f8a12aa66c45e7738 |

Mur I et porte ont les mêmes binaires en .126 et .127. Rendus : `render.ts`, `construction-blender.ts`, `station-upgrades.ts`, `caillebotis-triangles.ts`. `joinWall` joint deux extrémités nominales X=±1.30 m; les vraies maçonneries/poteaux occupent X=±1.385, Z=[−.195,+.265]. Corps 2.23 m en haut, −.22 en bas. Les murs ont rotation Three autour Y=−a, les caillebotis +a. La charnière est localement (−1.11,0,+.03), le vantail est ouvert de π/2 autour Y; le rendu actuel saute directement à son état ouvert/fermé, l'arc ci-dessous est diagnostic d'un débattement potentiel, pas une animation observée.

## Mur / mur et mur / porte fixe

Méthode : positions/index du GLB lus depuis les accessors/bufferViews réellement exportés, sans AABB de substitution. Origine de coin (0,0), mur A centre (−1.3,0), B=(−1.3 cos θ,+1.3 sin θ), angles aA=0, aB=−θ; les deux rotations éventuelles π donnent quatre combinaisons de face/embout. Positions natives vérifiées `joinWall`; plan horizontal à même hauteur isolant la géométrie de la pente. Section de ±.60 m autour de coin, pas .005 m, intersections orientées triangle/plan et nombre d'enroulement non nul par cellule (approximation de la section de bois, non un volume exact). À y=.121 m :

| θ intérieur | I/I recouvrement cm² | I/II cm² | II/II cm² | I/porte fermée cm² |
|---|---:|---:|---:|---:|
|45|179–436|179–436|179–436|non posable mixte Lié|
|90|81–492|81–492|81–492|337–675|
|135|59–309|59–309|59–309|259–472|
|180|35–170|35–170|35–170|309–352|

Dans les mêmes quatre orientations, recouvrement positif à y=.401/.801/1.201/1.601 pour toutes les formes admises; BVH confirme aussi des faces croisées, non seulement des AABB. À y=1.901/2.101, certaines pointes du mur ne se touchent plus (plus haut que les montants de la porte); écarts échantillonnés jusqu'à ~14.6 cm entre pointes. Pas de preuve d'une fente traversant tout le corps porteur. Les doubles poteaux se pénètrent réellement, ce qui peut être lu comme un poteau joint prévu ou comme du bois interposé maladroit selon la future photo. Créer un connecteur supplémentaire par-dessus serait injustifié. Si une jonction à onglet devient nécessaire, étudier des **embouts alternatifs/partagés** authentiques Blender avec planche originale prospective avant toute fabrication, continuité du blindage et compatibilité carnet/démolition, pas de simple cache.

45° entre murs : autorisation `angleAigu`, centres ~.995 m; entre mur et porte les seuils de pose refusent ce rapprochement (ne pas qualifier les intersections hypothétiques d'un coin à 45° comme un défaut posé).

## Vantail : défaut préexistant réellement traversant — priorité future

Reproduction **native dans les deux versions** (vrai `newWorld,place,joinWall,manage,act,serialize,restore`, ressources synthétiques): seed118; joueur initial (−14.4,15.8); établi (−14.8,14.7), mur (−16.3,13), a=0; porte Lié (−15,11.7), a=3π/2; joueur près du mur (−16.3,14.3) pour `manage(...,'brace')` accepté; revenir initial pour poser porte; puis joueur (−16.2,11.7) pour `act`. Les deux versions acceptent place, brace, ouverture, restauration de `doorOpen=true`, fermeture. Les plans de sol ne sont pas injectés. Niveau réel porte−mur = −.0654737707723 m. Coin commun (−15,13). Le même cas sans `brace` ouvre et ferme. Autres rotations de porte et miroirs à 90/135° acceptent aussi de poser/ouvrir/fermer (établi testé −13,15.6; voir forme du coin ci-dessous, terrain non aplati).

Intersections **exactes de surface** : BVHTree Blender construit depuis triangles exportés transformés (aucune tolérance d'élargissement), puis points d'intersection arête/plan/triangle avec coordonnées barycentriques; distance horizontale au coin réel, et non rayon de tous les sommets des faces qui se croisent. Les faces triangulées sont de tailles variables : leur nombre n'est ni profondeur, ni volume. A réellement traversé le mur I, II historique et II final au point jusqu'à **2.131 m du coin** à ouverture 90° dans le pire cas seed118 ci-dessus. Arc diagnostic tous les 5°, delta terrain appliqué :

| ouverture | I paires BVH | rayon max réel I (m) | II historique / II final paires |
|---|---:|---:|---:|
|0°|0|0|0 / 0|
|5°|0|0|0 / 0|
|10°|22|.201|22 / 22|
|45°|26|.211|26 / 26|
|75°|52|.340|67 / 112|
|80°|59|.472|87 / 147|
|85°|118|.909|195 / 360|
|90°|310|2.131|471 / 1088|

II historique et final : même portée 2.131 m à 90°. Le premier contact est près de la charnière, à distinguer de la traversée loin du coin ensuite; l'angle opposé de pose (a=π/2, même centre) n'intersecte aucune face du vantail à ses 19 angles testés. Miroir +Z (porte −15,14.3, delta +.071309 m) : en a=π/2 petit recouvrement près du coin (rayon .269 m fermé, .237 m ouvert); a=−π/2 aucun. Angle 135° : selon miroir, recouvrement seulement au coin (rayon ≤.213 m testé), autre orientation aucun. À 180° les quatre orientations testées à niveau commun n'intersectent pas le vantail. Les montants fixes continuent naturellement à recouvrir le mur au coin (ne pas confondre avec la collision mobile).

**Historique confirmé :** `joinWall` .126 permet déjà les angles 90/135/180, `doorCanMove` y est identique (ne vérifie que joueur et ennemi dans les polygones d'état, pas les constructions). Charnière, rotation, GLBs I/porte identiques; .127 a densifié le vrai mur II, pas créé le problème du débattement. L'ouverture et la fermeture se sauvegardent/reprennent. Aucun blocage irréversible démontré; ni corruption ni régression .127 de principe, pas de motif à retarder la qualification exclusivement pour ce défaut. Une mesure de passage et sortie dans un vrai parcours ne fait pas partie de cette étude.

**Recommandation future :** valider enveloppe balayée de vantail contre autres bâtiments à prévisualisation/pose et à leur modification, choix explicite et aperçu du sens d'ouverture / charnière compatible avec l'accès. Refuser clairement uniquement la configuration neuve impossible, préférer alternative sûre testée sur tout l'arc; vérifier solide analytique ET vrai GLB, joueur/ennemis et sauvegarde. Ne pas transformer rétroactivement les portes historiques ouvertes en obstacles condamnés. Prévoir traitement réversible des anciens cas (choix de l'autre sens sans coût si réellement libre, réparation/démontage accessibles des deux côtés, messages et aucune fermeture forcée). Tests old-save 90/135/180, deux miroirs, ouverture/fermeture, issue d'un enclos, etc. Une pièce Blender seule ne résout pas le sens d'ouverture. Aucun nouveau modèle proposé ici.

## Triangle / mur et extension Lié

Mesure des six poses seed118, deux murs autour du coin (−10,16), A=(−8.7,16), B=(−10+1.3cos θ,16+1.3sin θ), θ=±45/90/135. Appels natifs `joindre`, `place` acceptent les six triangles. Les deux parois sont synthétiquement présentes comme dans `tests/jonctions-sol-sol.test.ts`, terrain natif. Rive triangulaire exacte et y dessus .1124 m. Le code ménage 4 mm au total sur les deux côtés conservateurs. BVH vrai triangle / vrai I ou II aux hauteurs de terrain distinctes : **0 paire** dans six cas x deux murs x deux versions. Mais à y=.1 m et |X|<.9 du mur, le bois central est approximativement Z=[−.082,+.092], et non le volume conservateur [−.195,+.265] : bande de sol potentiellement apparente ≈.113/.173 m suivant le côté; mesurée par plus proche surface depuis les sommets de triangle (échantillon, pas minimum exact) autour de .115/.177 m à 45°, .091/.115 m à 90°, .030/.115 m à 135° près des poteaux. Ce n'est pas un triangle trop petit par rapport au contour annoncé. Aucune nouvelle collerette ne doit combler au hasard l'espace qui assure la pose sans recouvrement. Si une photo en jeu le juge disgracieux, étudier une petite rive basse sur planche prospective, sans modifier le solide ni créer un sol de support fantôme.

Extension carrée Lié : centre Z=demi+.75 local triangle, exactement joint sur **contour nominal**; section réelle côté libre triangle Z=demi, carré a Zmin=−.7335 (léger retrait des lattes). Il subsiste **16.5 mm** entre les pièces, écart identique pour 45/90/135 à niveau égal, BVH 0 paire; les dalles carrées ont 33 mm entre les bords Z voisins. Largeur d'un angle 45° est 1.24264 m, le carré est 1.498 m réel en X; son raccord avec les murs en place est **refusé** à 45° (test natif des deux côtés, puis possible après retrait des murs), 90/135° acceptés des deux côtés. Hauteurs du terrain triangle→extension en 90/135°, écarts réels −.022135/+ .029463/−.028490/+ .030886 m dans cet échantillon; aucun recouvrement de faces. Il s'agit d'un joint de lattes de taille modeste et d'une pose indépendante sur terrain, pas d'un vide de portée physique justifiant un connecteur. Aucun lien avec J2 élevé n'est présumé.

**Décision :** documenter le défaut réel du vantail, ne pas fabriquer de connecteur maintenant. Préserver modèles et collisions éprouvés. Vérifier ultérieurement l'apparence des doubles poteaux et rives par captures du jeu à échelle réelle; toute nouvelle fabrication Blender devra partir d'une planche prospective déjà enregistrée. Pas de changement, pas de fusion, pas de déploiement.
