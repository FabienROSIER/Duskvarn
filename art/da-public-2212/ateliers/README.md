# Atelier et caillebotis — révision artistique .109

Lot visuel indépendant, sans code jeu, sans publication. Base exacte `ba24d753c20a7ab84649ff0fce8499e9deca2991`. Planche préparatoire originale `planche-ateliers.svg`, commit distant **5763c0cd461a9af2c628448844a1fac91a4a05bc** antérieur à la modélisation.

## Audit et choix

- L'établi I dispose déjà d'un .blend, atlas peint et GLB source `src/assets/etabli.glb` (source `art/etabli/Etabli.blend`). La planche historique est seulement attestée par README et propriété Blender, son fichier n'est pas dans cet arbre. Ne pas revendiquer une preuve rétroactive.
- En .109, `render.ts` charge bien `makeWorkbench`, mais `mesh(table,benchModel?.model.material)` et le rattrapage tardif ne montent **que le matériau** Blender sur le maillage de secours Clay. Le ghost reste Clay également. Le prochain intégrateur doit faire monter `benchModel.model.geometry` ET matériau, pas seulement la texture. I reste le GLB original, sans doublon.
- `s.atelier?.bench2` est une compétence globale, payée une seule fois (4 planches, 2 corde, 5 pierre), procurant le caillebotis, recettes et spécialités II. Le renderer ne changeait pas d'aspect. Nouvelle variante Blender réelle **WorkbenchII** : révision de la géométrie source, renforts croisés et chanvre, pierre à dresser et tablette courte. Pas de nouveau métal, étau ou interaction fictive.
- `caillebotis` runtime était 8 cubes Clay, aucun authentique GLB. Coût 3 bois/1 pierre; lattes ajourées, traverses et dessous en pierre sombre. Le joueur marche sur le terrain natif (pas de collision ni rehausse physique ajoutée), reçoit le bonus thermique de 25% uniquement dans la condition humide native; ce n'est pas un abri/toit et ne couvre pas un feu.
- Ne pas présenter « atelier II » comme upgrade local du bâtiment : **tous** les établis et aperçu de construction montrent II si la progression globale l'autorise, sinon I, après chargement et rechargement du carnet. Inutile de dupliquer le coût ou d'implanter un deuxième établi.

## Contrat exact 3D

GLB `Ateliers.glb` : 224024 octets, SHA256 `68adc7da43c2aac0cc16fb097237d7770719d3abbb81f28f8a12aa66c45e7738`, 2 nœuds, 2 primitives, **1 matériau partagé et 1 JPEG d'origine** sans skin ni animation. Le contrôle `verifier.py` vérifie les triangles orientés, UV et l'exactitude de l'image JPEG source, pivots identité, budget et enveloppes. 2388 tris au total (non 2388 par ouvrage).

| Nœud | Triangles | Enveloppe locale jeu (X,Y,Z) |
| --- | ---: | --- |
| WorkbenchII | 1932 | (-1.053066,-.117949,-.500286) … (1.142,1.321,.506778), **exactement I**, 1620 triangles d'origine +312 |
| Caillebotis | 456 | (-.749,-.15,-.7335) … (.749,.1124,.7335) |

Pas d'animation, pas de transforme interne; origine locale (0,0,0), +Y haut, axe +X longueur des lames et du plateau, yaw de bâtiment `b.a` (seuls mur/porte ont `-b.a` dans le moteur actuel). Placer à `(b.x, constructionGround(s,b.x,b.z), b.z)` exactement comme aujourd’hui. Pour aperçu, décalage natif `+.028` et alpha/validité existante, **vrai mesh Blender**. Pas de modèle procédural final (si chargement absent : état/avertissement réel et reprise possible, sans ghost mensonger). La géométrie source de I possède déjà étau/plateau débordant légèrement des pieds; conserver le collider octogonal native `furnitureBody(etabli)` X±1.015,Z±.415, chanfreins .095. Toute addition II est dedans l'enveloppe d'I; aucun élargissement/occupation/recette ni portée de 3.5m modifiée. Poursuivre les contrôles de terrain natifs (aucun correctif d'assise de l'atelier dans ce lot). Les quatre appuis du caillebotis sont sous la face haute, dans le carré d'effet thermique X/Z±.75; points natifs contrôle sol près plat ±.15 aux coins, centre de pose; pas de promesse d'affleurement strict à chaque appui sur tout terrain, pas de collider inventé. Ancien dessus +.1125, nouveau +.1124. L'écartement construction 2.13 m et l'interaction native restent exacts. La circulation du joueur reste hauteur terrain, modèle visuel non porteur.

## Sources et preuve

`Ateliers.blend` vrai Blender 4.3.2 éditable, texture d'origine emballée. `construire.py` réemploie le .blend et les fonctions d'édition d'origine, pas les cubes runtime. `art/etabli/textures/{etabli-pigments.png,etabli-web.jpg}` et `peindre.py` existants dans base sont les sources couleur originales. Pas de doublon inutile. Exécution depuis ce dossier : `blender -b -t 2 --python construire.py` puis `python verifier.py`; studio `blender -b -t 2 --python studio.py`, import GLB réel I, II et caillebotis. Captures studio ne constituent pas une preuve tactile/terrain.

## Future intégration, lot séparé

- Vrai montage géométrie et matériau I, II et caillebotis; pas de Clay « final ». Partager les ressources par cache, clone mesh sans dupliquer atlas, libérer en fin renderer. Préférer un seul atlas chargé si les deux variantes vivent simultanément durant le changement (images identiques).
- Tests purs: source I/II, mutation globale (aucun double paiement), pose/collider/angles, validité aperçu/terrain, chargement tardif et échec explicite/réessai, destruction/dispose. Tests navigateur sur seed 42 et 317, angles, portrait 320/568 et 844/390, achat II puis pose caillebotis sous pluie (bonus natif confirmé), rechargement et ancien carnet; comparer mêmes repères, pas d'animation ou d'indication d'action non native. Respecter les messages d'aide. Aucun test appareil physique réalisé ici.

## Casier — réemploi, pas nouvel actif

L'audit du même renderer trouve `mesh(crateBase,crateModel?.model.material)` et le rattrapage tardif matériau seul, exactement comme l'établi. Le casier possède déjà la **vraie planche préalable archivée** `art/casier/planche.svg`, source `Casier.blend`, atlas UV peint et GLB `src/assets/casier.glb` (436 triangles, 55756 octets, SHA256 `1d390d0f0e26e17bf564ccbf743659cd8112d75ac609c3e36e9669c1bee8bdf4`). Le prochain intégrateur peut monter cette géométrie exacte et son matériau au même pivot, incluant l'aperçu. Vérifier l'orientation +Z poignée, l'empreinte native X±.558/Z±.335, et préserver le stockage. Aucun besoin de re-modéliser ce casier ou d'introduire un nouveau coût.
