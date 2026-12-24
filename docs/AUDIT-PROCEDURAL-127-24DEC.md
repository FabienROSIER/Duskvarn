# Audit .127 : objets physiques encore procéduraux ou faux secours ?

**Arbre de référence : commit exact cfe5ab639074b4434c22175d69dc79f113561ca5.** Audit statique des chemins de production `src` et preuve binaire de l'origine des modèles baked. Aucun navigateur, aucune simulation de panne nouvelle, aucune modification du rendu, de la branche principale ni de la version .127. Le relief calculé depuis le terrain natif, les positions/scales de seed, les effets (feu, éclats en vol, pluie, écume, poussière, ombres), repères et signaux sont explicitement hors périmètre. Conclusion prudente : **aucun nouveau modèle physique manquant identifié dans les chemins réels audités ; ne pas refabriquer les actifs Blender déjà présents.**

## 1. Camp : maillages physiques et secours

| Ouvrage permanent | Source vraie | Production / indisponibilité |
|---|---|---|
| Mur I | art/mur/Mur.blend, src/assets/mur.glb | render.ts:1190–1192/1694–1699 ; si absent, seulement vrai panneau historique Rivage (voir §2) ou vide. |
| Mur II / porte | art/da-public-2212/construction/ConstructionBois.blend ; src/assets/construction-bois.glb ; nouvelle variante Mur dans art/renforts-revision/AteliersAmeliorations.blend | Porte : charnière/mesh seulement après validation du lot. Mur II : nouveau pack ou vrai WallII historique ; Mur I Blender provisoire si nécessaire. |
| Toit / refuge | art/abri/Abri.blend et art/voile-refuge/VoileRefuge.blend ; abri.glb / voile-refuge.glb ; refuge-roche/Refuge.blend | render.ts:1135–1137 et 1673–1683, vrai historique Rivage si nécessaire ; racine masquée si rien de vrai disponible. Refuge initial racines vides (422), puis vrais GLB. |
| Foyer | art/foyer/Foyer.blend, foyer.glb | base vraie ou foyer historique Rivage, statut visible uniquement si `hearthReady`; flammes et lumière animées = effets hors périmètre. |
| Établi I/II, casier | art/da-public-2212/etabli-reprise/Etabli-Reprise.blend, art/da-public-2212/ateliers/Ateliers.blend, art/casier/Casier.blend ; etabli.glb/Ateliers.glb/casier.glb ; nouvelle variante Etabli Blender | ateliers-display.ts:12–14/39–46 et render.ts liaison. Au pire, vrai Établi I/II étiqueté provisoire, aucun cube de substitution ; sans part, current.visible=false. |
| Caillebotis carré / 45/90/135 | Ateliers.blend + art/renforts-revision/CaillebotisTriangles.blend ; src/assets/caillebotis-triangles.glb | caillebotis-triangles.ts vérifie pack UV/pivots, sélection réelle statique vrai triangle, aucune ancienne recoupe de sommets. |
| Potager / Scierie I/II | art/potager/Potager.blend et art/scierie/Scierie.blend, potager.glb / scierie.glb ; art/renforts-revision/AteliersAmeliorations.blend + ateliers-ameliorations.glb | render.ts:1627–1659 ; `farmEmpty` (938) BufferGeometry vide, racines mises invisibles sans modèle. Cultures/disque/pile véritables annexes. |
| Ferrures | art/fours-cloches/Fours.blend, fours-cloches.glb FootStem/FootPlate | ferrures-visual.ts ne crée InstancedMesh qu'après validation, aucun pied faux avant. |
| Héros / haches / pic / cape | art/naufrage, art/da-public-2212/hache-reprise, art/pic-carrier, art/da-public-2212/cape-reprise, art/renforts-revision/HerosAmeliorations.blend | render.ts:383/1340 : Group vide + createStrictHeroSlot ; upgrade de base authentique provisoire, aucune géométrie de héros de substitution. |
| Canot | art/canot, src/assets/canot.glb | skiff-visual.ts:3 : meshes initialement vides, group masqué, render.ts n'affiche canot que modèle chargé. |

