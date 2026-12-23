# Cumul correctif .118 — laboratoire, aucune publication ni qualification navigateur du cumul

PR118 initiale `84776f6149821de32e76598f8a30fd0b6205001f` : [run 51301537793](https://github.com/FabienROSIER/Duskvarn/actions/runs/51301537793), 496/531, 35 échecs confirmés par les deux tentatives (4/13/18 sur jobs 158478280453/158478280476/158478280481). Aucun raccourci ni promotion de cette PR. Chaque [identité RED historique](proofs/qa118-corrective-cumul/red-history.json) est conservée exactement, avec ancien/nouveau emplacement, dans l'union cible de 73 parcours. Les fichiers entiers de tous les tests rouges (20), plus les trois cas nouveaux de conjonction refuge/casier, forment 21 fichiers. [Inventaire cible exact](proofs/qa118-corrective-cumul/target-inventory.json).

## Cumul sans reculer un lot
- A 5601c1a5b54086c90f3c6694d564fab5bd74378a : 2 tests anciens synchronisés avec vrais modèles, 6/6 voisins réels verts. B b65c608ea53da48096ac2bacfacca882937704a4 : vraie correction d'une condition de garde de chargement conjoint, et 3 tests de protection supplémentaires, 9/9 verts. AB 491b92a2 ; aucun autre changement produit depuis PR118. Pannes, bois solide, canot, portage, Pause volontaire, coûts, sauvegarde, terrain et vrais GLB intacts.
- Horloge, nuit libre, veille : 8e22827ebc978a4f7d1c9f1858c706a2b9aecac3 (incluant 4cf00ed), préflight de 7 cas rouges, 2 voisins ; NON QUALIFIÉ navigateur. Horloge historique, seuils, stock et indices natifs préservés.
- Fours fa119a5b8a47d1261c2f2cd8d22bc348a29d5a28 : delta B de 2 specs/5 preuves/docs intact, 3/3 réels ciblés verts.
- Casier et récolte clavier 2e2e64f3e1970604fa0a175b19e141464523c509 : 2 specs/doc exacts, 5 rouges, NON QUALIFIÉ navigateur.
- Soins/poisson 43a8f33412d398cd077ec866b76260692e8386e0 : 2 specs + preuves/doc exacts, 3 rouges, NON QUALIFIÉ navigateur.
- Production/retour 8fced4600b1b5f74e17769ee060b77dcd75daac7 : delta AB de 2 specs, helper et doc exacts, 4 rouges, NON QUALIFIÉ navigateur.
- Mur, bac, toile 56ff1d6341d4d1cfa60a40ce60317c1b76b24291 : delta B de 5 specs et 4 documents/preuves exacts, 10/10 réels verts.
- Les preuves de chaque source sont conservées à l'octet ; la recette ciblée des sources vertes ne prétend pas qualifier le cumul.

## Gate CPU sur cumul exact
- 700/700 natifs, zéro fail/skip ; 27/27 pilot CI et 22/22 promote CI, TypeScript + Vite pass.
- 74 fichiers dist, SHA canonique `1fa76bfb17390c11486bb136099db3ae22d12442f8ac313fd750d0e027b194c3`, strictement identique au produit B. Aucune modification runtime ou workflow supplémentaire.
- 534 parcours / 176 fichiers : les 531 identités PR118 intactes + 3 conjonction ; 52 anciens emplacements de lignes seuls déplacés, titres et IDs inchangés. Inventaire canonique `087060c1085ff063f95fb861c1f27740200d7f2db74c4737ce2a5474abd84b3b`.
- Union ciblée 73/21, 35 RED historiques + 38 voisins/nouveaux, SHA canonique `2b9536a034b9919de648b0c58169376ec224e92c4009ba51cbd7318f3119c730`. Gate ciblée réelle un worker et zéro retry à exécuter avant nouvelle PR intégrale ; même inventaire 534 puis production et preuve Pages sans raccourci. NO GO jusqu'à ces preuves.

## Base publique stable
.113 réellement publiée, main 62bbfaff66c7ad6939853b342275c73653631b29 arbre 7b51dd7822141f73a68331221dde20fecc70a9eb. Production #217 run 51300251888, gate 495/495, 654 natifs/49 CI. Prepare job 158512559538, deploy 158512734312 success. 75/75 fichiers publics comparés au manifeste CI exact 95ae11f6a089b2c39c6bc4dec577a176b970707069fc8874a289d70ca0d9cf96, [manifeste](proofs/release-113-public/SHA256SUMS), [vérification](proofs/release-113-public/verify-public.log) et [deux smokes publics 2/2, 14,1 s](proofs/release-113-public/smoke-public.log) archivés. [Lien .113](https://fabienrosier.github.io/Duskvarn/?v=62bbfaff). Cette branche .118 n'est ni PR ni production.
