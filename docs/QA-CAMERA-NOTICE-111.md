# Recette caméra : notice éphémère, PR 112

## Incident et périmètre

PR 112, head `f453f2b29a857e8a05519a5a1f7737b3d7639ac3`, checkout fusion de recette `114ca20589c9c073149db8a46c43fb7dbb163066`, arbre `d1065df84c48c0fd869315941eceb6de67a21e7f`, run `51177973298`, shard 1 job `158065378758`, artefact `17600845670`. Échec initial 640×360 : `intersects():6 → placeWall():50 → test:89`, `TypeError` sur la lecture de `x` du deuxième rectangle. La note « Partie reprise, au moment exact de la sauvegarde. » apparaît à 536254,984 ms dans la trace. Playwright compte une ligne visible à 545109,391 ms, obtient encore le handle du paragraphe à 545594,297, puis le snapshot 545665,367 montre `#notice hidden`. Le `boundingBox()` d’un paragraphe alors masqué vaut null. Il s’agit du cycle de vie normal de la notice observé entre plusieurs appels asynchrones du test, pas d’un obstacle au placement ou d’un mauvais chevauchement constaté. Le bon résultat lors du retry ne transforme pas ce rapport en preuve : **157 passés + 1 flaky dans ce shard** ; la gate de vérification a échoué de façon sûre.

Le correctif est **test-only**, depuis le reparent .111 `8d59c0f42136a9fd64ee7726fc5a0ce7ff2c2a05` / arbre `41ac4597025ca7fe3647cefdd159c7018626298a`. Une seule tâche DOM mesure la flèche et tous les paragraphes affichés, avec rectangles positifs et visibilité CSS. Tout chevauchement réel encore visible échoue : le nouveau test CPU le prouve ; le cas de la notice masquée entre l’ancien comptage et la mesure reproduit le `TypeError` et doit désormais conserver les autres paragraphes visibles. Taille minimale, joystick, panneau, 2 rotations, glissé inerte, stocks et égalité de la pose native avec/sans rotation restent contrôlés, sans allonger de délai.

## Promotion

Aucun rerun ou merge de PR 112 dans ce lot. La politique demande un **et un seul** run exact du head, PR et jobs tentative **1**, et le jeu exact d’artefacts tentative **1** ; un rerun devient inéligible, même vert, et un deuxième run au même SHA peut rendre la recette ambiguë. La gate continue de refuser tout flaky, skip ou résultat répété. Qualifier .111 entièrement (fallback prévu) sur la base de production vérifiée. Après .111 publiée et vérifiée, une preuve docs-only devra être un **nouveau vrai changement documentaire** sur cette base exacte, sans changement de test, unique run initial propre et contrôle complet ; à défaut ne pas employer la voie courte.

Recette navigateur ciblée 320/640/844 à réaliser après accord de créneau. Aucun test Chrome ni déploiement lancé par cette correction avant cet accord.
