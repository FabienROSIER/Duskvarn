# Mur à fenêtre I — art LAB, modèle Blender réel

**Non intégré au jeu.** La variante II demeure exclusivement une planche prospective. Aucun changement de code, de coût, de collision game-play, de sauvegarde ou de recette .129.

- [Planche cotée prospective préalable](planche-prospective.svg), scellée `7131015df6ba3a1d30aef8e6d86bd279017fc240`.
- Scripts initiaux publiés avant exécution Blender : `a8e228572dac7ad3cf01b746b1c64bfb4da8f57e`.
- [Étude d'architecture](../../docs/ETUDE-PAROI-FENETRE-APRES-129-LAB.md).

## Source et contrat réel

`MurFenetreI.blend`, Blender 4.3.2, 51 groupes de pièces physiques éditables (lames aux couronnes irrégulières, deux poteaux à pointes, lisses, appui, linteau, deux jambages, courtes contreventes extérieures, 12 tours de chanvre et chevilles). Un mesh `WindowWallI`, une primitive GLB, un matériau opaque, UV/normales et atlas Mur existant 768×768 empaqueté. Aucune texture alpha, feuille cachée, mise à l'échelle ou modèle runtime. L'atlas original, issu de `art/mur/peindre.py`, conserve exactement la matière de Duskvarn (SHA-256 `bc1f284eeb1e08c1a11949e953d024b2760791a4493782255df9b0dd2366c99a`).

| Mesure | Source et vrai GLB |
|---|---|
| Pivot / axes | identité ; X le long du mur, Y vertical |
| AABB (m) | X±1,385 ; Y −0,220..2,230 ; Z −0,195..0,265 |
| Baie libre en X/Y | X −0,500..0,500 ; Y 0,860..1,760 |
| Centres de soles | X −1,266 / +1,254 ; Y −0,220 ; Z +0,134 |
| Triangles | 1064 (Mur I historique 1654 ; ≈36% de moins pour ce mesh seul, pas un FPS mesuré) |
| Source .blend | 197145 octets, SHA256 `2208a8cfbcef1db1d9053e176b30f16f74fc57c59f1fbf6214701af853ccb69e` |
| GLB | 162384 octets, SHA256 `2f19a8213053f99e72ac38d6b34413bcfcdaaecd6375eaa0ab301c8f40640252` |

La première vérification géométrique passait mais le vrai studio révélait des bandes sombres dues aux faces coplanaires des tronçons de lames/appui et lisse/linteau. Corrigé par retrait des extrémités de lames **à l'intérieur** des assemblages, séparation de la lisse supérieure de part et d'autre du linteau, dégagement des faces internes de la baie, sans changer l'ouverture ni les appuis. Réexport et nouvelle vérification intégrale. Le studio présente maintenant le sol au niveau du soubassement et les pieds réellement enfouis ; les preuves mesurent toujours les soles dans l'asset. Aucun scénario moteur testé ici.

## Preuves

`verifier.py` rouvre la source et réimporte le vrai GLB; vérifie l'identité, l'AABB, les UV, matière/primitive unique et opacité, atlas intégré, nombre de triangles et 51 groupes source. Pour chacun des deux meshes : découpage projeté contre la baie libre (aucune aire de triangle dans le vide), **170 rayons vides** normaux et obliques dans les deux sens, **70 rayons arrêtés** par les parties solides et **2 sondes** aux vraies soles. Résultat PASS, voir [log de vérification](verification.log). Export GLB non Draco ; avertissement du module Draco absent sans conséquence, la compression n'est pas demandée.

Vues du GLB réimporté, véritables rendus studio Cycles 720×560, JPEG de présentation uniquement :

- [Face](studio-face.jpg) — silhouette réelle et appui continu.
- [Oblique](studio-oblique.jpg) — vraie ouverture, texture et jambages.
- [Dos](studio-dos.jpg) — lisses et sens inverse du jour.

## Reproduction cloud

Depuis ce dossier, avec Blender 4.3.2 : `blender -b -t 2 --python-exit-code 9 -P construire.py` puis `blender -b -t 2 --python-exit-code 9 -P verifier.py`, `blender -b -t 2 --python-exit-code 9 -P studio.py`. Le script studio n'écrit ni ne modifie les sources exportables. Les fichiers d'art restent ici uniquement, pas dans `src/assets`. Les contrôles sont géométriques hors jeu ; pas de revendication sur chaleur, combat, vent, déplacement, quêtes ou compatibilité de sauvegarde.
