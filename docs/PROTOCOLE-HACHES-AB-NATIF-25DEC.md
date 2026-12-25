# A/B haches natives, vrais carnets et caméra normale — prototype QA seul

**Préparation, aucun navigateur exécuté.** La tentative précédente (d2e1fcfc70411e035216de5d200ea2b3e710633a, puis da14cf5db161250aaf484800dd861be7745f228b) a échoué timeout/ENOSPC puis trajet 90s non convergent. Ne pas réessayer ce protocole. Les 17 vrais parcours d'acquisition, transport, tenue, atelier sur cumul sont verts séparément (2d99707530e0ea761f9a8562802974d38962e9d9). Ce nouveau lot isole **la comparaison du rendu** avec des carnets réellement produits par le moteur natif. Aucun code runtime, asset, version, mission, sauvegarde ou test historique modifié. Branche expérimentale seulement, jamais à promouvoir telle quelle.

## Fixtures réellement payées et déplacées

Seed42, newWorld() t498 normal (pas d'horloge forcée), inventaire de matériaux bruts **synthétique et explicite : 40 bois, 40 pierre, 40 fibre, 0 baie**. Aucun niveau, outil, matériau transformé, position ou orientation assigné. Vrai place() d'un établi à x−2, assemble('axe'), 7 vrais assemble('planche'), 4 vrais assemble('corde'), assemble('bench2'), puis assemble('lame') pour I/II et assemble('axe2') pour II. Tous appels natifs acceptés et coûts réellement débités. La marche est aussi native : 60 vrais step(1/60,{x:1,z:0}); pour la seconde orientation 6 vrais step(1/60,{x:0,z:1}). Tous les niveaux ont exactement les mêmes coordonnées, orientation et temps par pose.

| Pose | x | z | angle | t | distance min ressource | distance min bâti |
|---|---:|---:|---:|---:|---:|---:|
| Est | 5,610516181681297 | 18,669827257236467 | π/2 | 499 | 6,098655 | 6,7 |
| Face caméra | 5,610516181681297 | 19,139827257236465 | 0 | 499,1 | 5,628780 | 6,716465 |

| Niveau | bois | pierre | fibre | planche | corde |
|---|---:|---:|---:|---:|---:|
| base | 19 | 31 | 29 | 3 | 2 |
| I | 19 | 27 | 29 | 2 | 1 |
| II | 19 | 24 | 29 | 0 | 0 |

HP100, aucun décès, temps sec/jour, sérialisation restauration exactes. Les six carnets sont **strictement bit-identiques entre les deux runtimes** (ancien .132 94526c72f1d3e14de3d673cd40b00cd4ac92438d et nouveau cumul 736abc46d9e326c668b3c7474c3c4c80e09e9622) :

| Niveau pose | octets | SHA256 |
|---|---:|---|
| base est | 612 | 705b72949a94c0609a2a5ef354bc115e53a4a653e2c70e1f1825fb7db79c3b8a |
| base face | 594 | 3ee9aecfe01c9f4720f9a39c85c356f020341cb27402efa7b60a452212b179a9 |
| I est | 611 | 4b318907a99113668ff6388a1305678ac2eb2c11bef20bcc93ea38ea3699bafc |
| I face | 593 | f5b1154f7a1fc4f9376566882cfcd4acefff160756e49254d696ca4bec3c7404 |
| II est | 623 | 6488e603eb466470762e3b670a2e745028892f474262dc1807affd3d1e32d729 |
| II face | 605 | c67a137997767cdb117adba08faa24a7d5d8c16b06616dead19da21e5b3f4e93 |

Tests natifs réellement exécutés `node --experimental-strip-types --test tests/hero-ab-native-fixtures.test.ts`: **2/2 nouveau, 390,795 ms et 2/2 ancien, 439,939 ms**, coûts et six cas, aucun fail/skip. `playwright test tests/hero-ab-native-capture.spec.ts --list --workers=1 --retries=0` liste **3/3 tests par build**, pas d'exécution. Syntaxe script Python vérifiée via AST uniquement. Typecheck focalisé des tests autonomes non qualifié : le dépôt n'a pas @types/node (comme les autres tests Node/Playwright), aucune dépendance ajoutée; native Node strip-types et listes Playwright réelles vertes. Dist ancien 86 fichiers exact manifeste 18569fb0972a30e2ed1b0a252b14c20cada90b08fc2dbe8b9edd93e169ec16a0, dist nouveau 86/86 exact manifeste 6a9bdcb22cc3a136fe1e712eed7baf2cc0c3f5a09b3afc561b4223d50ffd93ad.

## Recette réelle à venir (allocation Chrome requise)

Trois tests indépendants par build, base/I/II, chacun deux poses est et face, deux PNG par pose (répétition pour mesurer bruit pixels). Chaque scénario neuf importe **le vrai fichier JSON** via bouton Mes sauvegardes et vrai input Importer un carnet, puis vrai bouton Reprendre du carnet 1. Pas d'initialisation localStorage injectée ni aucun setter de position, horloge, pose ou caméra navigateur. LocalStorage uniquement lu pour vérifier vraie sauvegarde, aucune écriture directe du test. Aucun autre slot touché. Cette recette vérifie une reprise authentique de matériel payé par le moteur, pas le geste d'achat UI (les 17 tests réels séparés le vérifient déjà).

Vraie Pause au chargement, modèle héros/axe authentique, base requête hache, I/II requêtes pack correspondant, version réellement montée base/Hache1/Hache2 et geste repos. Vraie Reprendre, deux frames requestAnimationFrame reçues, deux captures réelles 844×390 DPR1, reduced-motion identique, aucune commande caméra. Pause et contrôle du carnet avant/après, position/angle <.01, coût/stock/bâtis identiques, HP100, t≥native fixture et **t<507** (plateau lumière diurne réellement constant du moteur), différence de temps <8s, même temps/pose comparés entre contextes, bonne requête pack, aucune erreur page. Aucun délai de transport accru, 90s par test distinct de deux imports; pas de route navigateur donc la précédente limite murale des déplacements n'est plus utilisée ni contournée : déplacement natif préalable démontré. Si lumière ou visibilité échoue, garder RED.

## Comparaison des pixels d'origine, pas un rendu modifié

Script `scripts/qa/hero-ab-native-crop.py OLD_RUN NEW_RUN OUTPUT_DIR` : seulement les douze mesures poses/niveaux/builds validées, SHA256 et taille des 24 PNG originaux, positions .01, écart inter-contextes .02 m/.01 rad/8s, identiques carnets par niveau, stock, modèles et requêtes. Extrait **crop 80×100 pixels exacts** x382..461, y130..229 du PNG 844×390 sans redimensionnement, jamais substitué à la vue normale. Vérifie répétitions, A/B ancien/nouveau, différences base/I/II par build; métriques nombre de pixels changés, >8 par canal max, MAD RGB. Les différences incluent potentiellement le corps, l'ombre et le décor; **ne constituent pas une segmentation de la hache ni une preuve perceptuelle**. Examiner visuellement full-size et crop non agrandi, cohérence des répétitions et vraie visibilité/occlusion. Si l'outil reste trop petit, dire non concluante ou insuffisante à la caméra normale et proposer DA/UX séparée, pas de halo/proxy. Aucune modification runtime dans cette préparation.

Run séquentiel : un worker zéro retry maxfail1, trace off pour volume cloud contrôlé, TMPDIR/sorties vers workspace isolé. `HERO_AB_PACK=heros-ameliorations` sur témoin et `HERO_AB_PACK=heros-lisibilite` sur cumul. Aucun Chromium lancé sans GO du coordinateur.
