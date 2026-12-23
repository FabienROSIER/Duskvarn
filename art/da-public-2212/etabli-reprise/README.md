# Établi I — reprise des outils de début .125 LAB

Planche originale prospectivement dessinée, inspectée et scellée seule avec DESIGN : **6485c97e16fc15bc4b844ea1784cfbe67a7f7b50**, arbre 54d28137bbf6f97a60776eab8e959107b542e87e, parent .124 c1522065748e910fe327e2d7b5e613af6255257f. SHA256 planche ab43c2db20123118921b94e0fc0ce22244673dae618530ab95f2dd7a8421fc47, re-fetch exact avant retouche. L'ancien vrai Blender Établi I .1.17 613ad768e55fc2e7d26d47be7a4f16e550b2fa54 reste archivé art/etabli. La planche privée est attestée dans sa source SHA256 2068290924fcf44d4eadac3c8725de8121d6437f49b91981bc26b73cc84a7051 mais original indépendant antérieur non retrouvé, aucun crédit rétroactif.

La miniaturisation de l'ancienne source studio, corroborée par l'archive mobile de l'atelier, révèle un plateau bois indistinct ; maillet et vis d'étau peu lisibles à cette taille. La reprise sculpte **400/880 sommets** des outils existants seulement (max 0,121138m), tête du maillet agrandie et déplacée légèrement par soin de sa coexistence avec les planches, manche patiné, bobine de chanvre plus large (hauteur identique), mors mobile et vis d'étau étoffés ; aucun nouvel outil ni mécanisme. Quatre pieds, traverses, table, planches et mors fixe strictement intacts. UV, topologie poly et groupes de composants source bit-identiques. Pivot identité et AABB historiques exactes. Comparaison BVH des vraies sources : 7 paires tête/ligatures/bobine/manche versus planches/plateau à zéro intersection ancien = nouveau, 43 recouvrements mors/plateau intentionnels inchangés.
Atlas original 768×384 PNG/JPEG aux bois miel, traverse teal, chanvre clair, tête de silex froide et patine de manche; un seul matériau mat, texture embarquée réelle. Un mesh Workbench / 1620 triangles / 2974 vertices GLB (880 source). GLB 175080→168088 bytes, SHA256 591b625ffbddbd1634c01c5aa5d55f2fd845bb0226c03a2edf83fc0d803c4f9d ; ancien SHA256 4cd91eccd92d57038b339cb6c80e45c6a8db0630aef07740df8317f2d5c8a07b reproduit intégralement par réexport old source. Blender retriangule légitimement des quads des seuls outils sculptés et réordonne 14 slots UV / 66 slots triangles ; source UV et topologie inchangées et multiset des UV GLB exactement conservé. Les triangles ordonnés Position/Normal/UV de 712 triangles socle/table/pieds/chevilles et 120 triangles planches sont **byte-identiques**, sans revendiquer identité totale de triangles GLB sur les outils sculptés. Établi II, caillebotis, recettes, plans de progression, portée, collisions, coûts, carnets, garde et aperçu runtime inchangés.

[Studio comparatif](studio-comparatif.jpg) : vraies sources rouvertes ancien/nouveau aux mêmes caméra/lumière (deux orientations) et réductions 110/80 px de l'image entière, aucune retouche de luminosité. La nouvelle tête de maillet froide et la bobine plus nette ressortent à petite taille ; c'est un contrôle d'art sur miniatures, pas une mesure du téléphone ou une capture de .125 en jeu.

## Refaire en CPU sans réseau
Depuis racine du dépôt :
```sh
mkdir -p .tmp
python art/da-public-2212/etabli-reprise/peindre.py
blender -b --factory-startup -t 2 --python-exit-code 20 --python art/da-public-2212/etabli-reprise/reprendre.py
blender -b --factory-startup -t 1 --python-exit-code 20 --python art/da-public-2212/etabli-reprise/verifier_source.py
blender -b --factory-startup -t 2 --python-exit-code 20 --python art/da-public-2212/etabli-reprise/studio.py -- --ancestor
blender -b --factory-startup -t 2 --python-exit-code 20 --python art/da-public-2212/etabli-reprise/studio.py
```
Export réel .tmp/etabli-reprise.glb = asset livré. Aucune caméra/lampe/sol de studio ne figure dans la source sculptée sauvée. Pas de publication ni Chrome dans ce lot.
