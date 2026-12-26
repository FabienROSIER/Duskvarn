# P1c(ii) — Stage statique alpin natif, LAB seulement

**Périmètre** : parent prospectif `76e51c421d0fd0c12e1713985676300d686b86a0` ([plan](PLAN-MASSIF-P1C-STAGE-STATIQUE-25DEC.md)), lui-même après qualification navigateur verrou canonique `aacd5b43af5cd1a760800df6018dfc14e6cab2f9`. Base stable `770347086cb5279ba61ccead99b871efb752a9dc`, v0.1.129. Ce sous-lot n'est **ni une nouvelle route jouable ni une publication** : aucun import stage dans main/render ordinaires, aucune installation owner, aucun paiement, aucune téléportation, aucun second héros/canot/renderer/RAF dans le module. Le parent canonique garde toutes ses fonctions. Réintégration ultérieure obligatoire sur le cumul public réellement qualifié (pas une ancienne branche .126).

## Actifs réels et récupération des sources

- 96 fichiers add-only provenant des blobs publics historiques exacts `3caaec6887c75fecd41ebaffd78d778d267dc813`, arbre `cc3fc32612d0872b0f210d5bccf20d0abf99d979`, contrôlés au Git SHA et à la taille pour chacun, [inventaire complet](proofs/alpine-stage-129/art-provenance.json), SHA-256 `62a7c4a2b58dde2b68dc5723e50e416de5f46437ea9e2feedd8c348694d84811`. Pas de fabrication par primitives, pas de réexport modifiant les GLB.
- 7 sources Blender historiques réellement rouvertes en lecture seule Blender 4.3.2 cloud, nœuds, UV, atlas packés vérifiés ([log](proofs/alpine-stage-129/blender-reopen.log), SHA-256 `78cdb78a8a148a58ad761d37ee56a5d23b0735acb932971085b7b4dea830ed44`). Dent, Combe, toile, chantier et assises : cinq planches prospectives distantes antérieures contrôlées comme indiqué au plan. Refuge et balise : sources et planches existent bien dans l'archive, mais pas de preuve de la chronologie de leur création (ancien commit cité inaccessible). Aucune « certification rétrospective » inventée.
- 9 assets chargés vraiment par Three GLTFLoader : Dent 1552 tris, refuges 2016, balise 166, Combe 1898, toile 1432, foyer 636, panels 56, kit 588, établi 1620. SHA-256 et tailles individuels, nœuds/triangles/normales/index/UV/enveloppes/atlas d'origine mesurés dans `src/alpine-assets.contract.json` SHA-256 `6579409ef9b0da3ca3d2a418af6d9f69e262afb47e13a88d82304a3dc214535d`. Foyer et établi .129 restent byte-exacts, héros/canot historiques .129 non recopiés. Atlas originaux lus par vrai GLTFLoader ; seul ImageBitmap CPU shim lit en-tête, dimensions et hash des octets embarqués. **Pas de décodage de pixels ni affirmation WebGL sur ces tests CPU**.
- Transport SHA/tailles avant parse, validation des unités Blender réellement décodées, rejeu explicite par asset, URL HTTP retry distincte `alpineAttempt=2`, timeout/AbortController, aucun substitut procédural. Les ressources d'origine sont capturées (geometry/material/texture/bitmap) et seules elles sont libérées, y compris si une texture étrangère a remplacé celle d'origine ; aucune affirmation de sécurité contre une page hostile arbitraire ou de couverture de tous les modes de perte GPU.

## Stage et autorité

`src/alpine-static-stage.ts` n'utilise que le vrai codec/session en lecture, les présentations natives Dent/Massif et leur vraie pose, le terrain historique exact, et les neuf familles authentifiées. Le parent hôte fourni doit conserver matrice monde identité et lignée exacte; stage détaché et invisible avant reçu. Génération et identité owner/epoch/session, octets du carnet, seed/profil/zone/pose, assets décodés et générations réellement chargées, objets/geometry/materials/attributs et parentage sont vérifiés. Reçu opaque non forgeable (identité privée), tentative ancienne/clonée/mutée ou retour tardif ne peut donner montage. Changement owner retire uniquement les ressources de ce stage; pose modifiée invalide/retire le snapshot, sans modifier le carnet; préparation concurrente ne retire jamais le stage plus récent. La capture owner/epoch est le contrat de l'hôte futur ; les tests ici emploient des fixtures natives, **pas encore le vrai owner de l'application intégrée**. Ce code d'admission du snapshot n'est pas une fonction à appeler 60 fois/s.

