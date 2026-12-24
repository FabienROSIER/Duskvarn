# Retenues de Hache II — atelier Blender LAB
**Pas de montage moteur ni de publication.** Planche autorisée : 953ca2735fb8a103f73f9ab3d9a034adb6c3ae31. Faisabilité rigide : 1e1276025bda8992e83674c579d29c31a5eac85b. Rig réel et animation : 133d31da1b962f2c2c57a52fe5ffdb605be435dc ; escalier analytique C : 84ddbb32919d241eccbe41f8c3045fbec1632405.

![Projection technique du montage réel](studio-retenues.png)

Deux bandes cuir 35 mm × 4 mm avec selle profilée au manche réel, pattes contournant le sac, rivets et atlas pigmenté 256 × 128. Les deux objets sont éditables indépendamment dans Blender 4.3.2. Le GLB est exporté depuis le .blend ; le réimport confirme les triangles canoniques, UV finies, atlas incorporé, transformations identitaires et zéro arête non-manifold après soudure de contrôle. Aucun autre modèle n'est exporté ni modifié. La projection studio CPU utilise les triangles et UV réimportés, les vrais atlas du héros, de la veste et de la hache, à échelle identique pour dos/profil/oblique. Ce n'est ni un rendu du jeu ni une animation.

## Vérification mesurée
Voir les résultats bruts dans [les preuves](../../docs/proofs/j6-stair-gait-24dec/retention-measurement.json). Sur 485 poses centrales (24+24 passages réels) plus 94 poses décalées de 20 cm, le chemin natif, la peau et la veste sont identiques octet pour octet à l'expérience précédente. Hache II toujours visible, originale, échelle 1, montée rigidement sur Spine à la transformation 1e127. Deux nouvelles retenues visibles. Le test de collision utilise des intersections de triangles par segments dans les deux directions, et une profondeur signée échantillonnée des sommets traversants contre le dos réel. Les contacts prévus (zone et seuil fixés avant les corrections) sont distingués des autres intersections ; profondeur tolérée 5 mm. Les intersections tangentielle/coplanaire, pénétration volumique exacte entre sommets, résistance et pression ne sont pas démontrées. Prismes des rails testés avec marge intérieure 1 mm.

| Retenue | Paires de triangles peau, contacts prévus | Profondeur signée max | Autres intersections peau, hache, veste, rail | Jeu minimal manche échantillonné |
|---|---:|---:|---:|---:|
| Haute | 2 895 | 0,449 mm | 0 | 2,245 mm |
| Basse | 46 899 | 1,415 mm | 0 | 1,344 mm |

Les 579 poses de chaque retenue donnent des sondes d'appui sur le sac à environ 3 mm. Le jeu positif du manche atteste une géométrie plausible de retenue, pas la charge mécanique. Le terme « fixé » sur la planche signifie ici géométrie anatomiquement placée avec appui mesuré, **pas** liaison mécanique simulée.

Deux vrais échecs antérieurs conservés :
- v1 GLB SHA256 b6a50179764cfb5b8a31a7b1c605639f1dd002c027f0bf054ceae340e47b6638 : quatre/douze paires d'intersection hache (haute/basse) par pose, sept paires peau hors zone basse par pose. Le contour de selle utilisait une interpolation inadéquate sur les coins du manche, et le dessous de patte rencontrait un pli du sac. Correction bornée : vrais nœuds du contour, marge 6 mm, échantillonnage plus dense des pattes/selle. Pas de changement d'ancrage.
- v2 GLB SHA256 dfe5c2390aa24ad9b918fcd404b229f244c4c0dd200854c06af0c43dfeccfba7 : contrôle neutre 0 intersection hache/veste, mais une paire peau hors zone sur la patte inférieure droite. Unique encoche locale autorisée, sans changer le centre d'ancrage ni la zone de contact ; bord inférieur rogné de 12 mm, rivet décoratif repositionné. v3 vérifiée source, réimport et 579 poses. Les deux RED sont conservés avec les scripts source et mesures, pas présentés comme modèles finaux.

## Reproduction
Depuis la racine, avec les dépendances Node/Three du dépôt et Blender 4.3.2 :
```sh
node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/carrier-board/export.mjs > .j6-carrier-projection.json
cp docs/proofs/j6-stair-gait-24dec/stow-measurement.json .j6-stow-result.json
blender -b --python art/port-hache-retenues/construire.py
blender -b art/port-hache-retenues/RetenuesHache.blend --python art/port-hache-retenues/verifier.py
node --experimental-strip-types docs/proofs/j6-stair-gait-24dec/retention-study.mjs > .retenues-route-final.json
node --experimental-strip-types art/port-hache-retenues/studio-export.mjs > .retenues-studio-geometry.json
python art/port-hache-retenues/studio.py
```

GLB SHA256 ddf3663994a57544dacf5f0d18a88384a33d6e3d5f63539fd322bbfee1644c51. 3 486 triangles (1 704 + 1 782), environ 284 Kio : budget trop important pour un petit accessoire mobile, à optimiser et requalifier en lot futur avant intégration. Pas de prétention de FPS. Aucun changement runtime, sauvegarde, coût, physique, vitesse, comportement de combat, prise en main ou transition main↔dos. Les collisions de peau contre les rails déjà observées hors axe restent distinctes. Aucune qualification universelle de démarche, d'autres poses, d'autres outils, de la résistance ou du rendu en jeu.
