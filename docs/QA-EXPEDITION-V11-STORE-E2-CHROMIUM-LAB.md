# E2 — recette Chromium réellement exécutée (LAB)

Le lot préparé E2 **0a68c41a759904a1fdff539972472ac23dfa5655**, tree **acbbe068cb978076d9976b8d070947e067f7d35d** a été exécuté dans le cloud le 23/12/2026 vers 07:51–07:52 Europe/Paris. Les blobs de chaque fichier du runner/lab et les fichiers source/tests modifiés correspondent au commit E2 avant scellement de cette preuve. Playwright 1.66.1, Node 24.24.0, vrai Chromium cloud préparé, un seul worker, aucun retry, aucun changement des assertions. Pas d'ordinateur utilisateur.

Commande exécutée depuis le checkout E2 (variables d'emplacement du Chromium cloud préparé) :
```sh
FONTCONFIG_PATH=/etc/fonts LD_LIBRARY_PATH=/tmp/dusk-chromium-npm/native:/tmp/dusk-chromium-npm/native/lib CHROMIUM_PATH=/tmp/dusk-chromium-npm/native/chromium npm exec -- playwright test --config experiments/expedition-v11-store-e2/playwright.config.ts
```

**4/4 réussis, 0 échec/skip/retry, exit code 0, total 5,5 s** :
- 1,1 s : consentement, modification du secours détectée, refus avant insertion, choix réel du secours, coûts exacts, sauvegarde et reload, originaux inchangés.
- 773 ms : deux vrais onglets du même contexte, un seul écrivain gagne, deuxième refusé, secours et originaux intacts.
- 601 ms : vrai transaction IndexedDB abort après put (rollback byte exact), deux branches scellées distinctes de même révision, substitution avant première lecture puis avant CAS, refus et paire concurrente intacte.
- 1,1 s : vrai téléchargement fichier, abort import après insert dans contexte distinct, import explicitement consenti, export de nouveau au même octet, persistance reload, ancien lecteur testé v11/v11 et chaque orientation v11/ancien : refus reprise/rotation et octets intacts.

Log brut : `experiments/expedition-v11-store-e2/proof/chromium-20261223.log`, SHA256 **8a8dc753ed4f70955e393cdac792eac17cdbb09d85ea26f9a489ca468993d1c4**. Le runner indique passed et failedTests vide (last-run.json conservé). Aucun correctif suite à ce passage ; preuve native préalable 627/627, typecheck source/UI et build verts.

Verdict : GO qualification **du laboratoire isolé Moulin/v11**, pas de migration utilisateur ou de déploiement. L'original est un snapshot synthétique explicite ; les DB distinctes ne partagent toujours pas de transaction. Pas encore de branchage dans le menu/jeu public, pas de test sur un carnet utilisateur, quota/exhaustion stockage et fermeture brutale à la frontière de commit non testés, Dent/Massif non intégrés. Garder la recette dédiée et la rejouer sur intégration cumulative après revue indépendante. Le créneau Chromium a été libéré dès fin des 4 tests, avant scellement de la preuve.
