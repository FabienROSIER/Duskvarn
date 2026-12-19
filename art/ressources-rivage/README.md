# Ressources de récolte du Rivage

La hache ne change pas. Ce lot reprend les trois volumes de récolte Blender du Rivage et leur donne un atlas UV original : écorce et bois coupé, schiste et minces cassures, tiges et épis crème. L’image de direction artistique n’est pas projetée ni incluse. L’allure du pin, sa souche et celle des baies, l’herbe du terrain, le mobilier et les pierres du bac restent indépendants.

- Source éditable : `Ressources-Rivage.blend`, trois géométries séparées à origine neutre et matière emballée, ainsi que l’atlas source PNG.
- Export : `../../src/assets/ressources-rivage.glb`, 112 060 octets, SHA-256 `46e467661a171811ac69c1b437867306c41c0856c6a9a5d25b651489dd8443b1`. Atlas JPEG 768 × 384, un matériau PBR opaque.
- `logs` : 564 triangles ; `rocks` : 549 ; `reeds` : 476. Les 3 ensembles de triangles et leurs enveloppes ont été comparés au GLB du Rivage ; la topologie est identique. Les coutures de l’atlas imposent des sommets de rendu distincts : 684/632/435 contre 330/546/469 auparavant. Aucun triangle ni lot instancié n’est ajouté.
- Le runtime garde les 3 lots instanciés et la réserve haute déjà présente. Positions, tailles, teintes d’instance, délai de disparition, quantités et sauvegardes ne sont pas modifiés. Le modèle UV arrive après l’entrée en partie. En cas de refus, le modèle actuel aux couleurs de sommets ou son secours procédural reste utilisable.

## Reproduire et contrôler

Avec Blender 4.3.2, Python, Pillow et NumPy, depuis ce dossier :

```sh
mkdir -p cache preuves
export TMPDIR="$PWD/cache" BLENDER_USER_CONFIG="$PWD/cache"
export XDG_CACHE_HOME="$PWD/cache" XDG_CONFIG_HOME="$PWD/cache"
export DUSKVARN_ART_OUT="$PWD/preuves"
python3 peindre.py
blender -b -t 3 --python-exit-code 1 -P exporter.py
python3 verifier.py
blender -b preuves/Ressources-Rivage.blend -t 3 --python-exit-code 1 -P studio.py
```

Le contrôle binaire compare les triangles un par un et fournit leurs enveloppes, les sommets de rendu et les octets. La source est réellement rouverte avant les rendus studio. Les relevés du navigateur ne constituent pas une mesure de fluidité sur téléphone physique.

## Observation en jeu

Les épis crème séparent les fibres de l’herbe ; les branches se lisent par leurs bouts et leur écorce. Sous la pluie, les plans supérieurs des pierres ont été relevés sans émission ni anneau continu. L’ancien cerclage attire davantage l’œil ; la nouvelle matière ne rend pas la récolte plus rapide. Au zoom normal, le nombre d’appels et de triangles n’a pas bougé : PC pluvieux 24 / 45 160 et portrait pluvieux près d’une ressource 25 / 34 603, à temps figé ; paysage près de la réserve 10 / 16 159, à cadrage constant. Pas de téléphone physique testé.