Familles obligatoires : Dent ; Dent + refuges + balise pour Massif ; ajout Combe/toit/foyer si capacité Camp ; ajout panneaux/kit/établi si capacité chantier. Refus total si un seul manque, sans bloquer une session purement route-only pour familles inutilisées. Modèles montés sur les vrais points et formes natives : refuge murs projetés au sol/hauteur de toiture, amer et balise 5 points secs ; Combe actifs et épuisés, fibre retirée, pin permanent ; quatre appuis et toile camp native, foyer payé reprojecté par ses vrais îlots ; chantier avec 8 appuis, diagonales, rampe cisaillée, deux panneaux retenus, établi normalisé 2,03×0,83, trois panneaux de réparation si phase restaurée. **Pas de TopUnit masquant le vrai trou, pas de ghost ni nouveau paiement.** Phase ruine issue d'une vraie dérivation codec depuis l'ancre Dent ; phase restaurée démontrée par deux témoins synthétiques valides au codec, pas par un chantier réellement payé. Les anciens fixtures de camps 42/317 proviennent de vrais parcours et achats historiques du commit cité au plan, pas d'un placement nouveau dans ce lot.

## Mesures natives du relief et de l'ancrage

Script reproductible [stage-survey.mjs](proofs/alpine-stage-129/stage-survey.mjs), résultats bruts [JSONL](proofs/alpine-stage-129/stage-survey.jsonl) SHA-256 `77599771970f571093766347ef4322c5f4a535d275eb25a8d1d1030b30e6b8bf` :

| Seed et carnet historique | Sommets terrain / triangles | Sommets au-dessus du seuil neige natif | Contacts bas de murs | Meshes authored |
|---|---:|---:|---:|---:|
| 42, approche Dent | 3201 / 6320 | 1956 | 144 | 5 |
| 317, approche Dent | 3201 / 6320 | 1956 | 144 | 5 |
| 42, Massif camp payé | 14817 / 24653 | 11227 | 252 | 29 |
| 317, Massif camp payé | 14718 / 24628 | 7932 | 252 | 29 |

Erreur max `0.000016931 m` entre sommets Float32 et hauteur native réévaluée, max `0.000006767 m` aux contacts bas des murs (tolérance 0,002 m). Carnets byte-identiques tous 4. Il s'agit de sommets au-dessus du vrai seuil de neige thermique, non de pixels blancs. Terrain réel d'origine et authored Blender, aucune preuve d'un nouveau trajet ou d'une vue finale du jeu complet.

## RED → GREEN

Preuves [tdd-evidence.log](proofs/alpine-stage-129/tdd-evidence.log), chemins internes expurgés, SHA-256 `d891a27e71838360da838bd4b364beeedbfc1d5529b3499c85e1cc4113043a86`. 12/12 ciblés définitifs (7014.243633 ms, SHA log original `83a9e608b5f60432bf25a37465323f1f746a1b12e1d0011060c9f1aefb9cdd1d`) :
- Chargeur absent 0/4 RED, stage absent 0/4 RED ; vrais tests avant implémentation.
- Direct mutation UV par setX sans incrément version découverte RED 3/4; vérification exacte des valeurs.
- Visibilité root, transform minuscule, matériau terrain, drawRange, phase concurrente/owner : RED 6/8 et 6/7 sur garde de parent déjà transformé; contrôle des identités/transforms/signatures et refus matrice non identité.
- Revue de destruction : RED 4/5, une texture étrangère injectée dans un matériau originel était détruite; capture des ressources originelles ferme ce cas, sans fermer image étrangère.
- Vrai parse HTTP, panne/timeout puis retry, late image parse et ownership ABA, aucun paiement, aucune mutation. Les 2 amorces de qualification complète furent volontairement interrompues à la découverte de ces failles à corriger ; seule la qualification exacte finale ci-dessous vaut preuve.

## Navigateur préparé — non exécuté

