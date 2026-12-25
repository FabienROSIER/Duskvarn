# LAB — identité des formes de construction — preuve native, 25 décembre

**Statut :** code en branche LAB seulement ; non fusionné, non publié. Aucun navigateur lancé dans ce lot à cette étape. Les captures de la planche prospective sont schématiques, pas des captures du jeu.

Base Candidate .133 exacte : `16d0f2db983d228ae0ca0777189e85bacba8a181`, arbre `387e5f58d904780f683681c1be9d4d8af34c471d`. Code testé et relecture distante : `7b0427932b3c45a37bd68c7cffeed17032a61c62`.

- Pictogrammes réellement distincts du caillebotis triangulaire 45/90/135, nom/angle exact du plan résolu (p. ex. 73° avec silhouette 90°), du Camp possédé et des détails existants. Le carré reste inchangé. Le catalogue redevient générique pendant la consultation, pas de nouveau choix ni coût. J3 possédé affiche Terrasse · Palier n° N, le nombre/hauteur restent, et le palier simple conserve son nom exact.
- Le seuil historique de classification du modèle (40–140 entiers, limites 67/112) est extrait et partagé sans modifier les transformations ni la géométrie du renderer. Le prix, les règles de placement, les appuis, les missions, les sauvegardes, les transactions restent inchangés.
- Seuls 3 fichiers existants diffèrent parmi les 2223 blobs de la base (`index.html`, `src/main.ts`, `src/caillebotis-triangles.ts`), et 3 nouveaux fichiers de code/tests ; les maquettes et preuves se trouvent dans art/docs. Les six fichiers de code/tests re-lus sur GitHub correspondent exactement au contenu testé.
- RED initial 0/5 (helper et SVG absents), GREEN ciblé 18/18. Premier full 1135/1137 : le port simulé des tests historiques de déplacement ne connaissait pas l'appel UI direct à cancelBuild. Correction de l'intégration : reset du plan dans le rendu déjà appelé, corps historique de cancelBuild conservé. Aucun ancien test modifié. Second full 1137/1137, zéro échec/skip/todo (180349.577248 ms).
- CPU2: `taskset -c 2 node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts`. Journal exact [ui-formes-native-25dec.log](proofs/ui-formes-native-25dec.log), SHA256 `2b5c217b3f9794980fc0cc0e996d1c45fdce2b7bcfcb49f45dd472294d1c3d65`.
- CI Python : 31/31 pilote +22/22 promotion +7/7 planner = 60/60. Journal SHA256 `8db2c56056a726914bc6f29aed50c44b2efe42b88813506a0f330683486fb09b`. Strict TS et build Vite OK ; warning taille chunk, pas d'erreur. Journal SHA256 `985cb23d7c4ee0dcb195ebff1f9bd3662a57c4456ee7d701a729d36ef3d41e94`.
- Inventaire E2E `playwright test --list` : 634 tests/201 fichiers → 637/202, seules 3 lignes ajoutées. Journal SHA256 `df20c75f0aee08bdfb50baf8055429bf209174d5609a7539c48f2f9d74963b49`. Diff dist : 86→86 fichiers, tous 48 GLB identiques octet pour octet ; 29 JS fingerprintés et index HTML changés (graphe de bundles), autres SHA inchangés.
- Validation DOM **à faire** sur Chromium coordonné : 320×480 actif payé et cible 44px/absence de chevauchement ; 844×390 actif avec refus de stock et pas de débit ; Camp 320×480 vrais carnets avec angles 45/73/90/135 et J3 enlevé/remboursé. Historiques à vérifier : catalogue familles/lecture, caillebotis, pictos, J3 UI/render. Aucun résultat visuel réel revendiqué à ce stade.

## Références de fichiers blobs Git

| Fichier | Git blob |
|---|---|
| src/main.ts | 8cd9cdb36e057eaf16ee57227d19876fcfc4aa87 |
| index.html | 8cdb0808fd3661041b77b372a97ea879d10f69ae |
| src/caillebotis-triangles.ts | 375a3e79d82f40e86ff70a08e5263967b6cc5b72 |
| src/construction-formes-ui.ts | 4fe210ea2fec3776a790bfeefa792d854dbd39d1 |
| tests/construction-formes-ui.test.ts | d1f099cff8343932f79a0d51a153d3f81fe89d8d |
| tests/construction-formes-ui.spec.ts | a4378df4be5137e425735598e0f8b0a3a929880d |
