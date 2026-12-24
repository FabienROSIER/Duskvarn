# Catalogue .128 : cartes lisibles dès l’ouverture — 7/7 ciblés

Source exacte `3b8c6bc602cefff2f59f6976bb081e1761ff8688`, tree `71093783fd634f38035efc04fe900119ac7e062b`, parent staging `46e5952258e8f4a3cf8b4d270a37213017ba5a10`. Cloud Dot, Chromium 158, 1 worker zéro retry, stop au premier échec. Aucun déploiement. 861 CPU, type/build réussis, 582 E2E listés (pas 582 exécutés). Reproduction RED précédente : [rapport exact, PNG et rectangles](https://github.com/FabienROSIER/Duskvarn/blob/lab/catalogue-128-lecture-red-qa-24dec/docs/QA-CATALOGUE-128-LECTURE-RED-24DEC.md).

## Mesure avant/après, même véritable carnet acquis seed42, 320×480

| Mesure avant défilement | 46e595 RED | 3b8c6bc GREEN |
| --- | ---: | ---: |
| Panneau y | 240–472 | 240–472 |
| Scrollport y | 290–399,953 | 290–462 |
| Scrollport hauteur | 109,953 px | 172 px |
| Select familles y, hauteur | 338–382, 44 px | 334–378, 44 px |
| Mur/Porte y | 404,609–463,797 | 399,609–458,797 |
| Cartes entièrement exposées | 0 | **2** (101×59,188 px chacune) |

Le panneau n'a pas grossi ; joystick x8–92, panneau x94–312, canvas au point (160,200) accessible. Les quatre coins des cartes sont testés via `elementFromPoint`, le nom (Range), pictogramme et coût sont dans le clip réel. `scrollTop=0`. Inspection manuelle des PNG à 1:1 : les deux cartes Mur et Porte affichent lisiblement leurs vrais pictos, noms, prix et prérequis, avec sélecteur Familles ↓. Pas de commandes inutiles avant le choix. Le plan actif Foyer reste nommé, Réduire revient à la pose de ce plan. Le second PNG montre le Mur choisi, vrai fantôme visible, coût natif, contrôles et plan replié plus court. Les taps scène, clic souris, R en recherche n'ont posé aucun objet, et Escape restaure le focus. Sac et liste des ouvrages inchangés après reprise, navigation, choix et annulation.

- [Ouverture initiale GREEN](proofs/catalogue-3b8c6bc-lecture-24dec/catalogue-320-initial.png), [Mur choisi](proofs/catalogue-3b8c6bc-lecture-24dec/catalogue-320-selected.png), [journal exact + mesures](proofs/catalogue-3b8c6bc-lecture-24dec/catalogue-3b8c6bc-lecture.log), 1/1 en 22,8 s.
- [Familles II portrait](proofs/catalogue-3b8c6bc-lecture-24dec/familles-camp-320.png), [refus](proofs/catalogue-3b8c6bc-lecture-24dec/familles-refus-320.png), [refus compact historique](proofs/catalogue-3b8c6bc-lecture-24dec/compact-refus-320.png) : historique portrait et paysage, nouveau portrait II et vrai raccourci direct Établi short **4/4** en 1,2 min ([journal](proofs/catalogue-3b8c6bc-lecture-24dec/catalogue-3b8c6bc-compact.log)).
- [Arpenteur refus](proofs/catalogue-3b8c6bc-lecture-24dec/align-empty.png), [stocké](proofs/catalogue-3b8c6bc-lecture-24dec/align-stocked.png), [cité terrasses et vrai foyer](proofs/catalogue-3b8c6bc-lecture-24dec/terrasses-et-foyer.png) : anciennes assertions de mission et stock conservées, seule étape Réduire explicitement ajoutée. **2/2** en 47,6 s ([journal](proofs/catalogue-3b8c6bc-lecture-24dec/catalogue-3b8c6bc-mission.log)).

Tous les PNG sont natifs, non retouchés, et viennent des exécutions du commit exact. Ce lot est isolé ; aucune modification de PR/main, ni validation du cumul futur avant tests d’intégration. PC et autres tailles n’ont pas été rejoués dans cette fenêtre (ancien test paysage 844 requalifié ici). Le catalogue 1280 et les icônes navigateur restent à vérifier dans le cumul.
