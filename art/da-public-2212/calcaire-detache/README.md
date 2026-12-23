# Calcaire détaché — lot d'art indépendant, 23/12

Base publique .110 exacte `db25a0ba0e7dffc4c177a5cc6cb626ad7bbde13a`, aucune modification de code source, du terrain, géographie de seed, collision, chemin, stock, découverte, cap, interaction ni publication. Deux représentations non interactives uniquement : les 3 piliers Aiguilles blanches de la corniche (shoal-visual.ts) et une lame large de Cloches (cloches-visual.ts). Les poussières/évents restent FX, le relief solide reste le moteur. Ne pas assujettir ces décors passifs à un nouvel état ou un point de sauvegarde.

## Provenance

[Planche originale](planche-calcaire.svg) dessinée dans le cloud (SVG, pas de générateur payant), commitée **AVANT** tout modèle sur `dot/da-calcaire-detache-23dec` **deda4729035a7be90b91e3ce707ca3f2e36db650**, tree33f278c7bbd2c555f229a50b388ec6b71ef56a3c. SHA256 SVG `7185e4d5ea398d78f7b6747a10bf22825b31b81dd24a5fad52da731d6ca0d133`. Design dans PLAN-DESIGN.md ; la scène 01 est un dessin d'intention, aucun test/capture fraîche du jeu (slot Chrome réservé).

Blender 4.3.2, `CalcaireDetache.blend` vrai maillage éditable, 30 et 30 sommets individuels dessinés à la main en coordonnées explicites, faces explicitement listées ; `construire.py` crée cette topologie dans Blender, pas de bruit/seed, cylindre réimporté, primitive algorithmique ou remeshing automatique. Réorientation glTF, UV, calcul de normales et export standard seulement. L'atlas pigment original `textures/calcaire-pigments.svg` séparé du dessin, traits et strates peints comme textures, PNG raster et JPEG incorporé. Les formes sont inspirées de la planche, pas une projection de celle-ci. Une seule matière mate, non métallique/non emissive ; aucun asset/service tiers. Vérification du .blend réouvert : exactement 2 meshes, 60 sommets, atlas JPEG empaqueté, aucun modificateur.

## Révision de budget (branche intégration laboratoire)

La première source 124 tris au commit 3bbc0a15dae74347657c61aacf3352f12784552e reste archivée. Le budget 10 000 tris du Goulet avec décor Rivage Blender a révélé 10 016 tris sur seed 5. On retire explicitement une seule boucle de six sommets de l’aiguille dans le maillage Blender (56 tris au lieu de 68), sans toucher base, pointe, gabarit, atlas, matériau, positions, collision ni planche d’intention. Aucun decimate/proxy/génération runtime. Les tests historiques 32 seeds gardent leur seuil.

## Contrat glTF

| Nœud | AABB en glTF axes +Y haut | triangles |
|---|---|---:|
| AiguilleCalcaire | X±.53693575, Y±.5, Z±.62 | 56 |
| LameCalcaire | X±.95105652, Y±.5, Z−.80901699…+1 | 56 |

`CalcaireDetache.glb` 21 988 octets, SHA256 **7cc6fcc4f5e9e906d45d28f72981aaf4df0b438adbda1a19c3d8c77a6c3f6e38**. Pivot identité aux deux nœuds, 1 primitive/objet, 1 matériau et 1 image JPEG originale exacte. Pas de skin/animation. `verifier.py` (RED absence du GLB avant modélisation, GREEN) vérifie enveloppes exactes à 1mm, chaque sommet à l'intérieur de toutes les sections natives (ancien cylindre tronqué polygonal), UV/normal, triangles non dégénérés, forme non assimilable aux anciennes primitives, budget et image embarquée octet à octet ; 112 triangles combinés. Pas d'affirmation de drawcalls/performance téléphone (lors intégration préserver un batch instancié par famille, attention au matériau avec atlas + couleur de teinte native ; ne pas multiplier les appels par piliers).

`contacts.mjs` utilise vraies fonctions du checkout natif .110 et ses matrices de `InstancedMesh` obtenues via makeShoalVisual et makeClochesVisual : seeds 42/317/118/233, 16 placements, AABB transformée dans AABB ancienne, écart minimum des sommets au terrain **exactement identique** au précédent, au moins une portion de sommets >.10m du terrain. LOD distant Goulet ne contient pas l'aiguille. [Mesures](contacts.json).

**Rectification du diagnostic historique.** Le premier contact mesurait shoalHeight brut et non shoalWorldHeight, que le renderer importe sous alias shoalHeight. Le brut omet les hauteurs ajoutées des Aiguilles/Cité. Les 10 écarts positifs étaient donc un faux signal de flottement. `ancrage-continu.mjs` utilise exactement le bon alias et le Raycaster sur le vrai relief .110 : 1386 points de base par aiguille, 12 poses, 100 % points sur sol rendu et natif, min −.25…−.64m rendu et −.25…−.65m moteur. **Aucune correction de placement requise**, la base des meshes est identique (mêmes six sommets), aucune modification du terrain. Ce n'est pas une preuve de contact de toute la surface en mouvement ou un test d’écran. [Mesures denses](ancrage-continu.jsonl).

## Rendus revus, limites

[Studio](calcaire-studio.jpg) et [profil](calcaire-profil.jpg) rendent exactement GLB importé dans une scène studio Blender. Trois instances aiguille aux hauteurs natives 2,4/3,8/2,85m, légère inclinaison ±.11, lame 2,1m avec largeur1,75 et compression .46, sans décor du jeu. Strates et contraste naturels lisibles, deux silhouettes distinctes ; la pointe et les pentes irrégulières restent stylisées. Cycles CPU 24 samples sans denoising (build cloud sans OIDN), aucun Chrome ni PC ni crédits. Rendus studio non capture gameplay.

Prochaine étape seulement après .111 publique : la revue visuelle occlusion/contact sur le vrai relief, puis reparent et valider le chargeur et disponibilité explicite pour décor passif, pas de faux proxy final ; garder matrices, teintes lisibles, LOD, ownership/détachement/dispose, et vérifier seeds 42/317/118/233 et mobile 320/844 jour/nuit depuis mer et marche. Le contrôle dense n’a pas justifié de décalage. Si un autre seed révèle un vrai défaut d’ancrage, le traiter séparément. Ne pas accepter les seuls visuels studio comme preuve de qualité en jeu. Chromium ciblés et recette complète avant publication.
