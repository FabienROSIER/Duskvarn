# P1c(ii) — Preuve navigateur du stage statique LAB alpine

25 décembre 2026 ; **source exacte** `392da5dbeff3e4aab7ac8c5adc2b5aaa241c6556`, arbre `4ee4eba7bf1cb41d1c5fede2589951eb6dc2524b`. Arbre local reconstitué et revérifié immédiatement avant l'exécution, identique au dépôt. Qualification native préalable [rapport](QA-MASSIF-P1C-STAGE-STATIQUE-129-25DEC.md) 1034/1034 +60 CI, 82 fichiers build normal byte-identiques. Aucun code, modèle ou seuil modifié après scellement. Ce commit de preuves est **documentation seule**. Aucune fusion, route visible, owner installé, téléportation, paiement ou publication.

## Exécution réelle

GO exclusif orchestrateur, Chrome cloud CPU5–8, TMPDIR workspace, un worker, 0 retry Playwright et trace désactivée pour éviter la saturation disque (screenshots et reçus conservés, aucune assertion désactivée). Vite diagnostic dédié sur port49384 ; pas l'index normal, pas de faux transport GLTF, pas de shim ImageBitmap. Les seuls événements réseau simulés sont le premier HTTP 503 plafond/toile expressément intercepté, puis deuxième requête réelle au vrai fichier GLB. Aucune simulation de mouvement ni de paiement. **2/2 passés, 0 skip/flaky/fail ; 5936,003 ms total** (Dent 1173 ms, Massif 1684 ms), source 392da5d inchangée. Log brut SHA-256 `82068a5caafd5ea9c407ff5fae8842ae1ea5a6af7c00556bd8aac75592fd6e01`, rapport Playwright brut `da0149171e18f4ee0d0dade9de07cc11a2599861f48993c2f2a7781e33444445`. [Reçus numériques sans chemins internes](proofs/alpine-stage-browser-129/browser-receipts.json) SHA-256 `407149ef2a2d277c818236be46847552732aebb9db23c0efc09dbe9449049b0f`.

| Cas | Terrain natif monté | Géométrie totale montée | GPU réellement soumis | Textures / images réelles | Carnet |
|---|---:|---:|---:|---:|---|
| Dent 42 portrait, vraie approche neige | 3201 sommets, 6320 tris | 6 meshes, 9280 tris | 5 draw calls, 8884 tris | 1/1 | byte exact |
| Massif 317 premier HTTP 503 (toile) | 0 | 0 | 0 | 0/0 | byte exact |
| Massif 317 retry réel, vrai camp payé historique | 54 tiles, 14718 sommets, 24628 tris | 83 meshes, 43998 tris | 23 draw calls, 16749 tris | 7/7 | byte exact |

La requête toit réelle initiale `/art/abri-alpin-m3-prospectif/AbriAlpinM3.glb` est refusée par HTTP 503 : six familles obligatoires, cinq décodées `blender` et toit `indisponible`, stage absolument absent (0 meshes/canvas unique, WebGL intact, carnet exact). Clic du vrai bouton diagnostic « Réessayer les modèles » lance la requête distincte `...?alpineAttempt=2`, chargement GLTF réellement décodé dans Chrome et toutes les familles obligatoires `blender`. 29 unités authored réellement présentes (Dent, trois refuges Massif, balise, actifs/épuisés Combe, vraie toile/armature/4 appuis/foyer). Un seul canvas/WebGL du diagnostic ; aucune erreur page et aucun owner de jeu. Aucun joueur/canot n'est créé ou installé.

## Captures originales inspectées visuellement

**Dent 42, 540×900 portrait** — [PNG original](proofs/alpine-stage-browser-129/dent-42.png), 113384 octets SHA-256 `8eef1de8176f2bf5328fddf10bc8adf98f437f8eeaf050325910fd59eca82b62`.
Le vrai refuge Blender (bois, assises de pierre et couverture) est lisible sur le sommet neigeux et le relief natif. La caméra diagnostique place le refuge assez petit et le ciel très présent ; l'amer et les autres objets éloignés sont montés mais pas nécessairement dans le viewport. Les pixels ne prouvent pas à eux seuls les contacts bas : le relevé natif précédent les a mesurés.

**Massif 317, 1100×760 desktop** — [PNG original](proofs/alpine-stage-browser-129/massif-317-camp.png), 189281 octets SHA-256 `bac5241e0c7566ee2ecb3da8df086d712908f8c9e77a536109c875dc0a74416a`.
La vraie toile de camp texturée et son foyer sont visibles, avec objets Combe éloignés. Terrain authentique mais rendu diagnostique très lisse, délavé, sans contact d'ombre lisible aux pieds ; la caméra large ne rend pas la richesse du terrain ou les landmarks distants clairement. **Ce n'est pas une validation DA/gameplay finale** ni une preuve que le joueur peut réellement accéder à ce monde. Aucun ajout fictif de texture, acteur, relief ou post-traitement aux captures. Pour la prochaine phase le renderer canonique devra apporter caméra de jeu, contrastes/ombres/lecture des pentes, eau et FX neige/foyer, acteur équipé et bateau actuels, sans dupliquer l'owner ou le renderer et sans forcer une ancienne apparence d'équipement.

Commande de reproduction sur cloud uniquement :
```sh
TMPDIR=/chemin/workspace/tmp FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium \
 DUSK_TEST_PORT=49384 PLAYWRIGHT_JSON_OUTPUT_FILE=/chemin/workspace/rapport.json \
 taskset -c 5,6,7,8 npx playwright test -c experiments/alpine-stage-129/playwright.config.ts \
 --workers=1 --retries=0 --trace off --output=/chemin/workspace/captures --reporter=list,json
```

**Conclusion** : vrais GPU/GLB/atlas/terrain et refus-retry du stage statique diagnostique qualifiés. Prochain lot distinct : reparent stable cumul public, hôte/renderer canonique unique, admission réelle depuis owner verrouillé, synchronisation dynamique sans recalcul/codec chaque RAF, vraie UI/consentement, vraies missions/routes 42/317 et preuve de présentation équipée du joueur. Rien n'est encore activé publiquement.
