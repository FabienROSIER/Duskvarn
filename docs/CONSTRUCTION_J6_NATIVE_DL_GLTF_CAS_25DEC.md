# J6 LAB — vrai bridge GLB D/L vers CAS natif lecture seule (25 décembre)

Source `b12cfc482e4f02938c3f718e6ad0cb44c75eda23`, arbre `69ce6fa2bc7d659ab8cadb688cd75151e9dd4678` recalculé localement sur la copie exécutée, parent union exacte `d09d9fd77909b607f73edae74b495ac75f151c34`. Trois ajouts seuls: module `src/construction-j6-native-cas-dl-lab.ts` blob 5f9498ce51e7d859813e3da79e00def6f31ac299; tests blob28d22e1447d12571eb3f570edc5e756ae0f88047; plan e694ae606e44d2731dcaffc9ae0d86ace10ae673. Aucun moteur/loader/codec/main/render/art modifié.

## Contrat et preuves réelles
- Factory LAB `createJ6NativeDLReadOnlyLab(stage)` encapsule les ports CAS; ni flag ready, ni faux reçu ni art substitut fourni par appelant. Chargement réel Three `loadJ6DLBytes`, taille/SHA du GLB auteur D/L (312380B e4f450…); copie bytes avant await, reçu issu du pack effectivement accepté. Sans chargement **ou** sans représentation explicite montée, aperçu refusé. GLTFLoader vrai avec 13 meshes source, atlas PNG incorporé hash/dimensions vérifié par shim CPU, pas de pixels GPU/Chromium revendiqués.
- Premier D/L depuis `readJ6NativeLabSnapshot` et vraie `previewAuthority` géométrie complète, coût/ID/ref/pose natifs, projection vraie uniquement dans stage LAB explicite. Root authentique D/L (dalle/landing/caps/P28), matériau/UV/texture source partagé, pose/ref/datum et propriétaire exact, pas de B/H ou ajout/retrait admis. Comparer intent sémantique, toute plan/units dérivés et coût/IDs du ticket natif avec présentation sélectionnée; registre vérifie stage/pose/plan/mesh/material via vrai `mountedJ6DLProjection`, native epoch et carnet + faits complets, génération. Reçu autorise seulement le résultat **candidat pur**, jamais débit State; après geste root propre détachée, frères de stage intacts.
- Tests indépendants: vrai D et L avec devis natif concordant, pose alternative et L réellement valides mais refus avec D montée, clone byte-identique / replacement owner rejetés, root déplacée ou invisible, stamp falsifié, stage scale, geometry/material remplacés mêmes formes, detach/readd root et child dernier à ordre égal invalident. Vrai dépôt/retrait natif A→B→A et step(0) refusent époque, re-présentation réelle nécessaire. Mauvais reload libère ancien pack/refuse, copie bytes vraie réussit même mutation du buffer appelant après appel. Retard décodage bitmap réel GLTF: plus récent conserve pack et ticket, tardif dispose une fois; dispose pending ferme le tardif et refuse futur load, aucune duplication.
- Deux RED supplémentaires observés dans la séquence réelle Three: childadded réentrant créait une nouvelle sélection mais l'ancienne racine extérieure était encore certifiable/attachée; childremoved lors bind pouvait écraser owner plus récent. Premier diagnostic d'objet volumineux interrompu sans assertion formée, test booléen équivalent RED false!=true et true!=false explicitement observés; correction génération avant événement, arrêt si plus jeune, retire uniquement sa propre racine. GREEN mêmes cas, aucune racine orpheline, nouveau devis/owner valide, octets State identiques.

## Limites honnêtes

Aucune image réellement rendue/texture décodée GPU. `mountedJ6DLProjection` vérifie les identités de géométries/attributs/matériaux/texture et matrices, pas toutes mutations de contenu **dans le même objet**; prochain petit lot séparé prévoit copie immutable des buffers/valeurs au chargement et vérification seulement aux bornes CAS, sans boucle frame. Évènements explicites de présentation/scene révoquent génération; ABA transitoire non hooké de propriétés modifiées directement peut rester invisible, comme la limite native documentée. La physique J6, transport local, B/H, toute activation/pose/écriture native payée restent séparés.

## Qualification

RED module absent, 6/6 premier GREEN; deux nouveaux RED réentrance puis **8/8** GREEN, 17/17 combinés avec les deux chargeurs historiques. Full strict TAP/concurrency1 CPU0 **1210/1210**, 0 fail/skip/cancel, 220903.778 ms (1202 +8). CI 60/60, TS strict, Vite build exit0, **83/83 fichiers dist bit-identiques** à l'union; ancien lecteur exact quatre blobs .131 v6–9, seize permutations raw/backup, zéro écriture, preuve bit-identique à P1c. TMPDIR workspace. Aucun Chrome/main/version/PR.

| sortie | SHA256 |
|---|---|
| RED module absent | 881d376bd77059a41db8a76083255e78e6086da399b3b00d7fce531533306959 |
| premier 6/6 | 5a7b584dbaac697bf441399a2d223414a9446617701aee0fc301afcd9d2977cb |
| RED réentrant add | da283023c922c3af8fa02e8638a570ad334521053ccaac6653a3b0ff51adc7c4 |
| RED réentrant remove | e48af791283f8bc2838079610cd0f21f338e5f095fd08850bd2f4ad62b2f76ad |
| GREEN8 | 89a52f038eda9ecda001b8b02dce74f19454ffcb9fcf29234a72df374ea91659 |
| combinés17 | 8f5d254d66deed20eee670147f86390042353ed0c307266cc04f34f62e3103c1 |
| full | ed2c8f959d6d4e0b3663b9161b1059bff84e42fcf5dfc6039e660ebfb440ea2d |
| CI | 2562c957a9469b1fdb34a7b6ecf8a9ba9d86862fad9e0e47df4659a44b8d40b2 |
| TS | 459b5d10b23a18fa007fb51b8dd1281a38ed33a47d9642af476a41cbf529a820 |
| Vite | 701ff4503e5fe7fb0294681be1c07b97dc32af635105fc440a323e34ea43141a |
| ancien lecteur | 930437e1d9ff79294ba3ee3361b4d8d469d47a030cea7b49f10e6e56a355819f |