`experiments/alpine-stage-129/` : diagnostic Vite indépendant sur une seule scène de test, deux cas Chrome à un worker 0 retry. Dent 42 vue réelle de la fixture approachDay enneigée, vrai refuge atteint (caméra diagnostic, sans avatar). Massif 317 camp payé historique, vraie erreur HTTP 503 du toit (interception déclarée), aucun groupe, puis retry réel GLTF URL distincte et mesure du canvas/textures ImageBitmap réelles/draw calls, carnets inchangés. **Inventaire seul à ce stade ; aucun screenshot ou résultat Chrome revendiqué.** Aucun appel normal, aucun setter de gameplay, aucun owner intégré. Le stage ne contient ni renderer ni RAF. Le harness de diagnostic contient son renderer isolé, sans l'application. La phase suivante est distincte : réel owner/renderer canonique, eau/canot/caméra/acteur avec équipements améliorés, intégration UI consentement/quarantaine et route complète 42/317, reparent cumul public et preuves navigateur.

## Qualification exacte native et build ordinaire

- **1034/1034** natifs réels, 0 échec/annulé/skipped/todo, 183157.376817 ms, +12 tests ciblés face aux 1022 du parent ; SHA-256 log `cb69b9643dd7577765dec974b666d2040323b1af579a2e9f8f0f8917eb1440de`. Les anciens trajets payés, missions, sauvegardes, gardes UI et renderer natifs restent au vert. 60/60 CI Python (31 pilot, 22 promote, 7 planner). TypeScript normal et typecheck séparé du harness passent, Vite build passe.
- Build normal **82/82 fichiers byte-identiques** à l'exact build parent P1c(i), inventaire SHA-256 de tous les fichiers `9902fb37aeafba65beea4d7caba520bf9b9f8d0ed3e41298c40a2c20a58492bb` des deux côtés ; comparaison `cmp` succès. Pas d'activation publique ni modification de route/owner/render dans ce sous-lot. Version .129 inchangée.
- Inventaire Playwright normal **612 IDs uniques dans 197 fichiers, ordre+ID+titre+fichier strictement identiques** au parent; aucun test normal exécuté par ce sous-lot. Harness indépendant : 2 tests listés sans `only`, aucun Chrome lancé. Préflight du harness distingue triangles géométriquement montés (comptes exacts du relevé) et triangles réellement soumis par le frustum/caméra du diagnostic. TypeScript strict séparé vert (log vide), sans prétendre une qualification graphique.
- Ancien lecteur .129 indépendant : **36/36 permutations** (quatre wrappers × trois slots × trois ordres), carnet source exact, 0 écritures, aucune régression des six tokens construction; sortie JSON SHA-256 `d190300f216b36b90544c19f99f36b0dc4bf89771059937b990f9e7a2c095e07`.
- Exécution cloud CPU3 uniquement, aucune utilisation PC, aucun modèle IA déclaré sans vérification, pas de Chrome ni déploiement.

Commandes de reproduction :
```sh
node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts
node --experimental-strip-types docs/proofs/alpine-stage-129/stage-survey.mjs
python3 scripts/ci/test_pilot.py
python3 scripts/ci/test_promote.py
python3 scripts/ci/test_planner.py
./node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --lib ES2022,DOM,DOM.Iterable --module ESNext --moduleResolution Bundler --strict --skipLibCheck --allowImportingTsExtensions experiments/alpine-stage-129/stage.ts
npm run build
find dist -type f -print0 | sort -z | xargs -0 sha256sum
npx playwright test --list --forbid-only --reporter=json
npx playwright test -c experiments/alpine-stage-129/playwright.config.ts --list --forbid-only
node --experimental-strip-types docs/proofs/massif-129-reprise/old-reader.mjs /chemin/source-public-129-exact
```

**Conclusion limitée** : authentification des artefacts et admission native du vrai stage statique qualifiées sur .129, aucune route visible. Le prochain lot doit obtenir la preuve graphique du stage puis le raccorder au **vrai** owner et renderer canonique (un seul acteur/canot/RAF, équipement du joueur conservé, UI consentement/réparation), et relancer tous les témoins sur la base cumulative publique exacte au moment du reparent. Ne pas fusionner ni publier avant décision explicite et qualification de jeu réelle.
