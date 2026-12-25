# Staging .132 : propagation du test d'aide portrait exact — 25 décembre

**LAB exclusivement, aucun nouveau gameplay, aucun nouveau runtime, aucun changement de version ni publication.** Parent staging `94526c72f1d3e14de3d673cd40b00cd4ac92438d`, arbre `5cfea690b6bf4d2e07b9c9076f3650a7b413a505` ; ce lot n'est pas un reparent sur main. La .131 PR127 draft est repointée vers la correction et son nouveau gate 51756877803 reste à qualifier. Attendre fusion réelle et publication de la version précédente avant reparent final.

## Test précis et provenance

Ancien `tests/construction-aide.spec.ts` blob `36587ec4bfd7b9a0fc6226a4ce1a21e288918437` ; remplacé **strictement par** blob `7aab71823b331c480796fba9c0b9e24773bb4d86` de la .131. Aucun autre fichier de source, test, art ou CI changé. Parent staging et preuves historiques conservés. Cette note est le seul fichier ajouté.

[RED CI et diagnostic .131](https://github.com/FabienROSIER/Duskvarn/blob/f38a8b2fb8dc50072ec7320ed80aa797f4558127/docs/QA-131-AIDE-PORTRAIT-RED-25DEC.md), [GREEN 3/3 réel .131 et crash local initial conservé](https://github.com/FabienROSIER/Duskvarn/blob/f38a8b2fb8dc50072ec7320ed80aa797f4558127/docs/QA-131-AIDE-PORTRAIT-GREEN-25DEC.md). Neuf plans stricts et quatre familles strictes incluant fenêtre I, toutes les autres assertions historiques, durée maximale et retry inchangés. Le catalogue source `39a845e37083f5d69e78784b203979598556b815` est exactement le même dans .131/.132/.133 ; la fenêtre II est un upgrade en Camp et n'ajoute pas de recette dans Parois. Garder ces tests sans réduire les exigences. Les traces et archives déjà scellées restent référencées par lien, non dupliquées.

## Qualification fraîche sur cette version

Cloud CPU4, copie légère des entrées de build/test .132 (17 Mo) ou réutilisation de ma copie de staging .133 de version exacte, aucun Chromium lancé. 
- `node --experimental-strip-types --test tests/release.test.ts` : **1/1**, 672,6923 ms, 0 fail/skip/cancel.
- `npm run build` : TypeScript/Vite exit0, Vite 2,32s.
- `npx --no-install playwright test --list --forbid-only --reporter=json` : **629/629 identités**, 200 racines, aucune identité perdue/ajoutée. Comparaison des vrais reporters par le `pilot.inventory` et `planner.digest` officiels, canon avant `fafe2ae57f69c8f3bd19b79fd770e986aab1e23de6c7034633459988cd610ae9`, après `ea2c61a6cdd346c561f22e6e2fce50fa1dec9076233650829cfd22c9d64ac69e`. Seuls deux décalages des mêmes tests `construction-aide.spec.ts` : paysage ID `c1a171db84369f9b74f6-19df6e4e845327cdf684` ligne100→110 et bureau ID `c1a171db84369f9b74f6-dbc80c1c63337dd4feb3` ligne121→131, titres/fichier/colonnes identiques ; portrait reste ligne32. Tout le reste des métadonnées est rigoureusement identique. Inventaire ≠ exécution intégrale.
- **86/86 fichiers dist et SHA256 égaux** au [manifeste déjà scellé .132](proofs/qa-132-stage-24dec/dist-manifest.json), même digest canon officiel `18569fb0972a30e2ed1b0a252b14c20cada90b08fc2dbe8b9edd93e169ec16a0`. Aucun octet HTML, JS, GLB ou autre modifié.

SHA256 journaux bruts : release `2b093502e3f8ebc07cd3904b2e03b620ad69c14090c9329f33dcac57d0447840`, build `b88815b8770061612652045346d9b214042b2d2a773146b341579532cd35272b`, inventaire `8ca41c3e5202b14022e5a8f901304561719ac03d2bdd1fc7988f966f4a4dbd59` (chemins techniques privés du reporter exclus de la publication). Les tests métier et les vrais parcours Chromium antérieurs des parents restent leurs preuves propres, pas une nouvelle recette exécutée de 629. 

**Reste à faire :** reparent final sur la vraie version précédente fusionnée, conserver ce blob et les preuves, vérifier tous les autres chemins avant la recette intégrale ; aucun changement de PR ni fusion ni déploiement dans ce staging. 
