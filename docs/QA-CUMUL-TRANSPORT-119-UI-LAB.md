# Cumul .119 + UI — LAB, aucune publication

Parent transport `4ec06c09a9e5e6311e98a0ac4aeb28fca0c99b8a`, arbre `54bc5130c45feed1c743b612dbfc705516f904f1`. Patch UI exact `c97f081c8b5cb9e655fd2146b86a702aa97ab086`, arbre `97ea1b32116fa3b0c1df5ef062cda0d96abc33f0`, depuis `.118 51382b9d1702854a15a10ef1e2d625d3f9aa5ae1`. Source UI 13/13 Chromium qualifiés, preuves brutes reprises dans `docs/proofs/ui-restes-118`, historique source [rapport](QA-UI-RESTES-118-CHROMIUM.md). Gate du lot isolé, pas du cumul.

Les 23 paths UI exacts sont importés sans conflit. Comparaison `git diff --unified=0` des lignes ajoutées et supprimées contre le delta UI source : identité stricte sur `index.html` (2), `src/main.ts` (10), `tests/fours-ui.spec.ts` (4), `tests/ui-pictos.spec.ts` (46), `tests/ui-pictos.test.ts` (17). Tous les 21 autres blobs inchangés du lot source (tests, docs et preuves) sont conservés en octets. Seuls les deux blobs partagés index/main ont été réassemblés sur le cumul transport. Pas de CSS, GLB, moteur, garde, renderer, stock, collision, recharge, temps ou carnet modifié par UI. Deux documents de version/preuve additionnels, aucun code produit additionnel. La version reste 0.1.119.

CPU cumulé : `npm test` 716/716 (19,518 s), TypeScript/Vite vert, 49/49 contrôles CI. Listing réel sans Chromium : **537 identités uniques /176 specs**, les 535 identités **et métadonnées** transport d'origine conservées, deux nouvelles identités UI portrait 320×480 et paysage 844×390. Les trois anciens scénarios de faux secours remplacés dans transport restent les seuls trois titres .118 remplacés. La cible cumulée couvre 95 parcours transport/canot/poids +13 UI/Fours = **108 /30 specs** (toutes les specs de la cible précédente + `ui-pictos.spec.ts`, `fours-ui.spec.ts`).

SHA256 canoniques (JSON compact trié, UTF-8, `pilot.inventory` / `pilot.manifest`):
- Complet 537 : `2dfb0522688ff98839895fa4b1b9b0ae9fa32279806496474427a1601a3e21ea`.
- Cible 108 : `33dafa82b393cfe80897f97784fb0ae339677e74fd16667600e8e6d329fb8326`.
- Dist 76 fichiers : `410c572aa1b2ba3660f12cd002a536c4d0e5401177bd7787671c915bce1ae8a0`.

Comparaison build avec parent transport : **40 GLB, CSS unique (SHA256 327b1806fd66a9df70d5d55a28f15902822e678574dbd6e6582ab2b3eb5fa022), 2 woff2** strictement byte-identiques. HTML attendu = ancien HTML + les deux lignes symboles exactes c97f ; égalité entière après normalisation exclusive du nouveau nom du script principal (nouveau HTML SHA256 d203ce5690b33c6002d4ac9b0545505932a2bede4d99d010cca4133d7fe140ea). Les 29 noms JS hashés régénérés par Vite ; aucune modification GLB ou CSS, résiduel Rivage 18 maillages et SHA256 f4dcc82e2e68ba95bd93ac87a7f97e2a80f3ba330baf81a837998d2e7a0e17a6 maintenu.

Vrais parcours 108 et full 537 à requalifier sur le cumul exact. Aucune assertion UI source affaiblie, aucune recette Chromium effectuée sur ce cumul, pas de revendication de FPS ni de validation visuelle supplémentaire. Revue indépendante et tests navigateur requis avant fusion ou publication ; ni PR ni production ici.