Attention : `src/renforts.ts` et `src/assets/renforts.glb` historiques subsistent, mais le seul `renforts()` en `src` est **sa déclaration**. Pas d'import/appel de production ni ancienne recoupe active ; `tests/jonctions.test.ts` lit encore l'ancien GLB comme test historique. Les remplacements complets authentiques sont intégrés dans les slots actuels; il serait faux de présenter le GLB historique sans .blend/pigment comme objet encore rendu. Recommander son archivage après migration des tests, sans effacer une trace historique par mégarde.

## 2. Preuve des modèles Rivage disponibles avant réseau et après réseau

Le script [audit-procedural-127-verifier.py](audit-procedural-127-verifier.py) lit uniquement les blobs du commit exact via `git show`. Exécution : `python docs/audit-procedural-127-verifier.py`. Résultat observé : PASS.

- Source Blender réelle `art/rivage/Rivage.blend`, SHA256 `0aa1b8f4dd7f1d00d7ff0175ea39cdff452cf6e6fd568daec3745ca34a8e3cf6`. Export `src/assets/rivage.glb`, SHA256 `d7889c09279029b8af81049ebfa00c96f805d58c95f37b49638ac9c4391671ee`. Le [README historique](../art/rivage/README.md) documente les 33 pièces, pivots, fichier Blender et script export. Sa planche de référence est issue de captures 0.1.9 ; **cela n'établit pas une planche idéale originale préalable indépendante**, et la déclaration historique de secours procéduraux est obsolète dans les chemins .127 vérifiés. Cette réserve de provenance n'est pas une absence de fichier Blender et ne justifie pas de réinventer l'asset.
- `scripts/da/bake-rivage-resources.py` copie les accessors binaires des vrais objets. La preuve indépendante de l'audit retrouve **exactement les octets POSITION/NORMAL/COLOR_0/index** dans le Base64 TypeScript consommé par `rivageBakedGeometry` (`src/rivage-resources-baked.ts`). Pas de reconstruction en cubes même si le GLB réseau tarde.

| Maillage | Triangles | Octets identiques |
|---|---:|---|
| trunk / crown / stump | 916 / 1732 / 480 | oui |
| logs / rocks / reeds / berry | 564 / 549 / 476 / 896 | oui |
| grass / shingle | 6 / 64 | oui |
| basalt / bent | 44 / 48 | oui |
| reef / lantern / fork / diamond | 72 / 424 / 356 / 316 | oui |

Le résiduel réseau `src/assets/rivage-restant.glb` : octets des accessors originaux également vérifiés pour wall/hearth/frame/canvas/flame/cliff/ashlar/plank/wreck. `rivage-blender.ts` vérifie en outre pivots, dimensions, nombre de triangles de mur/foyer/toit, rassemble toutes les paires avant de remplacer. En cas d'échec, les buffers non chargés restent vides. Dans render.ts:1307–1328, `loadedParts` n'est défini qu'après succès. **Secours Rivage authentique, pas procédure.**

## 3. Goulet, rivages, ruines, cité, halle et accessoires

