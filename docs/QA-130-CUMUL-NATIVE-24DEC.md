# Cumul prospectif .130 — qualification CPU sur base .129 corrigée (LAB)

Source testée : commit distant `7bda70f98c1ce9b3ed1afe9b2578b0702a933bf2`, arbre `2804dac5c62766a7eb5aed2b9f67e385f963d10f`, parent unique `ec2c4b1e0ec9603bf5320064380f76510fee16de` (arbre `95dcfa9bcf91431ca6890a7f18bab598cb69e305`). Checkout local de test arbre identique (commit local 6b9c3eefa41768bae2cecf3bdb0feaa3a30e54ce). Réapplication du delta exact `64acf66a7b5ab596c239716fa05064c0ba99205d` à `dcbb4b6e5569409da1ff2deabd9d1e897e620d97` : 42 chemins, blobs tous égaux à ce dernier; 8 chemins du correctif ec2c, tous conservés et disjoints. Aucun conflit, diff --check vert. Aucune modification des dépendances, de la version (.129 demeure), de CI, de PR, de main ou de publication.

Lots hérités et preuves d'origine (non requalifiées en navigateur dans le cumul) : [décor Goulet sans fallback](LAB-GOULET-AUTHORED-ONLY-REPARENT-130-24DEC.md), [avis passif adaptatif](LAB-PASSIVE-NOTICE-PORTRAIT-WRAP-130-24DEC.md), [appuis héros réels en rampe](LAB-HEROS-RAMPE-APPUIS-130-24DEC.md). Le seul chemin commun entre les lots était src/render.ts : deux hunks appui (import + supportHeight à hero.update) et deux hunks avis (passiveNoticeBounds + export), disjoints. Toutes les autres preuves et blobs d'origine sont inchangés.

## Exécution cloud

Session shell 56543 exit 0, CPU 5–8 réservés par taskset. Commandes séquentielles `npm test`, `python -m unittest discover -s scripts/ci`, `npm run build` (typecheck puis Vite), `npx --no-install playwright test --list`. Résultats réellement obtenus :

- **994/994** tests natifs, durée 57570.387304 ms, aucune annulation, skip ni todo.
- **60/60** tests CI unitaires, 5.253 s.
- TypeScript et build verts; Vite 914 ms, avertissement historique chunk >500 kB; bundle index-zJsLAJo8.js 2005.64 kB / gzip 568.49 kB. Aucune mesure FPS.
- Inventaire **615 scénarios / 198 fichiers**. Comparaison multiset normalisée par fichier et titre complet (ignorer ligne/colonne) avec la liste validée .129 64acf : 612/612 conservés, 0 perdu, 3 ajoutés, tous dans passive-notice-placement.spec.ts (reprise J3 320×480, aperçu/refus 1280×720 et 844×390). Les quatre fichiers de tests corrigés ec2c ne modifient aucune déclaration test/describe. SHA256 liste normalisée triée .129 c35bc067b9fa2f364b627d533e8a3643dadc85b6480d07a0d020d93b9aeeef78, cumul c596fc2e5d7d018e3c3205417f8c8d459a0e8cdab231778a1fa00ccb70bbcd4f.

Empreintes SHA256 des sorties brutes locales, non publiées (résumé uniquement) :
- natifs : 378894c8ba6e2dfde3bdfb67c550c70a074e2bf5307d05b9f492dc03d17dea5c
- CI : 8b3a9e801d9b5972f7602460f05a3c09131d1b34480b9de0fcb4569f1de4326e
- build : 9af689625ce85a0d22b073d5082c9de9429621de5b013930df3a85ebc7265015
- list : 795b4558bb4dcbcde9b0fcb9a8e40d517f68f876038ca26d7992180fffd12ab9

**Limite** : aucune exécution navigateur sur le cumul, inventaire seul n'est pas un verdict des 615 scénarios. Qualification ciblée cumulative navigateur à allouer séparément; pas de déclaration de jouabilité exhaustive et pas de version publiée. Aucun lot J6/FND, ouverture/fenêtre, autre art ni automatisation supplémentaire inclus.
