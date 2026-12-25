# Fenêtre II — chargeur strict LAB (hors .131)

Art approuvé et scellé `33b054439a3bbd0f55f02127f7d1afe87d9e3c75`. Copie runtime GLB **byte-à-byte identique**, SHA-256 `03af1baf85afb4ab2de7dd95213224f94428aa1c9884b5af94baa7babda31f9d` ; blob `f77f25776de4c557cf2718e0705f2682c0668914`. Aucun changement moteur, catalogue, carnet ou version.

- **RED** `1c02aa5e21625cda347af82682f7b4d059cb0119` : 1/27 (preuve octets réelle), 26 échecs attendus contrat absent. 458 ms.
- Premier essai source : 26/27; l'unique échec était le cycle de vie du shim test ImageBitmap Node (global rétabli avant le dispose), corrigé en gardant tous les événements de libération et le contrôle de bitmap fermé. Aucun fallback.
- **GREEN** `8d8b9f1c7aece642df87525c453f7b7609a845fc` : 31/31, aucun skip/échec, 1686.408 ms; TypeScript strict sur source selon les options du tsconfig projet : sortie 0. Le tsconfig projet inclut src seulement (pas de @types/node installé); pas de revendication de compilation TS des tests. Le test réel utilise l'interpréteur Node `--experimental-strip-types`, CPU1–2.

Three GLTFLoader réel parse et charge via URL data l'asset exact. Seul le décodeur bitmap Node est shimé par la lecture réelle des dimensions SOF du JPEG embarqué ; pas de revendication de décodage/affichage Chromium ici.

Le chargeur impose 3 meshes identité nommés (1352/108/108 triangles), matière opaque unique, atlas 768×768, UV/normales/indices et bounds exacts, vraie ouverture vide même triangle de chant, pieds et récepteurs mesurés, boîtes de triangles balayées disjointes sur les deux courses indépendantes, rayons déterministes normaux et obliques ±54,55° des deux côtés. Une mutation de volet troué au joint (mêmes AABB, nombre de triangles et pivot) est refusée; obstacle de course réel, autre scène/animation, transform faux, UV, atlas, couleur non écrite et matériau invisible refusés.

Le moteur ne reçoit que le vrai rig accepté : instances distinctes utilisant géométries/matériau originaux, deux feuilles translatées exactement +.55/−.55 en X ou zéro. Montage possédé vérifié par ID, état, parents, pose locale, matrices locales et monde réelles, trois meshes visibles et identité exacte des ressources, sans substitut. Une matrice périmée reste refusée même avec position déclarée correcte. Clé spécifique II inclut seed, région, ouvrage, ID, X/Z/angle et état ouvert/fermé. Libération idempotente, géométries et atlas partagé libérés une seule fois. Aucun import du chargeur dans le moteur dans ce commit.

Ce résultat n'est ni une validation du jeu ni une preuve du filtre natif de vent ou du rendu navigateur : intégration et tests d'interactions à part.
