# J5 UI — recette LAB finale, six parcours verts sur exact 24feeed

**6/6 PASS officiels** sur `24feeed0f9acf8bdf4ae8555b20a65b9245a2b1c`, arbre `ef8f3fb4a3a480305ba89bf47e33f5d145766463`, descendant test-only de `24e3e812f307f288931e07c0e6e9b0e6055a1d49`. Tous les fichiers produit (pas seulement src) sont identiques à f93 : `git diff --name-only f93b297 HEAD` ne liste que `docs/` et `tests/approvisionnement-ui.spec.ts`. Ne pas présenter comme 8/8 sur un seul SHA : les deux autres parcours sont déjà validés avec les mêmes vrais fichiers produit sur f93 (portrait) et 913 (porte), voir preuves parentes. Cette campagne est le **seul** run 24fe documenté ici ; aucune addition de messages/estimations d'autres contextes. Aucun déploiement/PR/main/cumul .128.

Cloud Dot uniquement : Chromium 158.0.8127.0, SwiftShader, Node 24.24.0, Playwright 1.66.1, build Vite et typecheck PASS. Checkout exact et propre, six invocations indépendantes un worker, zéro retry, ports 49330–49335, `--forbid-only`. Vrais placements/dépôts natifs dans fixtures synthétiques déclarées, chargement initial puis gestes réels ; aucune injection d'état après boot, aucune horloge virtuelle. Les deux tests PC ont chacun un camp natif indépendant, aucun partage/transition de state. Aucune modification source durant campagne. Chrome rendu immédiatement après dernier processus; aucun test supplémentaire.

| Étape exacte 24fe | Durée du test | Durée runner | Résultat |
|---|---:|---:|---|
| PC 1280×720 clavier, preview/annulation/onglets/fermeture/reopen | 113,355 s | 116,896 s | PASS |
| PC 1280×720, vraie confirmation planche clavier, corde, reload | 87,561 s | 89,633 s | PASS |
| Mur permanent, aucun accès ni débit | 20,617 s | 23,414 s | PASS |
| Stock préparé plein, refus sans débit | 16,268 s | 17,931 s | PASS |
| Casier porté, vrai GLB interrompu/retry puis appoint | 19,785 s | 22,393 s | PASS |
| Ancien craft sans poste ni casier | 11,141 s | 12,711 s | PASS |

Total des durées test 268,727 s, runners 282,978 s. Chaque rapport JSON original `expected=1`, `unexpected=0`, `flaky=0`, `retry=0`. Les grosses durées PC viennent du logiciel cloud et des actions/attentes nombreuses, raison du découpage : budgets par test inchangés à 120s, aucun assouplissement des assertions. La comparaison de performances machine/utilisateur final serait injustifiée.

## Parcours PC : cible intégrale, coûts et confirmation

