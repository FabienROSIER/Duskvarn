# .134 — reparent prospectif sur main .133 réel, preuve locale (25 décembre 2026)

Qualification LAB : au moment des preuves locales, aucune création ref/commit/PR, aucune publication ni Chromium. Une PR brouillon de qualification peut être ouverte en parallèle de la production .133, sans autoriser la fusion ni la publication .134. Main .133 API 5520195e1f6ccfc4581b2a0877f9afd1e5491e6b, parent unique 3f735b66011045cb0567d4f4181819d18842ddda, arbre c904910bb87a8694fc7a57292edff26245c2fcd9 identique à PR130 corrigée ca324cd234c8ada2d41dac6aec5d7d24596385c2 qualifiée 634/634. Production .133 #245 en attente au début du travail ; attendre sa vérification publique avant toute autre action.

Source finale .134 runtime 80ae3657114ab186a39cd71ffcdeabe5ee4eba9b arbre9bac88f148428cffa40b39c673600dcde0ed1a2f ; CPU proof a828ff887c22cee4351ae28b83802bdfd80e1003 (20 fichiers ajoutés), Chrome preuve finale d17abd493b60c882bf1033e62c5e03e80b8ae520 arbre b66cf5ecaee7a9a90b2adc519817890f1e13d0e2 (16 fichiers ajoutés). 2652 chemins finaux .134 préservés sauf sept anciens blobs CI et test historique renfort remplacés par leurs versions exactes .133. Neuf preuves historiques depuis main réintégrées. History blob649f1ade inchangé. Construction-aide titre/ID et blob7aab718 exact. Renfort test blob dee6bc8a007b1c013c20720651ed1a38d82ae9ed, lignes/ID inchangés, preuve ciblée .133 déjà scellée mais pas un nouveau passage Chrome .134. Source runtime, assets, version package/lock 0.1.134 inchangés.

Overlay prospectif **1eb0a215d1356b673aa1ac41a93b59ee67e76c42**, 2661 chemins, depuis main .133 428 ajouts, 20 modifications légitimes, aucune suppression ni changement mode. Toutes les preuves .134 CPU et Chrome 10/10 sont présentes byte-exact. Tous 2661 chemins localement liés après contrôle mode/blob Git, arbre SHA-1 recalculé avant/après gates, exact. Toutes les preuves historiques .133 et sept blobs CI5+history préservés. Aucun runtime ou seuil nouveau.

## Qualification CPU fraîche

Cloud CPU4, hardlinks légers (sources immuables), aucun nouveau téléchargement lourd ni Chrome :
- **1165/1165 natifs** (164678.525757ms), 0 fail/cancel/skip/todo.
- **CI65/65** : pilot33, promote24, planner8. Une politique à cinq lots, un worker/lot, aucun assouplissement.
- Typecheck et build frais exit0, Vite1.09s. Dist **86/86 fichiers, 49 GLB, chaque hash identique** au manifeste CPU .134 historique, SHA canonique path→hash 4666eff4d81372acfac4881e67112b687b8a29bcc9f0c82130e8da7e742ec94c.
- List Playwright frais **647 parcours /206 fichiers**, 634 identités et métadonnées .133 historiques strictement égales, +13 uniquement. Inventaire canonique 666b28ebb50c2e830a0b049cc681226c3c378f0ba4b60f9df3a5c3f11f7280ac. Plan cinq 71b35d520e6ec8cd212504213d91b88785c0956969fd9ca6879b981b3b73ed84, cas108/131/147/138/123, fichiers41/42/41/41/41, estimations ms2065452/2064993/2065525/2064989/2065548. Listing ≠ exécution navigateur.
- Old reader réel : régénération 21/21, huit fixtures SHA byte-identiques au fichier historique; vrai lecteur4/4, huit permutations primaire/secours, aucun carnet réel.
- Pas de nouveau gain mur, test Chrome global, ni publication revendiqués.

SHA256 des sorties locales, non publiées brutes :
native 9a50bfc5a5d7f54265cb3ba79f8cae5790645c5b2524c2e9da4907c285cd1611
CI pilot 5d4a773d8b9b441bcb3e41a8caf5c73636220916c675bc5befda026b7c802bf6
CI promote 91f630e46617850e7b81536fc9ce51ea0e752376375b3c0f85b9c9dbae5b399b
CI planner 133449d6f429f0588126e0403937f271f33f90517460d5c4b39d69c2eeda0f25
type 5403cc7aacc50705b3a45b72ea563ed118a54c42b06b47ba7e6d10f9c2d02f91
build 55e5c212cbc3b78e9e226735a8e17797865467a6a7b15a14816785ed14e36fc5
inventory JSON 65cb5cff9a8e16ab432e03734247b1713ad19d5e4e0149eaa09b71367e0afa82
inventory stderr 1c2db0f8018f318a2846be6ebd6d01df03aacb296034078758fb9ecd967e0ba8
reader fixture e9f91d7a6b2be205e8b4d9ec5d3392edcb9cf51448a4982b113303df5c17e114
old reader c7c06e78b37d1bf584bb502128b1a7edda4931b6b697ed770110af0c9c62a625

NO GO fusion/publication : attendre preuve publique .133 HTTP/manifeste/smokes ET gate .134 intégral 647/647 sans fail/skip/flaky, revue du coordinateur puis autorisation et production stricte. Le rapport public .133 ultérieur restera sur une branche documentaire séparée, à propager au prochain lot sans changer cet arbre pendant sa qualification. Reconfirmer vrai main et arbre exact avant décision. Aucun mélange de preuves de versions/tentatives.
