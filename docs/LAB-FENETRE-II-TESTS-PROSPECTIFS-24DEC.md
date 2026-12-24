# Window II — tests-first natif prospectif, sans exécution

Branche isolée `lab/window-wall-ii-native-red-24dec`, parent exact .131 staging `63eb7edec0d8e29abb77ce9571fc19f0d6626073` (runtime cumul `0fb99cbb5e15a0ac5c21abc16776a955c223ed0b`). Design V2 scellé `9495224c9ed483fbd25aa9d4d45f56dae24ed6a3` sur branche distincte. Aucun runtime, modèle, config CI ou test historique modifié. Les deux sources sont **hors** du glob natif tests/*.test.ts : aucune exécution ni qualification.

## Frontière proposée

Les actions prospectives upgrade-window, open-window, close-window passent uniquement via le cast local de l'argument de manage, API déjà exportée. Le futur champ strict proposé est windowShutters:'open'|'closed' sur une fenêtre, absent pour I, et la capacité construction-window-shutters.v1 après construction-window-wall.v1. Répéter une demande déjà effectuée est un refus explicite sans mutation; l'interface n'offre normalement que l'autre position. Le prix prospectif est 2 planches + 1 corde ; upgrade exige établi, propriétaire et rive/portée; gestes de position gratuits sans établi, jamais en mer/hors rive. Pas de nouvelle API moteur ou faux résultat. L'ancienne base ne supporte pas ces actions : RED attendu, pas encore mesuré.

## Sources

- tests/prospective/window-ii-native.ts, blob `efba722342e25b68f68b77ca3da82e6770b9ca34`, commit `71285dd710f3fc7ffdaf9bfd4772180214ede653`. Quatorze cas prospectifs (dont trois annexes v7–9, deux phases météo et trois contrôles mission/accessibilité).
- tests/prospective/window-ii-old-reader.ts, blob `764345befefd93ac2ee0904205a48bb2ae1cd34b`, commit `1c0c70fc8157f19c346a871608f845ca7e4e7119`. Exécution autonome post-GREEN sur extraction séparée réelle .131; refuse de tourner faute de chemin exact et des octets II réellement générés. Vérifie les blobs historiques des trois modules, quatre versions × deux ordres de sauvegarde et options lecture par défaut / I modèle prêt.

RED futur après autorisation explicite :

    node --experimental-strip-types --test --test-concurrency=1 tests/prospective/window-ii-native.ts

Capturer journal brut et SHA. Distinguer échecs de fixture (témoin ancien canPlace, atelier hors portée ou coordonnées générées) et premier réel écart dû à action inconnue/état/capacité. Ne pas prétendre que les assertions après le premier échec ont tourné. Les recherches de sites sont bornées et exigent le mur natif payé positif, aucune fausse paroi ou sol aplani. Ne jamais affaiblir une exigence métier pour GREEN.

Ancien lecteur après GREEN : créer un répertoire de preuve neuf, extraire séparément le parent .131 exact avec ses modules source, puis :

    II_PROOF_OUTPUT=/chemin/dossier-neuf node --experimental-strip-types --test --test-concurrency=1 tests/prospective/window-ii-native.ts
    II_PROOF_OUTPUT=/chemin/dossier-neuf II_PRIOR_ROOT=/chemin/parent-131-extrait node --experimental-strip-types --test --test-concurrency=1 tests/prospective/window-ii-old-reader.ts

Chaque fixture sort uniquement après assertions du test correspondant, en mode création exclusive. Sceller SHA-256 des huit fichiers et du journal. Cette recette vérifie lecture/rotation/principal/secours; import/export effectifs et montage avec modèle absent restent une recette navigateur indépendante.

## Limites honnêtes

- Les coordonnées autres que celles de témoins I historiques passent par une vraie recherche sur terrain natif; si aucune combinaison ne convient, ajuster la fixture, pas le produit. Les tests ne sont pas encore exécutés.
- Les historiques v7–9 réutilisent des annexes réelles. Pour isoler le codec, le monde Rivage dormant est temporairement replacé dans son contexte sec, puis achat I et upgrade II via API natif sur emplacement légal. Revenir au contexte d'excursion archivé; ne pas présenter cette préparation comme navigation réelle.
- Compléments ciblés à venir après le premier RED : incidence autour de 0,58, hauteur, relief/feu/toit/cape/plancher/non-cumul, cas cohabitation I/II (retirer dernière II mais garder I), cap 100 et refus corde saturée. Lisière/Patelle et autres missions gardent intégralement les preuves I et nécessitent nouveaux témoins II si leur chemin est modifié. Aucun complément n'est annoncé déjà démontré. Les états ouverts/fermés physiquement distincts sont au lot asset, pas aux tests natifs.
