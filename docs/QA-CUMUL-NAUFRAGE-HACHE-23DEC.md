# Cumul laboratoire Naufragé + hache (23/12)

Parent exact QA du Naufragé `b6edb4ed39f3ff416e44340898ca022de87069ec`, arbre `59095964cdc0cf1d9ba60b22472796908e7ebf08`. Patch strictement issu de `fc4a367bc72f9aa07525511e9cd73c8af1ee9ddf` par diff depuis son parent `81dd6034`; application sans conflit. Les 12 blobs de code, tests et docs repris sont **identiques** à la branche hache; la Cape corrigée reste blob `64a6f46b6db48605942937acae5e2cbaf7947bbd` exactement. Aucun modèle, asset GLB, scénario historique ou seuil modifié par le reparent.

Vérification fraîche sur cette copie unique : `npm test` **633/633**, `npm run build` vert (warning chunk Vite historique), Playwright liste **483/166**, 483 identités uniques strictement identiques à la branche hache originale (pas de perte/ajout). Les sources `.blend` et GLB préexistantes inchangées. Aucun Chromium lancé à ce stade.

Créneau ciblé après accord : `npx playwright test tests/heros-browser.spec.ts tests/cape-doublee.spec.ts tests/carnets-accueil.spec.ts tests/cap-hache.spec.ts --workers=1 --retries=0`. Suivi des vrais anciens parcours à entrée brute/horloge gelée, transport, hache équipée refusée/retour, craft sans paiement/reprise, sauvegardes. Aucun lancement avant libération du créneau commun. Pas de publication tant que la recette cumulée complète n'est pas produite.
