# Dent — volet des deux revers, kit Blender prospectif

**Révision du 23 décembre :** voir [planche scellée avant modèle](../dent-volet-revision/planche.svg) et [note de révision](../dent-volet-revision/README.md). Le GLB actuel est 92 768 octets, SHA256 586ca5da0d6f3427c71f64d15c9139a4fae89ea79953883494b6101a99220047 ; les studios ici sont ceux de cette révision. La description ci-dessous conserve la provenance initiale et son ancien hash, pas celui du fichier actuel.

**Art seul, LAB non activé.** Planche visuelle 1440×900 originale [planche.svg](planche.svg) inspectée (annotations contrastées), scellée **seule avant modèle** : commit 4b77b3f2375377c135f508c5b4fdf9a869723a63, SHA256 0d917165ca836e82e3b8583bee45083922fd0293c2a50a2703e6ead8ac0139c4. Parent design bc04e976. Aucune source image externe/achat. Blender 4.3.2 a créé le fichier éditable DentVolet.blend, atlas UV original 512×256 emballé (PNG source et JPEG web), un matériau rugueux sans émission. Générateur peindre.py et modèle.py exclusifs au poste d'auteur Blender, jamais moteur runtime. GLB dent-volet.glb 93172 octets, SHA256 **ee19f9618e041af0bd1229998e026d4560a067237947b9be07d8a6bb17602e61**, reexport depuis .blend byte-identique. 5 nœuds/pivots identité, aucune animation autonome.

| Nœud | Tris | Enveloppe canonique glTF X/Y/Z | usage |
|---|---:|---|---|
| VoletCadreUnit |264| X±.10, Y0..1, Z±.45 | seul cadre aux ancrages du rocher existant |
| VoletTenduUnit |248| X±.023,Y.09..1,Z±.395 | toile tendue seulement si orientation correspond au vent natif |
| VoletReplieUnit |160| X±.04393,Y.08.. .25414,Z±.395| toile molle/repliée, aucun bénéfice |
| VoletLiaisonUnit |88| X±1.25,Y0.. .06,Z±.05 | vraie tringle sur relief liée aux deux poignées |
| VoletPoigneeUnit |132| X±.07,Y0.. .4,Z±.06 | deux exemplaires sol aux positions natives |

Kit 892 triangles exportés, scène maximale 864 (cadre+toile tendue+liaison+2 poignées), 776 replié, un atlas ; aucun FPS revendiqué. Verifier.py lit vrais buffers, contrôles UV/normales/indices bornes et nœuds. 
- Site Dent natif 803d12d0, socle local (0,1.9), centre terrain 7.47351091m sur42/317. Top fixe centerY+.80=8.27351091. Pour cadre et toile prendre vraie géométrie Blender : position native x/z par pivot, y=height(x,z)+(top-height(x,z))*Ysource ; ne changer que composante Y, normals et bounds, garder UV/topo. Ces unités gardent footprint x±.10, z1.45..2.35 (coins R≤2.3521, intérieur obstacle natif r2.4). Tringle y+=height(x,z) (x±1.25,z1.9±.05) également dans obstacle. Poignées locales x±1.25,z1.9, sommet ground+.40, leurs pieds/corners au maximum R2.3617. Aucune forme/collider en plus dans la voie praticable.
- Orientation côté vent : la toile est tendue au bon sens et molle si mauvais sens/repliée; cadre/poignées restent, la pose source peut être retournée localement autour Y sans dépasser l'enveloppe ; le futur renderer devra afficher sens réel, sans ajouter d'icône directionnelle. Aucune chaleur créée, aucun feu/toit, signal ou cap ajouté. Le mini-lot natif séparé définira exactement la bande protégée avec le vent réel et les seuils natifs, pas d'effet global.
- Studios CPU [tendu](studio-tendu.jpg), [replié](studio-replie.jpg) inspectés : vrais GLB sur relief natif échantillonné à .05m via terrain-studio.ts et studio.py, pas de jeu. Source de terrain seule, pigment de séparation sur cercle bloqué illustratif. Tringle basse se confond localement avec relief, poignées et toile distinctes ; vérifier angle réel de caméra, mobile, visibilité poignée et changement d'état, sans déplacer objets hors emprise pour faire joli. Aucun Chrome, ni mesure FPS, ni preuve application ou gain thermique. Révision visuelle si besoin uniquement après vrai test.

Ce dossier seul ne touche ni world/terrain/codec/rendu principal ni activation. Prototype natif en branche séparée après preuve des unités, garde asset/ancienne sauvegarde et test véritable interaction à venir.
