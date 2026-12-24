# .128 — mission bac/cale, preuve navigateur exacte 249f GREEN

**4/4 tests Playwright verts**, cinq parcours de fixture (le test hors portée utilise deux contextes), sur exact `249f7aa7da46c6c6e3b7ef4135afb62c6bbb7cde` arbre `e83424129ffa4265500c3d517ee146d6677e46b0`, parent produit `8a26f13e463dfbe0f0be6dd4808775613c5a7943`. Première exécution réelle de l'adaptation historique décrite dans [audit natif](CONSTRUCTION_128_BAC_CALE_CATALOGUE_COMPAT_LAB.md). Checkout exact propre, `git diff 8a HEAD -- src index.html` zéro, Vite/typecheck verts, aucun changement de source pendant campagne. Pas de déploiement, PR ou main. Cette preuve qualifie cette tranche de test, pas le cumul futur ni l'ensemble des 583 scénarios.

Environnement cloud Chromium 158.0.8127.0 SwiftShader, Node 24.24.0, Playwright 1.66.1. Quatre invocations séparées, ports 49340–49343, 1 worker, 0 retry, `--forbid-only`. Fixture historique synthétique chargée avant scène; les états plus pauvres/occupés sont préparés par vrais appels natifs avant boot. Après démarrage pas de mutation carnet/positions. L'ancien protocole utilise la clock Playwright pour avancer les images du HUD de 150/190 ms ; ce n'est pas un chrono humain ni un changement de délai gameplay. Vrais touches CDP, `elementFromPoint` à chaque commande et aux pixels terrain, vraie pose puis lecture sauvegarde et retour port. Chrome rendu aussitôt après dernier test.

| Ordre exécuté | Durée test | Durée runner | Résultat |
|---|---:|---:|---|
| La cale annonce pose bac puis placement/retrait sans sas | 6,829 s | 9,008 s | PASS |
| Foyer prend dernières trois pierres, bac remonte vide | 6,009 s | 7,507 s | PASS |
| Matériaux insuffisants / manivelle hors portée (2 contextes) | 5,544 s | 7,064 s | PASS |
| Dalle témoin occupée, titre neutre | 3,923 s | 5,495 s | PASS |

Total tests22,305 s, runners29,075 s. Chaque JSON `expected=1`, `unexpected=0`, `flaky=0`, retry=0. Exact fichier 4 déclarations test (5 fixtures), pas cinq tests d'exécution distincts. Liste globale 583 inchangée du correctif test-only.

## Les deux RED de CI ont été réellement rejoués et passent

Les vrais gestes ajoutés n'ont pas placé artificiellement un foyer : après Construire, panneau ouvert et titre « Choisir un plan », Foyer sélectionné, aria-expanded=true, Poser caché, aucun ghost ; vraie touche « Réduire » sur bouton au premier plan, aria-expanded=false, titre « Bâtir au sol », Foyer toujours sélectionné, catalogue caché, status/Poser visibles. Touches terrain inchangées **215,196** et **192,198**, chacune `elementFromPoint`==scene. Dehors garde « Il faut 3 bois » sans bac ; dedans « dont 3 du bac », vraie preview Blender/Rivage et vraie pose confirmée [136,6]. Aucun abaissement d'assertion, pixel déplacé ou changement de prix.

Avant : objectif « Bac · pierres pour le foyer », bois7/pierre0, 4 pierres au quai, bouton récupération et bateau accessibles. Après vrai foyer : bois4/pierre0, 1 pierre au quai, notice « Pierres prises dans le bac », objectif neutre, vrai retrait du dernier 1 → bac retour/0 quai/1 sac, bouton récupération caché, nav retour accessible. Dernière charge alternative (jardin payé avant chargement) : 3 dernières pierres directement du bac, aucun transfert inutile au sac, vrai foyer [136,6], retour/0 quai/0 sac, bois1, objectif libre et embarquer accessible. Aucune erreur JS dans les trois tests qui vérifient explicitement `errors` (pose, dernière charge, hors portée). Les deux cas historiques neutres (hors accès/manque/occupée) passent inchangés; pas d'annonce de placement fictive. L'adaptation est donc une compatibilité de séquence avec le catalogue, pas un assouplissement terrain/paiement/mission.

![Avant construire — option du bac](proofs/bac-cale-249-24dec/avant-construire-portrait.png)
![Après pose — 1 pierre restant au quai](proofs/bac-cale-249-24dec/apres-foyer-portrait.png)
![Dernière charge — retour à vide et exploration libre](proofs/bac-cale-249-24dec/apres-derniere-charge.png)

Rapports JSON/log originaux, build + 3 PNG originaux et SHA256 dans `proofs/bac-cale-249-24dec/`, aucun carnet brut. Pour l'intégration cumul future ne reprendre que `tests/titre-bac-cale.spec.ts` et éventuellement un lien factuel à cette preuve; garder le script d'audit `scripts/qa/bac-cale-catalogue-native.mjs` dans le LAB isolé afin de ne pas changer le contrat CI scripts. Retester les missions sur le vrai nouvel arbre cumulé, aucune extrapolation de cette preuve à d'autres modules.
