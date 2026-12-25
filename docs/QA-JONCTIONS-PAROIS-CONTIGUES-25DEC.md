# LAB .134 — vraie couture de parois fixes, reprise de jonction des ateliers

Base source .134 ad1528e4625755090ab43bb021efa95a315c2d3f, [plan prospectif](QA-JONCTIONS-PAROIS-CONTIGUES-PLAN-25DEC.md) 89d6635af1812236972e9d47e7cee11576d5fef3. Source corrigée 971cd12cd43d83f880078cca1aae3dcee6b912ee. Branche isolée, aucun main/PR/publication, aucun Chrome. Le bug est un ancrage Lié, pas un changement de droit de construction ni un modèle à refaire.

## Défaut natif réel avant correction

Graine42, hache issue de vrais gestes et récoltes additionnelles, stock15 bois/6 pierre/6 fibre, deux vrais murs payés à (-28,27) et (-29.838477631085023,25.161522368914977), bearing45°. Déplacement réel à (-27.18769588175663,24.477258468285573), 100PV,0 décès, stock9/6/4 après les deux poses. Pour une visée exactement au joint, `resolveJoint` rendait a=0 sans ancre car le centre était rabattu à l'intérieur d'un seul mur, à plus de .94m de visée. Le fantôme natif était rouge « Emplacement occupé ». Exactement le même point à 135° permet le placement physique, conflit=false avec les deux murs et vrai paiement/reprise. Pas de téléportation ni budget synthétique. Le casier se décalait inutilement de .56m depuis la couture. 

| Pièce | Centre (x,z) visé | Refus Lié ancien | Pose native orientée, coût exact |
|---|---|---|---|
|Établi|−28.42072853,25.58225090|Emplacement occupé|5 bois,2 pierre,2 fibre|
|Scierie|−28.43487067,25.59639304|Emplacement occupé|6 bois,4 pierre,2 fibre|
|Potager|−28.23334524,25.39486761|Emplacement occupé|3 bois,1 pierre,2 fibre|
|Casier|−28.51972348,25.68124585|autre pose décalée|3 bois,1 fibre|

## Correctif réellement testé

Seul src/jonctions.ts : proposition du dos du meuble sur **une paire locale** de parois FIXES contiguës, même direction, ligne/face identiques, extrémités physiques d'ancrage à <1mm et entraxe2,60m. Le centre n'est proposé en paire que si l'emprise franchit vraiment la couture ; mêmes offsets de façade, angle, seuil .94m, collisions et native canPlace/place. Pas de modification aux murs seuls, triangles/carrés, mission, garde traversées, auvent, porteur/J3, coûts, world/save, Libre, renderer, art, modèle. Trois murs payés et marchables, chaque couture obtient exactement sa paire (max meuble2.29m donc pas de saut entre deux coutures). Deux faces réellement marchées, même angle à chaque face. Porte, gap .20m, angle non colinéaire et face retournée payés : aucune paire inventée. Sonde complémentaire sur murs payés à entraxe nominal ±.0008m : paire exacte offerte ; ±.0012m : ancre double absente, même validité physique conservée. Fenêtre I réellement payée et alignée sur l'extrémité, casier ancré sur les deux et payé ; même emplacement établi reste refusé au vrai coût faute de bois après construction, aucun stock modifié. Le retour HUD existant affiche les deux IDs.

Après placement : vrai déplacement jusqu'au devant, établi fabrique corde/planche/pic, scierie débit +45.1s puis 3 planches, jardin lin +75.1s puis 5 fibres, casier dépôt/retrait, exact réouverture, doublon refusé sans coût. Déplacement d'un établi déjà payé en Lié vers la couture, même id/serial/inventaire/état/joueur, coût0, Libre reste rouge; ancien plan non réutilisable. Toute reprise est byte-exact.

**Vraies géométries Blender** lues via GLTFLoader CPU (bitmap shim de dimensions, pas rendu navigateur). Mur I/II, fenêtre I/II cadre/volets ont la même face réelle −.195/+ .265m et demi-longueur1.385m ; ancrage nominal à1.3m sur poteaux partagés existants. Meubles I et II réemployés inchangés. Projection des vrais vertices du modèle orienté dans le repère mur sur les deux faces : gap arrière maximal ≤.0101m, pas de pénétration. Mesures enveloppes rear : établi .51−.500286 = .009714m ; scierie .49−.489126=.000874m ; jardin .775−.770473=.004527m ; casier .37−.37≈0m. La petite marge conservatrice est celle des contrats historiques, aucun changement modèle/texture.

## Qualification

- RED 1/8 (négatifs seuls vert, 7 positifs échouent précisément sur ancre/angle), commit 2aec9545981667ae3673dc161d12488754a9ad8c, journal SHA 794c44a9c7c90b356e31eca87452078e7149380c5a905fd351e4a0a431669a74.
- GREEN8/8 SHA 6fb20c30b6f7df6fee009bd225db29422a32b24530acaceca25f3a8711612a49. RED supplémentaire du déplacement avec source de base recopiée isolément : « Emplacement occupé », SHA a9bcf6acace3a50d92f29632e7fa598f64af8926c53272f2967e61fc33b3ced5 (test d0c8fe08…). Correctif restauré atomiquement, inode distinct de la base. Ciblé final **88/88** dont 9 nouveaux + tests historiques jonctions, triangle, fenêtres/mission, déplacement, ancrage, porteur et J3, SHA 72e12da910be756acc19de47c291a019ab2a2549e399c37bdd8c35aa797e8313.
- Full natif **1159/1159** (1150 historiques +9), zéro fail/skip/todo/cancel ; CPU2, 165685,255 ms. [Journal complet](proofs/jonctions-parois-contigues-native-25dec.log) SHA 9fba0afe7c2454502102c78b56897029e8c59447aa860fadda4c1da0217e6555.
- CI60/60 SHA 8166b1726afef1c3e29d1e6c8d6f459142ae25a243ea622b577536642bff29cd, typecheck/build strict OK SHA 34639f672cacb0b2669d7313106812274759628153a27198171be034209030aa (avertissements historiques taille chunk/import).
- Inventaire E2E **642/204 textual exact** SHA 094d4f7febd5f8ccb35345d238f5a7ea0dec746d1a687cbbd01fe54b36112469 ; inventaire seulement, **aucun navigateur de ce lot exécuté**. Le vrai résultat UI après visée tactile/clavier reste à qualifier par orchestrateur.
- Dist 86→86, **49/49 GLB byte-identiques**, 28 bundles JS fingerprintés et index build changés ; manifeste SHA f211b20253cff0b119793ae5c22e3c3015dbde016e5cac6d454ff19643135966. Comparaison source locale : **un unique fichier existant changé** jonctions.ts, un nouveau test ; rien supprimé. GitHub re-lu exact : jonctions.ts bc7fd7a686acf19c85773bb11b733a8d7758b838, test 12ebc4d15270655507441d0ef0e39b9fd79dd14a, world d86d4ad5090686f55226976c4458d67b7722f4ee et main 1e1c8487b1096c5e0a3dbca1f7d98063851fdbe1 inchangés.

Branche LAB prête pour revue native/visuelle coordonnée. Aucun modèle créé, aucune branche stable modifiée.
