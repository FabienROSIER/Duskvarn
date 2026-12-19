# Vestiges du Rivage

Six volumes taillés dans Blender pour les vestiges du nord : bloc, linteau, rocher fendu, dalle, coiffe et éclat. Les pigments brossés et les lichens stylisés utilisent un atlas UV original ; ni la planche interne ni ses captures ne sont incluses. La stèle et son signe restent ceux du jeu. Tous les placements et tailles historiques sont repris, ainsi que l’assise sur le relief. Les variantes de terrain, les obstacles, l’accès, les interactions et les données de sauvegarde sont toujours gérés par le jeu, indépendamment du fichier.

- Source : `Vestiges-Rivage.blend`, six objets indépendants à origine neutre et texture embarquée ; pour les éditer séparément, isoler un objet dans le panneau de scène ou ouvrir les rendus de contrôle.
- Export : `../../src/assets/vestiges-rivage.glb`, 54 868 octets, SHA-256 `c08c5b4d58cc7ac824631a834f65244b544afae0f715636080c5183ef12d3504`.
- Atlas : 768 × 384 px, un matériau partagé. Les 42 tirages sont fusionnés à la pose en 2 128 triangles et un appel de rendu, hors stèle. Aucun maillage du refuge, du quai ou du câble n’est concerné.
- Hors de portée, ce GLB n’est pas téléchargé. En cas de refus, les mêmes volumes de secours se substituent au lot sans bloquer la lecture de la stèle.

Pour régénérer et contrôler en Blender 4.3.2, Python, Pillow et NumPy, depuis ce dossier :

```sh
mkdir -p cache preuves
export TMPDIR="$PWD/cache" BLENDER_USER_CONFIG="$PWD/cache"
export XDG_CACHE_HOME="$PWD/cache" XDG_CONFIG_HOME="$PWD/cache"
export DUSKVARN_ART_OUT="$PWD/preuves"
python3 peindre.py
blender -b -t 3 --python-exit-code 1 -P exporter.py
python3 verifier.py
blender -b preuves/Vestiges-Rivage.blend -t 3 --python-exit-code 1 -P studio.py
```

La source est réellement rouverte avant les rendus studio. Le modèle retenu a été comparé à zoom normal dans Chromium (1280 × 720 par temps clair et 320 × 568 sous la pluie). Une première passe de pigments, à géométrie identique, a aussi été mesurée en 844 × 390. Dans ces scènes, 22 appels sont mesurés avant/après face au secours et 760 triangles sont ajoutés. Les petites fractures restent secondaires en portrait ; le linteau, l’enceinte discontinue et la position de la stèle guident la lecture générale. Pas de mesure de fluidité sur téléphone physique.
