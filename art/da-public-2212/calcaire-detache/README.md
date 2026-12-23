# Calcaire détaché — lot d'art indépendant, 23/12

Base publique .110 exacte `db25a0ba0e7dffc4c177a5cc6cb626ad7bbde13a`, aucune modification de code source, du terrain, géographie de seed, collision, chemin, stock, découverte, cap, interaction ni publication. Deux représentations non interactives uniquement : les 3 piliers Aiguilles blanches de la corniche (shoal-visual.ts) et une lame large de Cloches (cloches-visual.ts). Les poussières/évents restent FX, le relief solide reste le moteur. Ne pas assujettir ces décors passifs à un nouvel état ou un point de sauvegarde.

## Provenance

[Planche originale](planche-calcaire.svg) dessinée dans le cloud (SVG, pas de générateur payant), commitée **AVANT** tout modèle sur `dot/da-calcaire-detache-23dec` **deda4729035a7be90b91e3ce707ca3f2e36db650**, tree33f278c7bbd2c555f229a50b388ec6b71ef56a3c. SHA256 SVG `7185e4d5ea398d78f7b6747a10bf22825b31b81dd24a5fad52da731d6ca0d133`. Design dans PLAN-DESIGN.md ; la scène 01 est un dessin d'intention, aucun test/capture fraîche du jeu (slot Chrome réservé).

Blender 4.3.2, `CalcaireDetache.blend` vrai maillage éditable, 36 et 30 sommets individuels dessinés à la main en coordonnées explicites, faces explicitement listées ; `construire.py` crée cette topologie dans Blender, pas de bruit/seed, cylindre réimporté, primitive algorithmique ou remeshing automatique. Réorientation glTF, UV, calcul de normales et export standard seulement. L'atlas pigment original `textures/calcaire-pigments.svg` séparé du dessin, traits et strates peints comme textures, PNG raster et JPEG incorporé. Les formes sont inspirées de la planche, pas une projection de celle-ci. Une seule matière mate, non métallique/non emissive ; aucun asset/service tiers. Vérification du .blend réouvert : exactement 2 meshes, 66 sommets, atlas JPEG empaqueté, aucun modificateur.

## Contrat glTF

| Nœud | AABB en glTF axes +Y haut | triangles |
|---|---|---:|
| AiguilleCalcaire | X±.53693575, Y±.5, Z±.62 | 68 |
| LameCalcaire | X±.95105652, Y±.5, Z−.80901699…+1 | 56 |

`CalcaireDetache.glb` 22 828 octets, SHA256 **17ac71756da95508f1a2a1ec7e78e37c4feba498869fb2302ada4b8683203ed6**. Pivot identité aux deux nœuds, 1 primitive/objet, 1 matériau et 1 image JPEG originale exacte. Pas de skin/animation. `verifier.py` (RED absence du GLB avant modélisation, GREEN) vérifie enveloppes exactes à 1mm, chaque sommet à l'intérieur de toutes les sections natives (ancien cylindre tronqué polygonal), UV/normal, triangles non dégénérés, forme non assimilable aux anciennes primitives, budget et image embarquée octet à octet ; 124 triangles combinés. Pas d'affirmation de drawcalls/performance téléphone (lors intégration préserver un batch instancié par famille, attention au matériau avec atlas + couleur de teinte native ; ne pas multiplier les appels par piliers).

`contacts.mjs` utilise vraies fonctions du checkout natif .110 et ses matrices de `InstancedMesh` obtenues via makeShoalVisual et makeClochesVisual : seeds 42/317/118/233, 16 placements, AABB transformée dans AABB ancienne, écart minimum des sommets au terrain **exactement identique** au précédent, au moins une portion de sommets >.10m du terrain. LOD distant Goulet ne contient pas l'aiguille. Aucun mesh runtime proposé/inclus dans ce lot, donc pas de promesse de draw final. Le premier test qui exigeait un contact à chaque objet a révélé un écart hérité : 10/12 aiguilles ont min des SOMMETS positif entre +.11354 et +.72593m (deux autres −.65m), quatre lames −.72221m. Les sommets ne constituent pas une preuve de contact de toute la surface. Il faut vérifier le vrai recouvrement par relief et le risque de flottement en jeu avant intégration ; pas de déplacement/agrandissement silencieux dans ce lot. [Mesures](contacts.json).

## Rendus revus, limites

[Studio](calcaire-studio.jpg) et [profil](calcaire-profil.jpg) rendent exactement GLB importé dans une scène studio Blender. Trois instances aiguille aux hauteurs natives 2,4/3,8/2,85m, légère inclinaison ±.11, lame 2,1m avec largeur1,75 et compression .46, sans décor du jeu. Strates et contraste naturels lisibles, deux silhouettes distinctes ; la pointe et les pentes irrégulières restent stylisées. Cycles CPU 24 samples sans denoising (build cloud sans OIDN), aucun Chrome ni PC ni crédits. Rendus studio non capture gameplay.

Prochaine étape seulement après .111 publique : audit d'ancrage continu/occlusion sur le vrai relief, puis intégrer chargeur et disponibilité explicite pour décor passif, pas de faux proxy final ; garder matrices, teintes lisibles, LOD, ownership/détachement/dispose, et vérifier seeds 42/317/118/233 et mobile 320/844 jour/nuit depuis mer et marche. Si une aiguille est flottante historiquement, traiter ancrage visuel dans une tâche séparée et vérifier pas de faux collision/chemin. Ne pas accepter les seuls visuels studio comme preuve de qualité en jeu. Chromium ciblés et recette complète avant publication.
