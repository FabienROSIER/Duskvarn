# La scierie du Naufragé

Asset stylisé du camp de Duskvarn, conçu d'après le rendu actuel du jeu et une planche interne validée avant modélisation. De loin, le disque denté entre deux bois vert-de-gris permet de le distinguer de l’établi. L’abri d’atelier, le moulin électrique et des engrenages décoratifs fictifs ne font pas partie de cette pièce.

## Dans Blender

Le fichier `Scierie.blend` contient trois objets éditables, un matériau, un atlas UV original intégré, et des groupes de sommets pour les pièces de charpente, les ligatures, les dents et le débit. `textures/scierie-pigments.png` conserve le pigment avant compression ; `textures/scierie-web.jpg` est la texture de diffusion embarquée. Aucune texture externe à acquérir. Les vues de contrôle ne font pas partie du jeu.

Régénération depuis ce dossier :
1. Facultatif : `python3 peindre.py` (Pillow et NumPy) pour repeindre l’atlas.
2. `blender -b --python exporter.py` (Blender 4.3.2) pour écrire le .blend éditable et le GLB.
3. `python3 verifier.py` (Pillow) pour vérifier primitives, atlas, pivots, encombrement et dimensions.
4. `mkdir -p proof && blender -b Scierie.blend --python studio.py` pour ouvrir la source sauvegardée et rendre face, profil, vide, en production. Ce script de contrôle n’enregistre pas les lumières ni la caméra dans le .blend.

## Contrat glTF et intégration

Unité : mètre. Y est la hauteur en glTF/Three. Chaque objet a **une seule primitive**, avec position, normales et UV. Les trois partagent le même atlas couleur JPEG de 656 × 384. Le GLB complet représente 177 524 octets et 1 788 triangles quand les trois maillages sont visibles. Sawmill + Cutter seuls : 1 620 triangles. Ne pas additionner des appels de rendu d’une mesure studio comme s’il s’agissait d’une mesure du jeu.

| Nœud | Triangles | Origine glTF | AABB dans le repère du bâtiment, m (min → max) |
|------|----------:|--------------|------------------------------------------------|
| Sawmill | 1 304 | (0, 0, 0) | (−1,1224 ; −0,0484 ; −0,4891) → (1,1225 ; 2,1742 ; 0,4902) |
| Cutter | 316 | (0 ; 1,5500 ; 0) | (−0,4279 ; 1,1200 ; −0,0870) → (0,4284 ; 1,9733 ; 0,0870) |
| Lumber | 168 | (0, 0, 0) | (−0,9420 ; 0,2911 ; −0,2787) → (0,9225 ; 0,7208 ; 0,2658) |

- L’aperçu à vide n’affiche que le bâti et le disque, dans la même orientation que l’ouvrage posé.
- Le disque est dans le plan XY ; son axe est Z ; ses sommets sont exprimés relativement à son centre. Conserver la translation du nœud. Ne pas ajouter la hauteur 1,55 au nœud *et* au maillage. Une animation visuelle éventuelle suit un lot de sciage **actif**, pas une production déjà prête à retirer. Pas de rotation continue en mouvement réduit.
- Les planches apparaissent uniquement si le lot de débit existe. Laisser le bas de la pile sur les tasseaux, même en cas d’apparition progressive : `scale.y=f` et `position.y=.2911*(1-f)`.
- Ne pas modifier le gabarit d’accrochage, la sauvegarde, le coût des planches ou les durées de production à partir de cette géométrie.
- Vérifiés en studio : scènes réouvertes après sauvegarde, lecture de l’atlas UV, angles et silhouettes. Fonctionnement in-game, clavier, tactile, secours de chargement et appareil physique restent à contrôler par l’intégrateur.
