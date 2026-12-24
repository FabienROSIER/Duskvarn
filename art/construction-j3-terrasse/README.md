# J3 — deux paliers auteur pour une terrasse haute (LAB)

**Art uniquement, pas de construction de production ni qualification gameplay.** Contrat technique exact [c35fdda](https://github.com/FabienROSIER/Duskvarn/blob/c35fdda142cfa5ae5c71623052a9823146cf8b42/docs/CONSTRUCTION_J3_TERRASSE_LAB.md), première tranche validée par l’orchestrateur, géométrie pure confirmée avant fabrication. La [planche prospective originale](https://github.com/FabienROSIER/Duskvarn/blob/6ab178dbe545d7aa91ab86d0bc721e372eda5fbb/art/construction-j3-terrasse/planche-prospective.svg) est commitée sur cette branche **avant** fabrication, source/GLB séparément scellés dans [13ceb7c](https://github.com/FabienROSIER/Duskvarn/commit/13ceb7cd9f9b822ded1e9a76396c19fe42e71971). La planche est un dessin vectoriel d'intention, les vues ci-dessous sont de véritables rendus studio Blender 4.3.2 sur datum synthétique, pas des captures du jeu.

## Source et DA

La nouvelle source editable `ConstructionJ3_Terrasse.blend` contient 48 et 52 objets auteurs (8 lattes chacun, traverses, lambourdes, rives, montants, lisses) en deux collections privées, et deux objets exports complets. Les composants sont copiés à l’identique depuis le vrai J2 `ConstructionJ2_060.blend` (SHA ci-dessous). À l’étape **auteur Blender**, omission des huit composants du rail arrière pour le parent et des quatre retours de rail avant pour l’enfant. Ce sont deux meshes complets exportés séparément ; aucune suppression de rail, deformation, boîtes ou fallback au runtime. Texture originale J2, frêne/bois poissé/chanvre/schiste, UV et normales préservées. Aucune modification du blob des pilotis, de la rampe ni du palier auteur original (J2 autonome toujours fermé). Le test compare chaque triangle exporté y compris POSITION/NORMAL/TEXCOORD_0 à l'original GLB : sous-ensemble bit-identique, atlas PNG incorporé bit-identique. Le fichier blend est ouvert à nouveau pour confirmer l’édition des pièces sources et l'image packée.

| Mesh glTF | Triangles | AABB jeu X,Y,Z (m) | Ouverture |
|---|---:|---|---|
| Palier150_RaccordArriere | 576 | X/Z ±.75, Y [-.18,.96] | Arrière libre +Z ; vrai retour avant J2, ouverture X±.55 |
| Palier150_ExtensionAvant | 624 | X/Z ±.75, Y [-.18,.96] | Avant libre -Z ; garde-corps arrière fermé |

GLB 207 996 octets, 2 nodes identité, 2 primitives, une texture PNG et un matériau partagés. Pas d'animation, pas de transformation incorporée. Top Y0 local, rails latéraux intérieur ±.66, hauteur .96. Quatre sockets réels X/Z±.56, Y−.18 par dalle. L'enfant se place au centre Z+1.50 par rapport au parent (contrat natif), joint exact Z+.75 ; les surfaces de marche coplanaires se touchent sans recouvrement volumique ni jour. Seuls les abouts verticaux de composants solides se touchent dans la face interne, sans chevauchement de leurs top planes. Huit appuis indépendants d'origine, unique rampe parent. Ensemble avec 8×76 tris et rampe 480 tris : 2288 tris, extension de +832 tris vs J2 assemblé 1456. Aucune revendication de calcul réel de résistance ou de performance mobile.

## Vérification Blender exécutée

`verifier.py` relit le .blend éditable, tous les GLB réels et construit BVH depuis leurs triangles, sans collider proxy. 10 117 rayons tablier, 1834 au raccord (seam exact et ±10µm, 0.1mm, 1mm, 5mm, 15mm, 50mm), 496 vérifications de dégagement / absence rail (incluant empreinte disque centre±.37 + rayon .29 au joint), 886 garde-corps extérieurs et arrière fermé, 72 sockets réels (9 par appui). Vérifie aussi pilotis original et joint rampe parent (rays séparés), et hashes originaux intacts après fabrication. PASS; `verification.log` est le journal réel du dernier contrôle Blender, seules chaînes de chemin normalisées. Les deux pièces restent éditables, aucune revendication de tests de jeu/terrain/collision native/save. La preuve pure et intégration native sont confiées au partenaire.

Rendus studio du GLB J3 assemblé avec les vrais Pilotis060 x8 et Rampe150_072 du GLB J2 original. Aucun modèle personne créé; sol cohérent synthétique. Le raccord est affleurant et le rail externe continu, les 8 appuis sont instanciés (4 visibles dans certaines vues, autres occultés).

![Vue ensemble](studio-ensemble.jpg)
![Raccord](studio-raccord.jpg)
![Profil](studio-profil.jpg)

## Reproduction cloud

`blender -b -t 2 -P art/construction-j3-terrasse/construire.py` (génère la nouvelle source et le GLB dans le dossier J3, emplacement runtime `src/assets/construction-j3-terrasse.glb`). Puis `blender -b -t 2 -P art/construction-j3-terrasse/verifier.py`, et `studio.py` idem. Le source J2 autorisé est lu uniquement ; le script refuse un hash source différent. Le journal de glTF indique Draco indisponible : la sortie GLB non compressée a réussi et a été importée/vérifiée.

## SHA-256

| Fichier | SHA256 |
|---|---|
| J2 original blend | ac63afc3f0d56194ca55ed93de3f2a26de6ca0794535660699bcda39c1f8a12f |
| J2 original GLB | 71e7c2aa4e3f9adf5f0b58c73dd220306f3434d6bac5fe0aa72e8e50566786d6 |
| PNG intégré J2/J3 original | 8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208 |
| ConstructionJ3_Terrasse.blend | a90368c728f1e205aae6629ec88acbc73b841735b2efeb3b581e95fa971a3483 |
| construction-j3-terrasse.glb | be4dc4f9b48359797adf00367c7575ed8152f319c1200902ad890e2cc9471fa5 |
| construire.py | 62bd55ea19e24d20662b51dfee94937c52446f7f65b798a8b39b22166a5b0bad |
| verifier.py | efbc8a60186fec31b16731cd03b926d3735a34037853a9f3e971174cfe3dd817 |
| studio.py | b063a48314002c1e9967c81aeb2f23b43da358683819c083dd4ca25cfe1f8121 |
| construire.log | 34e836065795fe3ed1873805725270f44a891e9b282e6c27d596264e5f467e33 |
| verification.log | 437427c4cd7f0ca68742cf0cee9b6b84064b8313f66084c5e01c780e0c441b2a |
| studio.log | 43dee3a79f5ab0e374f0bfa998e4a2b29cf3b80a2e65c6e6e9723600355880cd |
| studio-ensemble.jpg | af29daa19bf995f95024503bc274f2c6b7b38fb02ea004b9632af3787ebd9b5b |
| studio-raccord.jpg | fc0949e122bb8e731246881d94f086ce47b3527582c86582c4dfc1d0f5454029 |
| studio-profil.jpg | acf04be6786f375dbdac8e432ac9f130e9713a346df929e7505f32bcd249b50d |
