# LAB futur : Goulet, fermeture des anciens chemins procéduraux

Base unique `64acf66a7b5ab596c239716fa05064c0ba99205d` (candidat .129, pas une version publique), reprise à l'octet des trois fichiers utiles de `707cd250b12cf0adc813f5d573836a68c2535574`. [Preuve RED/GREEN du premier lot](https://github.com/FabienROSIER/Duskvarn/blob/707cd250b12cf0adc813f5d573836a68c2535574/docs/QA-SHOAL-AUTHORED-ONLY-24DEC.md). Aucun changement de version, workflow, mission, sauvegarde, terrain, effet ou ressource Blender. Pas de nouvelle planche : aucun nouveau modèle.

## Périmètre

Le seul appel de production (`src/render.ts:874`) transmet déjà le couple local authentique synchrone, construit à la ligne 952 et partagé par le renderer. Aucun défaut visible sur ce chemin connu, aucune amélioration de FPS ou d'image revendiquée. Le durcissement est préventif et ne modifie pas cet appel. Le défaut optionnel de visite réutilise désormais les deux bakes authentiques par clones propres à chaque vue, référence CPU privée mémorisée. Les modèles fournis explicitement sont vérifiés sur les accessors index/position/normal/color et leurs métadonnées; leur identité est conservée en cas d'égalité, sans géométrie par instance ni par frame. Paire absente partiellement, altérée ou fausse : les deux lots décoratifs sont omis, le relief reste. Les raycasts, placements, matériaux, quantités et collisions restent inchangés. Cette vérification d'accessors n'est pas une validation universelle de tous les attributs ou de propriétés arbitraires Three.js; le fournisseur réel est inchangé.

GLB Rivage existant : blob Git `31864efd5a26d2ebe3d691ab2e829b716bfe3055`, SHA256 `d7889c09279029b8af81049ebfa00c96f805d58c95f37b49638ac9c4391671ee`. Aucun générateur de nouveau modèle ni art altéré.

## Vérification du reparent

Avant modification de production, seuls les quatre tests d'identité/failure hérités sont posés sur la base exacte. **RED 1/4** : 54 au lieu de 84 sommets pour le défaut, paire fausse encore visible, géométrie de future visite non identique aux accessors. Même tests avec le correctif : **GREEN 4/4** (vrais octets GLB, identité et matrices exactes de paire valide, invalidité omise, isolation des clones).

Cloud uniquement : suite historique intégrale **975/975** (971 précédents +4, zéro skip/TODO), 60/60 tests CI locaux, typecheck et build PASS. Inventaire Playwright **612 tests /197 fichiers**, strictement identique octet pour octet à celui du candidat .129. Aucune exécution Chromium ni nouvelle CI GitHub; la liste n'est pas une recette navigateur. Pas de PR, modification de main ou déploiement.

Empreintes SHA256 des journaux bruts conservés dans le workspace cloud (provenance calculée; aucun chemin privé publié) :

- red: `b480f7f8ecc2a65244cda6d2677fd5419dd2eb4d168cf710e1af823c50b4287e`
- green: `b0e26c673c09ee9ba78a2c58fe9e2c221e7084f9080507eafe809f7dccb88f09`
- native: `4d8ac153094c3840d588c92660456794f40f97f951b8e03a0d45fa160b92aa4e`
- ci: `849ac1c6b02c204c151a5ab5dc3c7885da363b71be22fc0d3317ae993b9d7529`
- build: `aa4ac8f1163a3ae85d0c07ac0ed906577639112acda4fa182a02330ab436c4bf`
- list: `436b4458a61148138499b550428e1e49bbd997df61d09df93f441c35e2ce40cf`

## Régression navigateur ciblée ultérieure (source exacte 4df2ddd5)

Le runtime et les tests restent octet-identiques à `4df2ddd57f7aee4a2d8e2e1bbc4113c6dce5db4f`. Chromium cloud, 1 worker, zéro retry, stop au premier échec, build vérifié précédemment. Aucun scénario modifié; les fixtures et horloges historiques des tests sont conservées. **3/3 en 34,6 s**, sans flaky, skip ou échec :

- `goulet-libre.spec.ts:57` (12,6 s) : reprise au ponton, déplacement réel au pouce jusqu'au plateau, retour et embarquement volontaire, carte libre, réserve et sac inchangés, pas de pageerror. [Ponton](preuves/goulet-authored-only-130-browser-24dec/01-ponton.png), [plateau](preuves/goulet-authored-only-130-browser-24dec/03-plateau-sans-ordre.png).
- `goulet-ouvrages-captures.spec.ts:78` (4,6 s) : mouillage historique, vrai rembarquement, vues terre et mer. [Terre](preuves/goulet-authored-only-130-browser-24dec/goulet-quai-large.png), [mer](preuves/goulet-authored-only-130-browser-24dec/goulet-lanternes-mer.png).
- `ressources-rivage-browser.spec.ts:72` (15,2 s) : rendu ressources Blender, réserve partielle après reprise, épuisement et absence du modèle épuisé, crédit exact puis lot câble de un en trajet et réserve de trois. [Réserve pleine portrait](preuves/goulet-authored-only-130-browser-24dec/reserve-pleine-portrait.png), [câble paysage](preuves/goulet-authored-only-130-browser-24dec/cable-reserve-partielle-paysage.png).

Inspection des captures originales : relief, basalte décoratif et petites touffes présents dans les vues normales (notamment basalte côté rive sur la vue paysage et touffe au-dessous du message plateau). Aucune absence anormale observée; les tests natifs d'identité GLB et le fournisseur synchrone exact établissent l'absence de substitut de ces deux lots, pas une identification WebGL pixel-par-pixel. Le trajet historique et les stocks valident le comportement sans obstruction nouvelle sur le parcours testé, pas une preuve exhaustive de collision de chaque décor. Aucun nouveau résultat visuel revendiqué. [Rapport compact et SHA256](preuves/goulet-authored-only-130-browser-24dec/verification.json). Ce sont trois régressions ciblées, non les 612 scénarios complets.
