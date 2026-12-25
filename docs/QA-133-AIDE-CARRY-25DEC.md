# Staging .133 : propagation du test d'aide portrait exact — 25 décembre

**LAB exclusivement, aucun nouveau gameplay, aucun nouveau runtime, aucun changement de version ni publication.** Parent staging `16d0f2db983d228ae0ca0777189e85bacba8a181`, arbre `387e5f58d904780f683681c1be9d4d8af34c471d` ; ce lot n'est pas un reparent sur main. La .131 PR127 draft est repointée vers la correction et son nouveau gate 51756877803 reste à qualifier. Attendre fusion réelle et publication de la version précédente avant reparent final.

## Test précis et provenance

Ancien `tests/construction-aide.spec.ts` blob `36587ec4bfd7b9a0fc6226a4ce1a21e288918437` ; remplacé **strictement par** blob `7aab71823b331c480796fba9c0b9e24773bb4d86` de la .131. Aucun autre fichier de source, test, art ou CI changé. Parent staging et preuves historiques conservés. Cette note est le seul fichier ajouté.

[RED CI et diagnostic .131](https://github.com/FabienROSIER/Duskvarn/blob/f38a8b2fb8dc50072ec7320ed80aa797f4558127/docs/QA-131-AIDE-PORTRAIT-RED-25DEC.md), [GREEN 3/3 réel .131 et crash local initial conservé](https://github.com/FabienROSIER/Duskvarn/blob/f38a8b2fb8dc50072ec7320ed80aa797f4558127/docs/QA-131-AIDE-PORTRAIT-GREEN-25DEC.md). Neuf plans stricts et quatre familles strictes incluant fenêtre I, toutes les autres assertions historiques, durée maximale et retry inchangés. Le catalogue source `39a845e37083f5d69e78784b203979598556b815` est exactement le même dans .131/.132/.133 ; la fenêtre II est un upgrade en Camp et n'ajoute pas de recette dans Parois. Garder ces tests sans réduire les exigences. Les traces et archives déjà scellées restent référencées par lien, non dupliquées.

## Qualification fraîche sur cette version

Cloud CPU4, copie légère des entrées de build/test .132 (17 Mo) ou réutilisation de ma copie de staging .133 de version exacte, aucun Chromium lancé. 
- `node --experimental-strip-types --test tests/release.test.ts` : **1/1**, 722,687446 ms, 0 fail/skip/cancel.
- `npm run build` : TypeScript/Vite exit0, Vite 3,16s.
- `npx --no-install playwright test --list --forbid-only --reporter=json` : **634/634 identités**, 201 racines, aucune identité perdue/ajoutée. Comparaison des vrais reporters par le `pilot.inventory` et `planner.digest` officiels, canon avant `7a991b41eeabbb59331ec635b4804327118a782f85469b2323daf028e16c1866`, après `d44f92e4aed18a3ece1a92328e9b4acb917ccd246496c69fa762c7a34337c39a`. Seuls deux décalages des mêmes tests `construction-aide.spec.ts` : paysage ID `c1a171db84369f9b74f6-19df6e4e845327cdf684` ligne100→110 et bureau ID `c1a171db84369f9b74f6-dbc80c1c63337dd4feb3` ligne121→131, titres/fichier/colonnes identiques ; portrait reste ligne32. Tout le reste des métadonnées est rigoureusement identique. Inventaire ≠ exécution intégrale.
- **86/86 fichiers dist et SHA256 égaux** au [manifeste déjà scellé .133](proofs/stage-133-25dec/dist-manifest.json), même digest canon officiel `0464efab949623459170d4a6d0e1e339bbb61eef8b39d424084c73cb3c848aa6`. Aucun octet HTML, JS, GLB ou autre modifié.

SHA256 journaux bruts : release `163373ce32b02437b861d7d2fbae0497d25a548b47f7d8a73ae466c81d55f6eb`, build `db3bfe46ed7f0b66bf915eb15c1fb12a7d0d439cdac048b49fd6502d873534ea`, inventaire `c92587c0f972799ee69e3b34b568fc9f8ff7761ef35b3a23228c83813d955` (chemins techniques privés du reporter exclus de la publication). Les tests métier et les vrais parcours Chromium antérieurs des parents restent leurs preuves propres, pas une nouvelle recette exécutée de 634. 

**Reste à faire :** reparent final sur la vraie version précédente fusionnée, conserver ce blob et les preuves, vérifier tous les autres chemins avant la recette intégrale ; aucun changement de PR ni fusion ni déploiement dans ce staging. 
