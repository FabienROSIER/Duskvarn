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
