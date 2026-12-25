# Haches : comparaison réelle ancien / union — résultat LAB du 25 décembre

A/B **techniquement qualifiée 6/6**, pas une preuve de perception immédiate à caméra normale. Ancien .132 exact 94526c72f1d3e14de3d673cd40b00cd4ac92438d dist86 manifeste18569fb0972a30e2ed1b0a252b14c20cada90b08fc2dbe8b9edd93e169ec16a0, union 6bbcc56e0b7aa2207afafb20c01903b7c5e5d3df arbre5a89a3be7438dab528ab1f52e4ca91048b23d1bc dist86 manifeste0d3acd6f7a6c051d13a249ba4660fd9c6e46a7c04ef57c2a96ba51af57976292. Harnais test-only cc96853a817046326d42bb6534283efe6ff908e7, cinq blobs exacts, aucun runtime modifié. Les RED historiques restent indépendants, non effacés d2e1fcfc et da14cf5.

## Vraies recettes
Union 3/3 tests en 72 376,219ms (22 350/23 699/21 899ms) ; ancien 3/3 en 87 991,791ms (22 930/27 546/33 201ms). Zéro skip/retry/fail/flaky, aucun pageerror. Chaque test : deux poses est et face, vrai import fichier dans UI Mes sauvegardes puis vraie reprise du carnet1, vrais modèles montés `base/Hache1/Hache2`, deux PNG d'affilée 844×390 DPR1, pas de setter, pas de caméra modifiée, pas d'horloge forcée, vrai Pause avant/après. Carnets natifs préalablement réellement payés (budget brut synthétique explicite) et déplacements `step` authentiques, 6 fichiers bit-identiques entre les builds. Les achats UI sont couverts séparément par les 17 tests cumulés. Avant/après tous les x/z/a exacts, temps observés réels entre 499,9 et 502,817 sur le plateau jour sec <507. Tous coûts et inventaires exacts, aucun bâti ou nœud à proximité immédiate. Vrais GLB demandé : ancien heros-ameliorations-Cq2HYQR4, nouveau heros-lisibilite-DG1XEDOF, hache de base identique.

SHA raw JSON ancien b14a0ec017855ec02a0d0401e714dc96d7f920b7641daa11d2d0634f2d40b5e6, union dc7fb8ba7b6230277fb32be45b674dc4b4a2d970769ab531cf76350046e6e978 (résumés normalisés sans chemins techniques joints); raw logs ancien b8ac5995f815e85fe808f56bfc33fef6588b675974f258d756cc2f5c6c9d0e0b, union 71e2d7fc8a1cd4d2d95b2ae71871bd47a13d193abe418e1aad0648d965b4dd7c.

## Résultat pixel réel à l'échelle native
24 PNG originaux, 24 crops stricts 80×100 sans rééchantillonnage, 12 mesures validées par script exact, 30 métriques. **Toutes les 12 paires répétées pixel-identiques dans le crop ; ancien/nouveau base zéro pixel changé dans les deux orientations.** Différences de pixels avec au moins un canal RGB >8 (pas segmentation automatique) :

| Vue | Différence | Ancien | Union |
|---|---|---:|---:|
| est | base↔I | 42 | 43 |
| est | base↔II | 53 | 48 |
| est | I↔II | 26 | 40 |
| face | base↔I | 38 | 43 |
| face | base↔II | 57 | 62 |
| face | I↔II | 47 | 59 |

I↔II : est +54% pixels >8, face +26%; MAD RGB est .0565→.1107 et face .1357→.2333; la silhouette différente est donc mesurée de façon stable, cohérente avec l'original Blender. Attention : base↔II est n'augmente pas (53→48), on ne prétend pas amélioration uniforme. La zone changée I↔II est 22×5 pixels max (est, coord crop [33,60,55,65]) et 11×16 (face [22,52,33,68]). SHA du rapport pixel-measures.json 43268af478b11552b1a7cd86fedcab051866280f2cfc6fbf4a4d455c4fa1316b.

## Verdict perceptuel (inspection des douze vues entières et crops, sans agrandissement)
La hache I montre une tête plus claire/affilée et II une silhouette plus large, acier bleu/gris notamment en vue est et face. Le contraste entre I et II est visible lorsqu'on fixe le héros au centre, plus franc qu'avant. Mais le héros entier est petit à 844×390, l'outil porté et sa tête occupent quelques pixels ; **la différence n'est pas évidente au premier coup d'œil**. Le résultat certifie une différenciation en conditions contrôlées, pas la lisibilité à toutes orientations, reliéf, animations, scènes ou zoom, ni un test humain de perception. Prochaine étape DA : planche prospective avant Blender, tête contrastée raisonnable et vraie position portée un peu hors silhouette, préserver rig/contacts, puis tester à taille native. Badge niveau UI de complément, pas substitut à géométrie. Pas de changement runtime dans ce lot.

[Archive intégralement vérifiée](proofs/hero-ab-native-union-25dec/CAPTURES.md), PNG et mesures réelles ; aucun joueur réel ni donnée personnelle. LAB seulement, publication non revendiquée.
