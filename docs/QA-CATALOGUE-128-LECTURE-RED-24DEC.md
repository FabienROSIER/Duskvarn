# Lecture initiale du catalogue .128 : RED reproduit sur 46e595

Source exacte `46e5952258e8f4a3cf8b4d270a37213017ba5a10`, tree `3cc8b5f4b8251977d335a3dfb037b1648932a1d8`, cloud Dot, Chromium 158, 1 worker zéro retry. Le carnet acquis historique `tests/fixtures/pic-planche-etabli.v1.json` (SHA256 `817bc0edeeb045bc1c1181b9fe30b99e1c6c201c4917b422f800c7bbe7b12a7a`, seed42, axe acquis, Établi I) est identique à la QA neutre. Reprise tactile réelle, puis `Construire` avant tout scroll. **RED 1/1** en 6,6s : 0/8 cartes réellement visibles entièrement ; première rangée entièrement sous le scrollport. [PNG original](proofs/catalogue-46e595-lecture-24dec/catalogue-320-initial.png) et [journal avec rectangles et hit-tests](proofs/catalogue-46e595-lecture-24dec/catalogue-46e595-red.log).

| Élément | Y début | Y fin |
| --- | ---: | ---: |
| Panneau | 240 | 472 |
| Scrollport réel | 290 | 399,953 |
| Select familles | 338 | 382 |
| Première rangée Mur/Porte | 404,609 | 463,797 |

Le canvas au point (160,200) est atteignable et le panneau commence x94, après joystick x92. Les cartes ont bien 59,188 px de hauteur DOM, mais zéro pixel à l'écran : `toBeVisible()` seul ne détecte pas ce défaut. La recette vérifie rectangle de clipping, tous les coins avec `elementFromPoint`, coût/picto, puis nom du bouton. Aucun scroll avant l'assertion RED.

Correctif candidat isolé `3b8c6bc602cefff2f59f6976bb081e1761ff8688` : en portrait court seulement, le catalogue ouvert utilise tout le scrollport au lieu de montrer le statut, l'aperçu et les commandes de pose du plan par défaut. Choisir une carte ou Réduire revient au plan actif et à sa vraie pose compacte, sans paiement implicite, et le raccourci de carnet Établi reste une sélection explicite. Aucun changement de moteur, coûts, modèles, progression ou sauvegardes. 861 CPU, type/build réussis, 582 tests E2E listés. **Le retest navigateur du candidat n'est pas encore effectué à la date de ce rapport.**
