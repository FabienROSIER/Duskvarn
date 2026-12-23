# Traces de récolte et débris du Rivage — laboratoire .110
Planche SVG originale scellée en branche GitHub **avant** les modèles : 9a84bb33380d7316d3212103570f7c58ca241ae8. Source .blend éditable, maillages à sommets explicites, matériau portant l'atlas PNG peint à partir du SVG original, UV par facette et pigments de sommets. Le studio présente les trois volumes seuls (les débris sont aplatis/échelonnés par les matrices historiques en jeu).
 
- CutMark : deux entailles claires, uniquement sur arbres vivants récoltables. Même filtre syncSlots (jamais sur pins décoratifs ni souche) et même matrice de placement.
- Pebble / Flake : pièces de couronnement et fragments du skerry (7+7), pierres d'apron et recouvrements du refuge, fragments des vestiges avant leur GLB dédié.
- Le récif principal, la topographie, le monde, les collisions, les effets de houle/lumière, la sauvegarde et les autres secours ne sont pas modifiés.

## Contrat runtime
Les trois géométries sont chargées synchroniquement depuis les buffers **exacts** du GLB Blender (bake.py en extrait positions/normales/UV/index/pigments; le test compare chaque octet) sans construction procédurale de secours ni transfert réseau pour ce lot. Le GLB complet avec atlas et le .blend sont conservés comme sources, pas téléversés une seconde fois dans le build. Le matériau historique de lots fusionnés utilise les pigments de sommets issus de la palette peinte, et les textures/UV originaux restent dans le GLB source; ceci préserve les teintes de placement et évite des draw calls additionnels. Pas de prétention à un échantillonnage texture runtime dans Clay. Le fichier studio montre le vrai matériau GLB.
 
## Validation
Avant modélisation : test GLB rouge (fichier absent), puis vert. Une anomalie UV repérée au premier rendu studio (référence Blender invalidée lors de création d'une couche couleur) a été corrigée en recréant les poignées de couche ; contrôle UV valide et alpha=1, PNG GLB identique à l'atlas.
La suite CPU contrôle les trois maillages et leur budget <=48 triangles par pièce, positions exactes/gabarits, intégrité de l'atlas et identité binaire. Pebble 24 tris contre dodeca 36, Flake 24 contre icosa 20 : 56 tris économisés sur les 14 fragments du skerry. CutMark 24 contre deux cylindres six côtés (48). Aucun draw call supplémentaire.
Les deux tests navigateur historiques rive retard/absence ont reçu une assertion de disponibilité du lot Blender synchrone. **Chromium non exécuté dans ce lot** : vérifier les captures en 320/844 et le contraste des entailles sur le modèle de pin de jeu. Aucun changement publié ni fusion.
 
## Reproduction cloud
Inkscape exporter atlas.svg en atlas.png.
Blender -b --factory-startup -t 2 --python-exit-code 1 -P art/da-public-2212/debris/model.py
Python art/da-public-2212/debris/bake.py
Blender -b --factory-startup -t 2 --python-exit-code 1 -P art/da-public-2212/debris/studio.py
npm test && npm run build
