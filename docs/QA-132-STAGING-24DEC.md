# .132 — préparation de version exclusivement LAB, 24 décembre

Source cumulative II/I qualifiée dans les parcours ciblés : `d2f038c249ff7e28dc02fb4cd61d0666b30ba54d` (runtime audité exact b2cf). Parent de preuve `d633380d81a6964676aee563451ca245cc150225`, arbre `31db8beeb24f23a2ac7919d9fc67c8d471086ca5`. Staging version **`59c9b2152edd2763e6cf27b20489b9ec29248ff4`**, arbre `665c3baac0e7c59df4a539cf63eae6093516b9a1`. Diff exact vers le parent : cinq chemins uniquement, package.json, package-lock.json (version 0.1.132), CHANGELOG.md, ROADMAP.md, TODOLIST.md (sections françaises de préparation, historiques conservés). Aucun changement gameplay, rendu, modèle, code de tests, CI, dépendance, PR ou publication.

## Preuves héritées et vérification de version

- Runtime cumul audité : **1121/1121 natifs**, **60/60 CI**, vrai ancien lecteur I .131 4/4 identités et 8 ordres primaire/secours avec octets préservés. [Preuve CPU](QA-FENETRE-II-INDEPENDANCE-I-FULL-24DEC.md). [Recette Chromium réelle ciblée](QA-FENETRE-II-CUMUL-BROWSER-24DEC.md) **14/14 distincts**, II9 et I5 historiques, zéro retry/fail/skip/flaky. Aucune recette intégrale 629 revendiquée.
- Version seule test de release **1/1**, 292.183 ms, sortie 0. Projet TypeScript + Vite sortie 0, Vite 1.69 s, une CPU cloud. Aucun nouveau Chromium à ce jalon.
- Reliste Playwright --list --forbid-only : **629 identités / 200 racines**, aucune identité supprimée ni ajoutée, mêmes métadonnées reporter (hors ligne/colonne du test II issue du delta QA déjà qualifié), comparaison canonique `388a4607e7c5b42fa47dd056fe27318d82782f97ded3938d53926a9283760464`.

### Octets réellement construits

86 chemins identiques au [manifeste du runtime déjá qualifié](proofs/qa-window-ii-model-independence-full-24dec/dist-manifest.json). **85/86 SHA identiques** ; l'unique différence est `index.html` et son texte exact est l'ancien texte avec l'unique occurrence `v0.1.131` remplacée par `v0.1.132`.

- Ancien manifeste canonique : `4a027fae15aed07796ca5aa268fc191453b983a6c63970e2cb9cf7014514e7bd`.
- Nouveau [manifeste complet construit](proofs/qa-132-stage-24dec/dist-manifest.json) : SHA-256 compact trié `18569fb0972a30e2ed1b0a252b14c20cada90b08fc2dbe8b9edd93e169ec16a0`.
- index.html ancien `c51bb569678984c0db9aefe555a34a709e6a6a00b6705878d03f2077dad37cdb`, nouveau `b58ff01f211386c2e9e1928eb6a141677a4d5a09411f0d4801b30495fd062383`.
- GLB originaux I `2f19a8213053f99e72ac38d6b34413bcfcdaaecd6375eaa0ab301c8f40640252`, II `03af1baf85afb4ab2de7dd95213224f94428aa1c9884b5af94baa7babda31f9d` rigoureusement inchangés.

**NO GO publication** : .132 reste un staging prospectif, sans nouveau runtime ou mécanique dans ce delta. Attendre .131 réellement fusionnée et publiquement vérifiée, reparent exact sur .131, revue et recette intégrale 629 sans fail/skip/flaky, autorisation explicite éventuelle, manifeste et smoke publics. Aucun passage .129/.130/.131/.132 public revendiqué ici hors preuve publique distincte. Pas de J6, Massif ni nouvelle tranche étrangère.
