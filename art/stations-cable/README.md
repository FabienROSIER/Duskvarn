# Les deux stations du câble du Goulet Noir
Asset stylisé du monde de Duskvarn, conçu d'après le rendu actuel et une planche interne validée avant modélisation. Le portique haut ouvre son cadre sur un réa de bronze ; la station basse ajoute un tambour à chanvre et sa poignée jade. Les stations s’insèrent autour du câble et du panier déjà présents dans le jeu, sans redessiner la trajectoire, modifier les pierres ou ajouter de commandes.

Reprendre dans Blender 4.3.2 :
1. Facultatif : `python3 peindre.py` (Pillow et NumPy) régénère l’atlas original, sans images externes.
2. Exécuter `blender -b --python exporter.py` ici pour écrire la scène éditable et le GLB. Les deux stations sont espacées dans la galerie de travail ; l’export place les pivots dans leurs repères relatifs.
3. `mkdir -p proof && blender -b Stations.blend --python studio.py` rouvre la source et exécute trois angles, sans changer le fichier livré.

En jeu, Y=0 au point d’attache du câble, +X transversal, +Z vers le haut du câble. La hauteur du portique respecte les appuis du terrain haut/bas, sans nouvelle collision.

| Pièce | Triangles dans le GLB | Position locale |
| ------ | ---------------------:| --------------- |
| UpperFrame | 332 | (0 ; 0 ; 0) |
| UpperWheel | 154 | (0 ; −0,04 ; 0) |
| LowerFrame | 388 | (0 ; 0 ; 0) |
| LowerDrum | 136 | (0 ; −0,04 ; 0) |
| LowerCrank | 128 | (0,45 ; −0,83 ; 0) |

Les cinq pièces partagent un seul atlas de 576 × 384 et un matériau. En rendu, les deux bâtis sont réunis en un maillage ; une pièce mobile effectivement visible ajoute une commande de dessin. Les anciens bâtis groupés faisaient 328 triangles ; la version Blender complète est à 1 138. Le secours conserve les ancres existantes et les matériaux de remplacement.

Les mécanismes tournent autour de leur X en fonction de la progression **effective** du bac ; retour en sens inverse, frein = la pose en cours ne bouge plus, préparation/réception fixes et mouvement réduit fixe. Aucun délai supplémentaire, animation tirée de l'horloge réelle ou mouvement d'arrière-plan. `Agir` conserve sa priorité d’interaction habituelle ; réparation, envoi, frein et récolte passent par le panneau existant.

## Mesures et limites
Comparaison WebGL en scène identique, six images stables par condition, mouvement réduit (graine 42, rotation caméra de 45° au zoom normal) :
- station haute, PC 1280 × 720, matin : 11 appels / 16 509 triangles au secours, 12 / 17 055 en Blender ;
- station basse, portrait tactile émulé 320 × 568, pluie : 13 / 20 011 → 15 / 20 667 ;
- station basse, paysage tactile émulé 844 × 390, matin : 15 / 20 319 → 17 / 20 975.

La relecture indépendante distingue la grande structure haute du chevalet bas au zoom normal. La poignée et son raccord sont surtout identifiables sous un bon angle ; sous la pluie sur mobile le marqueur et le personnage peuvent les masquer. Le texte « Manivelle · à portée » reste important. Aucun test sur un téléphone physique ni mesure de FPS.
