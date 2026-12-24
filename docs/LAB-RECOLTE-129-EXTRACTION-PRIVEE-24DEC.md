# LAB — extraction privée de la récolte .129 : parité complète mesurée

24 décembre 2026. Tranche future Massif **sans** raccordement d'un propriétaire d'expédition, sans accès public à un Node, sans main/renderer, sans mise en production. La construction reste prioritaire.

## Provenance et portée

- Candidat ordinaire `ec2c4b1e0ec9603bf5320064380f76510fee16de`, sources runtime identiques à `.129 64acf66a7b5ab596c239716fa05064c0ba99205d`.
- Baseline immuable, sources et sorties intégrales : `fae39a2857682bd269580335e782d591e6529797`, [LAB-RECOLTE-129-BASELINE-PARITE-24DEC.md](LAB-RECOLTE-129-BASELINE-PARITE-24DEC.md). Autorisation de l'extraction reçue après mesure et documentation.
- Commit exact d'extraction `3aac7561992e5c8d8a43985972d8ef24543396de`, branche `lab/harvest-129-private-extraction-24dec`, parent baseline. Diff récupéré du connecteur : **uniquement `src/world.ts`**.
- Ancien blob world `cfe8cbda11862d761c872547073395895200d3e9`, nouveau blob `002f1129face9f7eff4f4656bdad2d1181aa8222`, concordance du blob Git local exécuté et du blob distant confirmée. Source ordinaire cloud archive SHA-256 `4fe2852ac01ecc0a9d77f4b96009066f0094b7a1fd9b22cceef67a79fc329795`. Cloches-session `a061b284...` et main `96ba298d...` inchangés. Les différences QA/docs de ec2c ne changent ni runtime ni les fichiers natifs exécutés.

## Extraction actuelle, pas d'import ancien

Seulement deux helpers **privés** dans `world.ts` : `planSelectedResourceGather` reçoit le node déjà choisi dans `gatherPlan`, `applySelectedResourceGather` applique exactement l'ancien bloc. Ordre de l'action publique identique : `invalidateLocalSupply(s)` puis `gatherPlan(s)` (refus mer, `reach(s)`, absence de cible, plan existant), puis application du plan. Les checks purs (dont disponibilité d'action) passent encore par le même `gatherPlan`. Aucune condition, formule, valeur, ordre de refus, message, règle de souffle/cap/réserve/repousse, structure de save ou export public n'a changé.

Aucune déclaration `gatherResourceNode` nouvelle. Aucun export de `regrowDelay` ou `solidRadius`. Le blocage connu du reparent P0/Massif n'est **pas** déclaré résolu par cette extraction privée ; le futur propriétaire natif autorisé et le raccordement d'un vrai node Combe restent soumis à une phase et une recette distinctes. Pas de faux Node, région ou coordonnées injectés par le runtime.

## Comparaison exacte avant/après

Cloud Dot, Node v24.24.0, CPU3–4 :

```sh
taskset -c 3,4 node --experimental-strip-types docs/proofs/massif-gather-refactor/oracle.mjs > harvest80-extract.jsonl
taskset -c 3,4 node --experimental-strip-types docs/proofs/massif-chantier-m4b/recipe-oracle.mjs src/world.ts > recipe260-extract.jsonl
taskset -c 3,4 node --experimental-strip-types docs/proofs/gather-129-baseline/extended-oracle.mjs > harvest-extended-extract.jsonl
cmp docs/proofs/gather-129-baseline/harvest80-129.jsonl harvest80-extract.jsonl
cmp docs/proofs/gather-129-baseline/recipe260-129.jsonl recipe260-extract.jsonl
cmp docs/proofs/gather-129-baseline/harvest-extended-129.jsonl harvest-extended-extract.jsonl
```

Les trois comparaisons exécutées sur sorties locales complètes avant et après retournent code 0, **421 enregistrements identiques caractère par caractère**. Les sorties avant sont déjà conservées intégralement dans le dépôt; comme les sorties après sont byte-identiques, ne pas dupliquer ces fichiers.

| Référence | SHA-256 avant = après | Résultat |
|---|---|---|
| harvest80 historique retrouvé | `f360deac5cb7983972928bf437c563ef618e018cb28c7c76dfe2621a102437a0` | 80/80 exact |
| recipe260 historique retrouvé | `45f7a4b3bee7b6c48f7d840ad8a2039d8fcd6b4c08e6cd6b2a5ebbfa5d2f48c7` | 260/260 exact |
| oracle supplémentaire .129 (nodes générés et vrais carnets, propriété/region, cap/outil/stamina, repousse, portée/mer, devis local périmé à succès/refus, cinq anciens carnets) | `1b0ca9563f1f4d96d85b07083f782ea30f31e4fc659b65d534c7c49fc5602e48` | 81/81 exact |

## Tests existants et build strict, code exact ci-dessus

```sh
taskset -c 3,4 node --experimental-strip-types --test --test-concurrency=1 tests/recolte-souffle.test.ts tests/repousse.test.ts tests/approvisionnement-local.test.ts
taskset -c 3,4 node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts
taskset -c 3,4 npm run build
```

- Native ciblé **25/25**, 0 skip, durée 1595.936032 ms, exit0. SHA-256 journal `8ab4c7da4a377be476655ec11ad75e9ae7322aea04f54cc53c358559cfdf6346`.
- Suite native entière du candidat ordinaire **971/971**, 0 fail/skip/cancel/todo, durée114037.386757 ms, exit0. SHA-256 journal `11fb38bdab646881601e63a9ba0268775547c08635ce0a84d0ab388f15bcb93d`.
- `npm run build` incluant typecheck strict **exit0**, SHA-256 journal `1163b79c7e4e57fdb14c616a05043525840c6b7a753c53cd852d9657e4f449ba`. Warning taille chunk habituel Vite seulement, build 1.10s indiqué.

Aucune suite navigateur ni gate global GitHub relancée. Le résultat est limité à cette extraction privée, n'autorise pas de changement dans .129/.130/.131 ou une production. Aucun nouveau scénario Massif ni ancien lecteur d'expédition exécuté sur ce candidat. CPU3–4 libérés.
