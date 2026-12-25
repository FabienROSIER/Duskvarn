# 0.1.132 — publication vérifiée, 25 décembre 2026

**Jouer :** https://fabienrosier.github.io/Duskvarn/?v=3f735b66

Commit public `3f735b66011045cb0567d4f4181819d18842ddda`, arbre `cdbd805b867e4f7da7be6f80377836c42cba67f0`. La .131 intermédiaire n'a pas été publiée ; la .132 la remplace cumulativement.

## Qualification de production

- [Production #242, tentative 1](https://github.com/FabienROSIER/Duskvarn/actions/runs/51779959444) : 1121/1121 tests natifs, 65/65 contrôles CI ; compilation et typage réussis. 
- [Gate 160092318599](https://github.com/FabienROSIER/Duskvarn/actions/runs/51779959444/job/160092318599) : **629/629 parcours**, groupes 127/133/124/115/130, durées 1770/1415/1759/2263/1669 secondes, zéro fail/skip/flaky. Aucune promotion de build non fiable. 
- [Build 17846675893](https://github.com/FabienROSIER/Duskvarn/actions/runs/51779959444/artifacts/17846675893), ZIP SHA-256 `b65a6714a0ad8b7ff2b74ee183b2d008fb16d6c09461d0b8ffc74ceb85620c35`. [Préparation Pages](https://github.com/FabienROSIER/Duskvarn/actions/runs/51779959444/job/160092499738) télécharge cet artefact exact de la même tentative, vérifie le seal et prépare le manifeste.
- [Pages 17848038934](https://github.com/FabienROSIER/Duskvarn/actions/runs/51779959444/artifacts/17848038934) (github-pages-1) ZIP SHA-256 `9695254a052618095a13645142d98a39fa6d1b375202cec11f14689b25a0d9d5`. Archive téléchargée vérifiée intégralement : manifeste **87** entrées, chaque SHA-256 concordant, marqueur de build exact et index 0.1.132.
- [Deploy 160092604720](https://github.com/FabienROSIER/Duskvarn/actions/runs/51779959444/job/160092604720) déploie exactement cet artifact ID et ce commit, succès 12:27:05 UTC.
- HTTP public : manifeste identique octet pour octet, 87/87 fichiers SHA-256 exacts, 11 359 684 octets hors manifeste ; SHA-256 manifeste `1f22c79813499e0124f92fc6488f82d2d7fab05829bae8bd5644025ae5464307`, build.txt exact. Contrôle de marqueur et manifeste renouvelé après smokes.

## Recettes additionnelles sur le miroir des octets HTTP publics

Source arbre exact et contenu public reproduit sans rebuild. Un worker, zéro retry, trace off, seuils inchangés. Premier lot complémentaire : **5 réussis, 1 RED infrastructure, 2 non exécutés** après max-failures=1, 323.799 s. Succès : aide établi portrait (27.2 s), J3 desktop (1.4 min, seuil d'origine 180 s), fenêtre II pose/coût/volets/reprise/remboursement 320×480 (35.5 s), 844×390 (1.1 min), 1280×720 (1.6 min). Le RED est `download.path: canceled` à l'export du secours II ; état de reprise et modèle vérifiés jusqu'au téléchargement, pas de prétention d'un parcours complet réussi. Reporter SHA `d5c01d6f346e7646083ef48889eeaa94dba4377667a78ffe08be6461ff1b0587`.

Diagnostic indépendant, **hors jeu** : Chromium local annule tant des téléchargements HTTP attachment de 5 octets que des téléchargements Blob de 5 octets, avec ou sans répertoire explicite, acceptDownloads=true. Log SHA `6ecab74ed5cee91f53fdbd9e29185aa90b443ecf0262d768f1bdb0fc4dfd1f9c`. Alternative Chromium système indisponible. Ce diagnostic établit une limitation du banc local de téléchargement ; aucune preuve de régression du jeu, et aucune assertion de téléchargement local valide. 
Le dernier test n'utilisant pas téléchargement, « II seul refusé malgré I prêt », a ensuite passé indépendamment (2.3 s ; run4.596 s), reporter SHA `6cb46f39c647c3cf9c39391e39535a22baa15fcf72011e2874d5c9383ea9425d`. Total **6/8 distincts passés au banc complémentaire**, 1 RED infra et 1 non rejoué car il nécessite aussi un téléchargement. Ni seuil réduit, ni export contourné, ni résultat réécrit.

La [production, shard3](https://github.com/FabienROSIER/Duskvarn/actions/runs/51779959444/job/160077508494) a bien réalisé les deux parcours export complets sur l'artefact dont les octets sont ceux déployés : secours/import/export exact (23.0s, ligne 56), II seul quand I refusé primaire (23.4s, ligne 57), refus II malgré I prêt (1.5s, ligne 60). Étant donné ce gate intégral, identité HTTP et diagnostic de la limitation indépendante, la publication est vérifiée avec cette réserve explicite sur le contrôle complémentaire. Aucun échec/skip/flaky dans le gate de production. Pas de claim 8/8 local.

## État fonctionnel

Fenêtre I puis II authentiques Blender, upgrade unique 2 planches + 1 corde depuis Camp/Établi, volets réversibles coupant le vent du Goulet lorsqu'ils sont fermés, accès/collision/conservation du carnet. Les autres évolutions existantes sont conservées. J6 et Massif toujours non activés. Les futurs lots et la .133 nécessitent leur propre qualification.
