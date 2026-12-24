# J3 pure — contrat de terrasse et parcours de référence réalisés

Parent : design c35fdda142cfa5ae5c71623052a9823146cf8b42, lui-même parent 8f19e5ed cumul J2. Seuls nouveaux fichiers : module pure, tests et ce document. Aucun appel depuis world/render/UI; aucune nouvelle capacité gameplay/sauvegarde, aucun GLB et aucun Chrome. Ne pas qualifier cette preuve comme `game.step` réel J3.

## TDD réellement observé

- Module absent puis stub explicite : 0/5 réussis (API indisponible puis cinq comportements refusés).
- Première géométrie : 5/5; seuil exact du retour avant diagonal trouvé RED (4/5), correctif inclusif du croisement et test inverse → GREEN.
- Ajout test chaîne enfant→enfant : 4/5 RED sur terrain plat, garde rôle dérivé `extension:true` non sérialisée → 5/5. Le graphe réel devra encore refuser 2 extensions pour 1 parent, orphan et capacités falsifiées.
- Voisins J2 (référence géométrique, world natif et cumul) 34/34 avant garde de chaîne; TypeScript GREEN. Régression finale 908/908 natifs, typecheck GREEN. Pas de changement aux tests historiques.
- Deux vraies graines lues via constructionGround et parent validé. Portée des pieds enfant à datum parent; tests de parcours purs aux déplacements 4.7/60, pas de mutation des octets de serialize. Les réserves mission/casier restent à intégrer au world par prédicat précis; la preuve pure n'affirme pas leur validation conjointe.

|seed|parent (x,z,a)|enfant|top commun|encastrements des 4 pieds min–max|
|---|---|---|---|---|
|42|-18.5,7.5,0|-18.5,9|3.8355022624650106|.05303328–.05855225; .07296627–.07835120; .06912923–.07247295; .07400806–.07598297|
|233|-18.5,9,3π/2|-20,9|3.83616400781949|.04122989–.04722864; .02888814–.03732924; .06517060–.07176752; .06874485–.07969912|

Parents d'origine seed42(-20,9,3π/2), seed233(-25,18,π) valides J2 mais refusés J3 « Un des quatre pieds d’extension ne porte pas ». Aucune correction de relief ou mise à niveau automatique. Terrain synthétique eau, semelle partiellement flottante, roc au milieu, zone protégée de bord, et voisin hors emprise testés. Quatre pieds 060 enfant et quatre parent; pas de calcul de structure/charge.

## Interface à intégrer seulement dans prochaine tranche

- `planExtension(parent,ground,{protectedArea})` dérive centre worldPoint(parent,0,1.50) et datum constant, 4 sockets et 4 semelles, vérifie assise/protection par quadrillage .10 m comme J2; predicate **externe** doit conserver toutes les réserves sauf le contact exact du parent. `validateExtension` recompute terrain et forme au load/commit. `extension:true` est rôle du plan dérivé immutable, pas un token de save.
- `terraceHeight(parent,extension,walker,ground)`, `advanceTerrace(...dx,dz,...)` : un seul domaine de centre sur deux tabliers avant contraction, x±.37, seam z=.75 canonique parent (tolérance 1e-8), fin .75+1.50-.38=1.87, entrée avant sous -.42 centre ±.22, portal -.75. Hauteur identique exacte sur joint. Sous-pas .28 et seuil .177 J2, marche/sprint/rotation, échange deck/extension uniquement au joint; angle diagonal au seuil exact vérifié, entrée sol enfant et sous-structure bloquées. Pas de repositionnement du joueur, pas de rail simulé absent. Les anciennes fonctions J2 sont réutilisées pour vraie entrée/sortie au portail. Le chemin d'une avancée composée peut stopper sur préfixe autorisé ; caller game.step devra respecter transaction de sous-pas et identité, ne pas poser la cible si rejected.
- Comme module pure, chemin n'intègre pas le sweep des autres bâtiments; game.step conservera celui-ci. Ne pas globaliser la charge maximale, ni ignorer les autres structures. Le contrôle de forme léger par step ne remplace pas validation complète du terrain au placement/restore; cache des plans calculés immutable.
- Art : conserver J2 original, deux véritables variantes complètes (parent arrière ouvert, enfant avant ouvert) avec rail intérieur latéral ±.66; top0, X/Z±.75, sockets ±.56 Y-.18, rail arrière enfant intérieur +.66. Aucun élément de rail débordant dans le joint. Les rails latéraux continuent aux bords, aucune face coplanaire chevauchante. Board avant GLB. Pas de fabrication ici.
