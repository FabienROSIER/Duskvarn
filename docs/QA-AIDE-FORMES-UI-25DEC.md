# LAB — aide contextuelle des caillebotis — 25 décembre

Base exacte : lot UI scellé 1a49dcc9e045295a1bde45e34b086270b8309e20. Code candidat testé f704f008225b5cd4d354729c6db7e4a42990132b, branche autonome `dot/lab-aide-formes-25dec`. Aucun merge, déploiement, publication.

Défaut observé vrai navigateur 844 pendant le lot UI : le titre reflétait bien le triangle 90° mais l'aide générique promettait un casier sur appuis valides. Or `construction-support.ts:12` exige le carré (angleSol absent) et floorSurface refuse toute autre forme. Le triangle ne doit pas faire croire à un portage possible.

Correctif minimal : helper pur deckHelpText(angle?) dans construction-aide.ts utilise triangleBaseAngle commun au rendu et à l'identité. Un angle réel résolu reçoit « Plan Établi II. En mode Lié, vise le coin de deux murs. 25 % de froid humide en moins. N’abrite pas le feu. Ne porte pas de casier : carré seulement. ». Carré, Libre, angle absent/invalide, catalogue consulté : texte historique byte-exact. Texte triangle plus court que l'historique pour ne pas allonger la carte portrait. Main ne reflète le texte que pour mode caillebotis en même temps que son titre, sans mouvement ni changement de droit, prix ou statut. Aucun autre plan, règle de jeu, world, assets, recette, sauvegarde, mission modifié.

## Vérification

- RED 0/3 vérifié avant code (commit 22a510d3610fca90822238da669890751bdbd26b) : helper absent, et vraie fonction de reflet DOM conserve ancienne aide alors que le titre est 90°. Journal SHA256 61b800d7c40bff450b50698fffae9256e64b2b7985d89a785e2542d58157eb42.
- GREEN ciblé 24/24 (3 nouveaux + formes, pictos, déplacement/liaison, triangles), journal SHA256 2b9091a8daa41d2909ac5cd639c14652abfcee36b74cf99dfc5196d82d9f5841. Tests purs tous les 101 angles, invalides, texte générique exact ; vraie fonction de reflet DOM extraite avec ports minimalistes texte/attribut, transitions Lié→catalogue→angle→Libre→autre plan. Ce n'est pas une preuve de navigateur.
- Full natif **1140/1140**, zéro fail/skip/todo/cancel, 179136,074 ms ; `taskset -c 2 node --experimental-strip-types --test --test-concurrency=1 tests/*.test.ts` ; [journal exact](proofs/aide-formes-native-25dec.log) SHA256 868d7be28669de19d2053882c294696a673f35cd49eefc7642959d768f13b658.
- CI Python **60/60** (31+22+7), SHA 2dd6c118bda55327d3da8205898436aab0cd601b38b70064a288a098ec01e497. Typecheck strict et build Vite OK, avertissement taille chunk/presentation timings, SHA bbcc9ef48ff36dfa0d5b8df48bf45501857fd7e2c6d2f6a01e4ee7c7e172656d.
- Inventaire E2E **637/202 byte-identique au lot UI**, SHA df20c75f0aee08bdfb50baf8055429bf209174d5609a7539c48f2f9d74963b49. Les deux tests actifs 320/844 ont de nouvelles assertions précises sur le texte et réinitialisation sans suppression/faiblesse, titres et positions historiques identiques. **Aucun navigateur exécuté pour le nouveau texte**, attendre coordinateur. Le lot UI précédent seul a 15/15 E2E ciblés.
- Comparaison locale des 2217 fichiers de zones sources/tests/art/docs/scripts/experiments : 3 modifiés +1 ajouté, rien supprimé. Dist 86→86, 48 GLB byte-identiques ; 29 JS fingerprintés et index HTML du build changés. Les 4 fichiers modifiés/nouveaux re-lus GitHub identiques à leur copie testée.
- Le test historique construction-aide.spec.ts est strictement intact. Correction pre-existing carry blob 7aab7182 du staging .133 reste indépendante, à inclure dans l'union orchestrée avec UI/floor/hache. Attendu si toutes branches intégrées : 1148 natifs, E2E 639/203 (aucun nouveau ID navigateur dans ce lot aide).

| Fichier | Git blob |
|---|---|
| src/construction-aide.ts | 15c48f43ecde718099a227acbc054843b2d2926a |
| src/main.ts | 6e16e79e59cfb0df8530d3a38bfca6a8656c62e8 |
| tests/construction-aide-formes.test.ts | dc425df39aee76471099c8165bcedd829b549552 |
| tests/construction-formes-ui.spec.ts | 9324c50bba20bf5c45c21ee2bbb7ffbd4e974e71 |
