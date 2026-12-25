# Cumul fenêtre I sur staging .130 — qualification native (LAB prospectif)

Source `0fb99cbb5e15a0ac5c21abc16776a955c223ed0b`, arbre `c3ee751c07b3006572eedb3321c3efd6f810a8a0`, parent unique staging `cf2d10e850db57497551c800455f5f65a84f080f` (arbre198ad6c9). Local testé e7b4b489ccf2d30c704e3fa506cd95ac36d34062 même arbre,parent ; fetch et ref exacts vérifiés. Version reste 0.1.130, qualification future .131, pas de nouvelle tranche J6, PR, main, publication ou version bump. Staging base non publiée ; reparent ultérieur après véritable .130 stable.

## Union contrôlée

Delta positif fenêtre final `64acf66a7b5ab596c239716fa05064c0ba99205d` → `df960760ad6f998d56babe66c91411ab64d6fc50` (parent narrow runtime 8e28edb0). 44 chemins ; 41 blobs exacts au lot fenêtre, dont art/GLB et ancien correctif ec2c. 3 anciens tests (approvisionnement-ui, construction-hud-pocket, construction-j2-browser) déjà même blob, catalogue portrait compact prend seul l'extension fenêtre de l'inventaire. 56 blobs modifiés uniquement dans staging .130 par rapport à 64acf intacts, tous autres chemins hérités intacts. Deux PNG originaux de la preuve e037365f (docs/proofs/fenetre-i-1280-apercu.png et fenetre-i-844-pose.png) repris à l'identique. Delta final 43 chemins sur .130. Pas de rewind des documents/correctifs de la .129 ec2c par comparaison de branches divergentes. Un espace de fin de ligne préexistant à art/paroi-fenetre/verification.log est conservé (blob original exact, pas correction d'asset) ; diff --check des autres chemins vert.

Trois fichiers fusionnés : world.ts (blob5859a012) garde visualFootSupport .130 et les gardes collision, liaison, coût, fenêtre et carnets du lot ; render.ts (77db904f) conserve hero.update/supportHeight, passiveNoticeBounds, vrai slot window/ghost/montage+retry/dispose ; main.ts (fcff9b39) : feedback(why,ok,passive,source?) conserve les deux responsabilités (reset passive .130 et marqueur uniquement 'fenetre-model'), refus asset window marqué explicitement non-passif, outcome transmet passive et mount Fenetre *avant* save lorsque succès hors excursion ; avis caduc effacé uniquement si vrai plan fenêtre valide sélectionné/compact/menu fermé et identité texte, ton et source concordants, clear de la placement inclut flags/stamp, reset marqueur à expiration. Aucun délai ni marge changé, aucun effacement d'un autre avis. Les mises en garde de chargement ne deviennent pas passives. Le renderer de bounds s'appuie sur le vrai ghost visible générique, pas de projection fenêtre fictive.

## Exécution CPU réelle

Session53542 exit0, cloud CPU3–4, commandes npm test, python -m unittest discover -s scripts/ci, npm run build (typecheck+Vite), npx --no-install playwright test --list.
- **1066/1066 natifs**, 116916.116ms, aucun skip/todo/fail/cancel ; **60/60 CI**,4.439s.
- TypeScript/build verts, Vite1.09s ; seulement avertissement historique taille chunk.
- **620 scénarios/199 fichiers**, 615 anciens exacts (multiset fichier+titre normalisé, ligne/colonne ignorées), +5 identités toutes construction-window-wall-browser.spec.ts : 3 tailles (320,844,1280) pose/démontage/refus; carnet modèle absent retry; secours et import. SHA256 identités normalisées triées 775b4f2f24106078701dae6c020bb5e498ffbee8681c956104d912136679a386. Aucun test supprimé.
- Les tests natifs inclus couvrent capacités exactes fenêtre avec v6,v7–9/J2/J3/lot, refus forgeries, ancien carnet bytes, fondations et missions, modèle strict et toast obsolète. Rejeu indépendant sur lecteur précédent exact et parcours ciblés navigateur sur *ce cumul* restent validations complémentaires, pas preuve entière ici.

SHA256 des sorties locales brutes (non publiées) : natifs 4a006fcc09f1b8b37469e6df48763eeacc92f24982152f99fe105e88ee408999 ; CI 2c7c03a928b1777a12b96377803892d796ce045992b44e5319702e88bb99db57 ; build 54c4e427262ed5dcb2c8db0b56cc545fa0c08139edd12b1ff2c6924e576cb9f9 ; list f531d5e6eb04632df79276072ac48bf0f8567b7bebae8004bda9875a9b9c2097.

Preuves browser antérieures distinctes incluses (fenêtre seule / .130 seule) : pas de 620/620 navigateur revendiqué, aucune preuve de production. Recette cumul ciblée à allouer séparément.
