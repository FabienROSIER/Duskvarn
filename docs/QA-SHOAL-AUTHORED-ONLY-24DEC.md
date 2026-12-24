# Durcissement futur — Goulet : objets de décor authentiquement baked, même sans injection

Base isolée d'audit `7d9cde3ce10735c8566e3731b0bf3868c12088c5` (référence .127 `cfe5ab639074b4434c22175d69dc79f113561ca5`), aucun changement de main, déploiement, navigateur ou machine utilisateur. Pas de nouveau modèle : basalt et bent sont des maillages historiques authentiques du fichier Blender Rivage, preuve binaire de l'audit précédent.

## RED → GREEN

Les nouveaux tests `tests/shoal-authored-only.test.ts` dérivent les accessors attendus du vrai `src/assets/rivage.glb` (pas du constructeur testé). [RED](preuves/shoal-authored-only-24dec/red.log) avant toute modification de production : 1/3 passe, identité par défaut échoue (position 54 au lieu de 84 sommets Blender), paire explicite fausse rendait encore Basalte ébréché. Les deux premières tentatives RED avaient été interrompues par consommation mémoire de la présentation d'assertion sur objet complexe; le test a été reformulé en asserts de présence et de hashes, sans code de production modifié avant le RED effectivement constaté.

Correction circonscrite à `src/shoal-visual.ts`:
- retrait des deux générateurs de forme procédurale basaltSliver / bentTuft ;
- référence baked privée créée une seule fois en CPU au premier appel de visite, jamais montée/visible ni exposée ;
- argument omis : deux clones par vue de véritables géométries authored, indépendants et disposables par le propriétaire de la vue ;
- argument explicite : vérification exacte des octets position/normal/color/index, métadonnées, type, nombre d'éléments, normalisation et constructeur d'array. Les deux meshes authentiques, y compris géométrie copiée bit-à-bit, sont conservés **par identité**, sans réallocation ou clone de géométrie par instance. Validation de paire seulement lors de la création de vue, pas par frame ni par objet. Une paire incomplète, fausse ou modifiée sur un seul sommet rend **aucun des deux décor** : relief réel et éventuel calcaire conservent leur présence. Ceci n'ajoute ni collision ni volume invisible (les lots étaient déjà décoratifs, raycast désactivé).
- production existante `render.ts` continue à injecter le même duo baked synchrone. Aucun changement de placement, seed, teint, nombre d'instances, collision, relief, détachement calcaire, stockage ni état du jeu.
- README Rivage clarifie la différence entre références de captures historiques et preuve prospective originale, met à jour le secours obsolète. Aucun ancien renforts ni test historique supprimé.

[GREEN final](preuves/shoal-authored-only-24dec/green.log) : 4/4, y compris identité de références réellement empruntées et défaut non empoisonnable par une autre vue. [Historique ciblé](preuves/shoal-authored-only-24dec/historic.log) : 41/41 avant refactor du cache ; assertions de terrain historiques inchangées et retestées dans la suite finale.

## Vérification cloud finale

- `node --max-old-space-size=512 --experimental-strip-types --test-concurrency=2 --test tests/*.test.ts` : [798/798](preuves/shoal-authored-only-24dec/native.log), zéro échec, skip ou TODO. C'est la même batterie que npm test, avec concurrence limitée au cloud.
- `npm run typecheck` : [PASS](preuves/shoal-authored-only-24dec/typecheck.log).
- `npm run build` : [PASS](preuves/shoal-authored-only-24dec/build.log). Avertissements npm déjà présents (config http-proxy) et Vite bundle principal >500k ; aucun échec.
- Node 24.24.0, dépendances cloud réutilisées après comparaison du verrou exact. Aucun changement de package/lock/version, aucune exécution locale utilisateur.
- [SHA256 des preuves](preuves/shoal-authored-only-24dec/SHA256SUMS.txt). Le journal RED normalise seulement le chemin absolu de workspace (repo/), aucune donnée privée ou carnet utilisateur.

Aucune mesure WebGL, QA navigateur, recette tactile ou test d'appareil physique n'est revendiqué dans ce lot CPU. Aucune intégration de production.
