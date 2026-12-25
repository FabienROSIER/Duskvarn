# Validation Camp — scroll réel et remboursement natif

Correction test-only `e029dccea4010516459968df699eb091e9ed8110`, blob `4b738fec7727e5cc9dc165c69d329e7b62dea20b` du nouvel E2E. Code et dist inchangés. Le CSS historique src/atelier.css indique #recipes comme seule liste scrollable : flex1, min-height0, overflow:auto ; #workshop button min-height44px. Le nouveau scénario constate ces conditions réelles (scrollHeight>clientHeight, overflowY auto) et effectue scrollIntoViewIfNeeded sur la cible, puis garde les mesures 44px/hit exactes, confirmation native, remboursement et reprise. Aucun setter de jeu/DOM ni CSS changé, aucun ancien test modifié.

Camp 320×480 seul GREEN (14,1 s), Chromium ELF cloud CPU5–8, worker1, retry0, maxfail1, trace off, délai inchangé. Journal local SHA256 d5e71ad1204766d2124a2c699afed5364c6ec5aacc93d7902747eedaaf340f95. Trois captures de jeu réelles inspectées :
- Terrasse et six cartes : bcbc9e35f05d68ca7520eda407c24102ab882ba0cace2c4043a02b390e9c7bba ;
- Démontage effectivement visible après scroll : 99b4be7cb0d4484f8cb2a4c97dbf928a37945fd876c2f6d3cef3c8f3057543bf ;
- Palier simple après remboursement : 7a0a4179c42132be7203a5fe8314fa8c1b11a1318d63d5c63a0fd4070a3df6dc.

Le démontage change le titre Terrasse · Palier n°1 vers Palier n°1 · +72 cm, silhouette simple, quatre pilotis et rampe reliée. Stock bois68→75, pierre89→92, corde17→18, planche16→18 ; extension supprimée et bâtiments au sol strictement identiques. Les angles réellement possédés restent distincts et lisibles.

Les deux nouveaux scénarios actifs 320/844 ont passé précédemment sur même dist, seul scénario Camp modifié dans ce commit ; donc trois nouveaux validés cumulés. Manifeste dist SHA256 99f87f46282b12952c3d403c075d8bf5120aa11c381879042960595c33080be2 inchangé avant/après. 12 anciens ciblés en cours, aucun merge/publication.
