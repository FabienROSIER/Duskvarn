# Audit ciblé .132 — modèles procéduraux et distinction des améliorations

Source exacte 94526c72f1d3e14de3d673cd40b00cd4ac92438d (arbre 5cfea690b6bf4d2e07b9c9076f3650a7b413a505), staging source 59c9b2152edd2763e6cf27b20489b9ec29248ff4 (seuls 2 docs changent). Analyse des lignes de cette révision et triangles des vrais GLB via git show; aucun jeu/Chrome ni nouveau modèle.

## Ce qui n'est plus procédural
11 Build, monde L31 : portes construites en DoorPosts/DoorLeaf et charnière posée (render.ts L1346–1351,1901–1905, construction-blender.ts L6–10,45–50), fenêtres I/II dédiées (render L1763–1805), casier/établi/caillebotis (L1008–1017,1136–1155), jardin/scierie (L1163–1195,1864–1896), murs/toits/foyers (L1240–1336,1948–1964), auvent (L1907–1923). Le GLB réseau de secours wall/frame/canvas/hearth est vrai Blender validé (render L1484–1513 ; rivage-blender.ts L35–55), SHA f4dcc82e2e68ba95bd93ac87a7f97e2a80f3ba330baf81a837998d2e7a0e17a6, source art/rivage/Rivage.blend SHA 0aa1b8f4dd7f1d00d7ff0175ea39cdff452cf6e6fd568daec3745ca34a8e3cf6. Initial BufferGeometry vides : aucun substitut visible. J2/J3 GLB montés L1018–1059. Clay rochers/écueils = placement de modèles Blender baked L421–453,827–861 ; flameMesh L409–414 = effet temporaire remplacé par nœud flame au loadDecor ; flammes four, particules, marqueurs/ghost de sélection, eau, terrain et semis ne sont pas des modèles permanents de construction à refaire. Aucun nouveau Blender requis pour la lacune ci-dessous.

## Géométrie et lisibilité mesurées

Pack révision src/assets/ateliers-ameliorations.glb SHA256 c5b0e5998a7a715f6efb0c439d5fed6c4a504ec79b1e9570f998c5408b903726, 845632 octets. 4 meshes complets de 2674/2892/2384/1420 tris avec POSITION,NORMAL,UV, un atlas vrai. Source éditable art/renforts-revision/AteliersAmeliorations.blend et planche antérieure 86c8fdb8be553bf5bacd8a93e7f68b1d19fbd807. [Source DA et provenance](../art/renforts-revision/README.md).

Projection orthographique de tous les triangles permanents sur masque 384², même pivot et échelle commune, xor/union (différence de silhouette seulement, pas d'ombrage ni mouvement). Blade/Lumber/cultures exclus car identiques et indépendants en jeu. Mesures [silhouettes.log](proofs/audit-stations-132/silhouettes.log), script reproductible [silhouettes.py](proofs/audit-stations-132/silhouettes.py). Chaque paire non identique géométriquement, même emprise X/Z et base Y.

|Paire|Triangles base→révision|Face %|Côté %|Oblique %|
|---|---:|---:|---:|---:|
|Mur I→II|1654→2674|1.57|21.29|1.67|
|Mur II historique→révision|1714→2674|1.44|9.92|1.66|
|Établi I→II|1620→2892|38.47|14.17|25.49|
|Établi II historique→révision|1932→2892|25.19|8.42|19.44|
|Scierie I→II|1304→2384|9.66|23.11|19.25|
|Jardin I→II|640→1420|45.26|11.74|26.46|

Les 4 vrais studios base/révision sont déjà scellés et examinés visuellement, fichiers identiques dans le checkout (pas de nouveau rendu). Mur : grande croix et ligature visibles mais contour frontal quasi identique, point à vérifier à distance/320px. Établi : montant arrière et croisillons ; Scierie : portique en double traverse et joues ; Jardin : panneau de treillis (hauteur .555624→1.365). Aucun n'est un changement de couleur seul.
- [Mur](../art/renforts-revision/comparatif-mur.jpg) SHA 51471d74c262f6d97cab8b7f4fe46fd6f562db38a59c043aa961550112c1237b
- [Établi](../art/renforts-revision/comparatif-etabli.jpg) SHA a5562608f3710060c393222a53fdb5a3b1883212d3b6e9e7e688935b2eb546de
- [Scierie](../art/renforts-revision/comparatif-scierie.jpg) SHA 7dab4dac9a9e516e00f34a92085b671f04f13149ed82f771af8d6d51a9648718
- [Jardin](../art/renforts-revision/comparatif-jardin.jpg) SHA ff09a86462563ec40fb52fd1933ee184116bb6bdfa4419ac34dba105a9d5e4ff

## Gate neuve vs ancienne sauvegarde
station-upgrades.ts L44–50 vérifie pack révision avant achat bench2, brace, improve et aussi pack historique WorkbenchII pour bench2. main.ts L411,1930–1955 refuse avant assemble; L1703–1727 refuse brace/improve avant manageClochesSession, brace exige constructionBois. Ce sont bien les appels UI normaux ; world.ts L2566–2589/L2840–2845/L2871–2875 conserve autorité économique et est indépendant du renderer (souhaitable). Tests natifs station-upgrade-native.test.ts L17–46 : vraie GLB acceptée, remplacement atomique sans modifier pièces animées/pose, fallback, achats uniquement, retry après deadline. 4/4 PASS sur les fichiers concernés identiques au staging (checkout HERO 132 descendant, pas exécution jeu).

Anciens saves : stationVariant L35–38 retourne base et 'provisoire' lorsque le pack manque, ou 'aucun' si base indisponible ; atelierVariant L10–14 retourne WorkbenchII historique si présent, I provisoire sinon. MurII historique vrai Blender; mur I fallback Rivage vrai Blender. Pour Scierie/Jardin les mobiles restent exacts et ne doivent pas disparaître avec la révision. construction-display.ts L6–15 protège proches collisions et sites physiques sans base, pas de blocage global pour la révision optionnelle. main L684–686 indique pack chargé et compte provisoires, pas les 'aucun', pas état de chaque ouvrage. render L1555–1558 retry existe. À l'achat, le gate contrôle statut global mais pas la présence réelle du mesh de base du bâtiment sélectionné et le montage exact owner/pose ; l'état chargé peut précéder la frame. Une lacune de fiabilité visuelle, **pas** un modèle procédural à remplacer.

Correction minimale proposée : faire un vrai gate local de l'achat neuf via preuve du bâti de base actuellement monté dans le renderer + candidat révision exact accepté, mêmes ID/State/pose, avant toute mutation/coût; ne pas injecter statut visuel dans save ou world. Lors des reprises historiques, conserver le vrai fallback, préciser niveau acquis vs modèle affiché dans chaque carte, distinguer aucun de provisoire; retry ciblé et rafraîchi au montage effectif, pas de freeze global du pack optionnel. La recette, coûts, collisions, production, mission et retraits historiques restent inchangés. Un pack accepté mais un mesh absent/mauvais owner/pose/ID doit refuser nouvel achat sans débit ; les anciens propriétaires avec base valide peuvent utiliser/produire/récupérer/démonter. Aucun art supplémentaire avant preuve qu'il est nécessaire.
