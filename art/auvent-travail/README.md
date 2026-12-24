# Auvent haut de travail — lot d'art pour le futur aménagement du camp

Nouveau modèle complet, distinct du toit de camp bas. Il n'est pas intégré au jeu ni à la version .127. Aucun changement de code, de mécanique, de thermique ou de placement.

## Provenance

- [Planche originale prospective](planche-prospective.svg), commit distant préalable **1a3eef3feb6949df7da9cce924597e1ba9784b55**.
- [Planche cotée](planche-cotee.svg), commit préalable après validation du contrat logique **c7262dcb7d79b6ca213b4bcad8f51f6df2300991**.
- Première source committée avant export **8a796a62f256685daae0350c027d8b8de68e3586**. Les fichiers finaux de source sont corrigés après passage studio : les chevrons traversant légèrement le haut de la toile ont été abaissés, puis les vrais GLB revérifiés. Toutes les pièces physiques sont de vrais meshes Blender avec UV; pas d'objet visible généré au runtime.

`AuventTravail.blend` : source native Blender 4.3.2 ; pièces de charpente et toile conservées séparément dans les collections Sources editables, maillages fusionnés dans EXPORT. Atlas original `auvent-pigments.png`, 512×192, empaqueté dans la source et le GLB. Un matériau partagé, deux primitives/draws lorsqu'elles sont affichées ensemble. Base : frêne, schiste, chanvre, toile goudronnée. Pas de ressource externe.

## Interface géométrique exacte

| Nœud | Triangles | AABB en repère jeu X/Y/Z |
| --- | ---: | --- |
| CanopyFrame | 1644 | (-2.01, −.28, −1.84397) → (2.01, 2.9545, 1.84397) |
| CanopyCloth | 928 | (−2.10, 2.65, −1.90) → (2.10, 2.974, 1.90) |

GLB `src/assets/auvent-travail.glb` : 307932 octets, SHA256 `764e193e0494f9b6cf9ecbf28c713f81768374e72c93dd0419f0233cc436ec8e`. Source Blender SHA256 `4a48b9f50c57828a1a70264dd48b0220015dfa9982addc17f2e035868d06fb2f`, atlas SHA256 `7767cdeb2289c59bfb8b55614094f27b2f5aa1fdeb8a2392f33090d7356586a0`. Pivot sol (0,0,0), rotation et scale identités, +Y haut, +Z avant, largeur 4.20, profondeur 3.80 m. Quatre pieds aux centres exacts X ±1.85 / Z ±1.60, toutes pièces basses dans chacun de leurs carrés .32 m de côté, profondeur d'ancrage .28. Toutes pièces structurelles hors poteaux ont Y ≥2.60. Sous-face toile Y ≥2.65. La toile est séparée du cadre afin de permettre une stratégie de lisibilité/occlusion décidée ultérieurement par le renderer, pas une protection météo prévue ici.

Le socket conceptuel scierie est local (0,-.45), même yaw ; centre du bâti ne change pas, scierie I/II + Cutter + Lumber restent des maillages indépendants. L'enveloppe conservatrice combinée X±1.125 Z±.492 Y≤2.175, différence de sol testée ±.15, donne un sommet machine 2.325 et une marge verticale minimale depuis le bois de .275m. Couloir avant X±.65 Z+.04→+2.1 sans pièce basse.

## Contrôle

`verifier.py` réimporte les vrais GLB, vérifie source éditable/pigments, AABB, pivots, UV, position des pieds et la hauteur des traverses, vérifie que les sommets de cadre ne passent pas la face supérieure de toile, puis utilise les BVH de triangles. Résultats consignés dans `verification.log` : aucune intersection auvent/scierie I, scierie II (asset scellé c5b0e599...), stock, disque testé à 216 orientations (72 angles × 3 deltas sol). Enveloppe continue conservatrice et volume de couloir également vérifiés sans intersection. Ce sont des contrôles géométriques hors moteur, pas un test du joueur, de terrain, de performance en jeu, de placement ou de pluie.

[Vue frontale studio](comparatif-face.jpg) et [vue haute studio](comparatif-dessus.jpg) : vrais GLB scierie I à gauche, II à droite avec stock, socket et +.15m de différence de sol. Aucun test tactile ni navigateur ici.

## Reproduction

Depuis ce dossier : `blender -b -t 2 -P construire.py`, `blender -b -t 2 --python-exit-code 9 -P verifier.py`, `blender -b -t 2 --python-exit-code 9 -P studio.py`. Le script exporte localement `auvent-travail.glb`; le fichier scellé en `../../src/assets/` est le même. Le studio n'est pas enregistré dans la source Blender.