- `render.ts:943` crée inconditionnellement `shoalModels={basalt:rivageBakedGeometry('basalt'),bent:rivageBakedGeometry('bent')}` ; `:865` appelle **toujours** `makeShoalVisual(s.seed,detail,shoalModels)`. Il s'agit de variables synchrones déjà disponibles ; une panne du réseau n'enlève pas cette paire. Le seul autre résultat de `git grep makeShoalVisual( cfe5 -- src` est la déclaration. Donc `models?.basalt??basaltSliver()` / `models?.bent??bentTuft()` de shoal-visual.ts:259 ne sont **pas des secours atteignables en production auditée**, mais des chemins utilisés par plusieurs tests de décor/terrain qui omettent le troisième argument. Les vrais rochers et touffes visibles restent Blender, distincts des lames calcaires de art/da-public-2212/calcaire-detache/CalcaireDetache.blend. Aucune nouvelle géométrie de rocher nécessaire.
- `render.ts:412,843` utilise lantern/reef/fork/diamond du vrai Rivage. Les lanternes ne sont pas des cylindres procéduraux. Pour les nouvelles lanternes d'Aulnaie/Cité, `goulet-ouvrages-visual.ts:13–28` exige les deux pièces source (cadre Rivage et lentille du vrai OptiqueAmers.blend/optique-amers.glb) ; le cadre est cloné puis mis à échelle et la lentille positionnée par transformation. Si l'une manque, useBlender retourne false sans créer un faux objet. Les amers lumineux sont distincts des objets physiques.
- Quai / treuil / voile / corde / ruines / stèle : render.ts:412–450, 1087, 1892–1904 ; vrai Quai.blend et modules, vrai Treuil-Rivage/corde baked, vieux Rivage restant, stèle baked, `mergeVestiges` assemble les vraies faces du GLB Vestiges selon leurs matrices (pas de nouvelle forme). Les groupes initiaux refuge/ruine/relique sont vides avant validation. Les éclats de schiste/galets et le reef sont déjà de vrais GLB/bakes; `Clay.shape()` ici les instancie/teinte/assemble sans créer une nouvelle forme.
- `cite-scene.ts`:24/51 crée exclusivement des clones de geometry/material de HalleCite.blend, CiteOuvrage.blend ; ancres vides avant chargement, aucun caisson/toit/muret faux. Les toits de halle et jardins inlay sont de vrais modèles. Lanternes par fonction déjà ci-dessus. `goulet-ouvrages-visual.ts` Digue/Claie/Ponton/levier via véritables OuvragesAulnaie.blend et GestesGoulet.blend ; ajustement par instances de rails et poteaux authorés, matrices de placement, pas génération primitive du maillage. `cable-visual.ts` câble et stations vrais GLBs, groupes vides avant chargement. `carrelet-scene.ts` vrai Carrelet/Contrepoids, seuls halo et écume procéduraux (repère/effet). `fours-visual.ts` vrais four/enclume/minerais/abri/foyer du Fours.blend ; seul cône ForgeFlame = effet masqué tant que GLB non monté.
- `cloches-visual.ts` lames calcaires véritables et poussière instanciée (effet). Hauteur de terrain `makeClochesRelief` et `shoal-visual.ts relief` = surfaces de relief depuis terrain natif explicitement hors périmètre.

## 4. Résidus procéduraux, propositions sans changement de code

`git grep -n -E 'new ...Geometry|setAttribute\(' cfe5 -- src/*.ts` et inspection des appels remontent les résidus suivants :

| Résidu | Production réelle ? | Classement |
|---|---|---|
| flameMesh / ForgeFlame, chips, dust, pluie, sparks, foam, sea glints | oui selon état | effets, expressément exclus. |
| Lignes/ring de construction, signaux halo, craie, avertissement ennemi, ombre terrain | oui selon état | signaux/effets, expressément exclus. |
| Relief terrain, mer, positions/scales seed | oui | relief et placement, exclus. |
| basaltSliver / bentTuft générés | appels de tests seulement, pas de production .127 | branche de secours optionnelle devenue inutile. |
| ancien renfort overlay | test historique seulement | code/asset mort côté production, pas de nouveau modèle à fabriquer. |

Il n'y a pas dans cet audit de géométrie substitutive physique procédurale réellement atteignable suite à une panne réseau du rendu .127. Ce résultat est une **preuve de lecture statique du snapshot, complétée par une comparaison d'octets**, pas une campagne interactive exhaustive des erreurs de transport.

Proposition de durcissement ultérieur (lot logique autorisé séparément, non exécuté) : rendre `models` obligatoire dans `makeShoalVisual` ou injecter le bake synchrone dans son défaut, retirer `basaltSliver/bentTuft` après adaptation des tests à ce même vrai bake ; ajouter un test de production qui refuse tout appel sans les deux géométries authentiques et vérifie leurs octets. Ainsi même un futur appel oublié ne ressuscitera pas les anciens proxies. Archivage cohérent de `renforts.ts`/GLB/test historique seulement après migration des tests vers les packs authentiques. Mettre à jour le README Rivage historique sur les secours, sans falsifier sa provenance. Pas de nouvelle planche/modèle sans un objet physique réellement manquant ou une demande explicite de révision d'art.
