# Naufragé — reprise .122 LAB

Planche originale prospectivement scellée dans le commit GitHub **bcb4f5f044265bc8cb50f3ad8e1c7d747e45d56e**, arbre **2bf354feb74f3c6a548a108bdfd43ab5311d7fe0**, parent .121 exact 94e517730146d94e42f4d82fc50cfb5be5abd6ca. Commit vérifié et récupéré avant retouche, exclusivement DESIGN.md et planche originale dessinée. L'ancienne vraie source éditable art/naufrage/Naufrage.blend, atlas et scripts demeurent archivés, non présentés comme procéduraux runtime. Son README atteste une planche interne, mais l'artefact indépendant antérieur n'a pas été retrouvé; aucun crédit rétroactif.

Nouvelle source **Naufrage-Reprise.blend** (Blender 4.3.2), 296 sommets réellement sculptés parmi 2528, visage/coiffe/lèvre et bas de veste. Aucun remaillage ni réaffectation de poids ; mains, pieds, membres et contacts strictement identiques. Atlas original à pigment et coutures peints d'après la nouvelle planche, îlots UV historiques conservés pour les seams et la topologie exacte. Textures incorporées, source PNG 1024², albédo JPEG 1024² et ORM PNG 512². Studio.jpg : trois angles du modèle réellement rouvert et deux phases de pose articulée temporaire (non enregistrées), plus miniatures. Aucune capture du jeu ni promesse de cadence mobile.

## Reconstruction locale CPU, sans réseau
Depuis ce répertoire :
```sh
python peindre.py
blender -b --factory-startup -t 4 --python-exit-code 20 --python reprendre.py
blender -b --factory-startup -t 2 --python-exit-code 20 --python verifier_source.py
blender -b --factory-startup -t 4 --python-exit-code 20 --python studio.py
```
Le premier export de reprendre.py recrée dans /tmp le GLB de référence avant toute retouche; son SHA256 intégral est 6b195c6af90f3d935d734f3c6928377391dce2aefcf71e213edfbbb0435ff024 et identique à l'asset .121. Le second export /tmp/naufrage-122-new.glb correspond au GLB runtime scellé 89af1be18f078441acbfab88f2aad7cb42e09ae6d3a73249a36970ec61af5590 (336792 octets; ancien 386492). Source et atlas éditables ; scrupuleux contrôle exact au niveau des buffers glTF, et inspection de la vraie source rouverte. Le nouveau modèle conserve 4844 triangles, 4914 sommets exportés, 20 os/ancres, un mesh, une skin, une matière, deux textures, zéro clip.
