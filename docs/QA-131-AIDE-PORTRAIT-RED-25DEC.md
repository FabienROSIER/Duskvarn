# .131 — diagnostic RED du catalogue d'aide portrait / correction de test seule

**LAB, 25 décembre 2026.** PR127, candidat `35682c22d8cd8fd197cf87f9c374f2a3f42ab591` arbre `e1d903bace76bf183263851c94ec51b96907975e`, parent main .130 `72de5a8a824fdcac04db37fafde3a6f0d0abb29a`. La [recette PR 51748479578](https://github.com/FabienROSIER/Duskvarn/actions/runs/51748479578) échoue sur le shard3 job159976243286, `construction-aide.spec.ts:32` portrait. Aucune nouvelle recette de qualification prétendue.

## RED authentique, cause

Deux tentatives CI ont échoué au même point : ligne43, région « Plans et aide de construction », 19 résolutions à 9 boutons au lieu de 8 (timeout d'assertion historique8s). Le test s'arrête AVANT le défilement, le vrai geste de pose et la fabrication. Artéfact workflow17835009663 effectivement téléchargé, ZIP SHA256 `d3acd9a8e835b6bd860ac509d864afd7ca438d568d14a0cd6b9ebed7b46bbea4` conforme à l'empreinte GitHub. Les deux error-context sont bit-identiques SHA `4742fc0b5016c3744dd112efdb2f11006b902cdb559ddb8fa3f84281769cf875`. Les deux traces retenues SHA256 `c372e2dc62a82f65e57db7ff30a050861eab388e6db95c9ab151f788c355d760` / `f828a9cf63f204f47aef5678770f84ba5b839c9d0b848eba7feaecc322690c64` montrent dans le vrai snapshot au dernier état de la région les neuf boutons **non cachés, dans cet ordre** :
- mur / Mur ; porte / Porte ; fenetre / Mur à fenêtre I.
- toit / Toit.
- etabli / Établi ; scierie / Scierie ; jardin / Potager.
- casier / Casier ; feu / Feu.

C'est précisément le catalogue natif `catalogueFamilies(false)` et le vrai HTML de la .131 : une fenêtre I a été ajoutée dans « Parois et ouvertures », sans modifier les huit plans initiaux. Structure (Établi II) reste masquée ; 4 familles visibles. Le deuxième ancien count8 à la ligne67 est lui aussi incompatible avec la fenêtre. Aucun élément parasite, aucun changement runtime nécessaire. Les vrais détails du RED sont conservés dans l'artefact et son log GitHub, aucune donnée de joueur réelle republiée.

## Correctif et qualification CPU

Source correction LAB `4e0c3ef8928417bb50c8494741a232a53d7c6f20`, arbre `a1e54edf3094ef12efe5876193f876b0bdc3e28f`, seul parent exact35682c. Un seul fichier `tests/construction-aide.spec.ts` blob `7aab71823b331c480796fba9c0b9e24773bb4d86` (+12/-2). Deux counts stricts passent de8→9, vérification ajoutée des neuf couples data-build / aria-label dans l'ordre, de l'accessibilité exacte « Mur à fenêtre I » et des quatre familles avec leur liste exacte d'IDs. Les assertions Porte et Casier existantes, aperçu, dimensions≥44px, zone de pose, non-recouvrement HUD/joystick/placer, scroll clavier, tap tactile, fabrication Pic réelle, erreurs et carnet sont toutes intactes. Les deux autres tests du fichier sont intacts. Aucun changement de timeout, retry, test ID, code de jeu ou CI.

CPU4 : `npm run build` exit0 TypeScript+Vite1.57s ; `playwright test --list` 620/199, 620/620 identités titres/fichier conservées, comparaison canon `775b4f2f24106078701dae6c020bb5e498ffbee8681c956104d912136679a386`, seuls deux positions de tests suivantes déplacées par ajouts d'assertions. 83/83 octets dist comparés au manifeste staging .131 et exacts. Journaux SHA build `01bfad6bdf2b0da9113c28f3c33a148c76d7c35e7a54a67bd89f8b2371013e2a`, liste `f357bbecd490eac5cbe293a52c9c5e50fd1ec58f0be15f70eba3ef49e3e981a5`. Inventaire ≠ exécution.

**À ce jalon NO-GO gate** : aucun GREEN Chrome encore exécuté sur la correction ; attendre l'exclusivité navigateur du coordinateur, puis portrait, paysage, bureau de ce fichier sur dist exact (0 retry). La PR127 n'est pas modifiée, aucune fusion ni publication.
