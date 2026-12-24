# J3 UI — recette indépendante exacte 3fe8328 : RED de navigation

Source GitHub exacte `3fe8328a71aba5faf8c3df7ed86c36ced5fda14f`, arbre `dff78a345395f0e0221e3e56a9d535fa1a6e3d12`, parents 8a26f13e et 597b44a. Archive codeload du SHA isolée (tar SHA256 `6df49b4559ea435f82d1debd5191bd43ff7c02ce4d60bc0ad8816f7e5e2ab98c`), build TypeScript/Vite réussi, GLB J3 SHA256 `be4dc4f9b48359797adf00367c7575ed8152f319c1200902ad890e2cc9471fa5`. Cloud Dot exclusivement ; Chromium 158.0.8127.0 / Playwright 1.66.1, SwiftShader, premier test PC 1280×720. Le harnais paie J2+rampe par méthodes natives avant boot du carnet synthétique ; J3 ensuite réellement sélectionné et payé via UI. Aucun setter d'état, d'horloge ou de position après boot. Lecture du carnet après événement pagehide comme dans le test source. Aucun changement code/tests.

Commande :

```
FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp CHROMIUM_PATH=/tmp/chromium npm exec -- playwright test tests/construction-j3-ui.spec.ts --workers=1 --retries=0 --forbid-only --max-failures=1 --reporter=list,json
```

**0/1 premier cas exécuté, RED après 56,8 s**, 4 autres cas non exécutés (arrêt premier échec, 0 retry), stats JSON expected 0, unexpected 1, skipped 4, flaky 0, duration 61,852s. Le résultat ne qualifie ni 320 ni 844 ni les tests panne/retry/clavier. Pas de verdict d'ascension, reprise haute, blocage dépendance ou remboursement par interface.

## Ce qui a réellement passé avant le RED

- Sélection réelle de l'extension du parent, vrais deux packs, preview key/parent/frame validés, ghost centré exposé. Capture [j3-ghost-real.png](proofs/j3-ui-3fe-independent-24dec/j3-ghost-real.png) originale.
- Annulation et retour vrai J2 4|1|1, état kit/stock/matériaux inchangé, deuxième sélection et **paiement UI réel**. Kit pose-1 + extension pose-2, 8|2|1, noms/poses réellement montés égaux au ghost, stamp J3 exact, stock après 83 bois, 94 pierres, 20 fibres, 17 cordes, 16 planches (avant extension 90 / 97 / 20 / 18 / 18), voir lignes de trace 311 puis 506.
- PC screenshot : raccord parent opaque et enfant cyan visuellement jointifs, pas de traversée du ghost par un ancien rail transversal apparent. Ghost x546,50–613,29 y218,24–423,89, centre hit-test vrai scene. Le grand catalogue droit recouvre cependant partiellement le HUD des ressources/vie : panel x955–1265 y14–706, HUD x15–1213 y14–86. Prix et bouton restent lisibles, mais réserve UX PC à examiner. Aucun portrait exécuté, donc aucun constat du nouveau ghost/toasts 320 ici.

## Cause précise constatée dans la trace

L'échec ligne 47 (`expect(Math.abs((await rel())[k]-target)).toBeLessThan(.22)`) sur l'appel ligne73 **premier axe z vers -2,75**, non l'axe x, qui n'a jamais été exécuté. Reçu 1,0716666666666725. Pose parent (-18,5 ; 7,5 ; a=0), joueur x absolu -17,15 (local +1,35) constant. Départ z8,25 (local +0,75), angle π. Ce chemin est à côté du kit : J2 half .75, rampHalf .55, toe -2,25 ; pas de pénétration d'un solide démontrée. L'acteur reste au sol (j2.on absent), HP100, stock payé stable. Extrait exact et filtré [trace-extrait.json](proofs/j3-ui-3fe-independent-24dec/trace-extrait.json), sans carnet brut, 77 événements coordonnées/touchés clavier/stock/kit.

| Lecture pendant/après action | Temps simulé | z local | x local | angle |
|---|---:|---:|---:|---:|
| Départ avant W | 512,3167 | +0,75 | +1,35 | π |
| W, lecture pendant touche maintenue | 513,3000 | -2,7750 | +1,35 | π |
| Lecture après keyup | 513,7500 | -3,7933 | +1,35 | π |
| S, lecture pendant touche maintenue | 514,2000 | -2,6967 | +1,35 | 0 |
| Lecture après keyup | 514,6500 | -1,6783 | +1,35 | 0 |
| Répétition jusqu'au final (18 impulsions) | 529,0500 | -1,6783 | +1,35 | 0 |

Le trajet oscille à chaque inversion : lecture à cible dans la tolérance pendant poll, puis déplacement supplémentaire 1,01833 m (≈4,7m/s ×0,2167s simulée de mouvement), entre lecture et arrêt observé. Ce n'est pas une rotation imprévue ni un blocage du solide. La fonction du harnais lit et attend pendant la touche maintenue avant le keyup. Recommandation test-only : impulsion clavier dans une RPC press avec durée bornée, ou amplitude native tactile plus faible en approche, lire uniquement après relâchement, adapter aux vrais retours de coordonnées, ne pas changer .14/.22 de tolérances, garder plafond d'itérations et contrôles de seam. Ne pas autoriser setter, téléportation ou relâchement d'assertions. Le testeur n'a exécuté aucune deuxième tentative ni correctif.

## Preuves

Image originale non retouchée SHA256 `62a3ae56ef30d31b91b2d27bcac6669ef6c7b44f34051eba2dd85bd1f73f03ce`. [Journal](proofs/j3-ui-3fe-independent-24dec/run-red.log) original SHA256 `16a44472f3f09951c3cee946938031ddb53fd60cafa29cfe55290ce8cc8e6b75` (chemins clones normalisés dans le document publié). Rapport JSON original SHA256 `dc4c0854858e4be05ddc58275b8766c6200f11f471096100cbbd57264a7b00c9`, stats ci-dessus. Trace ZIP brute locale non publiée SHA256 `5105fe1b13b6224e4cd14e1d7e0584a6a42af26d49e893935885cb889096e98c`, extrait filtré réel fourni. 

Verdict borné : sélection/aperçu/paiement/instance vraie J3 testés avec succès côté PC avant l'échec du pilotage harnais ; pas un défaut produit de marche J3 démontré et pas une qualification de l'interface ni du cumul. Aucun déploiement, aucune promotion. Chrome libéré.
