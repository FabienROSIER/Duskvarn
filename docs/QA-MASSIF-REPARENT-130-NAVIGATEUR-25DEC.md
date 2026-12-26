# Requalification Chrome reparent Massif .130 – preuves du vrai host et stage

Source requalifiée **exacte** `cda782636ca48cdacd875a90c3d015696507760b`, arbre `bcfe73e2d66bb90cce9fcc74dbf70633919a8839`, branche LAB sur stable publiée `72de5a8…`. Arbre comparé immédiatement avant Chrome, 2090 fichiers exacts ; aucun seuil/test/source changé depuis le [rapport natif .130](QA-MASSIF-REPARENT-130-25DEC.md) (1059 native, 60 CI, 421 parity, 36 anciennes variantes, 615/198 IDs, 46 GLB stables). **Commit documentaire exclusivement**, pas de gameplay alpin activé.

Chrome cloud exclusif sur GO orchestrateur, CPU5–8, worker1, retry0, stop maxfail1, trace off pour disque, TMPDIR workspace, port49383 host puis 49384 stage séquentiellement, aucun Chrome partagé avec union/réserve. **4/4 passés** : host 2/2 26544,440 ms, stage 2/2 4903,254 ms. Aucune erreur, aucun flaky/skip, aucune assertion baissée. Chrome libéré à 10h21 CET pour la suite orchestrée. [Reçus numériques](proofs/massif-reparent-browser-130/browser-receipts.json) SHA-256 `a5da28fdef9c7e186dce5d72d7fd139cfbbbd830a943c34726667120872e2332`. Logs bruts SHA-256 host `728f75eeb3c1d3eee3937c06c81bd90428e743f7dfb078e430a5421567eb8b22`, stage `9175dcb6f9fe5dbd9108851643d95e758ef9407fc76aa624789bbe62d52712bb`. Rapports Playwright bruts `c18fbdc61e2009f8a09e06a95e593916f62e2688457e3a8c593489ff594ee65d` et `a69e2585c7a1ed0bd4981ea212f5731272e7d9836d8713d9c553876a3feec848`.

## Vrai host ordinary .130 (pas d'activation)

Les tests utilisent le véritable index DEV, vrai Continue / cadre RAF / writer / inputs ; source fixture atteinte réellement à la passe du nord par navigation native au préalable, ancienne paire authentique. Aucun setter de pose/récolte. **Transport modèle P1b mock déclaré** dans le host uniquement (le stage vrai GLTF est testé séparément, ne pas confondre). 
   
| Cas | ACK writer | Horloge native | Source / cible | Contextes WebGL / callback game frame |
|---|---|---|---|---|
| Portrait, freeze et reprise après refus modèle | 2→3 unique checkpoint→4 après thaw | freeze 1141.233333333314, reprise 1142.1999999999798 | vraie paire gelée exact, import ordinaire retardé refusé même après thaw, aucune row | 1 / 1 |
| Desktop, second onglet vrai ABA backup | 2→2 | 1140.1999999999816 identique avant/après | vraie paire exacte malgré ABA, owner retiré, 0 row, quarantaine verrouillée | 1 / 1 |

Portrait 12375 ms et desktop 9649 ms. En desktop `sourceFrozen:false` dans le résultat signifie **preuve d'identité owner invalidée**, et non reprise : `status.locked:true/quarantined:true`, t et génération réellement immobiles. Aucun target créé, aucun rollback d'octets. Les anciens trois slots restent contrôlés, sauvegarde et reprise normale .130 fonctionnent hors verrou.

Captures originales réellement inspectées :
- [ordinary-frozen.png](proofs/massif-reparent-browser-130/ordinary-frozen.png) 320×480, 116449 octets, SHA `124f497b786f94c446330f03109543cc17b14be7b4eea2026f935a7407ebfc26`. Vrai canot/Naufragé, HUD et notice passive Continue .130 (« Partie reprise… ») visible, même renderer.
- [ordinary-resumed.png](proofs/massif-reparent-browser-130/ordinary-resumed.png) 320×480, 63861 octets SHA `981163f8d3c62d0365631a5b83ec67d8bbaba05854494c12450090a291c85248`. Vraie Pause ordinary et carnet 1. Capture byte-identique .129 précédente, **nouveau test réexécuté**, pas simplement archive recopiée.
- [ordinary-quarantine.png](proofs/massif-reparent-browser-130/ordinary-quarantine.png) 1280×720, 337256 octets SHA `6248765e43c885a4ea7c6f9460e2d22e8f388b198df5aca663d653ac752088a2`. Vrai actor et canot en mer, warning historique « ouvre Pause pour la conserver » alors que gate est quarantiné. **Limite UI connue** : la prochaine UI consentement/quarantaine devra donner une vraie recovery/export/titre explicite, pas promettre Pause utilisable lorsqu'elle est gelée. Ne pas activer publiquement avant cela.

## Stage statique alpin réel, même .130 reparent

Dent 42 1087 ms, vraie approche neige/refuge, 3201 sommets/6320 tris terrain, 9280 tris montés, 8884 soumis GPU, 5 draw calls, 1 texture réellement décodée ImageBitmap, un canvas, carnet byte exact.
   
Massif317 vrai camp payé historique 1834 ms : panne HTTP 503 du vrai GLB toit → `toit:indisponible`, 0 meshes/0 draw/carnet exact ; vrai clic « Réessayer les modèles », requête distincte `...?alpineAttempt=2` et véritable GLTFLoader/atlas, 83 meshes/54 tiles/14718 sommets et 24628 tris terrain, 43998 tris montés, 16749 soumis GPU, 23 draws, 7 textures/ImageBitmap réelles, un canvas, carnet exact. Pas de shim ni proxy modèle. Ces deux résultats sont réellement requalifiés sur .130, captures byte-identiques aux originales .129 car stage et fixtures identiques :
- [Dent 42 PNG](proofs/massif-reparent-browser-130/dent-42.png) SHA `8eef1de8176f2bf5328fddf10bc8adf98f437f8eeaf050325910fd59eca82b62`.
- [Massif 317 camp PNG](proofs/massif-reparent-browser-130/massif-317-camp.png) SHA `bac5241e0c7566ee2ecb3da8df086d712908f8c9e77a536109c875dc0a74416a`.

**Limite témoin vraiment inspectée** : diagnostic statique refuge neige lisible, cam large Massif et matériau relief lisse/terne et pieds peu lisibles sans ombre/contact/caméra réelle, pas validation DA finale. Pas d'owner expédition, acteur/canot dans ces deux stages, pas de nouveau trajet jouable. Prochain raccord DEV only est distinct, plan prospectif `2c38a10a69139d06864b89d4e290c5bbc36a0edf` ; owner/row/admission vrai, sync dynamique, renderer unique, gear/mission, vrai consentement et recovery, tests réels UI 42/317 et reparent cumul exact. Aucune activation publique ni fusion.
