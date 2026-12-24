# Cumul prospectif .130 — recette navigateur interrompue (LAB)

Source distante 7bda70f98c1ce9b3ed1afe9b2578b0702a933bf2, arbre 2804dac5c62766a7eb5aed2b9f67e385f963d10f, même dist validé que QA-130-CUMUL-NATIVE-24DEC.md. Chromium cloud, CPUs5–8, 1 worker, 0 retry, max-failures1, session93945 exit1, 6.2m. 9 ciblés, **5 PASS / 1 RED / 3 non exécutés** :
- J2 vrai achat/rampe/montée/reprise/descente/remboursement PC1280 2.3m et tactile844 1.7m.
- J3 vrai achat/extension/montée/reprise/démontage 320 1.4m.
- Goulet ponton/plateau/départ 21.6s; lanternes terre/canot 7.7s.
- Notice J3 320, RED15.0s à deuxième exposed ligne86 (timeout 3000ms), après premier exposed, contrôle des trois commandes et font13px.
- Notice PC/paysage et réserve/câble non exécutés à cause de l'arrêt (pas de verdict).

## Trace RED : expiration normale avant seconde mesure

Trace monotone en ms, origine propre au processus : tap Continuer 356697→357849, feedback historique 9000ms (src/feedback-window.ts et noteTime). Mesures 362120 puis 362480 : mêmes projections héros x136.160..183.840 y185.712..265.405, J3 x143.348..175.857 y168.506..262.890. Notice slot-wrap x6.160..130.160 y213.031..269.813, 124px et texte complet, hint x7..216 y276.219..319.406, 0 modelHits/0 controlHits chacun; aucune variation des projections. [PNG original initial](preuves/cumul-130-browser-red-24dec/notice-initial-320.png).
Trois hit-tests séquentiels 363029→365689; toHaveText 365693→365935 encore PASS et typography 365936→366143. La mesure stable à 366291 montre **data=[] et hint seul** x8..217 y275.813..319; avis déjà expiré, hint revenu à la position historique. Attente 300ms 366493→366923 ; cinq évaluations 367074/367360/367761/368423/369613 : data=[]/hint seul. Snapshot erreur status vide, pas de collision/layout erroné constaté. Ce RED ne prouve pas une régression runtime; expiration du vrai message pendant les allers-retours du harnais sous charge. Aucun changement des délais du jeu, des marges, police ni AABB. Correction candidate test-only : observation groupée des trois vrais rectangles/IntersectionObserver ratio 1, dimensions ≥44 et cinq points touchables tant que le même avis est visible; même stabilité 300ms/2px/focus, full/ARIA/stock/état. À vérifier en navigateur réellement, sans retry.

SHA256 provenance : résultat JSON brut 54bad7143243164118338f17990587cbd881b946ca3429dc5a648f4f873ff194; log 71adaa176ec18e1903f5bd0f4645e734f54a66114395d86c42b731b6e9e74931; trace ZIP 6f2d864e3f2a68c4f1cd63f1a3e10c19a8559bef3fa0742db1a41c768e115fe4; PNG initial ee351454235fe8a6a7e9b81d086678451fe6690f6da41f0fc085c72506db1ab2. Trace/log bruts non publiés. Aucun correctif de runtime, PR, main, version ou publication.
