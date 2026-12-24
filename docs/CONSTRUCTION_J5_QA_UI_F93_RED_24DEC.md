# QA J5 UI — preuve exacte f93b297, arrêt au premier RED

Base `f93b2977b95578bc98de840ea3cfe36aea6a8954`, arbre `c89435610946b1eb6de615ab4015b197d42205e1`. Clone cloud indépendant, typecheck + Vite build verts, Chromium cloud 158.0.8127.0/SwiftShader, Playwright 1.66.1, 1 worker, 0 retry, processus et ports distincts (49300,49301), `--forbid-only`. Fixtures synthétiques par vrais `place` et `transferCrate` natifs, chargement initial seulement, aucune mutation/horloge virtuelle après boot. Arrêt immédiat après RED du second scénario, Chrome rendu. Aucun changement source/jeu/production.

| Scénario | Statut exact | Temps test |
|---|---|---:|
| Portrait 320×480, sélection explicite / preview / annuler / onglet / fermeture / paiement planche et corde / recharge | PASS | 51,7 s |
| Paysage 844×390, porte réellement fermée puis ouverture réelle et nouvel aperçu | **RED — échéance globale du test (50s)** | 51,431 s |
| PC 1280×720, plein, mur, plancher/retry, fabrication ancien geste | **NON EXÉCUTÉS** | — |

Le parcours portrait vérifie deux sélections initialement vides, boutons préparation/confirmation indisponibles sans choix, coût exact `1 bois du sac + 1 bois du Casier n°2 → 1 planche · Établi n°1`, aperçu sans mutation du carnet, cibles ≥44px et Confirmer/Annuler visibles ensemble, annulation, changement onglet, Escape, nouvel aperçu/paiement, sac bois0, casier bois2/pierre1/fibre2, puis corde depuis 2 fibres, stock planche1/corde1, rechargement sans ticket actif. Le test ne réalise pas un second double-tap forcé sur un bouton disparu ; l'invariant one-shot est prouvé nativement, pas par une seconde action navigateur artificielle. Capture originale contrôlée visuellement.

![Aperçu portrait 320×480](proofs/j5-f93-24dec/appoint-planche-320.png)

## Diagnostic précis du RED porte

Le cas a réellement vérifié : `Aucun accès court libre au casier` porte fermée, confirmation désactivée, sauvegarde strictement inchangée, capture ; fermer le carnet, vrai geste HUD `Ouvrir` et `doorOpen=true` persisté ; rouvrir carnet, sélectionner le poste et le casier, nouvel aperçu et confirmation activée. **Le dernier tap Confirm n'a pas été accompli dans le budget du test.** Ne pas prétendre avoir confirmé le paiement après ouverture.

Preuve trace : `Before Hooks` démarre t=2070.934ms (monotone trace, pas simulation), échéance test global 50s ≈52070.934ms. Premier aperçu a pris 7779.7ms dans le rendu logiciel. L'archive de trace reste privée car elle contient fixture initiale synthétique ; SHA256 `07ee15d15522a47ecb2161d9609467af6d803a4d30e975223e98a5d55f32ec65`. Extrait horodaté des actions seulement dans `door-trace-timings.txt`.

| Événement | Début t (ms) | Fin t (ms) |
|---|---:|---:|
| 2e tap Préparer l’aperçu (succès) | 51266.696 | 52902.226 |
| After Hooks / teardown (deadline déjà atteinte) | 52124.222 | 53558.621 |
| assertion Confirmer activé (succès) | 52903.085 | 53000.150 |
| tap Confirmer (interrompu timeout global) | 53001.300 | 53554.691 |

Le tap démarre **après** l'échéance et le début du teardown. Log : locator résolu au véritable bouton, visible, enabled et stable ; scrolling into view interrompu par `Test timeout of 50000ms exceeded`, sans log de hit interception ni bouton disabled. Snapshot erreur original `door-error-context.md` : porte déjà ouverte (`Fermer la porte`), deux choix sélectionnés, status exact «1 bois du sac + 1 bois du Casier n°2 → 1 planche · Établi n°1», bouton Confirm actif avec pointer, bois1 et planche0. Aucun refus métier ni erreur de token constatés. Cela ne certifie pas le dernier clic en paysage ; le timeout explique l'interruption, pas une preuve de succès ni d'échec du paiement réel après ouverture. Le screenshot fermé montre le garde natif ; le snapshot final est conservé textuellement, pas fabriqué en PNG a posteriori.

![Refus réel porte fermée](proofs/j5-f93-24dec/porte-appoint-refus.png)

## Correction de harnais proposée, sans nouvelle recette Chrome ici

Appliquer **uniquement** `test.setTimeout(120000)` au test porte, comme le test portrait/PC complexe déjà configuré 120s. Aucun changement aux gestes/attentes/assertions, au code jeu, à la fixture ou aux stocks ; zéro retry. Les autres cas court (plein/mur/ancien geste) restent au timeout global 50s faute d'échec démontré, floor/transport déjà 90s, PC déjà 120s. Rejouer après nouvelle allocation Chrome le cas porte corrigé depuis le départ puis les cinq autres non exécutés ; ne pas présenter le vert portrait ancien exact comme recette complète du descendant. Aucun test automatisé ni commande de jeu après ce RED, hors diagnostic lecture trace.

Preuves : logs de build/runner et rapports JSON non modifiés, 2 PNG d'origine, snapshot erreur et timings dérivés, SHA256 de chaque fichier dans `proofs/j5-f93-24dec/SHA256SUMS.txt`. Aucun raw save ni trace.zip public.
