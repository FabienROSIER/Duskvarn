# .124 Fend-Sel — revue indépendante et recette Chromium (LAB)

Source exacte GitHub `c1522065748e910fe327e2d7b5e613af6255257f`, arbre `f31486bcd4076b2a96dfc0be77bc5a663159a106` identique au checkout cloud utilisé, ls-remote vérifiée. Parent planche seule `02b6a72cd8bf2ea8b9e13e2aa828c073b1d639cd`, arbre `b246c340ea94f784ff81dd58bdde423741481544`, SHA256 dessin `07cfc413c53ef7a4cd954b621dbaa7a73317bbbd7fdb130be8ee34751b719222`. Planche réellement séparée avant sculpture. Historique de la planche initiale non établi : aucune preuve rétroactive revendiquée.

## Revue source et visuelle

Parse indépendant des deux GLB historiques : 4 270 sommets exportés, 512 modifiés correspondant aux 219 positions source uniques sculptées sur 1 855 ; max déplacement 0,0227874195 m. AABB byte-identique, 3464 triangles, indices/UV/JOINTS_0/WEIGHTS_0/IBM/nœuds/skin/matériau identiques, 25 os, aucun clip ajouté, pas d'émission. GLB 227 528 →216 816 octets, SHA `cf9a1af88360848af36cb2927d293e8d53edd5fbe35c6eb786a6f58c93960f2d` (ancien `c219594f9df97355ead3603c2102c9773650f0f0080241841cc1b2fd5de741d0`). Les seuls changements runtime sont les vrais buffers du GLB Fend-Sel, sans modification des ancres, IA, coups, progression, garde, collisions, durée simulation, sauvegarde. Les trois contrôles natifs supplémentaires vérifient le mesh vrai et les quatre semelles/Anchor dans les poses alerte/charge/fuite/traque, vrais matériaux.

Avant/après studio inspectés côte à côte jour et faible lumière : pinces plus claires, anneaux et iris plus identifiables, veinage/camouflage minéral préservés. Le dos en lumière faible demeure sombre. Jeu réel nuit : trois prises inspectées, la masse bleue et la ligne de sel visibles. Sur capture de choc reçu le corps haut et les pattes se distinguent autour du survivant. L'alerte et le coup porté peuvent partiellement être derrière les commandes/notices selon la position de caméra, mais repères/impacts lisibles, pas de claim de silhouette intégralement dégagée, FPS réel ni test physique mobile. Le Fend-Sel natif est nocturne ; les vues jour sont studio Blender, aucun faux spawn forcé pour un screenshot.

## Recette vraie cloud

Build privé exact 76 fichiers, manifeste avant et après test `8a91072ed7be8ac9aa8cc4725e1832330f35908cc000318f67621c80ff326e47`. 727/727 natifs et 49 CI (27+22) dans le dossier build exact. Inventaire 538/177 identique .123, SHA `6b62de422fbac9331ee77e32612bc806a7ac2f980b928c47253ec152ec645cc0`. Chromium cloud un worker zéro retry, aucun runtime/test modifié, aucun PC local. **6/6 en 1,0 min** :

- ✓  1 tests/fend-sel-browser.spec.ts:5:1 › le Fend-Sel Blender annonce vraiment sa charge, en portrait et sans animation continue (9.4s)
- ✓  2 tests/fend-sel-browser.spec.ts:23:1 › si le modèle du Fend-Sel manque, pause sûre puis défense réelle après relance Blender (13.0s)
- ✓  3 tests/fend-sel-browser.spec.ts:51:1 › charge Fend-Sel : requête suspendue, délai et retry distinct, réponse tardive sans dégâts avant reprise (11.1s)
- ✓  4 tests/impact-combat.spec.ts:57:1 › portrait : le coup de hache qui atteint le Fend-Sel est signé à côté de lui (7.2s)
- ✓  5 tests/impact-combat.spec.ts:76:1 › portrait mouvement réduit : le vrai choc adverse est indiqué près de Vie, sans animation (7.1s)
- ✓  6 tests/impact-combat.spec.ts:93:1 › une charge reçue par la palissade et un coup dans le mur ne produisent aucun signe de dégâts (10.4s)

Les trois vrais tests de transport démontrent absence/pause, octets primaires/secours exacts avant retry, délai et réponse tardive, reprise délibérée et vrai coup. Garde avant danger local : pas de mesh ni substitut visible si vrai Fend absent (render conditionné au Fend chargé). Les trois combats conservent ennemi PV19 après hache et signal voisin, dégât adverse Vie80 et mouvement réduit sans secousse/vibration, palissade réellement interceptante PV100/ennemi42 sans faux indicateur. Les assertions historiques sont intactes. SHA256 log `232a6f2c58e33a25a064eba3c3709a22b782dd9216b24e4625de3a30a72e6b5a`.

Captures originales :
- [Alerte nuit portrait](proofs/qa124-fend-independent/fend-sel-portrait-alerte.png) SHA `7f5f3b9ac93335ea6616bb70c8262c1a5636ee2f041ab5d9b5286e8fbbcce9d3`.
- [Coup de hache réel](proofs/qa124-fend-independent/coup-porte.png) SHA `519677bd0a705145c35d64393ef542894759701cb60c2ac75993f2c7704c6f1e`.
- [Choc reçu mouvement réduit](proofs/qa124-fend-independent/coup-recu-stable.png) SHA `9bf7dab687a9c0e88cb8c2b0914e32ae3cf24725cc88b4c367670d8c54be869a`.

Preuve LAB uniquement; la .124 est hors du candidat .123 déjà en qualification. Aucune publication, aucune nouvelle estimation de délai, aucune preuve exhaustive sur futur cumul. 
