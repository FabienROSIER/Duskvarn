# Union finale LAB .133 — aide active et badge de hache montée (future .134, version inchangée)
Source exacte **26154a32f6e284ff0dfb0a2a23dc3b867f6c7cef**, arbre **bcd9ea363dd05e28b4974601388480c251771272**, 2442 blobs locaux et remote identiques avant/après gates, aucun écart/troncature. Parents : union triple prouvée adf96a1f5b657b81fb88f280de24718102a87189 ; aide c56b8c56d6ab3c274581db021140bd476a2a37d9 ; badge fa959ceb72cfa8a034990282fc1523c7365e169e. 37 deltas uniques depuis triple, 32 add-only +5 modifiés, aucune suppression.
## Deltas contrôlés
Aide vs parent UI 1a49dcc9 =12 chemins, badge vs ef5f579 =26 chemins (6 code/tests et 20 preuves du badge propres, aucun harness/archives expérimentales A/B anciennes copiés). Deux diff3 séquentiels **sans conflit** : main aide depuis son parent puis badge depuis base AB ; index ajout unique badge Frapper sans autre changement. La fusion de main conserve la priorité du carré porteur, le triangle à angle exact, J3, le reçu J5, la première phrase d’aide du vrai angle et Frapper réellement monté plutôt qu’acquis/provisoire. Contrôles des marqueurs et diffs joints. Renderer, V2, world/carnet/session/package/version intacts. Test aide historique carry 7aab71823b331c480796fba9c0b9e24773bb4d86 préservé, seules trois nouvelles assertions natives aide et deux badge.
## Origine qualifiée indépendamment
- [Union triple 9/9](https://github.com/FabienROSIER/Duskvarn/blob/adf96a1f5b657b81fb88f280de24718102a87189/docs/preuves/union-triple-133-chrome-25dec/README.md), art et CPU déjà inclus.
- [Aide vraie forme et première phrase 2/2](https://github.com/FabienROSIER/Duskvarn/blob/c56b8c56d6ab3c274581db021140bd476a2a37d9/docs/QA-AIDE-FORMES-PREMIERE-PHRASE-CHROME-25DEC.md).
- [Badge réellement monté 3/3](https://github.com/FabienROSIER/Duskvarn/blob/fa959ceb72cfa8a034990282fc1523c7365e169e/docs/QA-BADGE-HACHES-BROWSER-133-25DEC.md).
- [Héros V2 A/B indépendant](https://github.com/FabienROSIER/Duskvarn/blob/ef5f579496984d08b815062b92fbd3a286a9abdf/docs/QA-HACHES-V2-AB-133-25DEC.md), référence seulement.
## CPU cloud exact
- Native **1150/1150**, 0 skip/cancel/échec, 127157,159 ms ; 1145 titres parent triple tous conservés, 5 nouveaux.
- CI **60/60**, TypeScript et Vite exit0 ; version .133 inchangée.
- Inventaire Playwright seulement **642/204**, 639 historiques tous présents et 3 badge nouveaux ; aide conserve nombre/titres, tests champ aide qualifiés exacts. Raw + delta. Aucun navigateur exécuté sur cette union au moment de ce scellement.
- Dist réel **86 fichiers / 49 GLB**, tous 49 GLB mêmes chemins/SHA que le triple ; digest complet fourni. Package et lock inchangés.
- Lecteur ancien réel 63eb7ed vérifié par SHA, **4/4**, huit permutations primaire/secours, huit fixtures identiques au parent.
## Recette ciblée à venir
Inventaire vérifié des **9 tests corpus** : 2 aide première phrase, 3 badge, 1 formes Camp, 2 porteur (dont J5 sur base provisoire/vrai porteur), 1 J5 porté historique. Probe mixte externe 1 facultatif seulement réorienté vers la source finale, hashes scellés, ne modifie pas le corpus. Aucune exécution Chrome avant créneau autorisé.
Pas de .134, main, publication, PR ni déploiement sans décision coordinateur.
