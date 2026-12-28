# A0 — diagnostic du contrôle natif cumulatif du 28 décembre 2026

## État de la preuve

Base produit exacte : afc869f5f9d6abf4a40f45d12a3ae835ffec85ff. Le contrôle cumulatif 52253074007, job 161588672145, a obtenu 2149/2150 (un échec, aucun ignoré). Assertion dans tests/identified-massif-runtime.test.ts:12:1, scénario payé natif 14138 étapes. La pile pointe vers mountedMassifGate, qui appelle createIdentifiedDentResume.open : le refus model-preparation se produit avant la transition Massif et avant les 30 déplacements testés.

La cause précise de ce premier échec n'était pas instrumentée. Ne pas l'attribuer rétroactivement à une ressource donnée sans preuve.

Le nouveau diagnostic (commit f1722a3f1d65c7b53be795b87dee59e2de1880b8, diagnostic uniquement) a conservé les tests, les véritables modèles, les gardes et tous les délais. Il observe les états natifs, les retours du stage et du host, ainsi que l'armement/expiration du délai du lecteur canonique. Le rig CPU des tests utilise un lecteur canonique avec délai 1000 ms, le stage et le host 12000 ms. En production le lecteur possède son paramétrage propre ; ce test ne mesure pas un temps de rendu navigateur.

## Comparaison causale

Run [52256383880](https://github.com/FabienROSIER/Duskvarn/actions/runs/52256383880).

- Isolé, job 161599402184 : scénario payé original 1/1 vert, 14138 étapes réellement jouées ; héros 46 ms, canot 7 ms, hache 4 ms, stage Dent reçu vrai à 1429 ms, host préparé à 966 ms, modèle vrai, 30 pas/dessins réels. Pas de preuve de rendu GPU dans le rig CPU.
- Quatre fichiers natifs complets concurrentiels (close-resume, revision, runtime et target-commit-paid), job 161599401883 : 24/25 verts, aucun ignoré. Le scénario payé runtime initial passe (128624 ms). L'échec model-preparation migre vers tests/identified-massif-target-commit-paid.test.ts:9:1, qui appelle la même préparation native. Le scénario a véritablement accompli les 14138 étapes.
- Trace exacte de ce nouvel échec : canonical hero 78 ms, boat 11 ms, GLB dent 18 ms, réception stage vrai à 2708 ms ; **canonical asset timeout axe 1789 ms / 1000 ms** ; host negative gear proof null identified-dent-resume à 1818 ms ; réception modèle false à 2731 ms, puis assertion model-preparation. Le refus est conservateur : aucune qualification modèle fictive.
- Aucune limite n'a été augmentée et aucune assertion n'a été remplacée. Le premier déclenchement du workflow de diagnostic a échoué avant tests sur un fichier cgroup v2 absent ; seule la collecte facultative de cette métadonnée a été corrigée.

## Décision proposée

La reproduction dans le même chemin réel démontre un délai de chargement canonique du rig CPU sous la planification concurrente. Le premier échec non instrumenté demeure classé compatible, pas démontré à l'octet près. Aucune régression d'état native ni faute de retour Massif n'est démontrée par ce diagnostic. Ne pas changer le délai de 1000 ms ni les gardes produit, et ne pas utiliser une relance aveugle.

Partitionner le contrôle natif propre : inventaire exact 378 fichiers tests/*.test.ts, total attendu 2150 tests sur ce candidat. Isoler les 14 fichiers qui appellent makeJ6MassifCrossFixture (jobs séquentiels ou isolés par fichier) ; répartir le reste en parties disjointes et exécuter chaque fichier entier, sans filtre de noms, ni retry. Vérifier avant lancement que la concaténation triée des manifestes égale exactement l'inventaire Git et que chaque fichier apparaît une seule fois ; vérifier après exécution que chaque job retourne fail=skip=todo=cancelled=0 et que la somme des tests/pass est 2150. En cas d'autre échec, diagnostiquer la cause, ne pas promouvoir.

Ne pas intégrer les sources instrumentées ni le workflow diagnostic sur LAB. Conserver l'ensemble des journaux Actions et le résultat cumulatif avant toute promotion.
