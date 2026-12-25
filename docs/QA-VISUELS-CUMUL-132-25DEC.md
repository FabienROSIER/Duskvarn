# Recette cumulative visuels héros et bâtis II — LAB 25 décembre

**Source exacte** 736abc46d9e326c668b3c7474c3c4c80e09e9622, arbre Git 2b80a9c7076bc6bf169846ba3181251800e75790. Parents héros ab2c8acd81021adad9118069ec63a8e5d8d06af7 et bâtis 87b5f733113c656a53c12a23e506cb2a2f57c8db; base commune .132 94526c72f1d3e14de3d673cd40b00cd4ac92438d. Aucun changement de version, aucune activation publique. Ce commit de preuve ne change aucune source ni aucun test.

## Union des sources

2 131 blobs reconstruits et vérifiés intégralement à l'aide de l'arbre Git du héros et des 31 entrées exactes du delta stations. 110 chemins héros modifiés, 31 chemins stations, seuls deux partagés (main et render). 9 sources/tests héros non partagés identiques, 3 stations, preuves et documents des deux lots conservés sans écrasement. Les deux blobs fusionnés sont main a0195dce54ec709903f6596ec5890dfefdcccb5e et render df4e9c01b64269cd8f49175ebceac6d6464a18b4. Voir diffs dans les deux sens et script vérification union. Monde et sérialisation anciens non modifiés, package/version inchangés. Le 25 décembre, nouvelle vérification indépendante des 2 131 blobs sur le checkout exact et des 86 SHA256 dist, tous conformes. La suite native précédente est récupérée depuis ses journaux intacts (pas de ré-exécution prétendue).

## Recette native réelle du 24 décembre, avant interruption

- 1 129/1 129 tests natifs, durée 165 761,428627 ms; zéro fail/cancel/skip/todo. Log complet.
- 60/60 tests CI unitaires, 5,170 s. Le message « Gate vert : 3/3 » dans ce log est le test unitaire du mécanisme CI, **pas** un gate navigateur réel.
- TypeScript et Vite verts, 86 fichiers dist manifestés et vérifiés. Avertissement de taille bundle non bloquant.
- Inventaire Playwright : 634 tests dans 201 fichiers. **Inventaire**, pas exécution sur 634.
- Essais Chrome antérieurs distincts uniquement : 12 héros (preuve ab2c8acd), 5 bâtis (87b5f733). Ce document n'affirme pas encore de Chrome réussi pour le cumul.

## Audit ciblé visuel et compatibilité

Transport strict des GLB Pic I/Cape I, états Pause acquis vs rendu, aucune création de nouveau proxy géométrique dans le delta. Contrat héros Hache I/II authentiques, Pic/Veste II, temporisation et réessai scindés; aucun changement économie/mission/sauvegarde. Bâtis II complets authentiques issus du pack Blender; remplacement seulement si géométrie/matériau exacts montés sur l'instance réelle au bon owner/ID/pose/parentage. L'ancien modèle Blender provisoire d'une amélioration déjà acquise reste explicite; nouvelles dépenses refusées si pack réel absent. Les deux deltas ne modifient pas les effets ni terrain ni les pièces mobiles. Cette vérification ciblée de nouveaux chemins ne prétend pas refaire un audit de tous les modèles historiques. Les géométries natives des variantes Hache I/II diffèrent, mais **preuve perceptuelle à caméra normale A/B non qualifiée**; harnais fc10d76a4b521f76612ef71fac5d84a5a09989ce préparé, distinct du corpus 634.

## Suite

Recette ciblée 17 identités : Cape I trois modes, Pic I geste réel/GLB refusé, haches quatre scénarios, transport Pic/Cape I et II trois, ateliers cinq. Exécuter 1 worker, zéro retry, maxfail1, vraie app Vite/Chromium sur dist exact, puis vérifier SHA dist. Les autres 617 restent à qualifier intégralement avant publication. A/B distinct ensuite selon disponibilité; pas de promotion main. Preuves brutes synthétiques dans [proofs/visual-cumul-132-25dec/](proofs/visual-cumul-132-25dec/), sans carnet utilisateur. 
