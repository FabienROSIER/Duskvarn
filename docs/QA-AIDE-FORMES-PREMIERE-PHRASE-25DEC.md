# LAB — avertissement casier visible en premier, micro-correction

Base preuve Chrome 2/2 `ff34694776290f87d7885ba8dcd76e90cdc9c013`. La capture 320 a montré que l'ancienne carte scrollable coupait la fin de l'aide (l'avertissement était exact dans le DOM mais pas complètement visible sans mouvement). La 844 affichait tout. [Constat et preuves](QA-AIDE-FORMES-UI-CHROME-25DEC.md).

Micropatch autorisé `e25fcd618e2f09eac568637abe218a7488d27a24` : **une seule ligne du helper** réordonnée, « Ne porte pas de casier : carré seulement. » précède le reste du message, mêmes mots et même longueur. Aide carré/Libre/catalogue byte-exact, main inchangé. Aucun prix, statut, droit, contrôles, UI layout, sauvegarde, recette, missions, GLB ni simulation modifié.

- RED 1/3 (carré passe, triangle/DOM échouent sur ancien ordre exact), tests d'abord `0f124871a2143564920ecaeca177ba46920ecccd` et `16a7109a7938e1932d3cbe1b80c22ded576f6697`. Journal SHA256 06348ad94639255b4c0bce97eee6b8a1e62f572fafa6308d58fc1b9f5ea77321.
- GREEN ciblé 24/24, SHA 275abdf061b34bf5d2e34cfc5c4f43c0b7af366ddd8831853392e1f0d20a003e.
- Full natif **1140/1140**, zéro fail/skip/todo/cancel, 157573,516 ms CPU2 ; [journal exact](proofs/aide-formes-first-native-25dec.log) SHA 63b0fc1122ffb304693c1d4b4c0fb4dd9c9abb5b7e30547a0dd261a68677e6a8.
- CI60/60 SHA25f3bbc1dd30d3f36e373fbf420fa8ff5219828c1618c01ee0aeafb272960710, TS+build OK SHA a8b2052c947a4f167a21f794e12b5c428083b9637d79cf366d50e426fc87dc64. Dist manifeste SHA 38c47f8bb52c1a44ff6cbf3f63c036599b6d0536c5750b9ecd21bf1f7fe96e8b, 86 fichiers et les 48 GLB byte-identiques au lot UI.
- Inventaire E2E 637/202 byte-identique, SHA df20c75f0aee08bdfb50baf8055429bf209174d5609a7539c48f2f9d74963b49. Deux scénarios actifs renforcés (mêmes IDs et seuils). Portrait320 vérifie vraie première phrase via `Range.getClientRects`, fragments entièrement dans clip client du conteneur historique #build-options overflow:auto, scrollTop≤1, hit réel des fragments, avant et après repli catalogue, sans scroll/setter de test. **Aucune exécution navigateur pour la nouvelle priorité**, attendre coordinateur. Ne pas confondre la preuve précédente 2/2 avec ce nouveau critère visuel.

Fichiers re-lus GitHub identiques local :
- construction-aide.ts blob b719846dda9a20e953c8ac6e3a26a460f1532227 ;
- main.ts inchangé blob 6e16e79e59cfb0df8530d3a38bfca6a8656c62e8 ;
- tests/construction-aide-formes.test.ts blob 44b67be6e70569050608a89ba64eccf6d57c0f10 ;
- tests/construction-formes-ui.spec.ts blob 4820972fb5e0ab9eac855602c13daa15f46af578.

Aucune production, merge ou publication. En attente du créneau Chrome court.
