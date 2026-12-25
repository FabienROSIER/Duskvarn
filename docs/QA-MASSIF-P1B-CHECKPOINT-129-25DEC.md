# Dent / Massif P1b – consentement et checkpoint canonique (LAB pur)

25 décembre 2026. Parent exact P0/P1a `0b69172fc578a8b54d2f0acec5d7e9eb2b033d9b` arbre `917ea75aaaacc1ba45c37307eda405eb5a8800a4`. Aucun changement de main, renderer, accueil, routes, modèles, menu, version ou scheduler. Le vrai hôte canonique reste à brancher en P1c; **une copie `ready` n'est pas un owner monté**.

## Contrat et protection

- Offre pure seulement si la vraie passe nord `nativeDentPassage` du moteur est admissible, sans écrire ni figer; refus/annulation avant consentement n'entraînent aucune écriture. Un ticket actif par coordinateur, état one-shot, identité `{epoch, slotId, sessionRef, writerRef}`. Aucun deuxième appel concurrent ni epoch plus récente admissible.
- Au consentement explicite : l'hôte injecté doit geler le vrai owner avant toute lecture/écriture; le coordinateur confirme même identité et paire, sélection principale `readCarnet`, `canRotate`, ni future, protectrice, divergente ni corrompue; writer non stale. La graine, le temps monotone et les acquis Cloche/craie/ferrage du live doivent rester compatibles avec le vrai source, **sans traiter les constructions démontables comme acquis monotones**. La sérialisation prospective live est validée en lecture seule avant checkpoint.
- `slotWriter.ackGeneration()` est uniquement transitoire et augmente lors d'une vraie réussite d'écriture ou no-op. Aucun changement de règle de rotation, d'écritures, de format, de valeur ou de cadence ordinaire. Le checkpoint fourni par l'hôte doit être invoqué exactement une fois avec le verrou et produire un ACK +1 frais, deux octets toujours exacts, live exact pré/post (pas de progression furtive de l'owner). P0 conserve ensuite ses gardes existants. `checkpointAttempted` distingue la tentative de `checkpointed` (ACK attesté).
- En cas d'échec partiel `setItem` normal (secours écrit, principal refusé), aucune réparation ni rollback fictif, ni copie. Le gel reste tenu. Un échec avant écriture peut dégeler seulement si **source paire + live** restent exacts et owner courant, jamais après release. Annulation/échec modèle et tuple périmé pendant un await déclenchent les gardes P0; aucune reprise d'un autre owner. Une création durable mais invalidée retourne `created`, conservée et non montée, distinguée de `refused`. Release même refusé maintient le gel jusqu'à résolution explicite du vrai hôte.
- La limite de 3 origines et l'unicité id/origine du dépôt natif restent exactes; aucune suppression d'un autre lot. Une transaction SQLite de test qui abort l'insert n'annule pas le checkpoint localStorage déjà accepté (deux domaines indépendants, pas d'atomicité fictive entre eux).

## Causal RED → GREEN

Le runner initial donnait 0/10 faute du compteur et coordinateur, journal brut SHA256 `027d6ad1cd5f72ca8d98bdb5e9580e1e37d211aa59b9d6ba4808b152ce6e5786`. Des tests supplémentaires ont ensuite montré de vrais défauts :

1. Une session live perdant Cloche pouvait checkpoint avant que P0 refuse le secours devenu protégé; RED 11/12, SHA `723d41534fbd5c18e6a209014a4ba4805d1612435fe6decacdc7c38d36470fc0`. Rejet en amont et comptage explicite de la tentative (RED combiné 10/12, SHA `26a78c6e4c595c2d14bcdbfe7015851f4e78d72c42f393def900f7b56b8145b3`).
2. Un live codec invalide (stock > limite) pouvait commencer le checkpoint; un hôte simulant un faux gel et avançant réellement le pas natif pendant le checkpoint pouvait obtenir `ready`. RED 12/14, SHA `f4445fa0e610fd06c10d7a180c68284a8a1e13b069ed0969fc229148a0f257a2`. Validation prospective et equality live pré/post.
3. Après l'ACK, une mutation native pendant l'attente de modèle faisait correctement refuser P0 mais laissait à tort dégeler le live si les deux octets disques étaient restés exacts. RED 15/16 constaté; test réel du cas `live` ajouté, désormais le dégel requiert aussi la sérialisation live avant/après exacte. Aucun test antérieur retiré ou assertion affaiblie.

## Qualification exacte

- **32/32 ciblés** (5,692763 s), dont 16 nouveaux groupes de tests P1b, 6 writer historiques et 10 P0. Vraie passe atteinte par navigation/step du moteur depuis le mouillage du Goulet, sans setter de trajet. Trois slots éprouvés avec rotation ordinaire réelle en stockage mémoire contrôlé, no-op ACK, faux ACK ancien et double checkpoint. SQL en mémoire avec vraie contrainte UNIQUE et BEGIN/COMMIT/ROLLBACK, cas annulation avant/après création durable, release et modèle refusé, changement de paire/owner/live, source non qualifiée. Les spies de simulation/autosave sont **du test du contrat injecté**, pas des preuves que `main.ts` est déjà gelé. [focused.log](proofs/massif-p1b-129/focused.log), SHA256 `05ee30ee9938d47193c5af7dc22a98ef73f84190cd5d0126b3ae2e6950f95cbf`.
- **1009/1009 natifs** suite complète finale 145766,230388 ms, 0 échec/skip/cancel. [native-full.log](proofs/massif-p1b-129/native-full.log) SHA256 `3e31af6aa94fdca028721aa5a0b46bc9420dad1811744c797aaae2dba463117c`.
- 60/60 CI (31+22+7), TypeScript et Vite compilent. Build log SHA256 `6239ab062e77d873d60b70c18e1803af9ccf7a3838c95ba3320b5e97f9b800ec`. Liste Playwright seule : 612 IDs / 197 fichiers, ensemble exact comparé au parent; aucun navigateur exécuté. SHA256 inventaire brut `5563bcad4f9d6a2f0f38f2115f1383a54047854c19703ed27f5e2101ea7d9115`.
- Relance de la preuve vrai lecteur indépendant .129 (`docs/proofs/massif-129-reprise/old-reader.mjs`): 36/36 permutations 3 slots × 4 wrappers × 3 ordres, zéro écriture, sortie intégralement `cmp` identique au parent, SHA256 `d190300f216b36b90544c19f99f36b0dc4bf89771059937b990f9e7a2c095e07`.

```
node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts
python3 scripts/ci/test_pilot.py && python3 scripts/ci/test_promote.py && python3 scripts/ci/test_planner.py
npm run build
npx playwright test --list --forbid-only --reporter=json
node --experimental-strip-types docs/proofs/massif-129-reprise/old-reader.mjs /chemin/source-public-129-exact
```

## Restant réel

Le verrou de P1b dépend du contrat hôte injecté. Il reste à protéger la vraie entrée canonique P1c (frame, écritures, pagehide/visible, handlers, import, slots, restauration async), puis à reparent les modèles/scene et à revalider leur présence au moment d'installer un owner. `ensureModels` reste un callback préparatoire, aucun modèle ou montage réel revendiqué; la future installation doit encore recontrôler le reçu modèle et la paire durable. Les navigateurs natifs et l'accessibilité du monde neige ne sont pas qualifiés sur cette source. Aucun effet public.
