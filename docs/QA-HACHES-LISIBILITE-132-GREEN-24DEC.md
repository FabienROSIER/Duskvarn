# Lot haches lisibles intégré sur futur cumul .132 — source LAB
Source GREEN **75b1b3f272d6ff9f8bed00290eeee21b5109ac0f**, arbre **6611993afe7390eee9032b3f1237e3c1a03fab72**, parent RED e1f871efda9e585bfe41ac4bc9b2891c5ed9e503 tree12ed6a7505eecdc7d898c4105c45d7213b3faabf, lui-même sur .132 proof exact94526c72f1d3e14de3d673cd40b00cd4ac92438d. Version reste 0.1.132 dans ce LAB, aucune annonce publique, aucune PR/main, pas de changement CI.

## Provenance et delta vérifié
- Planche originale 06d1303cf612c9b8f3d833ed611e8f160b8eab68 avant fabrication ; [lot art a5e14fb exact](../art/heros-lisibilite/README.md) : dossier intégral réimporté par SHA de blobs sans modifier les modèles, HerosLisibilite.blend blob555525d96267b98dd0334378e37cc933d92bf74d ; atlas blob4d51d12d75939d6a93bb0c28e0d6a4c3468db87f ; vrai GLB blob46165ad37f11b8b34a4670f5b6a57167e8689664 SHA256 4290d103d8a65c65ec45aa2715087a2899487dac7b84e2ef320f1c4c47de9e07, 191 344 octets. Pic/Veste géométrie et UV normalisées inchangées, manches et ancres authentiques. Ancien pack 0443b41d0e9592dfb153cbada1c74e71ad6b07b1b4bfa8d1e6684a755ff1b914 gardé comme référence native refusée, jamais demandé par le renderer futur.
- Contrat exact et URL de 3a543, sans revenir à son ancien héros. Delta source runtime deux lignes précisément : `src/hero-upgrade-native.ts` constantes Hache1 278 et Hache2 324 triangles, six bornes exactes, Pic/Veste intactes ; `src/heros-blender.ts` seul URL. Pas d'assouplissement validator, pas de nouvelle géométrie ou proxy, appuis et poses J2/J3 .130 intacts, fenêtre I/II, main, render, monde, mission, coût, sauvegarde, CI et fichiers version inchangés. Tous les autres GLB source intactes.
- [Preuve ancienne 3a543, 4 vrais parcours](QA-HEROS-LISIBILITE-3A543-24DEC.md) importée avec ses cinq captures et [audit be9858](QA-EQUIPEMENTS-131-132-24DEC.md) avec planche/mesures, distingués de la qualification présente. Pas un A/B gameplay à cadrage apparié actuel. Aucune promesse de lisibilité absolue, de performance ou de FPS.
- Tests de transport historique Pic/Cape distincts, pas modifiés ici. Nouveau pack indisponible : vrais équipements de base provisoires si présents, pas création de modèle de secours. Le statut d'asset amélioré et les barrières de recette historiques restent. 
- **J6 : les preuves de retenue au dos, rail, enveloppe et transition 1e127, aa14, f049b, 564a et planche42e112 portent sur l'ancienne Hache II de 320 triangles. Les nouvelles têtes 324 tris/278 tris ont d'autres formes ; nouvelle qualification de dégagement/port/prise nécessaire avant tout runtime J6. Aucun art, mécanisme ou animation J6 n'est livré ni déclaré compatible.**

## RED puis GREEN réel
[RED exact](QA-HACHES-LISIBILITE-132-RED-24DEC.md), 3/5 verts, 2 rouges : contrat ancien ne reconnaît pas le vrai nouveau GLB et renderer n'émet aucune requête sous nouvelle URL. Code modifié ensuite seulement sur les deux lignes. Native ciblée :
```
node --experimental-strip-types --test tests/hero-upgrade-native.test.ts tests/hero-foot-support.test.ts
12 tests · 12 pass · 0 fail · 0 skipped
```
Dont 7 tests existants des appuis/rampes vrais J2/J3, 4 tests historiques d'équipement (identités préservées), 1 nouveau : le vrai ancien pack servi sous nouvelle URL est rejeté, scène contient uniquement base authentique + CapeDoublee, puis retry distinct ?retry=2 → Hache2/Pic/Veste vérifiés, changement Hache1 sans doublon, désarmement visuel correct. Contrat des triangles canoniques et UV Pic/Veste vérifié par Three. Les tests historiques Playwright conservent les 4 identités et assertions ; reprise de la vérification URL exclusivement nouveau pack, pose/gesture none pour capture et état journée de la vraie recette 3a543. Pas de test navigateur sur cette source à ce stade.

## Validation complète locale cloud (CPU1–2)
```
npm test
tests 1122 · pass 1122 · fail 0 · cancelled 0 · skipped 0 · todo 0
duration_ms 142719.430057
python3 scripts/ci/test_pilot.py    31/31
python3 scripts/ci/test_promote.py  22/22
python3 scripts/ci/test_planner.py   7/7
npm run build                      TypeScript + Vite pass
playwright test --list --forbid-only --reporter=json
629 identités dans 200 fichiers, identiques au parent (noms, fichier, projets, IDs, expectedStatus, annotations)
```
Native 1121 historiques + 1 test distinct, 60/60 CI. [Inventaire SHA](proofs/haches-lisibilite-132-24dec/inventory-sha.json) ; canonical 6dad05162182ef2da1d0c0e5ad70dbc03c78cf986b6d76b24b6aa89f5aa2b36d. Vérifié sans lancement Chrome. [Manifeste dist](proofs/haches-lisibilite-132-24dec/dist-manifest.json) exact 86 chemins : un seul pack runtime `heros-lisibilite-DG1XEDOF.glb` 191344 octets, SHA identique source. 47 autres GLB bit-identiques aux chemins/hashes du manifeste parent, ancien pack absent de dist. 55/86 chemins/hashes identiques au parent ; modification des noms de chunks et index (cascade de références content-address Vite), pas un changement des autres modèles. Le manifest n'est pas un artefact de production.

Reste : qualification navigateur ciblée après allocation, puis décision intégration/version par utilisateur/root. Aucune PR, aucun lancement Actions ni publication.