Le test navigation conserve même sélection explicite clavier (établi + casier d'abord vides, pas de coût avant aperçu), exact texte `1 bois du sac + 1 bois du Casier n°2 → 1 planche · Établi n°1`, focus confirm, six commandes ≥44px et **ratio1 Confirmer ET Annuler**. Le vrai scroll DOM centré ne modifie que présentation, pas état du jeu. La capture d'origine montre les CTA entiers avec marge avant footer; annuler, onglets Camp puis Outils, Escape, nouvelle ouverture : tickets fermés, sauvegardes intactes avant gestes et stocks/ouvrages/atelier intégralement inchangés après reopen. Pas de double commande cachée.

![PC 1280×720 : aperçu et cibles intégrales](proofs/j5-24f-24dec/appoint-planche-1280.png)

Le second, vrai camp frais : choix clavier, aperçu coût exact sans mutation, **Enter réel sur Confirmer** planche (bois sac0, casier bois2 pierre1 fibre2, planche1), nouvelle sélection corde et vrai tap Confirm (casier bois2 pierre1 fibre0, planche1 corde1, pierre4). Fermer, Pause, reload/Continue, modèles réels, Craft/Outils, ticket caché et **bag/buildings intégralement identiques aux valeurs après paiement** + planche1/corde1. Aucun setter de transition ou duplication, aucune trace de réutilisation forcée d'un bouton disparu. Le test natif one-shot couvre l'impossibilité de rejouer un ticket utilisé. Les deux blocs conservent chaque assertion métier du long test d'avant, et renforcent absence de débit après Escape et réexport/reprise stock.

## Garde accès, stock et vrais modèles

- Mur permanent : native `Aucun accès court libre au casier`, Confirm désactivé, carnet inchangé ; ni accès réseau global, ni prélèvement à travers paroi.
- Stock préparé à 99 : texte DOM `Stock plein`, Confirm désactivé, carnet byte-identique. **Limite UX constatée** : à 844×390, la capture originale après aperçu montre le bouton Préparer en bas du scrollport; le statut d'échec est plus bas (non visible dans cette image). Il existe dans DOM/aria-live et le panneau défile, mais ce test ne démontre pas une annonce immédiatement visible sans défilement. Amélioration future optionnelle : faire défiler le statut lors d'un refus, conserver focus/accessibilité et aucun débit ; qualifier spécialement le paysage sans faire disparaître les contrôles. Aucun changement de code ici.
- Casier porté réel seed42 : requête `Ateliers*.glb` volontairement stoppée une fois, vrais modèles indisponibles, pause/garde construction, reprise interdite, stocks et ouvrages initiaux conservés. Vrai Retry et GLB Blender chargé, Reprendre, sélection casier **n°3**, coût exact, Confirm réel, support d'origine conservé, sac bois0/planche1. Deux requêtes contrôlées. La capture au vrai aperçu après retry montre coût et les deux CTA visibles.
- Sans poste/casier : aucune option d'appoint, gestes historiques planche et corde fonctionnent, sortie1 chacune, aucun bâtiment ajouté. Pas d'obligation J5.

![Vrai casier porté : après récupération du modèle](proofs/j5-24f-24dec/appoint-plancher-apres-retry.png)
![Stock de sortie saturé (capture, statut sous le pli)](proofs/j5-24f-24dec/appoint-plein.png)

## Deux autres preuves parent sur produit identique (non réexécutées sur 24fe)

- Portrait 320×480 : vrai tactile, PASS 51,725s sur `f93b2977b95578bc98de840ea3cfe36aea6a8954`, [preuve originale 9e2c75d](CONSTRUCTION_J5_QA_UI_F93_RED_24DEC.md). Choix explicites, coût/ratio/44px, annulation/tabs/Escape, paiement planche et corde, reload. Le scénario mobile conserve son chemin original (le nouveau split est conditionné au PC).
- Porte : vrai paysage, PASS 30,534s sur `913ba0dda9deeb17aae9e574bc29c1c7b74fd729`, [preuve ed63d36](CONSTRUCTION_J5_QA_UI_913_RED_24DEC.md). Fermée refuse sans débit ; ouvrir réellement et nouvel aperçu puis confirmation et planche1. Ce parcours est inchangé sur 24fe. Les RED historiques étaient respectivement échéance budget et clip fractionnel ; [preuve 24e3](CONSTRUCTION_J5_QA_UI_24E_RED_24DEC.md) montre ensuite tous gestes/ratio/stock OK mais runner délai global RED ; ne pas effacer les preuves.

Conclusion bornée : **8 parcours fonctionnels éprouvés sur produit identique dans les 3 campagnes exactes, 6/6 sur 24fe, 2 parents** ; aucune promesse qualification du cumul .128/J2/J4/J3 ni de publication. Éprouver à nouveau après intégration et traiter éventuellement visibilité du refus paysage. Les rapports/logs originaux six cas + build, 3 PNG originaux et empreintes SHA256 sont dans `proofs/j5-24f-24dec/`. Aucun carnet brut/trace publié, pas de PNG reconstitué pour les cas sans capture.
